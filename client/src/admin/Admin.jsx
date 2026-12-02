import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api, auth, DEMO, SITE_TARGET, SITE_URL } from '../api.js';
import Icon from '../icons.jsx';
import LanternNav, { LanternLamp } from '../Lantern.jsx';
import { Toast } from './Fields.jsx';
import { AccountPage, Dashboard, MessagesPage, ResourcePage, SettingsPage } from './Pages.jsx';
import './admin.css';

const NAV = [
  { key: 'dashboard', label: 'Overview', icon: 'grid' },
  { key: 'settings', label: 'Profile & site', icon: 'user' },
  { key: 'sections', label: 'Menu & sections', icon: 'layers' },
  { key: 'experiences', label: 'Experience', icon: 'briefcase' },
  { key: 'projects', label: 'Projects', icon: 'box' },
  { key: 'skills', label: 'Skills', icon: 'tools' },
  { key: 'services', label: 'What I do', icon: 'spark' },
  { key: 'education', label: 'Education', icon: 'book' },
  { key: 'learning', label: 'Learning', icon: 'compass' },
  { key: 'messages', label: 'Letters', icon: 'mail' },
  { key: 'account', label: 'Account', icon: 'key' },
];

function useWide() {
  const q = '(min-width: 900px)';
  const [w, setW] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setW(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return w;
}

function Login({ onIn }) {
  const [v, setV] = useState(DEMO ? { email: 'demo@lantern.dev', password: 'preview' } : { email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await api('/api/auth/login', { method: 'POST', body: v });
      auth.token = r.token;
      onIn(r.admin);
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="login">
      <div className="login-glow" aria-hidden="true" />
      <form className="login-card" onSubmit={submit}>
        <div className="login-lamp"><LanternLamp /></div>
        <h1>Light the lamp</h1>
        <p>Sign in to manage your site.</p>
        {DEMO ? <p className="demo-note">Preview: just press Sign in. Changes are saved in this browser only.</p> : null}
        <label>
          <span>Email</span>
          <input type="email" autoComplete="username" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
        </label>
        <label>
          <span>Password</span>
          <input type="password" autoComplete="current-password" required value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} />
        </label>
        {err ? <p className="login-err" role="alert">{err}</p> : null}
        <button className="abtn abtn-brass wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="login-back" href={SITE_URL}>← Back to the site</a>
      </form>
    </div>
  );
}

export default function Admin() {
  const [admin, setAdmin] = useState(undefined);
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState(null);
  const timer = useRef();
  const wide = useWide();
  const nav = useNavigate();
  const loc = useLocation();
  const page = loc.pathname.replace(/^\/admin\/?/, '').split('/')[0] || 'dashboard';

  const notify = useCallback((msg, type) => {
    clearTimeout(timer.current);
    setToast({ msg, type });
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    document.title = 'Admin · Lantern';
    if (!auth.token) return setAdmin(null);
    api('/api/auth/me').then(setAdmin).catch(() => { auth.token = null; setAdmin(null); });
  }, []);

  useEffect(() => {
    if (!admin) return;
    api('/api/admin/stats').then((s) => setUnread(s.unread)).catch((e) => {
      if (e.status === 401) { auth.token = null; setAdmin(null); }
    });
  }, [admin]);

  if (admin === undefined) return <div className="login"><div className="login-lamp"><LanternLamp /></div></div>;
  if (!admin) return <Login onIn={setAdmin} />;

  const items = NAV.map((n) => (n.key === 'messages' && unread ? { ...n, badge: unread } : n));
  const logout = () => { auth.token = null; setAdmin(null); nav('/admin'); };

  return (
    <div className="admin">
      <aside className="aside">
        <div className="aside-brand">
          <span className="brand-mono">{(admin.name || 'A').split(' ').filter((w) => !/^md\.?$/i.test(w)).map((w) => w[0]).slice(0, 2).join('')}</span>
          <div>
            <strong>Lantern</strong>
            <small>Admin</small>
          </div>
          <a className="icon-btn aside-site" href={SITE_URL} target={SITE_TARGET} rel="noreferrer" aria-label="View site" title="View site"><Icon name="external" size={16} /></a>
          <button className="icon-btn" onClick={logout} aria-label="Sign out" title="Sign out"><Icon name="logout" size={16} /></button>
        </div>
        <LanternNav
          items={items}
          active={page}
          onSelect={(k) => nav(k === 'dashboard' ? '/admin' : `/admin/${k}`)}
          orientation={wide ? 'vertical' : 'horizontal'}
          label="Admin"
          hrefPrefix="/admin/"
        />
      </aside>
      <main className="amain">
        {DEMO ? (
          <p className="demo-bar">
            Preview mode: your edits are saved in this browser only.
            <button className="abtn abtn-quiet" onClick={async () => { (await import('../demo.js')).resetDemo(); location.reload(); }}>Reset content</button>
          </p>
        ) : null}
        <Routes>
          <Route index element={<Dashboard notify={notify} admin={admin} />} />
          <Route path="settings" element={<SettingsPage notify={notify} />} />
          <Route path="messages" element={<MessagesPage notify={notify} onUnread={setUnread} />} />
          <Route path="account" element={<AccountPage notify={notify} admin={admin} setAdmin={setAdmin} />} />
          {['sections', 'experiences', 'projects', 'skills', 'services', 'education', 'learning'].map((r) => (
            <Route key={r} path={r} element={<ResourcePage key={r} resource={r} notify={notify} />} />
          ))}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
      <Toast toast={toast} />
    </div>
  );
}
