import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, X } from 'lucide-react';
import { sizes, extras, makeLine } from '../pizza.js';
import { addItem, getCart } from './features/cart/cartSlice';

export default function Customize({ pizza, onClose }) {
  const dialog = useRef(null);
  const dispatch = useDispatch();
  const [size, setSize] = useState('Regular');
  const [toppings, setToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const choice = { pizzaId: pizza.pizzaId, size, toppings, quantity };
  const line = makeLine(choice);
  const cart = useSelector(getCart);
  const existing =
    cart.find((item) => item.lineId === line.lineId)?.quantity ?? 0;
  const remaining = 99 - existing;
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  function toggle(id) {
    setToppings((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }
  function submit(e) {
    e.preventDefault();
    if (quantity > remaining) return;
    dispatch(addItem(choice));
    onClose();
  }
  return (
    <dialog
      className="custom"
      ref={dialog}
      aria-labelledby="pizza-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <form onSubmit={submit}>
        <div className="customHead">
          <img src={'/pizzas/' + pizza.pizzaId + '.webp'} alt="" />
          <div>
            <small>MAKE IT YOURS</small>
            <h2 id="pizza-title">{pizza.name}</h2>
          </div>
          <button type="button" aria-label="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="options">
          <p>{pizza.ingredients}</p>
          <fieldset>
            <legend>Choose a size</legend>
            <div className="sizes">
              {Object.entries(sizes).map(([name, price]) => (
                <label key={name}>
                  <input
                    type="radio"
                    name="size"
                    checked={size === name}
                    value={name}
                    onChange={() => setSize(name)}
                  />
                  {name}
                  <span>₹{pizza.unitPrice + price}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Extra toppings <span>Optional</span>
            </legend>
            {Object.entries(extras).map(([id, extra]) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={toppings.includes(id)}
                  onChange={() => toggle(id)}
                />
                {extra.label}
                <span>+₹{extra.price}</span>
              </label>
            ))}
          </fieldset>
          {existing > 0 && (
            <p role="status">
              {existing} already in your cart with these choices.{' '}
              {quantity > remaining ? 'Limit of 99 per combination.' : ''}
            </p>
          )}
        </div>
        <div className="actions">
          <div className="qty">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity === 1}
              onClick={() => setQuantity(quantity - 1)}
            >
              <Minus size={16} />
            </button>
            {quantity}
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= remaining}
              onClick={() => setQuantity(quantity + 1)}
            >
              <Plus size={16} />
            </button>
          </div>
          <button className="btn" type="submit" disabled={quantity > remaining}>
            Add to cart<span aria-live="polite">₹{line.totalPrice}</span>
          </button>
        </div>
      </form>
    </dialog>
  );
}
