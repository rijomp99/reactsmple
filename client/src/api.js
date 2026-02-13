const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export const auth = {
  login: (username, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

export const bills = {
  list: () => request('/bills'),
  get: (id) => request('/bills/' + id),
  create: (body) => request('/bills', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request('/bills/' + id, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request('/bills/' + id, { method: 'DELETE' }),
};
