import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const getSessionId = () => {
  let id = localStorage.getItem('arihant_session_id');
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    localStorage.setItem('arihant_session_id', id);
  }
  return id;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('arihant_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers['x-session-id'] = getSessionId();
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject({ ...error, userMessage: message });
  }
);

export const formatINR = (amount = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const STATUS_COLORS = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  personalizing: 'bg-purple-50 text-purple-800 border-purple-200',
  packed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  shipped: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  out_for_delivery: 'bg-sky-50 text-sky-800 border-sky-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
  returned: 'bg-stone-100 text-stone-700 border-stone-300',
  paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  verification_pending: 'bg-amber-50 text-amber-800 border-amber-200',
  failed: 'bg-rose-50 text-rose-800 border-rose-200',
  refunded: 'bg-stone-100 text-stone-700 border-stone-300',
  new: 'bg-amber-50 text-amber-800 border-amber-200',
  contacted: 'bg-blue-50 text-blue-800 border-blue-200',
  quoted: 'bg-purple-50 text-purple-800 border-purple-200',
  converted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  closed: 'bg-stone-100 text-stone-700 border-stone-300',
};

export const humanizeStatus = (status = '') =>
  status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase());

export default api;
