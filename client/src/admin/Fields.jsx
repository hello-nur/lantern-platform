import { useState } from 'react';
import { upload } from '../api.js';
import Icon, { ICON_NAMES } from '../icons.jsx';

function UploadField({ value, onChange, accept, preview }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      const { url } = await upload(file);
      onChange(url);
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="upload">
      {preview && value ? <img className="upload-preview" src={value} alt="" /> : null}
      <div className="upload-row">
        <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Paste a URL or upload" />
        <label className="abtn abtn-quiet">
          <Icon name="upload" size={15} /> {busy ? 'Uploading…' : 'Upload'}
          <input type="file" accept={accept} onChange={pick} hidden />
        </label>
        {value ? (
          <button type="button" className="abtn abtn-quiet" onClick={() => onChange('')} aria-label="Remove">
            <Icon name="close" size={15} />
          </button>
        ) : null}
      </div>
      {err ? <p className="field-err">{err}</p> : null}
    </div>
  );
}

export function Field({ f, value, onChange }) {
  const id = `f-${f.name}`;
  let input;
  switch (f.type) {
    case 'textarea':
      input = <textarea id={id} rows={f.rows ?? 4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} />;
      break;
    case 'list':
      input = (
        <textarea
          id={id}
          rows={f.rows ?? 5}
          value={Array.isArray(value) ? value.join('\n') : value ?? ''}
          onChange={(e) => onChange(e.target.value.split('\n'))}
          placeholder={f.placeholder}
        />
      );
      break;
    case 'bool':
      return (
        <label className={`switch ${f.half ? 'half' : ''}`}>
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span className="switch-track"><span /></span>
          <span>{f.label}</span>
        </label>
      );
    case 'image':
      input = <UploadField value={value} onChange={onChange} accept="image/*" preview />;
      break;
    case 'file':
      input = <UploadField value={value} onChange={onChange} accept="application/pdf,image/*" />;
      break;
    case 'icon':
      input = (
        <div className="icon-pick" role="radiogroup" aria-label={f.label}>
          {ICON_NAMES.filter((n) => !['plus', 'edit', 'trash', 'up', 'down', 'close', 'menu', 'check', 'logout', 'upload', 'eyeOff', 'arrow', 'external'].includes(n)).map((n) => (
            <button type="button" key={n} role="radio" aria-checked={value === n} className={value === n ? 'on' : ''} onClick={() => onChange(n)} title={n}>
              <Icon name={n} size={18} />
            </button>
          ))}
        </div>
      );
      break;
    default:
      input = <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} required={f.required} />;
  }
  return (
    <div className={`field ${f.half ? 'half' : ''}`}>
      <label htmlFor={id}>
        {f.label}
        {f.required ? <b aria-hidden="true"> *</b> : null}
      </label>
      {input}
      {f.hint ? <small>{f.hint}</small> : null}
    </div>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type || ''}`} role="status">
      <Icon name={toast.type === 'error' ? 'close' : 'check'} size={16} /> {toast.msg}
    </div>
  );
}
