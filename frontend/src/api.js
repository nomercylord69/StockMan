const API = import.meta.env.VITE_API_BASE_URL || '/api';

export function saveSession(session) {
  localStorage.setItem('stockman_session', JSON.stringify(session));
}
export function readSession() {
  try { return JSON.parse(localStorage.getItem('stockman_session') || 'null'); }
  catch { return null; }
}
export function clearSession() { localStorage.removeItem('stockman_session'); }

async function request(path, options = {}) {
  const session = readSession();
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers };
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    const message = data?.message || data?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.details = data?.fieldErrors || {};
    throw error;
  }
  return data;
}
const json = value => JSON.stringify(value);

export const api = {
  login: body => request('/auth/login', { method: 'POST', body: json(body) }),
  register: body => request('/auth/register', { method: 'POST', body: json(body) }),
  products: search => request(`/products${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  product: id => request(`/products/${id}`),
  createProduct: body => request('/products', { method: 'POST', body: json(body) }),
  updateProduct: (id, body) => request(`/products/${id}`, { method: 'PUT', body: json(body) }),
  archiveProduct: id => request(`/products/${id}`, { method: 'DELETE' }),
  inventory: () => request('/inventory'),
  inventoryFor: id => request(`/inventory/products/${id}`),
  lowStock: () => request('/inventory/low-stock'),
  createInventory: (id, body) => request(`/inventory/products/${id}`, { method: 'POST', body: json(body) }),
  addStock: (id, quantity) => request(`/inventory/products/${id}/stock/add`, { method: 'PATCH', body: json({ quantity }) }),
  reduceStock: (id, quantity) => request(`/inventory/products/${id}/stock/reduce`, { method: 'PATCH', body: json({ quantity }) }),
  summary: () => request('/dashboard/summary'),
  orders: (all = false) => request(all ? '/orders' : '/orders/mine'),
  createOrder: items => request('/orders', { method: 'POST', body: json({ items }) }),
  cancelOrder: id => request(`/orders/${id}/cancel`, { method: 'PATCH' }),
  fulfillOrder: id => request(`/orders/${id}/fulfill`, { method: 'PATCH' })
};
