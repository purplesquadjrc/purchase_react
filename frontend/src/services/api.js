import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('erp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('erp_token');
      localStorage.removeItem('erp_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  me: () => api.get('/auth/me'),
};

// ── External Products (Mock JRC API) ─────────────────────────────────────────
export const productsAPI = {
  list: (params) => api.get('/external-products/mock', { params }),
  getById: (id) => api.get(`/external-products/mock/${id}`),
  brands: () => api.get('/external-products/brands'),
};

// ── Vendors ───────────────────────────────────────────────────────────────────
export const vendorsAPI = {
  list: () => api.get('/vendors'),
  getById: (id) => api.get(`/vendors/${id}`),
  create: (data) => api.post('/vendors', data),
  update: (id, data) => api.put(`/vendors/${id}`, data),
  delete: (id) => api.delete(`/vendors/${id}`),
};

// ── Vendor Brand Mapping ──────────────────────────────────────────────────────
export const vendorBrandAPI = {
  list: (params) => api.get('/vendor-brand-mapping', { params }),
  byBrand: (brand) => api.get(`/vendor-brand-mapping/by-brand/${encodeURIComponent(brand)}`),
  create: (data) => api.post('/vendor-brand-mapping', data),
  update: (id, data) => api.put(`/vendor-brand-mapping/${id}`, data),
  delete: (id) => api.delete(`/vendor-brand-mapping/${id}`),
};

// ── Purchase Requests ─────────────────────────────────────────────────────────
export const purchaseRequestsAPI = {
  list: () => api.get('/purchase-requests'),
  getById: (id) => api.get(`/purchase-requests/${id}`),
  create: (data) => api.post('/purchase-requests', data),
  update: (id, data) => api.put(`/purchase-requests/${id}`, data),
  delete: (id) => api.delete(`/purchase-requests/${id}`),
};

// ── Purchase Orders ───────────────────────────────────────────────────────────
export const purchaseOrdersAPI = {
  list: () => api.get('/purchase-orders'),
  getById: (id) => api.get(`/purchase-orders/${id}`),
  create: (data) => api.post('/purchase-orders', data),
  update: (id, data) => api.put(`/purchase-orders/${id}`, data),
  delete: (id) => api.delete(`/purchase-orders/${id}`),
};

// ── Purchase Tracker ──────────────────────────────────────────────────────────
export const trackerAPI = {
  list: () => api.get('/purchase-tracker'),
  updateVendorStatus: (poId, data) => api.put(`/purchase-tracker/${poId}/vendor-status`, data),
  updateWarehouseStatus: (poId, data) => api.put(`/purchase-tracker/${poId}/warehouse-status`, data),
  updateAccountsStatus: (poId, data) => api.put(`/purchase-tracker/${poId}/accounts-status`, data),
};

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentsAPI = {
  getSchedule: (poId) => api.get(`/payments/${poId}`),
  createSchedule: (poId, data) => api.post(`/payments/${poId}/schedule`, data),
  updateSchedule: (scheduleId, data) => api.put(`/payments/schedule/${scheduleId}`, data),
  getTransactions: (poId) => api.get(`/payments/transactions/${poId}`),
};

// ── Warehouse ─────────────────────────────────────────────────────────────────
export const warehouseAPI = {
  list: () => api.get('/warehouse'),
  getByPO: (poId) => api.get(`/warehouse/${poId}`),
  create: (data) => api.post('/warehouse', data),
  update: (id, data) => api.put(`/warehouse/${id}`, data),
};

// ── Ledger ────────────────────────────────────────────────────────────────────
export const ledgerAPI = {
  poLedger: () => api.get('/ledger/po'),
  poLedgerByPO: (poId) => api.get(`/ledger/po/${poId}`),
  vendorLedger: () => api.get('/ledger/vendor'),
  vendorLedgerByVendor: (vid) => api.get(`/ledger/vendor/${vid}`),
  summary: () => api.get('/ledger/summary'),
};

// ── PO History ────────────────────────────────────────────────────────────────
export const poHistoryAPI = {
  list: (limit) => api.get('/po-history', { params: { limit } }),
  getByPO: (poId) => api.get(`/po-history/${poId}`),
  addEvent: (poId, data) => api.post(`/po-history/${poId}`, data),
};

export default api;
