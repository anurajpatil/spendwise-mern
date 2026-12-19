const BASE = '/api/expenses';

async function request(url, options) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.details = data.details || [];
    throw err;
  }
  return data;
}

export const getExpenses = (category) => request(category ? `${BASE}?category=${encodeURIComponent(category)}` : BASE);
export const getSummary = () => request(`${BASE}/summary`);
export const createExpense = (body) => request(BASE, { method: 'POST', body: JSON.stringify(body) });
export const updateExpense = (id, body) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteExpense = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });

export const CATEGORIES = ['Food', 'Transport', 'Rent', 'Shopping', 'Health', 'Entertainment', 'Other'];
export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card'];
