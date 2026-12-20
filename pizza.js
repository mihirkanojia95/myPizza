import { menu } from './menu.js';

export const sizes = { Regular: 0, Medium: 100, Large: 200 };
export const extras = {
  cheese: { label: 'Extra cheese', price: 49 },
  paneer: { label: 'Paneer', price: 69 },
  jalapeno: { label: 'Jalapeños', price: 29 },
  corn: { label: 'Sweet corn', price: 39 },
};

// Defaults also support orders saved before customization was added.
export function makeLine({
  pizzaId,
  size = 'Regular',
  toppings = [],
  quantity = 1,
}) {
  const pizza = menu.find((p) => p.pizzaId === pizzaId);
  if (
    !pizza ||
    typeof size !== 'string' ||
    !Object.hasOwn(sizes, size) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 99 ||
    !Array.isArray(toppings) ||
    toppings.length > Object.keys(extras).length ||
    new Set(toppings).size !== toppings.length ||
    toppings.some((t) => typeof t !== 'string' || !Object.hasOwn(extras, t))
  ) {
    throw new Error('Invalid pizza configuration');
  }
  const sorted = [...toppings].sort();
  const lineId = [pizzaId, size, ...sorted].join('|');
  const extraPrice = sorted.reduce((sum, t) => sum + extras[t].price, 0);
  const unitPrice = pizza.unitPrice + sizes[size] + extraPrice;
  return {
    ...pizza,
    lineId,
    size,
    toppings: sorted,
    quantity,
    unitPrice,
    totalPrice: unitPrice * quantity,
  };
}

export function describe({ size = 'Regular', toppings = [] }) {
  return [size, ...toppings.map((t) => extras[t].label)].join(' · ');
}
