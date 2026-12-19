import { randomUUID } from 'node:crypto';
import { menu } from '../menu.js';
// Keep a bounded cache for demo lookups. A cold start can clear it.
const orders = new Map();
export default async function restaurant(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const send = (code, data) => {
    res.statusCode = code;
    res.end(JSON.stringify(data));
  };
  try {
    const path =
      '/' + new URL(req.url, 'http://localhost').searchParams.get('path');
    if (req.method === 'GET' && path === '/menu') return send(200, menu);
    if (req.method === 'POST' && path === '/order') {
      let body = req.body;
      if (body === undefined) {
        let raw = '';
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 16000) return send(413, {});
        }
        body = raw;
      }
      const { cart, priority } =
        typeof body === 'string' ? JSON.parse(body) : body;
      if (!Array.isArray(cart) || !cart.length || cart.length > menu.length)
        throw Error();
      const items = cart.map(({ pizzaId, quantity }) => {
        const item = menu.find((p) => p.pizzaId === pizzaId);
        if (
          !item ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 99
        )
          throw Error();
        return { ...item, quantity, totalPrice: quantity * item.unitPrice };
      });
      const id = randomUUID().slice(0, 12).replace('-', '').toUpperCase();
      const order = {
        id,
        cart: items,
        priority: priority === true,
        created: Date.now(),
        subtotal: items.reduce((s, i) => s + i.totalPrice, 0),
      };
      if (orders.size >= 500) orders.delete(orders.keys().next().value);
      orders.set(id, order);
      return send(201, order);
    }
    const order = orders.get(path.match(/^\/order\/([A-F0-9]+)$/)?.[1]);
    if (order && ['PATCH', 'GET'].includes(req.method)) {
      if (req.method === 'PATCH') order.priority = true;
      return send(200, order);
    }
    send(404, {});
  } catch {
    send(400, {});
  }
}
