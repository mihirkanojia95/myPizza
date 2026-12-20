import Customize from './Customize';
import { describe } from '../pizza.js';
import { useState, useEffect, useRef } from 'react';
import { Heart, Search, Plus, Minus, Clock3 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { getMenu } from './services/apiRestaurant';
import {
  increaseItemQuantity,
  decreaseItemQuantity,
} from './features/cart/cartSlice';
import { read, save } from './storage';
// Fetch a little early, but start the visual transition only on screen.
function useEntered(frame, enabled, options) {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (!enabled || entered) return;
    if (!('IntersectionObserver' in window)) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (
        entry.isIntersecting &&
        entry.intersectionRatio >= options.threshold
      ) {
        setEntered(true);
        observer.disconnect();
      }
    }, options);
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [enabled, entered, frame, options]);
  return entered;
}
const nearby = { rootMargin: '240px 0px', threshold: 0 };
const visible = { threshold: 0.15 };

export function Photo({ id, defer = false }) {
  const frame = useRef(null);
  const requested = useEntered(frame, defer, nearby);
  const inView = useEntered(frame, defer, visible);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = defer && !(loaded && inView) && !failed;

  return (
    <div
      ref={frame}
      className={
        'photo' + (defer ? ' reveal' : '') + (pending ? ' pending' : '')
      }
      aria-hidden="true"
    >
      {failed ? (
        <span className="missing">No photo</span>
      ) : (
        (!defer || requested) && (
          <img
            src={'/pizzas/' + id + '.webp'}
            alt=""
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        )
      )}
    </div>
  );
}
export function Quantity({ item }) {
  const dispatch = useDispatch();
  const { lineId: id, quantity: qty } = item;
  const label = item.name + ' ' + describe(item);
  return (
    <div className="qty">
      <button
        aria-label={'Remove one ' + label}
        onClick={() => dispatch(decreaseItemQuantity(id))}
      >
        <Minus size={16} />
      </button>
      {qty}
      <button
        disabled={qty >= 99}
        aria-label={'Add another ' + label}
        onClick={() => dispatch(increaseItemQuantity(id))}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
export default function Menu() {
  const [selected, setSelected] = useState(null);
  const [items, setItems] = useState(null),
    [query, setQuery] = useState(''),
    [filter, setFilter] = useState('All'),
    [saved, setSaved] = useState(() => read('saved'));
  useEffect(() => {
    getMenu()
      .then(setItems)
      .catch(() => setItems([]));
  }, []);
  function toggle(id) {
    const next = saved.includes(id)
      ? saved.filter((n) => n !== id)
      : [...saved, id];
    setSaved(next);
    save('saved', next);
  }
  const results = items?.filter(
    (p) =>
      (p.name + ' ' + p.ingredients)
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (filter === 'All' ||
        (filter === 'Favourites'
          ? saved.includes(p.pizzaId)
          : p.veg === (filter === 'Veg')))
  );
  return (
    <>
      <section className="hero">
        <div>
          <small>WOOD-FIRED IN NEW DELHI</small>
          <h1>
            Big flavour. <i>Delhi style.</i>
          </h1>
          <span>
            <Clock3 size={17} /> 30–40 min delivery &nbsp; · &nbsp; Pay on
            delivery
          </span>
        </div>
        <Photo id={2} />
        <em>✦</em>
      </section>
      <div className="bar">
        <h2>Our pizzas</h2>
        <div className="pills">
          {['All', 'Veg', 'Non-veg', 'Favourites'].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === 'Favourites' && <Heart size={16} />}
              {f}
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={19} />
          <input
            type="search"
            aria-label="Search menu"
            placeholder="Search pizzas or toppings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      {!items ? (
        <p>Loading menu…</p>
      ) : !items.length ? (
        <button onClick={() => location.reload()}>Retry loading menu</button>
      ) : !results.length ? (
        <section className="panel">
          <p>
            {filter === 'Favourites' && !saved.length
              ? 'Tap the heart on a pizza to save it here.'
              : 'No pizzas match your search.'}
          </p>
          <button
            className="btn"
            onClick={() => {
              setQuery('');
              setFilter('All');
            }}
          >
            See all pizzas
          </button>
        </section>
      ) : (
        <div className="grid">
          {results.map((p, index) => (
            <article key={p.pizzaId}>
              <div className={'picture tone' + (((p.pizzaId - 1) % 6) + 1)}>
                <Photo id={p.pizzaId} defer={index > 0} />
                <button
                  className="heart"
                  aria-label={'Favourite ' + p.name}
                  aria-pressed={saved.includes(p.pizzaId)}
                  onClick={() => toggle(p.pizzaId)}
                >
                  <Heart size={20} />
                </button>
              </div>
              <div className="info">
                <h3>
                  <span
                    className={p.veg ? 'veg' : 'meat'}
                    aria-label={p.veg ? 'Vegetarian' : 'Non-vegetarian'}
                    title={p.veg ? 'Vegetarian' : 'Non-vegetarian'}
                  />
                  {p.name}
                </h3>
                <p>{p.ingredients}</p>
                <div className="row">
                  <strong>₹{p.unitPrice}</strong>
                  <button
                    className="add customize"
                    aria-label={'Add to cart, ' + p.name}
                    aria-haspopup="dialog"
                    onClick={() => setSelected(p)}
                  >
                    Add to
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {selected && (
        <Customize pizza={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
