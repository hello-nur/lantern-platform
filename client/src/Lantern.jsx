import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import Icon from './icons.jsx';

/** The lantern itself: a brass carriage lamp with a living flame. */
export function LanternLamp({ className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`lamp ${className}`} viewBox="0 0 40 76" aria-hidden="true">
      <defs>
        <linearGradient id={`brass${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#6d5a36" />
          <stop offset=".45" stopColor="#d8b672" />
          <stop offset="1" stopColor="#5d4b2c" />
        </linearGradient>
        <radialGradient id={`glass${id}`} cx=".5" cy=".62" r=".7">
          <stop offset="0" stopColor="#ffe2a3" stopOpacity=".95" />
          <stop offset=".45" stopColor="#ffab45" stopOpacity=".55" />
          <stop offset="1" stopColor="#7a3b10" stopOpacity=".35" />
        </radialGradient>
        <radialGradient id={`flame${id}`} cx=".5" cy=".75" r=".75">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset=".35" stopColor="#ffd77a" />
          <stop offset="1" stopColor="#ff8a1f" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* hook and ring */}
      <circle cx="20" cy="4.5" r="3.2" fill="none" stroke={`url(#brass${id})`} strokeWidth="1.6" />
      <path d="M20 7.7v4" stroke={`url(#brass${id})`} strokeWidth="1.6" />
      {/* roof */}
      <path d="M11 20 20 11.5 29 20z" fill={`url(#brass${id})`} />
      <rect x="8.5" y="19.5" width="23" height="3.4" rx="1.2" fill={`url(#brass${id})`} />
      {/* glass cage */}
      <path d="M11 23h18l-1.6 30H12.6z" fill={`url(#glass${id})`} />
      <g className="lamp-flame">
        <ellipse cx="20" cy="42" rx="6" ry="9" fill={`url(#flame${id})`} opacity=".85" />
        <path d="M20 31.5c3.6 4.6 4.4 8.2 2.6 11.2-1 1.7-4.2 1.7-5.2 0-1.8-3 -1-6.6 2.6-11.2z" fill="#ffe7ab" />
        <path d="M20 36.5c1.5 2.3 1.8 4 1 5.4-.4.8-1.6.8-2 0-.8-1.4-.5-3.1 1-5.4z" fill="#fffdf4" />
      </g>
      <path d="M11 23h18l-1.6 30H12.6z" fill="none" stroke={`url(#brass${id})`} strokeWidth="1.5" />
      <path d="M20 23v30M15.4 23l-.9 30M24.6 23l.9 30" stroke="#2a2216" strokeWidth=".7" opacity=".55" />
      {/* base */}
      <rect x="9.5" y="52.5" width="21" height="3.6" rx="1.2" fill={`url(#brass${id})`} />
      <path d="M13 56.1h14l-2.4 5.4h-9.2z" fill={`url(#brass${id})`} />
      <path d="M17.5 61.5h5L21 66h-2z" fill={`url(#brass${id})`} />
      <circle cx="20" cy="67.2" r="1.3" fill="#c9a45c" />
    </svg>
  );
}

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Lantern navigation. A lantern hangs on a rod and swings to the active item;
 * every label is lit by how close it is to the flame.
 */
export default function LanternNav({ items, active, onSelect, orientation = 'vertical', label = 'Main', hrefPrefix = '#' }) {
  const vertical = orientation === 'vertical';
  const trackRef = useRef(null);
  const lampRef = useRef(null);
  const glowRef = useRef(null);
  const linkRefs = useRef({});
  const centers = useRef([]);
  const sim = useRef({ pos: null, vel: 0, ang: 0, angVel: 0, target: 0 });

  const measure = () => {
    const out = [];
    for (const it of items) {
      const el = linkRefs.current[it.key];
      if (!el) continue;
      const c = vertical ? el.offsetTop + el.offsetHeight / 2 : el.offsetLeft + el.offsetWidth / 2;
      out.push({ key: it.key, c, el });
    }
    centers.current = out;
    const a = out.find((o) => o.key === active) ?? out[0];
    if (a) {
      sim.current.target = a.c;
      if (sim.current.pos == null) sim.current.pos = a.c - (vertical ? 140 : 90);
      if (reduceMotion()) sim.current.pos = a.c;
    }
  };

  useLayoutEffect(measure, [items, active, vertical]);

  useEffect(() => {
    const ro = new ResizeObserver(() => measure());
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  });

  // Keep the active item in view in the horizontal (phone) rail.
  useEffect(() => {
    if (vertical) return;
    const el = linkRefs.current[active];
    const scroller = trackRef.current?.parentElement;
    if (!el || !scroller) return;
    const left = el.offsetLeft - scroller.clientWidth / 2 + el.offsetWidth / 2;
    scroller.scrollTo({ left, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }, [active, vertical]);

  useEffect(() => {
    let raf;
    let last = performance.now();
    const still = reduceMotion();
    const tick = (now) => {
      const s = sim.current;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (s.pos != null) {
        // Spring the lantern along the rod...
        const k = 70;
        const c = 2 * Math.sqrt(k) * 0.78;
        const acc = still ? 0 : k * (s.target - s.pos) - c * s.vel;
        if (still) { s.pos = s.target; s.vel = 0; } else { s.vel += acc * dt; s.pos += s.vel * dt; }
        // ...and let it swing like a pendulum against that motion.
        const angAcc = -38 * s.ang - 2.6 * s.angVel - acc * 0.00072;
        s.angVel += angAcc * dt;
        s.ang = Math.max(-0.7, Math.min(0.7, s.ang + s.angVel * dt));
        const sway = still ? 0 : Math.sin(now / 900) * 0.028 + Math.sin(now / 370) * 0.008;
        const angle = (still ? 0 : s.ang) + sway;

        const hang = vertical ? 50 : 0;
        if (lampRef.current) {
          lampRef.current.style.transform = vertical
            ? `translate3d(0, ${s.pos - hang}px, 0) rotate(${angle}rad)`
            : `translate3d(${s.pos}px, 0, 0) rotate(${angle}rad)`;
        }
        if (glowRef.current) {
          const flicker = still ? 1 : 0.92 + Math.sin(now / 83) * 0.03 + Math.sin(now / 211) * 0.05;
          glowRef.current.style.transform = vertical
            ? `translate3d(0, ${s.pos}px, 0)`
            : `translate3d(${s.pos}px, 0, 0)`;
          glowRef.current.style.opacity = String(flicker);
        }
        // Light each label by its distance from the flame.
        const list = centers.current;
        const gap = list.length > 1 ? Math.abs(list[1].c - list[0].c) : 60;
        for (const { c: center, el } of list) {
          const d = Math.abs(center - s.pos) / (gap * 2.1);
          const b = Math.max(0, Math.min(1, 1 - d ** 1.5));
          el.style.setProperty('--lit', (Math.round(b * 40) / 40).toFixed(3));
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [vertical]);

  return (
    <nav className={`lantern ${vertical ? 'lantern--v' : 'lantern--h'}`} aria-label={label}>
      <div className="lantern-track" ref={trackRef}>
        <span className="lantern-rod" aria-hidden="true" />
        <span className="lantern-glow" ref={glowRef} aria-hidden="true" />
        <span className="lantern-carriage" ref={lampRef} aria-hidden="true">
          <LanternLamp />
        </span>
        <ul className="lantern-list">
          {items.map((it) => (
            <li key={it.key}>
              <a
                ref={(el) => (linkRefs.current[it.key] = el)}
                className="lantern-link"
                href={`${hrefPrefix}${it.key}`}
                aria-current={it.key === active ? 'page' : undefined}
                data-state={it.key === active ? 'hooked' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onSelect?.(it.key);
                }}
              >
                <Icon name={it.icon} size={vertical ? 19 : 20} />
                <span className="lantern-label">{it.label}</span>
                {it.badge ? <span className="lantern-badge">{it.badge}</span> : <span className="lantern-dot" />}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
