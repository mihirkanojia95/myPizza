import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLine } from '../pizza.js';
import { createServer } from 'vite';
import restaurant from '../api/restaurant.js';

test('Old saved pizzas default to regular with no extras', () => {
  const item = makeLine({ pizzaId: 2, quantity: 2 });
  assert.equal(item.lineId, '2|Regular');
  assert.equal(item.totalPrice, 858);
});
test('Topping order does not matter, but size and the set of toppings do', async (t) => {
  // Use Vite's module loader for the course version of Redux Toolkit.
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { disabled: true },
  });
  t.after(() => vite.close());
  const {
    default: cartReducer,
    addItem,
    decreaseItemQuantity,
  } = await vite.ssrLoadModule('/src/features/cart/cartSlice.js');
  let state;
  const add = (choice) => {
    state = cartReducer(state, addItem({ pizzaId: 2, ...choice }));
  };
  add({ toppings: ['corn', 'cheese'] });
  add({ toppings: ['cheese', 'corn'], quantity: 2 });
  add({ toppings: ['cheese'] });
  add({ toppings: ['cheese'], size: 'Large' });
  assert.deepEqual(
    state.cart.map((i) => i.totalPrice),
    [1551, 478, 678]
  );
  state = cartReducer(state, decreaseItemQuantity(state.cart[1].lineId));
  assert.deepEqual(
    state.cart.map((i) => i.totalPrice),
    [1551, 678]
  );
});
test('The API checks options and ignores client prices', async () => {
  async function order(choice) {
    const res = {
      setHeader() {},
      end(json) {
        this.data = JSON.parse(json);
      },
    };
    await restaurant(
      {
        method: 'POST',
        url: '/api/restaurant?path=order',
        body: { cart: [{ pizzaId: 2, quantity: 1, ...choice }] },
      },
      res
    );
    return res;
  }
  const result = await order({
    size: 'Large',
    toppings: ['paneer'],
    unitPrice: 1,
  });
  assert.equal(result.data.subtotal, 698);
  for (const bad of [
    { size: 'XL' },
    { toppings: ['fake'] },
    { toppings: ['corn', 'corn'] },
    { quantity: 0 },
  ])
    assert.equal((await order(bad)).statusCode, 400);
});
