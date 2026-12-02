// Preview mode: the same API, answered inside the browser from a local copy of the content.
// Built only with `npm run build:demo`; the real build talks to the NestJS server.
import seed from './demo-data.json';

const KEY = 'lantern_demo_db_v3';
const DEFAULT_LOGIN = { email: 'nurbd830@gmail.com', password: 'Lantern@2026' };
const LIST = ['sections', 'experiences', 'projects', 'skills', 'services', 'education', 'learning'];
let mem = null;

function load() {
  if (mem) return mem;
  try { mem = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!mem) mem = structuredClone(seed);
  mem.messages ??= [];
  return mem;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {
    throw Object.assign(new Error('Browser storage is full. Try a smaller image.'), { status: 413 });
  }
}
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const order = (a) => [...a].sort((x, y) => (x.sortOrder ?? 0) - (y.sortOrder ?? 0) || x.id - y.id);
const visible = (a, f = 'visible') => order(a).filter((x) => x[f] !== false);
const clean = (body) => {
  const out = { ...body };
  delete out.id;
  for (const [k, v] of Object.entries(out)) {
    if (Array.isArray(v)) out[k] = v.map((s) => String(s).trim()).filter(Boolean);
  }
  return out;
};

export function resetDemo() {
  const keep = { login: load().login, adminName: load().adminName, admin: load().admin };
  mem = { ...structuredClone(seed), ...keep };
  save();
}

export async function demoApi(path, { method = 'GET', body, form } = {}) {
  await new Promise((r) => setTimeout(r, 120));
  const db = load();
  const parts = path.replace(/^\/api\//, '').split('/');

  // ---- public ----
  if (path === '/api/site') {
    return {
      settings: db.settings,
      sections: visible(db.sections, 'enabled'),
      experiences: visible(db.experiences), projects: visible(db.projects), skills: visible(db.skills),
      services: visible(db.services), education: visible(db.education), learning: visible(db.learning),
    };
  }
  if (path === '/api/contact') {
    if (!body?.name || !body?.body || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body?.email || '')) fail(400, 'Please add your name, a valid email and a message.');
    db.messages.unshift({ id: Date.now(), name: body.name, email: body.email, subject: body.subject, body: body.body, isRead: false, createdAt: new Date().toISOString() });
    save();
    return { ok: true };
  }

  // ---- auth ----
  if (parts[0] === 'auth') {
    if (parts[1] === 'login') {
      // Preview login. This only guards the preview: edits never leave the visitor's browser.
      const cred = db.login ?? DEFAULT_LOGIN;
      if (String(body?.email).trim().toLowerCase() !== cred.email || body?.password !== cred.password) {
        fail(401, 'Wrong email or password');
      }
      db.admin = { id: 1, email: cred.email, name: db.adminName || db.settings.name };
      save();
      return { token: 'demo', admin: db.admin };
    }
    if (parts[1] === 'me') return db.admin ?? fail(401, 'Unauthorized');
    if (parts[1] === 'account') {
      const cred = db.login ?? DEFAULT_LOGIN;
      if (body?.currentPassword !== cred.password) fail(400, 'Current password is not correct');
      if (body.newPassword && String(body.newPassword).length < 8) fail(400, 'New password needs at least 8 characters');
      const email = String(body.email || cred.email).trim().toLowerCase();
      db.login = { email, password: body.newPassword || cred.password };
      db.adminName = body.name || db.admin?.name;
      db.admin = { id: 1, email, name: db.adminName };
      save();
      return db.admin;
    }
  }

  // ---- admin ----
  if (parts[0] !== 'admin') fail(404, 'Not found');
  const [, res, id] = parts;
  if (res === 'stats') {
    return {
      experiences: db.experiences.length, projects: db.projects.length, skills: db.skills.length, services: db.services.length,
      messages: db.messages.length, unread: db.messages.filter((m) => !m.isRead).length, latest: db.messages.slice(0, 5),
    };
  }
  if (res === 'settings') {
    if (method === 'PUT') { db.settings = { ...db.settings, ...body }; save(); }
    return db.settings;
  }
  if (res === 'upload') {
    const file = form.get('file');
    if (file.size > 1.5 * 1024 * 1024) fail(413, 'In the preview, images must be under 1.5 MB.');
    return { url: await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); }) };
  }
  if (res === 'messages') {
    const m = db.messages.find((x) => x.id === Number(id));
    if (method === 'GET') return db.messages;
    if (method === 'PUT' && m) { m.isRead = !!body.isRead; save(); return m; }
    if (method === 'DELETE') { db.messages = db.messages.filter((x) => x.id !== Number(id)); save(); return { ok: true }; }
  }
  if (LIST.includes(res)) {
    const rows = db[res];
    if (method === 'GET') return order(rows);
    if (method === 'PUT' && id === 'reorder') {
      body.ids.forEach((rid, i) => { const r = rows.find((x) => x.id === rid); if (r) r.sortOrder = i + 1; });
      save();
      return order(rows);
    }
    if (method === 'POST') {
      const row = { id: Math.max(0, ...rows.map((r) => r.id)) + 1, sortOrder: rows.length + 1, ...clean(body) };
      rows.push(row);
      save();
      return row;
    }
    const row = rows.find((x) => x.id === Number(id)) ?? fail(404, 'Not found');
    if (method === 'PUT') { Object.assign(row, clean(body)); save(); return row; }
    if (method === 'DELETE') { db[res] = rows.filter((x) => x !== row); save(); return { ok: true }; }
  }
  fail(404, 'Not found');
}
