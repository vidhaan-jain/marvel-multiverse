import { useEffect, useRef, useState } from 'react';
import SiteHeader, { Gem } from '../components/SiteHeader.jsx';
import Emblem from '../components/Emblem.jsx';
import stones from '../data/stones.json';
import { byId } from '../lib/glossary.js';
import { bySlug, label } from '../lib/book.js';
import { href, go } from '../lib/router.js';
import { unlock } from '../lib/fun.js';

// SOUL: Who They Became. Each character's path from who they were to who they became, in the order the book tells it.
const arcs = stones.soul;

function Path({ arc }) {
  const n = arc.stops.length;
  const [at, setAt] = useState(0);
  useEffect(() => setAt(0), [arc.id]);
  useEffect(() => {
    if (at === n - 1) unlock('soul');
  }, [at, n]);
  // a winding path down the page: one bend per stop
  const step = 120;
  const H = 60 + n * step + 40;
  const pt = (i) => [i % 2 ? 150 : 50, 90 + i * step];
  let d = `M100 0 C 100 40, ${pt(0)[0]} 40, ${pt(0)[0]} ${pt(0)[1]}`;
  for (let i = 1; i < n; i++) {
    const [x0, y0] = pt(i - 1);
    const [x1, y1] = pt(i);
    d += ` C ${x0} ${y0 + step * 0.55}, ${x1} ${y1 - step * 0.55}, ${x1} ${y1}`;
  }
  const [ex, ey] = pt(n - 1);
  d += ` C ${ex} ${ey + 50}, 100 ${H - 40}, 100 ${H}`;
  const [sx, sy] = pt(at);

  return (
    <div className="so-arc">
      <p className="so-from">
        <span>Who they were</span>
        {arc.from}
      </p>
      <div className="so-track">
        <svg className="so-svg" viewBox={`0 0 200 ${H}`} style={{ height: H }} aria-hidden="true">
          <defs>
            <radialGradient id="so-soul">
              <stop offset="0" stopColor="#fff4d6" />
              <stop offset=".35" stopColor="#ffb86b" />
              <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="so-line" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8a6a5a" />
              <stop offset="1" stopColor="#ff8a3d" />
            </linearGradient>
          </defs>
          <path d={d} className="so-road" />
          <path d={d} className="so-road-lit" style={{ strokeDasharray: `${((at + 0.6) / (n + 0.4)) * 100} 100` }} pathLength="100" />
          {arc.stops.map((s, i) => {
            const [x, y] = pt(i);
            return <circle key={i} cx={x} cy={y} r={i <= at ? 9 : 6} className={`so-dot ${i <= at ? 'on' : ''}`} onClick={() => setAt(i)} />;
          })}
          <circle cx={sx} cy={sy} r="28" fill="url(#so-soul)" className="so-orb" />
        </svg>
        <ol className="so-stops" style={{ height: H }}>
          {arc.stops.map((s, i) => {
            const st = bySlug[s.slug];
            const [x, y] = pt(i);
            return (
              <li key={i} className={`${i <= at ? 'on' : ''} ${i === at ? 'here' : ''}`} style={{ top: y - 26 }} onClick={() => setAt(i)}>
                <b>{s.t}</b>
                <span>{st ? `${label(st)} · ${st.title}` : ''}</span>
                {i === at && (
                  <a href={`#/read/${s.slug}${s.p ? '?p=' + s.p : ''}`} onClick={(e) => e.stopPropagation()}>
                    Read this moment →
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="so-controls">
        <button onClick={() => setAt(Math.max(0, at - 1))} disabled={at === 0}>
          ← Back
        </button>
        <input type="range" min="0" max={n - 1} value={at} onChange={(e) => setAt(+e.target.value)} aria-label="Move through their story" />
        <button onClick={() => setAt(Math.min(n - 1, at + 1))} disabled={at === n - 1}>
          Next →
        </button>
      </div>
      <p className={`so-to ${at === n - 1 ? 'reached' : ''}`}>
        <span>Who they became</span>
        {arc.to}
      </p>
    </div>
  );
}

export default function Soul({ query }) {
  const arc = arcs.find((a) => a.id === query.c) || arcs[0];
  const main = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    main.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [arc.id]);
  return (
    <div className="page soul-page">
      <SiteHeader active="soul" />
      <main className="wide">
        <header className="page-head stone-head" style={{ '--stone': '#ff8a3d' }}>
          <p className="stone-kicker">
            <Gem c="#ff8a3d" size={16} /> The Soul Stone
          </p>
          <h1>Who They Became</h1>
          <p>Nobody in this story ends where they started. Pick someone and walk their path, from who they were on their first page to who they became on their last.</p>
        </header>
        <div className="so-picker">
          {arcs.map((a) => {
            const e = byId[a.id];
            return (
              <button key={a.id} className={a.id === arc.id ? 'on' : ''} onClick={() => go(href('soul') + '?c=' + a.id)}>
                {e && <Emblem entry={e} size="sm" />}
                <span>
                  {a.name.replace(/\s*\(.*\)$/, '')}
                  {/\(/.test(a.name) && <small>{a.name.match(/\((.*)\)/)[1]}</small>}
                </span>
              </button>
            );
          })}
        </div>
        <section className="so-main" ref={main}>
          <h2 className="so-name">{arc.name}</h2>
          <Path arc={arc} />
        </section>
      </main>
    </div>
  );
}
