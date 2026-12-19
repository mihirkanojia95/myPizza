import { Link, useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getCart,
  getTotalCartPrice,
  clearCart,
  addItem,
  increaseItemQuantity,
} from './features/cart/cartSlice';
import { fetchAddress } from './features/user/userSlice';
import { Photo, Quantity } from './Menu';
import { createOrder, getOrder, updateOrder } from './services/apiRestaurant';
import { read, save } from './storage';

function Panel({ title, children }) {
  return (
    <section className="panel">
      <Link to="/">← Menu</Link>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
const total = (o) => '₹' + (o.subtotal * (o.priority ? 1.2 : 1)).toFixed(2);
function record(order) {
  save(
    'history',
    [order, ...read('history').filter((o) => o.id !== order.id)].slice(0, 25)
  );
}
function Lines({ items, edit = false }) {
  return items.map((p) => (
    <div className="line" key={p.pizzaId}>
      <Photo id={p.pizzaId} />
      <span>
        {p.name}
        {!edit && ' × ' + p.quantity}
      </span>
      {edit && <Quantity item={p} />}₹{p.totalPrice}
    </div>
  ));
}
export function Cart() {
  const items = useSelector(getCart),
    price = useSelector(getTotalCartPrice),
    dispatch = useDispatch();
  return (
    <Panel title="Your cart">
      {items.length ? (
        <>
          <Lines items={items} edit />
          <div className="row">
            <button onClick={() => dispatch(clearCart())}>Clear cart</button>
            <Link className="btn" to="/order/new">
              Checkout · ₹{price}
            </Link>
          </div>
        </>
      ) : (
        <Link className="btn" to="/">
          Browse pizzas
        </Link>
      )}
    </Panel>
  );
}
export function Checkout() {
  const cart = useSelector(getCart),
    subtotal = useSelector(getTotalCartPrice),
    user = useSelector((s) => s.user),
    dispatch = useDispatch(),
    navigate = useNavigate();
  const [priority, setPriority] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [address, setAddress] = useState('');
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!data.name.trim() || !address.trim())
      return setError('Enter your name and address.');
    setBusy(true);
    try {
      const order = await createOrder({
        cart: cart.map(({ pizzaId, quantity }) => ({ pizzaId, quantity })),
        priority,
      });
      record(order);
      dispatch(clearCart());
      navigate('/order/' + order.id, { replace: true });
    } catch {
      setError('Could not place order. Check your details and try again.');
      setBusy(false);
    }
  }
  if (!cart.length) return <Cart />;
  return (
    <Panel title="Delivery details">
      <p>
        Demo checkout. Use sample details. No real order or payment will be
        made.
      </p>
      <form onSubmit={submit}>
        <label>
          Name
          <input required name="name" autoComplete="name" />
        </label>
        <label>
          Phone number
          <input
            required
            name="phone"
            type="tel"
            pattern="[0-9]{10}"
            placeholder="10 digits"
          />
        </label>
        <label>
          Delivery address
          <input
            name="address"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="add"
          disabled={user.status === 'loading'}
          onClick={async () => {
            const result = await dispatch(fetchAddress());
            if (result.payload) setAddress(result.payload.address);
          }}
        >
          {user.status === 'loading' ? 'Locating…' : 'Use my location'}
        </button>
        <p>
          Optional. Shares coordinates with BigDataCloud to suggest an address.
          Check it before ordering.
        </p>
        {user.status === 'error' && <p role="alert">{user.error}</p>}
        <label>
          <input
            type="checkbox"
            checked={priority}
            onChange={(e) => setPriority(e.target.checked)}
          />{' '}
          Priority delivery (+20%, ₹{(subtotal * 0.2).toFixed(2)})
        </label>
        <p>Pay on delivery · {total({ subtotal, priority })}</p>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy || user.status === 'loading'} className="btn">
          {busy ? 'Submitting…' : 'Place demo order'}
        </button>
      </form>
    </Panel>
  );
}
function Reorder({ order }) {
  const dispatch = useDispatch(),
    navigate = useNavigate(),
    cart = useSelector(getCart);
  function repeat() {
    for (const p of order.cart) {
      const current = cart.find((i) => i.pizzaId === p.pizzaId);
      if (!current) dispatch(addItem(p));
      else
        for (let i = 0; i < Math.min(p.quantity, 99 - current.quantity); i++)
          dispatch(increaseItemQuantity(p.pizzaId));
    }
    navigate('/cart');
  }
  return (
    <button className="add" onClick={repeat}>
      Reorder
    </button>
  );
}
export function Orders() {
  const navigate = useNavigate(),
    history = read('history');
  return (
    <Panel title="Your orders">
      <form
        className="lookup"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(
            '/order/' +
              e.target.idField.value.trim().replace(/^#/, '').toUpperCase()
          );
        }}
      >
        <input
          required
          pattern="#?[a-zA-Z0-9]+"
          name="idField"
          aria-label="Order ID"
          placeholder="Order ID"
        />
        <button className="btn">Find</button>
      </form>
      <p>Recent orders on this browser</p>
      {history.length ? (
        history.map((o) => (
          <div className="line" key={o.id}>
            <Link to={'/order/' + o.id}>
              #{o.id}
              <br />
              {total(o)}
            </Link>
            <Reorder order={o} />
          </div>
        ))
      ) : (
        <p>No orders yet.</p>
      )}
    </Panel>
  );
}
export function Order() {
  const { orderId } = useParams(),
    [o, set] = useState(),
    [offline, setOffline] = useState(false),
    [err, setErr] = useState('');
  useEffect(() => {
    let active = true;
    setOffline(false);
    getOrder(orderId)
      .then((data) => {
        if (active) {
          set(data);
          record(data);
        }
      })
      .catch(() => {
        if (active) {
          setOffline(true);
          set(read('history').find((i) => i.id === orderId) || null);
        }
      });
    return () => {
      active = false;
    };
  }, [orderId]);
  if (!o)
    return (
      <Panel title={o === null ? 'Order not found' : 'Loading…'}>
        <Link to="/orders">Back to orders</Link>
      </Panel>
    );
  return (
    <Panel title={'Order #' + o.id}>
      <p>
        {offline ? 'Saved on this browser' : 'Demo order received'} ·{' '}
        {o.priority ? 'Priority' : 'Standard'} delivery
      </p>
      <Lines items={o.cart} />
      <p>Pay on delivery · {total(o)}</p>
      <div className="row">
        <Reorder order={o} />
        {!o.priority && (
          <button
            className="btn"
            onClick={async () => {
              try {
                const next = offline
                  ? { ...o, priority: true }
                  : await updateOrder(o.id);
                record(next);
                set(next);
              } catch {
                setErr('Could not update order.');
              }
            }}
          >
            Make priority (+20%)
          </button>
        )}
      </div>
      {err}
    </Panel>
  );
}
