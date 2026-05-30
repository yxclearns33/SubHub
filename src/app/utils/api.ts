import { projectId, publicAnonKey } from '/utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-665c8803`;

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('supabase_access_token');
};

// API client helper
const api = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

export const dealsApi = {
  getAll: () => api('/deals'),
  getById: (id: string) => api(`/deals/${id}`),
  create: (deal: any) => api('/deals', { method: 'POST', body: JSON.stringify(deal) }),
};

export const subscriptionsApi = {
  getAll: () => api('/subscriptions'),
  create: (dealId: string) => api('/subscriptions', { method: 'POST', body: JSON.stringify({ dealId }) }),
  update: (dealId: string) => api(`/subscriptions/${dealId}`, { method: 'PUT' }),
};

export const bookingsApi = {
  getAll: () => api('/bookings'),
  create: (booking: any) => api('/bookings', { method: 'POST', body: JSON.stringify(booking) }),
};

export const earningsApi = {
  get: () => api('/earnings'),
  trackReferral: (dealId: string, referredUserId: string) =>
    api('/referrals', { method: 'POST', body: JSON.stringify({ dealId, referredUserId }) }),
};

export const authApi = {
  signup: (email: string, password: string, name: string) =>
    api('/auth/signup', { method: 'POST', body: JSON.stringify({ email, password, name }) }),
  getUser: () => api('/auth/user'),
};

export const seedApi = {
  seedDeals: (deals: any[]) => api('/seed', { method: 'POST', body: JSON.stringify({ deals }) }),
};
