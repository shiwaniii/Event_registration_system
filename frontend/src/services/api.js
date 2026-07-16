const BASE = '/api';

function authHeader() {
  const t = localStorage.getItem('token');
  return t ? { Authorization: `Bearer ${t}` } : {};
}

async function request(path, { method = 'GET', body, raw = false } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (raw) return res;
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  signup: (name, email, password) => request('/auth/signup', { method: 'POST', body: { name, email, password } }),
  me: () => request('/auth/me'),
  updateMe: (patch) => request('/users/me', { method: 'PATCH', body: patch }),

  listEvents: () => request('/events'),
  getEvent: (id) => request(`/events/${id}`),
  createEvent: (e) => request('/events', { method: 'POST', body: e }),
  updateEvent: (id, e) => request(`/events/${id}`, { method: 'PUT', body: e }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),

  register: (eventId) => request(`/events/${eventId}/register`, { method: 'POST' }),
  myRegistrations: () => request('/registrations/me'),
  cancelRegistration: (id) => request(`/registrations/${id}`, { method: 'DELETE' }),

  adminRegistrations: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return request(`/admin/registrations${qs ? '?' + qs : ''}`);
  },
  adminExportUrl: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return `${BASE}/admin/registrations/export${qs ? '?' + qs : ''}`;
  },
  adminExport: async (params = {}) => {
    const res = await request('/admin/registrations/export' + (Object.keys(params).length ? '?' + new URLSearchParams(Object.entries(params).filter(([,v]) => v)).toString() : ''), { raw: true });
    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'registrations.csv'; a.click();
    URL.revokeObjectURL(url);
  },
};
