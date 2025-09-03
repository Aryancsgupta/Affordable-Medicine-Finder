// Simple API wrapper - change API_BASE if backend hosted remotely
const API_BASE = 'http://localhost:5000/api';

async function request(path, opts = {}) {
  const headers = opts.headers || {};
  if (localStorage.getItem('token')) headers['Authorization'] = 'Bearer ' + localStorage.getItem('token');
  const res = await fetch(API_BASE + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

const Auth = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
};

const Medicines = {
  search: (q) => request(`/medicines/search?q=${encodeURIComponent(q)}`),
  nearby: (medicineId, lat, lng, radiusKm = 5) => request(`/medicines/nearby?medicineId=${medicineId}&lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`)
};

const AdminAPI = {
  addOrUpdateInventory: (payload) => request('/admin/inventory', { method: 'POST', body: payload }),
  getInventoryByPharmacy: (pharmacyId) => request(`/admin/inventory/${pharmacyId}`)
};
