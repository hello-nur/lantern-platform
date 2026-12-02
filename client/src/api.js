const TOKEN_KEY = 'lantern_admin_token';

export const auth = {
  get token() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set token(v) {
    try { v ? localStorage.setItem(TOKEN_KEY, v) : localStorage.removeItem(TOKEN_KEY); } catch {}
  },
};

export const DEMO = import.meta.env.VITE_DEMO === '1';
export const SITE_URL = DEMO ? '#home' : '/';
export const SITE_TARGET = DEMO ? undefined : '_blank';

export async function api(path, opts = {}) {
  if (DEMO) return (await import('./demo.js')).demoApi(path, opts);
  const { method = 'GET', body, form } = opts;
  const headers = {};
  if (auth.token) headers.Authorization = `Bearer ${auth.token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(path, {
    method,
    headers,
    body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    const err = new Error(msg || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function upload(file) {
  const form = new FormData();
  form.append('file', file);
  return api('/api/admin/upload', { method: 'POST', form });
}
