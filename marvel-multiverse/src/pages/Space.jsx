import { useMemo, useRef, useState } from 'react';
import SiteHeader, { Gem } from '../components/SiteHeader.jsx';
import stones from '../data/stones.json';
import { bySlug, label } from '../lib/book.js';
import { href } from '../lib/router.js';
import { unlock } from '../lib/fun.js';
import { StepInside } from './Headquarters.jsx';

// SPACE: where things happened, on Earth and out in the cosmos.
const { dots, earth, cosmos } = stones.space;
const W = 1440;
const H = 560;
const px = ([lon, lat]) => [(lon + 180) * 4, (82 - lat) * 4];

const VIEWS = {
  world: [0, 0, W, H],
  americas: [130, 90, 520, 300],
  europe: [690, 70, 300, 175],
  asia: [890, 120, 520, 300],
};

const hue = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 11);

function Events({ place, onClose, extra }) {
  if (!place)
    return (
      <div className="sp-panel sp-empty">
        <p>Click a glowing point to see what happened there.</p>
        {extra}
      </div>
    );
  return (
    <div className="sp-panel">
      <button className="sp-close" onClick={onClose} aria-label="Close">
        ×
      </button>
      <h2>{place.name}</h2>
      <StepInside place={place.id} />
      {place.earth ? (
        <p>
          Home. Almost everything in the book happens here. <a href={href('space')}>Open the map of Earth →</a>
        </p>
      ) : (
        <p className="dim">
          {place.ev.length} {place.ev.length === 1 ? 'moment' : 'moments'} in the book
        </p>
      )}
      <ol className="sp-events">
        {place.ev.map((e, i) => {
          const s = bySlug[e.slug];
          return (
            <li key={i}>
              <a href={`#/read/${e.slug}${e.p ? '?p=' + e.p : ''}`}>
                <b>{e.t}</b>
                <span>
                  {s ? `${label(s)} · ${s.title}` : e.slug}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function EarthMap() {
  const [pick, setPick] = useState(null);
  const [hover, setHover] = useState(null);
  const [vb, setVb] = useState(VIEWS.world);
  const drag = useRef(null);
  const svg = useRef(null);
  const place = earth.find((p) => p.id === pick) || null;
  const zoom = vb[2] / W;

  const toSvg = (e) => {
    const r = svg.current.getBoundingClientRect();
    return [vb[0] + ((e.clientX - r.left) / r.width) * vb[2], vb[1] + ((e.clientY - r.top) / r.height) * vb[3]];
  };
  const clamp = ([x, y, w, h]) => {
    w = Math.min(W, Math.max(140, w));
    h = (w * H) / W;
    return [Math.min(W - w, Math.max(0, x)), Math.min(H - h, Math.max(0, y)), w, h];
  };
  const onWheel = (e) => {
    const [mx, my] = toSvg(e);
    const k = e.deltaY > 0 ? 1.15 : 1 / 1.15;
    setVb(([x, y, w, h]) => clamp([mx - (mx - x) * k, my - (my - y) * k, w * k, h * k]));
  };
  const down = (e) => {
    drag.current = { x: e.clientX, y: e.clientY, vb, moved: false };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const r = svg.current.getBoundingClientRect();
    const dx = ((e.clientX - d.x) / r.width) * d.vb[2];
    const dy = ((e.clientY - d.y) / r.height) * d.vb[3];
    if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 4) d.moved = true;
    setVb(clamp([d.vb[0] - dx, d.vb[1] - dy, d.vb[2], d.vb[3]]));
  };
  const up = () => setTimeout(() => (drag.current = null), 0);
  const choose = (id) => {
    if (drag.current?.moved) return;
    setPick(id === pick ? null : id);
    unlock('space');
  };

  const list = useMemo(() => [...earth].sort((a, b) => b.ev.length - a.ev.length), []);

  return (
    <div className="sp-layout">
      <div className="sp-map earth">
        <div className="sp-zoom">
          {[
            ['world', 'World'],
            ['americas', 'Americas'],
            ['europe', 'Europe'],
            ['asia', 'Asia'],
          ].map(([k, t]) => (
            <button key={k} onClick={() => setVb(VIEWS[k])}>
              {t}
            </button>
          ))}
        </div>
        <svg
          ref={svg}
          viewBox={vb.join(' ')}
          onWheel={onWheel}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          role="img"
          aria-label="Map of Earth"
        >
          <defs>
            <radialGradient id="sp-glow">
              <stop offset="0" stopColor="#7fb6ff" stopOpacity=".9" />
              <stop offset="1" stopColor="#3d8bff" stopOpacity="0" />
            </radialGradient>
          </defs>
          {[-60, -30, 0, 30, 60].map((lat) => (
            <line key={lat} x1="0" x2={W} y1={(82 - lat) * 4} y2={(82 - lat) * 4} className="sp-grid" strokeWidth={zoom} />
          ))}
          {[-120, -60, 0, 60, 120].map((lon) => (
            <line key={lon} y1="0" y2={H} x1={(lon + 180) * 4} x2={(lon + 180) * 4} className="sp-grid" strokeWidth={zoom} />
          ))}
          <g className="sp-land">
            {dots.map(([lon, lat], i) => (
              <circle key={i} cx={(lon + 180) * 4} cy={(82 - lat) * 4} r="2.1" />
            ))}
          </g>
          {earth.map((p) => {
            const [x, y] = px(p.at);
            const r = (5 + Math.sqrt(p.ev.length) * 2.5) * Math.max(zoom, 0.35);
            const on = pick === p.id;
            return (
              <g
                key={p.id}
                className={`sp-pin ${on ? 'on' : ''}`}
                transform={`translate(${x} ${y})`}
                onClick={() => choose(p.id)}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
              >
                <circle r={r * 2.6} fill="url(#sp-glow)" className="sp-halo" />
                <circle r={r} className="sp-dot" />
                {(hover === p.id || on) && (
                  <text y={-r - 6 * zoom} fontSize={15 * Math.max(zoom, 0.45)} textAnchor="middle">
                    {p.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <p className="sp-hint">Scroll to zoom, drag to move. Bigger points saw more of the story.</p>
      </div>
      <Events
        place={place}
        onClose={() => setPick(null)}
        extra={
          <ul className="sp-list">
            {list.map((p) => (
              <li key={p.id}>
                <button onClick={() => choose(p.id)}>
                  {p.name} <small>{p.ev.length}</small>
                </button>
              </li>
            ))}
          </ul>
        }
      />
    </div>
  );
}

// a fixed scatter of stars and the arms of a galaxy, the same on every visit
const STARS = Array.from({ length: 260 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.123;
  return [(a - Math.floor(a)) * 1000, (b - Math.floor(b)) * 620, ((a * b) % 1 + 1) % 1];
});
const ARMS = Array.from({ length: 700 }, (_, i) => {
  const arm = i % 3;
  const t = (i / 700) * 3.2;
  const r = 30 + t * 120;
  const ang = t * 1.9 + (arm * Math.PI * 2) / 3;
  const j = Math.sin(i * 3.7) * 18;
  return [500 + Math.cos(ang) * r * 1.5 + j, 310 + Math.sin(ang) * r * 0.82 + Math.cos(i) * 12, ((Math.sin(i * 1.3) + 1) / 2) * 0.8 + 0.2];
});
const REALMS = ['asgard', 'jotunheim', 'svartalfheim', 'vanaheim', 'muspelheim', 'nidavellir'];

function CosmosMap() {
  const [pick, setPick] = useState(null);
  const [hover, setHover] = useState(null);
  const place = cosmos.find((p) => p.id === pick) || null;
  const at = Object.fromEntries(cosmos.map((p) => [p.id, p.at]));
  const choose = (id) => {
    setPick(id === pick ? null : id);
    unlock('space');
  };
  return (
    <div className="sp-layout">
      <div className="sp-map cosmos">
        <svg viewBox="0 0 1000 620" role="img" aria-label="Map of the cosmos">
          <defs>
            <radialGradient id="cz-core">
              <stop offset="0" stopColor="#c9a24a" stopOpacity=".55" />
              <stop offset=".25" stopColor="#d9b877" stopOpacity=".3" />
              <stop offset="1" stopColor="#efe4cc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cz-neb1">
              <stop offset="0" stopColor="#3d8bff" stopOpacity=".14" />
              <stop offset="1" stopColor="#3d8bff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cz-neb2">
              <stop offset="0" stopColor="#ff4fa3" stopOpacity=".12" />
              <stop offset="1" stopColor="#ff4fa3" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cz-planet">
              <stop offset="0" stopColor="#fff" stopOpacity=".9" />
              <stop offset=".35" stopColor="#fff" stopOpacity=".0" />
            </radialGradient>
          </defs>
          <rect width="1000" height="620" style={{ fill: 'var(--chart)' }} />
          <ellipse cx="170" cy="160" rx="260" ry="170" fill="url(#cz-neb1)" />
          <ellipse cx="840" cy="470" rx="280" ry="180" fill="url(#cz-neb2)" />
          {STARS.map(([x, y, b], i) => (
            <circle key={i} cx={x} cy={y} r={0.4 + b * 1.1} style={{ fill: 'var(--star)' }} opacity={0.15 + b * 0.45} />
          ))}
          {ARMS.map(([x, y, b], i) => (
            <circle key={'a' + i} cx={x} cy={y} r={0.6 + b} fill="#6b4a2a" opacity={b * 0.3} />
          ))}
          <ellipse cx="500" cy="310" rx="120" ry="60" fill="url(#cz-core)" />
          {/* the branches of Yggdrasil joining the realms */}
          <g className="cz-ygg">
            {REALMS.slice(1).map((r) => (
              <path key={r} d={`M${at.asgard[0]} ${at.asgard[1]} Q ${(at.asgard[0] + at[r][0]) / 2} ${at.asgard[1] - 40} ${at[r][0]} ${at[r][1]}`} />
            ))}
            <path d={`M${at.asgard[0]} ${at.asgard[1]} Q 520 230 ${at.earth[0]} ${at.earth[1]}`} />
          </g>
          <text x={at.asgard[0]} y={at.asgard[1] - 70} className="cz-label-group" textAnchor="middle">
            THE NINE REALMS
          </text>
          {cosmos.map((p) => {
            const [x, y] = p.at;
            const h = p.id === 'earth' ? 210 : hue(p.id);
            const r = p.id === 'earth' ? 14 : 7 + Math.sqrt(p.ev.length) * 3;
            const on = pick === p.id;
            return (
              <g key={p.id} className={`cz-planet ${on ? 'on' : ''}`} transform={`translate(${x} ${y})`} onClick={() => choose(p.id)} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}>
                <circle r={r * 2.4} fill={`hsl(${h} 90% 60%)`} opacity=".14" />
                <circle r={r} fill={`hsl(${h} 70% 45%)`} />
                <circle r={r} fill="url(#cz-planet)" transform={`translate(${-r * 0.35} ${-r * 0.35})`} />
                {(true) && (
                  <text y={r + 15} textAnchor="middle">
                    {p.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <p className="sp-hint">Not to scale, and the places are where they sit in the story, not in real space.</p>
      </div>
      <Events
        place={place}
        onClose={() => setPick(null)}
        extra={
          <ul className="sp-list">
            {[...cosmos]
              .filter((p) => !p.earth)
              .sort((a, b) => b.ev.length - a.ev.length)
              .map((p) => (
                <li key={p.id}>
                  <button onClick={() => choose(p.id)}>
                    {p.name} <small>{p.ev.length}</small>
                  </button>
                </li>
              ))}
          </ul>
        }
      />
    </div>
  );
}

export default function Space({ view }) {
  const cosmic = view === 'cosmos';
  return (
    <div className="page space-page">
      <SiteHeader active={cosmic ? 'space-cosmos' : 'space-earth'} />
      <main className="wide-xl">
        <header className="page-head stone-head slim" style={{ '--stone': '#3d8bff' }}>
          <p className="stone-kicker">
            <Gem c="#3d8bff" size={16} /> The Space Stone
          </p>
          <h1>{cosmic ? 'The cosmos' : 'Earth'}</h1>
          <p>
            {cosmic
              ? 'The planets and realms beyond Earth where the story went. Click one to see what happened there and jump into the book.'
              : 'Every place on Earth where something big happened, from the Eternals in Babylon to the Battle of New York. Click a point to see what happened there and jump into the book.'}
          </p>
        </header>
        {cosmic ? <CosmosMap /> : <EarthMap />}
      </main>
    </div>
  );
}
