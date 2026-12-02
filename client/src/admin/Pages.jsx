import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, SITE_TARGET, SITE_URL } from '../api.js';
import Icon from '../icons.jsx';
import { Field } from './Fields.jsx';
import { RESOURCES, SETTINGS_GROUPS } from './schemas.js';

const fmtDate = (d) => new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function PageHead({ title, intro, children }) {
  return (
    <header className="apage-head">
      <div>
        <h1>{title}</h1>
        {intro ? <p>{intro}</p> : null}
      </div>
      {children ? <div className="apage-actions">{children}</div> : null}
    </header>
  );
}

/* ---------------- dashboard ---------------- */
export function Dashboard({ notify, admin }) {
  const [stats, setStats] = useState(null);
  useEffect(() => { api('/api/admin/stats').then(setStats).catch((e) => notify(e.message, 'error')); }, []);
  const tiles = stats
    ? [
        ['briefcase', 'Roles', stats.experiences, 'experiences'],
        ['box', 'Projects', stats.projects, 'projects'],
        ['tools', 'Skill groups', stats.skills, 'skills'],
        ['mail', 'Unread letters', stats.unread, 'messages'],
      ]
    : [];
  return (
    <>
      <PageHead title={`Good to see you, ${(admin?.name || '').replace(/^md\.?\s*/i, '').split(' ')[0] || 'friend'}.`} intro="Everything on your site is edited from here.">
        <a className="abtn" href={SITE_URL} target={SITE_TARGET} rel="noreferrer"><Icon name="external" size={15} /> View site</a>
      </PageHead>
      <div className="tiles">
        {tiles.map(([icon, label, n, to]) => (
          <Link key={label} to={`/admin/${to}`} className="tile">
            <Icon name={icon} size={20} />
            <strong>{n}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <section className="apanel">
        <h2>Latest letters</h2>
        {!stats ? <p className="muted">Loading…</p> : stats.latest.length === 0 ? (
          <p className="muted">No messages yet. They arrive here when someone uses the contact form.</p>
        ) : (
          <ul className="mini-list">
            {stats.latest.map((m) => (
              <li key={m.id}>
                {!m.isRead ? <span className="unread-dot" /> : <span className="read-dot" />}
                <Link to="/admin/messages"><strong>{m.name}</strong> — {m.subject || m.body.slice(0, 60)}</Link>
                <time>{fmtDate(m.createdAt)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="apanel quick">
        <h2>Quick edits</h2>
        <div className="quick-grid">
          <Link to="/admin/settings"><Icon name="user" /> Profile, hero & contact</Link>
          <Link to="/admin/sections"><Icon name="layers" /> Menu & sections</Link>
          <Link to="/admin/projects"><Icon name="box" /> Add a project</Link>
          <Link to="/admin/experiences"><Icon name="briefcase" /> Add a role</Link>
        </div>
      </section>
    </>
  );
}

/* ---------------- settings ---------------- */
export function SettingsPage({ notify }) {
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api('/api/admin/settings').then(setValues).catch((e) => notify(e.message, 'error')); }, []);
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      setValues(await api('/api/admin/settings', { method: 'PUT', body: values }));
      notify('Profile saved');
    } catch (x) {
      notify(x.message, 'error');
    } finally {
      setSaving(false);
    }
  };
  if (!values) return <p className="muted">Loading…</p>;
  return (
    <form onSubmit={save}>
      <PageHead title="Profile & site" intro="Your name, hero, about text, contact details and links.">
        <button className="abtn abtn-brass" disabled={saving}><Icon name="check" size={15} /> {saving ? 'Saving…' : 'Save changes'}</button>
      </PageHead>
      {SETTINGS_GROUPS.map((g) => (
        <section key={g.title} className="apanel">
          <h2>{g.title}</h2>
          {g.note ? <p className="group-note">{g.note}</p> : null}
          <div className="form-grid">
            {g.fields.map((f) => (
              <Field key={f.name} f={f} value={values[f.name]} onChange={(v) => setValues({ ...values, [f.name]: v })} />
            ))}
          </div>
        </section>
      ))}
      <div className="sticky-save">
        <button className="abtn abtn-brass" disabled={saving}><Icon name="check" size={15} /> {saving ? 'Saving…' : 'Save changes'}</button>
      </div>
    </form>
  );
}

/* ---------------- generic list resource ---------------- */
function ConfirmButton({ onConfirm, label = 'Delete' }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      className={`icon-btn ${armed ? 'danger armed' : ''}`}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      aria-label={armed ? `Confirm ${label.toLowerCase()}` : label}
      title={armed ? 'Click again to confirm' : label}
    >
      {armed ? <span className="armed-text">Sure?</span> : <Icon name="trash" size={16} />}
    </button>
  );
}

function Editor({ schema, item, onClose, onSaved, notify, resource }) {
  const [v, setV] = useState(() => ({ ...(schema.defaults || {}), ...item }));
  const [saving, setSaving] = useState(false);
  const isNew = !item.id;
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await api(`/api/admin/${resource}${isNew ? '' : `/${item.id}`}`, { method: isNew ? 'POST' : 'PUT', body: v });
      onSaved(saved, isNew);
      notify(isNew ? `New ${schema.singular} added` : 'Saved');
    } catch (x) {
      notify(x.message, 'error');
    } finally {
      setSaving(false);
    }
  };
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <div className="drawer-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="drawer" onSubmit={save}>
        <header>
          <h2>{isNew ? `New ${schema.singular}` : `Edit ${schema.singular}`}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </header>
        <div className="drawer-body form-grid">
          {schema.fields.map((f) => (
            <Field key={f.name} f={f} value={v[f.name]} onChange={(x) => setV({ ...v, [f.name]: x })} />
          ))}
        </div>
        <footer>
          <button type="button" className="abtn" onClick={onClose}>Cancel</button>
          <button className="abtn abtn-brass" disabled={saving}><Icon name="check" size={15} /> {saving ? 'Saving…' : 'Save'}</button>
        </footer>
      </form>
    </div>
  );
}

export function ResourcePage({ resource, notify }) {
  const schema = RESOURCES[resource];
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null);
  const vf = schema.visibleField || 'visible';

  useEffect(() => {
    setRows(null);
    api(`/api/admin/${resource}`).then(setRows).catch((e) => notify(e.message, 'error'));
  }, [resource]);

  const move = async (i, dir) => {
    const next = [...rows];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    try {
      setRows(await api(`/api/admin/${resource}/reorder`, { method: 'PUT', body: { ids: next.map((r) => r.id) } }));
    } catch (e) { notify(e.message, 'error'); }
  };
  const toggle = async (row) => {
    try {
      const saved = await api(`/api/admin/${resource}/${row.id}`, { method: 'PUT', body: { [vf]: !row[vf] } });
      setRows(rows.map((r) => (r.id === row.id ? saved : r)));
      notify(saved[vf] ? 'Now shown on the site' : 'Hidden from the site');
    } catch (e) { notify(e.message, 'error'); }
  };
  const remove = async (row) => {
    try {
      await api(`/api/admin/${resource}/${row.id}`, { method: 'DELETE' });
      setRows(rows.filter((r) => r.id !== row.id));
      notify('Deleted');
    } catch (e) { notify(e.message, 'error'); }
  };

  return (
    <>
      <PageHead title={schema.title} intro={schema.intro}>
        {schema.canCreate !== false ? (
          <button className="abtn abtn-brass" onClick={() => setEditing({})}><Icon name="plus" size={15} /> Add {schema.singular}</button>
        ) : null}
      </PageHead>
      <section className="apanel flush">
        {!rows ? <p className="muted pad">Loading…</p> : rows.length === 0 ? (
          <p className="muted pad">Nothing here yet.</p>
        ) : (
          <ul className="rows">
            {rows.map((r, i) => {
              const d = schema.row(r);
              return (
                <li key={r.id} className={r[vf] === false ? 'is-hidden' : ''}>
                  <div className="row-order">
                    <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><Icon name="up" size={15} /></button>
                    <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down"><Icon name="down" size={15} /></button>
                  </div>
                  {d.image ? <img className="row-thumb" src={d.image} alt="" /> : d.icon ? <span className="row-icon"><Icon name={d.icon} /></span> : null}
                  <button className="row-main" onClick={() => setEditing(r)}>
                    <strong>{d.title}{d.badge ? <em className="row-badge">{d.badge}</em> : null}</strong>
                    <span>{d.sub}</span>
                  </button>
                  <div className="row-actions">
                    <button className="icon-btn" onClick={() => toggle(r)} aria-label={r[vf] ? 'Hide' : 'Show'} title={r[vf] ? 'Shown: click to hide' : 'Hidden: click to show'}>
                      <Icon name={r[vf] ? 'eye' : 'eyeOff'} size={16} />
                    </button>
                    <button className="icon-btn" onClick={() => setEditing(r)} aria-label="Edit"><Icon name="edit" size={16} /></button>
                    {schema.canCreate !== false ? <ConfirmButton onConfirm={() => remove(r)} /> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      {editing ? (
        <Editor
          schema={schema}
          resource={resource}
          item={editing}
          notify={notify}
          onClose={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setRows(isNew ? [...rows, saved] : rows.map((r) => (r.id === saved.id ? saved : r)));
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}

/* ---------------- messages ---------------- */
export function MessagesPage({ notify, onUnread }) {
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(null);
  const load = () => api('/api/admin/messages').then((r) => { setRows(r); onUnread(r.filter((m) => !m.isRead).length); });
  useEffect(() => { load().catch((e) => notify(e.message, 'error')); }, []);

  const expand = async (m) => {
    setOpen(open === m.id ? null : m.id);
    if (!m.isRead) {
      await api(`/api/admin/messages/${m.id}`, { method: 'PUT', body: { isRead: true } });
      const next = rows.map((r) => (r.id === m.id ? { ...r, isRead: true } : r));
      setRows(next);
      onUnread(next.filter((x) => !x.isRead).length);
    }
  };
  const markUnread = async (m) => {
    await api(`/api/admin/messages/${m.id}`, { method: 'PUT', body: { isRead: false } });
    const next = rows.map((r) => (r.id === m.id ? { ...r, isRead: false } : r));
    setRows(next);
    onUnread(next.filter((x) => !x.isRead).length);
  };
  const remove = async (m) => {
    await api(`/api/admin/messages/${m.id}`, { method: 'DELETE' });
    const next = rows.filter((r) => r.id !== m.id);
    setRows(next);
    onUnread(next.filter((x) => !x.isRead).length);
    notify('Message deleted');
  };

  return (
    <>
      <PageHead title="Letters" intro="Messages sent through the contact form." />
      <section className="apanel flush">
        {!rows ? <p className="muted pad">Loading…</p> : rows.length === 0 ? (
          <p className="muted pad">Your inbox is empty.</p>
        ) : (
          <ul className="letters">
            {rows.map((m) => (
              <li key={m.id} className={`${m.isRead ? '' : 'is-unread'} ${open === m.id ? 'is-open' : ''}`}>
                <button className="letter-row" onClick={() => expand(m)} aria-expanded={open === m.id}>
                  <span className={m.isRead ? 'read-dot' : 'unread-dot'} />
                  <strong>{m.name}</strong>
                  <span className="letter-subj">{m.subject || m.body.slice(0, 80)}</span>
                  <time>{fmtDate(m.createdAt)}</time>
                </button>
                {open === m.id ? (
                  <div className="letter-open">
                    <p className="letter-from">From <a href={`mailto:${m.email}`}>{m.email}</a></p>
                    <p className="letter-text">{m.body}</p>
                    <div className="letter-actions">
                      <a className="abtn abtn-brass" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'your message'))}`}><Icon name="mail" size={15} /> Reply</a>
                      <button className="abtn" onClick={() => markUnread(m)}>Mark unread</button>
                      <ConfirmButton onConfirm={() => remove(m)} />
                    </div>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

/* ---------------- account ---------------- */
export function AccountPage({ notify, admin, setAdmin }) {
  const [v, setV] = useState({ name: admin?.name || '', email: admin?.email || '', currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const a = await api('/api/auth/account', { method: 'PUT', body: v });
      setAdmin(a);
      setV({ ...v, currentPassword: '', newPassword: '' });
      notify('Account updated');
    } catch (x) { notify(x.message, 'error'); } finally { setSaving(false); }
  };
  const fields = [
    { name: 'name', label: 'Name', half: true },
    { name: 'email', label: 'Login email', half: true },
  ];
  return (
    <form onSubmit={save}>
      <PageHead title="Account" intro="Your admin login." />
      <section className="apanel">
        <h2>Details</h2>
        <div className="form-grid">
          {fields.map((f) => <Field key={f.name} f={f} value={v[f.name]} onChange={(x) => setV({ ...v, [f.name]: x })} />)}
        </div>
      </section>
      <section className="apanel">
        <h2>Password</h2>
        <div className="form-grid">
          <div className="field half">
            <label htmlFor="cur">Current password <b>*</b></label>
            <input id="cur" type="password" autoComplete="current-password" required value={v.currentPassword} onChange={(e) => setV({ ...v, currentPassword: e.target.value })} />
            <small>Needed to save any change here.</small>
          </div>
          <div className="field half">
            <label htmlFor="new">New password</label>
            <input id="new" type="password" autoComplete="new-password" minLength={8} value={v.newPassword} onChange={(e) => setV({ ...v, newPassword: e.target.value })} />
            <small>At least 8 characters. Leave empty to keep the current one.</small>
          </div>
        </div>
      </section>
      <div className="sticky-save">
        <button className="abtn abtn-brass" disabled={saving}><Icon name="check" size={15} /> {saving ? 'Saving…' : 'Save account'}</button>
      </div>
    </form>
  );
}
