import { menu } from '../../menu.js';

async function request(path, method = 'GET', body) {
  const res = await fetch('/api/restaurant?path=' + encodeURIComponent(path), {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw Error('Request failed');
  return res.json();
}
export const getMenu = async () => menu;
export const getOrder = (id) => request('order/' + encodeURIComponent(id));
export const createOrder = (data) => request('order', 'POST', data);
export const updateOrder = (id) =>
  request('order/' + id, 'PATCH', { priority: true });
