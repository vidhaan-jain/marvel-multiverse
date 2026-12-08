import { useMemo, useState } from 'react';
import SiteHeader, { Gem } from '../components/SiteHeader.jsx';
import Emblem from '../components/Emblem.jsx';
import stones from '../data/stones.json';
import { byId } from '../lib/glossary.js';
import { bySlug, label } from '../lib/book.js';
import { themeOf } from '../lib/themes.js';
import { href } from '../lib/router.js';
import { unlock } from '../lib/fun.js';

// MIND: the Web of Minds. Who is connected to whom, how, and in which chapters they meet.
const { kinds, nodes, edges, size } = stones.mind;
const [W, H] = size;
const AT = Object.fromEntries(nodes.map((n) => [n.id, n]));
const short = (name) => name.replace(/\s*\(.*\)$/, '');
const colour = (u) => {
  const t = themeOf(u || 'earth-616');
  return /^#(000|fff)/i.test(t.border || '') ? '#e9e2ff' : t.border;
};

export default function Mind({ query }) {
  const [pick, setPick] = useState(AT[query.c] ? query.c : null);
  const [hover, setHover] = useState(null);
  const [off, setOff] = useState(new Set());
  const [q, setQ] = useState('');
  const [openEdge, setOpenEdge] = useState(null);
  const focus = hover || pick;

  const shown = edges.filter((e) => !off.has(e.kind));
  const near = useMemo(() => {
    if (!focus) return null;
    const s = new Set([focus]);
    for (const e of shown) if (e.a === focus || e.b === focus) s.add(e.a === focus ? e.b : e.a);
    return s;
  }, [focus, shown]);
  const mine = pick ? shown.filter((e) => e.a === pick || e.b === pick) : [];
  const choose = (id) => {
    setPick(id === pick ? null : id);
    setOpenEdge(null);
    if (id) unlock('mind');
  };
  const matches = q.trim() ? nodes.filter((n) => n.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  const person = pick ? byId[pick] : null;

  return (
    <div className="page mind-page">
      <SiteHeader active="mind" />
      <main className="wide-xl">
        <header className="page-head stone-head slim" style={{ '--stone': '#ffd23d' }}>
          <p className="stone-kicker">
            <Gem c="#ffd23d" size={16} /> The Mind Stone
          </p>
          <h1>The Web of Minds</h1>
          <p>Everyone in the story is tied to someone. Click a person to light up their family, friends, loves, mentors, rivals and enemies, and see the chapters they share.</p>
        </header>

        <div className="mw-tools">
          <div className="mw-kinds">
            {Object.entries(kinds).map(([k, [name, c]]) => (
              <button
                key={k}
                className={off.has(k) ? 'off' : ''}
                style={{ '--k': c }}
                onClick={() => {
                  const n = new Set(off);
                  n.has(k) ? n.delete(k) : n.add(k);
                  setOff(n);
                }}
              >
                <i /> {name}
              </button>
            ))}
          </div>
          <div className="mw-find">
            <input type="search" placeholder="Find someone…" value={q} onChange={(e) => setQ(e.target.value)} />
            {matches.length > 0 && (
              <ul>
                {matches.map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => {
                        choose(n.id);
                        setQ('');
                      }}
                    >
                      {n.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mw-layout">
          <div className="mw-web">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Web of connections between characters" onClick={(e) => e.target.tagName === 'svg' && choose(null)}>
              <defs>
                <radialGradient id="mw-glow">
                  <stop offset="0" stopColor="#ffd23d" stopOpacity=".55" />
                  <stop offset="1" stopColor="#ffd23d" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g className="mw-edges">
                {shown.map((e, i) => {
                  const a = AT[e.a].at;
                  const b = AT[e.b].at;
                  const lit = focus && (e.a === focus || e.b === focus);
                  const mx = (a[0] + b[0]) / 2 + (a[1] - b[1]) * 0.12;
                  const my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.12;
                  return (
                    <path
                      key={i}
                      d={`M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`}
                      stroke={kinds[e.kind][1]}
                      className={lit ? 'lit' : focus ? 'dim' : ''}
                      strokeWidth={lit ? 2.6 : 1.2}
                    />
                  );
                })}
              </g>
              {nodes.map((n) => {
                const [x, y] = n.at;
                const r = 4 + Math.sqrt(n.deg) * 2.6;
                const dim = near && !near.has(n.id);
                const on = pick === n.id;
                return (
                  <g
                    key={n.id}
                    className={`mw-node ${dim ? 'dim' : ''} ${on ? 'on' : ''}`}
                    transform={`translate(${x} ${y})`}
                    onClick={() => choose(n.id)}
                    onMouseEnter={() => setHover(n.id)}
                    onMouseLeave={() => setHover(null)}
                  >
                    {on && <circle r={r * 3.2} fill="url(#mw-glow)" />}
                    <circle r={r} fill={colour(n.universe)} />
                    <text x={r + 4} y="4" className={n.deg >= 6 ? 'big' : ''}>
                      {short(n.name)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <aside className="mw-panel">
            {!person ? (
              <>
                <h2>Pick anyone</h2>
                <p className="dim">The biggest dots are the most connected people in the story. The colour of a dot is the universe they come from, and the colour of a thread is the kind of bond.</p>
                <ul className="mw-top">
                  {[...nodes]
                    .sort((a, b) => b.deg - a.deg)
                    .slice(0, 10)
                    .map((n) => (
                      <li key={n.id}>
                        <button onClick={() => choose(n.id)}>
                          {short(n.name)} <small>{n.deg} connections</small>
                        </button>
                      </li>
                    ))}
                </ul>
              </>
            ) : (
              <>
                <div className="mw-who">
                  <Emblem entry={person} size="md" />
                  <div>
                    <h2>{person.name}</h2>
                    <a href={href('glossary', person.id)}>Open in glossary →</a>
                  </div>
                </div>
                {Object.keys(kinds).map((k) => {
                  const list = mine.filter((e) => e.kind === k);
                  if (!list.length) return null;
                  return (
                    <section key={k} className="mw-group">
                      <h3 style={{ color: kinds[k][1] }}>{kinds[k][0]}</h3>
                      {list.map((e) => {
                        const other = e.a === pick ? e.b : e.a;
                        const key = e.a + e.b;
                        return (
                          <div key={key} className="mw-tie">
                            <button className="mw-other" onClick={() => choose(other)}>
                              {short(AT[other].name)}
                            </button>
                            <span className="mw-how">{e.how}</span>
                            {e.shared.length > 0 && (
                              <button className="mw-shared" onClick={() => setOpenEdge(openEdge === key ? null : key)}>
                                {e.shared.length} {e.shared.length === 1 ? 'chapter' : 'chapters'} together {openEdge === key ? '▴' : '▾'}
                              </button>
                            )}
                            {openEdge === key && (
                              <ul className="mw-chapters">
                                {e.shared.map((s) => (
                                  <li key={s}>
                                    <a href={href('read', s)}>
                                      <span>{bySlug[s] ? label(bySlug[s]) : ''}</span> {bySlug[s]?.title}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </section>
                  );
                })}
              </>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
