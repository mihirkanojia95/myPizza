import { randomUUID } from 'node:crypto';
const menu = [
  [
    'Basil Margherita',
    'San Marzano tomato, fresh mozzarella, basil',
    299,
    true,
  ],
  ['Delhi Tikka', 'Tandoori paneer, capsicum, onion, coriander', 429, true],
  [
    'Hot Honey Pepperoni',
    'Pork pepperoni, chilli honey, mozzarella',
    499,
    false,
  ],
  ['Garlic Mushroom', 'Roasted garlic, mushrooms, thyme, cream', 389, true],
  ['Smoky BBQ Chicken', 'Barbecue chicken, red onion, mozzarella', 469, false],
  ['Corn & Fire', 'Sweet corn, jalapeños, red peppers, cheddar', 349, true],
  ['Spinach Ricotta', 'Baby spinach, ricotta, garlic, mozzarella', 369, true],
  [
    'Chicken Tikka Masala',
    'Tandoori chicken, masala sauce, coriander',
    459,
    false,
  ],
  ['Aegean Olive', 'Black olives, red peppers, feta', 399, true],
  ['Pesto Pomodoro', 'Basil pesto, cherry tomatoes, mozzarella', 389, true],
  ['Hawaiian Sunset', 'Pork ham, pineapple, mozzarella', 469, false],
  ['Four Cheese', 'Mozzarella, cheddar, gouda, parmesan', 419, true],
  ['Old Delhi Keema', 'Spiced minced lamb, red onion, fresh herbs', 529, false],
  ['Garden Crunch', 'Broccoli, sweet corn, bell peppers', 349, true],
  ['Buffalo Ranch', 'Buffalo chicken, ranch drizzle, mozzarella', 479, false],
].map(([name, ingredients, unitPrice, veg], i) => ({
  name,
  ingredients,
  unitPrice,
  veg,
  pizzaId: i + 1,
}));
// Local course demo. Deliberately discard contact information and GPS after validation.
const orders = new Map();
export function install(server) {
  server.middlewares.use('/api', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    const send = (code, data) => {
      res.statusCode = code;
      res.end(JSON.stringify(data));
    };
    try {
      const path = req.url.split('?')[0];
      if (req.method === 'GET' && path === '/menu') return send(200, menu);
      if (req.method === 'POST' && path === '/order') {
        let raw = '';
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 16000) return send(413, {});
        }
        const { name, phone, address, cart, priority } = JSON.parse(raw);
        if (
          !name.trim() ||
          !address.trim() ||
          !/^\d{10}$/.test(phone) ||
          !Array.isArray(cart) ||
          !cart.length
        )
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
  });
}
