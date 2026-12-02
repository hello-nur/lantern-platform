import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import Icon from '../icons.jsx';
import LanternNav, { LanternLamp } from '../Lantern.jsx';
import './site.css';

// Fixed wording on the site, each editable in Admin → Profile & site → Buttons & labels.
const TEXT_DEFAULTS = {
  ctaPrimary: 'See my work',
  ctaSecondary: 'Write to me',
  resumeLabel: 'Résumé',
  statYearsLabel: 'Years building',
  statTeamsLabel: 'Teams',
  statProjectsLabel: 'Projects',
  aboutCardTitle: 'Particulars',
  contactButton: 'Seal & send',
  contactSuccess: 'Your letter is on its way. I will reply soon.',
};
const t = (s, key) => (s[key] && String(s[key]).trim()) || TEXT_DEFAULTS[key];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const roman = (i) => ROMAN[i] ?? String(i + 1);
const pad = (n) => String(n).padStart(2, '0');

function useIsDesktop() {
  const q = '(min-width: 960px)';
  const [d, setD] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setD(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return d;
}

/** Fade-and-rise on first view. */
function useReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.is-in)');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -8% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dep]);
}

function Ornament() {
  return (
    <div className="ornament" aria-hidden="true">
      <span />
      <svg viewBox="0 0 40 12"><path d="M20 1 23 6 20 11 17 6z M2 6h12 M26 6h12" /></svg>
      <span />
    </div>
  );
}

function SectionHead({ index, section, fallback }) {
  return (
    <header className="sec-head reveal">
      <p className="sec-kicker">
        <span>§ {roman(index)}</span>
        <span className="sec-kicker-rule" />
        <span>{section.label}</span>
      </p>
      <h2 className="sec-title">{section.heading || fallback || section.label}</h2>
      {section.intro ? <p className="sec-intro">{section.intro}</p> : null}
    </header>
  );
}

function Seal({ text, avatar, monogram }) {
  const id = 'sealpath';
  const ring = `${text} · `.repeat(2);
  return (
    <div className="seal reveal" aria-hidden="true">
      <svg className="seal-ring" viewBox="0 0 300 300">
        <defs>
          <path id={id} d="M150,150 m-118,0 a118,118 0 1,1 236,0 a118,118 0 1,1 -236,0" />
        </defs>
        <circle cx="150" cy="150" r="143" className="seal-line" />
        <circle cx="150" cy="150" r="96" className="seal-line" />
        <text className="seal-text">
          <textPath href={`#${id}`} textLength="740">{ring.toUpperCase()}</textPath>
        </text>
      </svg>
      <div className="seal-core">
        {avatar ? <img src={avatar} alt="" /> : <span className="seal-mono">{monogram}</span>}
      </div>
    </div>
  );
}

function Hero({ s, stats }) {
  const [first, ...rest] = (s.name || 'Your Name').split(' ');
  const last = rest.pop() ?? '';
  return (
    <div className="hero">
      <div className="hero-copy">
        <p className="hero-kicker reveal">
          <span className="pulse" /> {s.availability || 'Available for work'}
        </p>
        <h1 className="hero-name reveal">
          <span>{[first, ...rest].join(' ')}</span>
          <em>{last}</em>
        </h1>
        <p className="hero-role reveal">
          {s.role}
          {s.tagline ? <span> — {s.tagline}</span> : null}
        </p>
        <p className="hero-intro reveal">{s.heroIntro}</p>
        <div className="hero-actions reveal">
          <a className="btn btn-brass" href="#projects" data-jump="projects">
            {t(s, 'ctaPrimary')} <Icon name="arrow" size={16} />
          </a>
          <a className="btn btn-ghost" href="#contact" data-jump="contact">{t(s, 'ctaSecondary')}</a>
          {s.resumeUrl ? (
            <a className="btn btn-link" href={s.resumeUrl} target="_blank" rel="noreferrer">
              <Icon name="file" size={16} /> {t(s, 'resumeLabel')}
            </a>
          ) : null}
        </div>
        <dl className="hero-stats reveal">
          {stats.map(([k, v]) => (
            <div key={k}>
              <dt>{v}</dt>
              <dd>{k}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Seal
        text={s.sealText || [s.role, ...(s.tagline || '').split('·')].map((x) => x?.trim()).filter(Boolean).join(' · ')}
        avatar={s.avatar}
        monogram={s.monogram || (s.name || 'N A').split(' ').map((w) => w[0]).slice(-2).join('')}
      />
      {s.heroQuote ? <p className="hero-quote reveal">“{s.heroQuote}”</p> : null}
    </div>
  );
}

function About({ s }) {
  const paras = (s.about || '').split(/\n\s*\n/).filter(Boolean);
  const facts = [
    ['pin', 'Based in', s.location],
    ['mail', 'Email', s.email, s.email && `mailto:${s.email}`],
    ['phone', 'Phone', s.phone, s.phone && `tel:${s.phone.replace(/[^+\d]/g, '')}`],
    ['globe', 'Website', s.website?.replace(/^https?:\/\//, ''), s.website],
    ['flag', 'Nationality', s.nationality],
    ['calendar', 'Born', s.dateOfBirth],
    ['heart', 'Marital status', s.maritalStatus],
  ].filter((f) => f[2]);
  return (
    <div className="about">
      <div className="about-text reveal">
        {paras.map((p, i) => (
          <p key={i} className={i === 0 ? 'dropcap' : ''}>{p}</p>
        ))}
      </div>
      <aside className="card particulars reveal">
        <h3>{t(s, 'aboutCardTitle')}</h3>
        <ul>
          {facts.map(([icon, k, v, href]) => (
            <li key={k}>
              <Icon name={icon} size={16} />
              <span className="k">{k}</span>
              {href ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{v}</a> : <span>{v}</span>}
            </li>
          ))}
        </ul>
        <div className="socials">
          {s.github ? <a href={s.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon name="github" /></a> : null}
          {s.linkedin ? <a href={s.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon name="linkedin" /></a> : null}
          {s.website ? <a href={s.website} target="_blank" rel="noreferrer" aria-label="Website"><Icon name="globe" /></a> : null}
        </div>
      </aside>
    </div>
  );
}

function Experience({ items }) {
  return (
    <ol className="ledger">
      {items.map((x) => (
        <li key={x.id} className={`ledger-row reveal ${x.current ? 'is-current' : ''}`}>
          <div className="ledger-date">
            <span>{x.startDate}</span>
            <span className="to">to</span>
            <span>{x.current ? 'Present' : x.endDate}</span>
          </div>
          <div className="ledger-node" aria-hidden="true" />
          <div className="ledger-body">
            <h3>
              {x.role}
              {x.current ? <span className="tag-current">Current</span> : null}
            </h3>
            <p className="ledger-co">
              <em>{x.company}</em>
              {[x.location, x.workMode].filter(Boolean).map((t) => <span key={t}> · {t}</span>)}
            </p>
            {x.highlights?.length ? (
              <ul className="fleurons">{x.highlights.map((h, i) => <li key={i}>{h}</li>)}</ul>
            ) : null}
            {x.tech?.length ? <p className="chips">{x.tech.map((t) => <span key={t}>{t}</span>)}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Projects({ items }) {
  return (
    <div className="plaques">
      {items.map((p, i) => (
        <article key={p.id} className={`plaque reveal ${p.featured ? 'is-featured' : ''}`}>
          {p.image ? <img className="plaque-img" src={p.image} alt="" loading="lazy" /> : null}
          <div className="plaque-inner">
            <p className="plaque-meta">
              <span>No. {pad(i + 1)}</span>
              {p.status ? <span className={`status status-${p.status.toLowerCase().replace(/\s+/g, '-')}`}>{p.status}</span> : null}
            </p>
            <h3>{p.title}</h3>
            {p.summary ? <p className="plaque-summary">{p.summary}</p> : null}
            {p.description ? <p className="plaque-desc">{p.description}</p> : null}
            {p.tech?.length ? <p className="chips">{p.tech.map((t) => <span key={t}>{t}</span>)}</p> : null}
            {p.liveUrl || p.repoUrl ? (
              <p className="plaque-links">
                {p.liveUrl ? <a href={p.liveUrl} target="_blank" rel="noreferrer"><Icon name="external" size={15} /> Visit</a> : null}
                {p.repoUrl ? <a href={p.repoUrl} target="_blank" rel="noreferrer"><Icon name="github" size={15} /> Code</a> : null}
              </p>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}

function Skills({ items }) {
  return (
    <div className="skills">
      {items.map((g) => (
        <div key={g.id} className={`skill-row reveal ${g.highlight ? 'is-major' : ''}`}>
          <h3>{g.name}</h3>
          <p>
            {(g.items || []).map((t, i, all) => (
              <span key={t}>
                <b>{t}{i < all.length - 1 ? <i aria-hidden="true">·</i> : null}</b>{' '}
              </span>
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}

function Services({ items }) {
  return (
    <ol className="services">
      {items.map((x, i) => (
        <li key={x.id} className="reveal">
          <span className="num">{roman(i)}</span>
          <div>
            <h3>{x.title}</h3>
            {x.description ? <p>{x.description}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Education({ items }) {
  return (
    <div className="diplomas">
      {items.map((e) => (
        <div key={e.id} className="diploma reveal">
          <p className="diploma-years">{[e.startYear, e.endYear].filter(Boolean).join(' — ')}</p>
          <h3>{e.degree}</h3>
          <p className="diploma-school">{e.institution}</p>
          {e.note ? <p className="diploma-note">{e.note}</p> : null}
        </div>
      ))}
    </div>
  );
}

function Learning({ items }) {
  return (
    <div className="learning">
      {items.map((x) => (
        <div key={x.id} className="learn reveal">
          <span className="learn-mark" aria-hidden="true" />
          <h3>{x.title}</h3>
          <p>{x.description}</p>
        </div>
      ))}
    </div>
  );
}

function Contact({ s }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', body: '', website: '' });
  const [state, setState] = useState({ status: 'idle', msg: '' });
  const first = (s.name || '').replace(/^md\.?\s*/i, '').split(' ')[0] || 'friend';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ status: 'sending', msg: '' });
    try {
      await api('/api/contact', { method: 'POST', body: form });
      setState({ status: 'sent', msg: t(s, 'contactSuccess') });
      setForm({ name: '', email: '', subject: '', body: '', website: '' });
    } catch (err) {
      setState({ status: 'error', msg: err.message });
    }
  };
  return (
    <div className="contact">
      <div className="contact-side reveal">
        {s.contactIntro ? <p className="contact-intro">{s.contactIntro}</p> : null}
        <ul className="contact-list">
          {s.email ? <li><Icon name="mail" size={17} /><a href={`mailto:${s.email}`}>{s.email}</a></li> : null}
          {s.phone ? <li><Icon name="phone" size={17} /><a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}>{s.phone}</a></li> : null}
          {s.location ? <li><Icon name="pin" size={17} /><span>{s.location}</span></li> : null}
          {s.linkedin ? <li><Icon name="linkedin" size={17} /><a href={s.linkedin} target="_blank" rel="noreferrer">{s.linkedin.replace(/^https?:\/\/(www\.)?/, '')}</a></li> : null}
          {s.github ? <li><Icon name="github" size={17} /><a href={s.github} target="_blank" rel="noreferrer">{s.github.replace(/^https?:\/\/(www\.)?/, '')}</a></li> : null}
        </ul>
      </div>
      <form className="letter reveal" onSubmit={submit}>
        <p className="letter-salute">{s.contactGreeting || `Dear ${first},`}</p>
        <div className="letter-grid">
          <label>
            <span>Your name</span>
            <input value={form.name} onChange={set('name')} required maxLength={120} autoComplete="name" />
          </label>
          <label>
            <span>Your email</span>
            <input type="email" value={form.email} onChange={set('email')} required maxLength={190} autoComplete="email" />
          </label>
          <label className="wide">
            <span>Subject</span>
            <input value={form.subject} onChange={set('subject')} maxLength={200} />
          </label>
          <label className="wide">
            <span>Message</span>
            <textarea rows={5} value={form.body} onChange={set('body')} required maxLength={5000} />
          </label>
          <label className="hp" aria-hidden="true">
            Website <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
          </label>
        </div>
        <div className="letter-foot">
          <p className={`letter-status ${state.status}`} role="status">{state.msg}</p>
          <button className="btn btn-seal" disabled={state.status === 'sending'}>
            <span className="wax" aria-hidden="true">{(s.monogram || 'N').slice(0, 1)}</span>
            {state.status === 'sending' ? 'Sending…' : t(s, 'contactButton')}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Site() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState('home');
  const desktop = useIsDesktop();
  const lock = useRef(0);

  useEffect(() => {
    const load = () => api('/api/site').then(setData).catch((e) => setError(e.message));
    load();
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', load);
    let bc;
    try { bc = new BroadcastChannel('lantern'); bc.onmessage = load; } catch {}
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', load);
      bc?.close();
    };
  }, []);

  const s = data?.settings ?? {};
  useEffect(() => {
    if (!data) return;
    document.title = s.siteTitle || s.name || 'Portfolio';
    const meta = document.querySelector('meta[name="description"]');
    if (meta && s.metaDescription) meta.setAttribute('content', s.metaDescription);
  }, [data]);

  const sections = useMemo(() => {
    if (!data) return [];
    const has = {
      experience: data.experiences.length, projects: data.projects.length, skills: data.skills.length,
      services: data.services.length, education: data.education.length, learning: data.learning.length,
    };
    return data.sections.filter((x) => has[x.key] === undefined || has[x.key] > 0);
  }, [data]);

  useReveal(sections.length);

  // Scroll-spy: the lantern follows whichever section owns the middle of the screen.
  useEffect(() => {
    if (!sections.length) return;
    const onScroll = () => {
      if (Date.now() < lock.current) return;
      const line = window.innerHeight * 0.38;
      let cur = sections[0].key;
      for (const sec of sections) {
        const el = document.getElementById(sec.key);
        if (el && el.getBoundingClientRect().top <= line) cur = sec.key;
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = sections.at(-1).key;
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);

  const go = (key) => {
    setActive(key);
    lock.current = Date.now() + 900;
    const el = document.getElementById(key);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - (desktop ? 24 : 12);
      window.scrollTo({ top: key === 'home' ? 0 : top, behavior: 'smooth' });
    }
    history.replaceState(null, '', key === 'home' ? location.pathname : `#${key}`);
  };

  // Open straight at a section when the link has one, e.g. /#projects.
  useEffect(() => {
    const k = decodeURIComponent(location.hash.slice(1));
    if (k && sections.some((x) => x.key === k)) setTimeout(() => go(k), 60);
  }, [sections.length]);

  // Buttons inside the page ("See my work") use the same smooth jump.
  useEffect(() => {
    const f = (e) => {
      const a = e.target.closest('[data-jump]');
      if (a) { e.preventDefault(); go(a.dataset.jump); }
    };
    document.addEventListener('click', f);
    return () => document.removeEventListener('click', f);
  });

  if (error) return <div className="boot"><p>Could not load the site: {error}</p></div>;
  if (!data) return <div className="boot"><LanternLamp className="boot-lamp" /><p>Lighting the lamp…</p></div>;

  const stats = [
    [t(s, 'statYearsLabel'), s.yearsExperience || `${data.experiences.length}+`],
    [t(s, 'statTeamsLabel'), s.statTeams || pad(data.experiences.length)],
    [t(s, 'statProjectsLabel'), s.statProjects || pad(data.projects.length)],
  ];

  const body = {
    home: () => <Hero s={s} stats={stats} />,
    about: () => <About s={s} />,
    experience: () => <Experience items={data.experiences} />,
    projects: () => <Projects items={data.projects} />,
    skills: () => <Skills items={data.skills} />,
    services: () => <Services items={data.services} />,
    education: () => <Education items={data.education} />,
    learning: () => <Learning items={data.learning} />,
    contact: () => <Contact s={s} />,
  };

  return (
    <div className="site">
      <div className="grain" aria-hidden="true" />
      <aside className="rail">
        <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); go('home'); }}>
          <span className="brand-mono">{s.monogram || 'NA'}</span>
          <span className="brand-text">
            <strong>{s.name}</strong>
            <small>{s.role}</small>
          </span>
        </a>
        <LanternNav
          items={sections}
          active={active}
          onSelect={go}
          orientation={desktop ? 'vertical' : 'horizontal'}
        />
        <p className="rail-foot">{s.sidebarNote ?? s.location}</p>
      </aside>

      <main className="pages">
        {sections.map((sec, i) => (
          <section key={sec.key} id={sec.key} className={`page page-${sec.key}`} aria-label={sec.label}>
            {sec.key !== 'home' ? <SectionHead index={i} section={sec} /> : null}
            {body[sec.key]?.()}
            {sec.key !== 'home' && i < sections.length - 1 ? <Ornament /> : null}
          </section>
        ))}
        <footer className="foot">
          <LanternLamp className="foot-lamp" />
          <p>© {new Date().getFullYear()} {s.name}. {s.footerNote}</p>
        </footer>
      </main>
    </div>
  );
}
