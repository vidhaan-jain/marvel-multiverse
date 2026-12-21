import { useEffect, useMemo, useState } from 'react';
import book from '../data/book.json';
import { SCENES, SCENES_BY_TIME, sceneHref } from '../lib/sceneIndex.js';
import { uColour } from './ChapterWeb.jsx';
import { THEMES } from '../lib/themes.js';

// The Web of Time: the reading page's web, for the whole book.
// Every chapter is a picture on a spiral. The middle is the beginning of time and each turn outwards is later.
// Coloured threads join the chapters of the same universe, so you can follow one world round the spiral
// or jump across to another. Pick a chapter to see its scenes and where you can go next.

const W = 920;
const H = 920;
const CX = W / 2;
const CY = H / 2;

const worldOf = (u) => (u === 'what-if' || /^wi-/.test(u) ? 'what-if' : u || 'outside');
const nameOf = (u) => (u === 'what-if' ? 'What If…?' : THEMES[u]?.name || u);
const col = (u) => (u === 'outside' ? '#6d6a78' : uColour(u));

function build() {
  const bySlug = {};
  SCENES_BY_TIME.forEach((s, t) => {
    const c = (bySlug[s.slug] ||= { slug: s.slug, scenes: [], ts: [], count: {} });
    c.ts.push(t);
    const u = worldOf(s.universe);
    c.count[u] = (c.count[u] || 0) + 1;
  });
  SCENES.forEach((s) => bySlug[s.slug].scenes.push(s));
  const stories = Object.fromEntries(book.stories.map((s) => [s.slug, s]));
  const list = Object.values(bySlug).map((c) => {
    const ts = [...c.ts].sort((a, b) => a - b);
    const main = Object.entries(c.count).sort((a, b) => b[1] - a[1])[0][0];
    const st = stories[c.slug];
    return {
      ...c,
      t: ts[Math.floor(ts.length / 2)],
      main,
      worlds: Object.keys(c.count),
      story: st,
      label: st.type === 'chapter' ? `Chapter ${st.number}` : st.type === 'what-if' ? 'What If…?' : st.title,
      src: c.scenes[0]?.src,
      page: c.scenes[0]?.page,
    };
  });
  list.sort((a, b) => a.t - b.t);
  // lay the chapters along a spiral, evenly spaced
  const r0 = 70;
  const r1 = H / 2 - 60;
  const turns = 2.6;
  const b = (r1 - r0) / (turns * Math.PI * 2);
  const thMax = turns * Math.PI * 2;
  // arc length of the spiral, to space the chapters evenly along it
  const steps = 4000;
  const lens = [0];
  for (let i = 1; i <= steps; i++) {
    const th = (i / steps) * thMax;
    const r = r0 + b * th;
    lens.push(lens[i - 1] + Math.hypot(b, r) * (thMax / steps));
  }
  const total = lens[steps];
  list.forEach((c, i) => {
    const want = (i / Math.max(1, list.length - 1)) * total;
    let k = lens.findIndex((l) => l >= want);
    if (k < 0) k = steps;
    const th = (k / steps) * thMax;
    const r = r0 + b * th;
    const a = th - Math.PI / 2;
    c.x = CX + r * Math.cos(a);
    c.y = CY + r * Math.sin(a);
    c.i = i;
  });
  // the spiral itself, for the faint line of time
  const spiral = [];
  for (let i = 0; i <= 400; i++) {
    const th = (i / 400) * thMax;
    const r = r0 + b * th;
    spiral.push([CX + r * Math.cos(th - Math.PI / 2), CY + r * Math.sin(th - Math.PI / 2)]);
  }
  // one thread per universe, through every chapter that visits it
  const threads = {};
  list.forEach((c) => c.worlds.forEach((u) => (threads[u] ||= []).push(c)));
  // eras: where each starts on the spiral
  const eras = [];
  list.forEach((c) => {
    if (!eras.length || eras[eras.length - 1].name !== c.page) eras.push({ name: c.page, c });
  });
  return { list, spiral, threads, eras: eras.filter((e, i) => eras.findIndex((x) => x.name === e.name) === i) };
}

let DATA = null;

export default function TimeWeb() {
  const D = useMemo(() => (DATA ||= build()), []);
  const { list, spiral, threads } = D;
  const [cur, setCur] = useState(() => {
    try {
      const v = Number(localStorage.getItem('time-web-cur'));
      return Number.isFinite(v) && v < list.length ? v : 0;
    } catch {
      return 0;
    }
  });
  const [world, setWorld] = useState(null); // highlight one universe's thread
  const [trail, setTrail] = useState([]);
  useEffect(() => {
    try {
      localStorage.setItem('time-web-cur', String(cur));
    } catch {}
  }, [cur]);
  const go = (i) => {
    setTrail((t) => [...t.filter((x) => x !== cur), cur].slice(-12));
    setCur(i);
  };
  const c = list[cur];

  // where next: the chapter just before and after in time, and the next stop on each of this chapter's worlds
  const doors = useMemo(() => {
    const out = [];
    if (cur + 1 < list.length) out.push({ i: cur + 1, why: 'Next in time' });
    for (const u of c.worlds) {
      const nx = threads[u].find((x) => x.i > cur);
      if (nx && !out.some((d) => d.i === nx.i)) out.push({ i: nx.i, why: `Next in ${nameOf(u)}`, u });
    }
    // a world this chapter doesn't visit, happening around the same time
    const near = list.slice(cur + 1, cur + 8).find((x) => !x.worlds.some((u) => c.worlds.includes(u)));
    if (near && !out.some((d) => d.i === near.i)) out.push({ i: near.i, why: `Meanwhile, in ${nameOf(near.main)}`, u: near.main });
    if (cur > 0) out.push({ i: cur - 1, why: 'Back in time' });
    return out.slice(0, 5);
  }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps

  const worlds = Object.entries(threads)
    .map(([u, l]) => ({ u, n: l.length }))
    .sort((a, b) => b.n - a.n);
  const on = (x) => !world || x.worlds.includes(world);

  return (
    <div className="time-web">
      <div className="tw-map">
        <p className="tw-hint">
          The middle is the beginning of time. Each turn outwards is later. Coloured threads join the chapters of one world.
        </p>
        <svg viewBox={`0 0 ${W} ${H}`} role="navigation" aria-label="Every chapter on a spiral of time">
          <defs>
            {list.map((x) =>
              x.src ? (
                <pattern key={x.slug} id={`tw-${x.i}`} patternContentUnits="objectBoundingBox" width="1" height="1">
                  <image href={x.src} width="1" height="1" preserveAspectRatio="xMidYMid slice" />
                </pattern>
              ) : null
            )}
          </defs>
          <path className="tw-spiral" d={'M' + spiral.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')} />
          <g className="tw-threads">
            {Object.entries(threads).map(([u, l]) =>
              l.length > 1 ? (
                <path
                  key={u}
                  className={world === u ? 'on' : world ? 'off' : ''}
                  d={'M' + l.map((x) => `${x.x.toFixed(1)} ${x.y.toFixed(1)}`).join(' L')}
                  stroke={col(u)}
                />
              ) : null
            )}
          </g>
          {trail.length > 0 && (
            <path className="tw-trail" d={'M' + [...trail, cur].map((i) => `${list[i].x.toFixed(1)} ${list[i].y.toFixed(1)}`).join(' L')} />
          )}
          {D.eras.map((e) => {
            const a = Math.atan2(e.c.y - CY, e.c.x - CX);
            return (
              <text key={e.name} className="tw-era" x={e.c.x + Math.cos(a) * 30} y={e.c.y + Math.sin(a) * 30 + 4} textAnchor={Math.cos(a) > 0.2 ? 'start' : Math.cos(a) < -0.2 ? 'end' : 'middle'}>
                {e.name}
              </text>
            );
          })}
          {list.map((x) => {
            const sel = x.i === cur;
            const r = sel ? 21 : 12;
            return (
              <g
                key={x.slug}
                className={`tw-node ${sel ? 'on' : ''} ${on(x) ? '' : 'off'} ${trail.includes(x.i) ? 'seen' : ''}`}
                transform={`translate(${x.x.toFixed(1)} ${x.y.toFixed(1)})`}
                onClick={() => go(x.i)}
                tabIndex={0}
                role="button"
                aria-label={`${x.label}: ${x.story.title}`}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && go(x.i)}
              >
                <title>{`${x.label}: ${x.story.title}`}</title>
                <circle className="tw-halo" r={r + 6} />
                <circle r={r} fill={x.src ? `url(#tw-${x.i})` : 'var(--paper-2)'} stroke={col(x.main)} strokeWidth={sel ? 4 : 2.6} />
              </g>
            );
          })}
          <text className="tw-heart" x={CX} y={CY + 5} textAnchor="middle">
            ✦
          </text>
        </svg>
        <div className="tw-worlds">
          {worlds.map(({ u, n }) => (
            <button key={u} className={world === u ? 'on' : ''} style={{ '--c': col(u) }} onClick={() => setWorld(world === u ? null : u)}>
              <i />
              {nameOf(u)} <small>{n}</small>
            </button>
          ))}
        </div>
      </div>

      <aside className="tw-side" style={{ '--c': col(c.main) }}>
        {c.src && <img className="tw-cover" src={c.src} alt="" />}
        <small className="tw-kicker">
          {c.page} · {cur + 1} of {list.length}
        </small>
        <h2>
          <span>{c.label}</span>
          {c.story.type === 'chapter' ? c.story.title : c.story.title.replace(/^What If… ?/, '')}
        </h2>
        <div className="tw-pills">
          {c.worlds.map((u) => (
            <button key={u} style={{ '--c': col(u) }} onClick={() => setWorld(world === u ? null : u)}>
              {nameOf(u)}
            </button>
          ))}
        </div>
        <h4>Its scenes</h4>
        <div className="tw-scenes">
          {c.scenes.map((s) => (
            <a key={s.id} href={sceneHref(s)} title={s.title} style={{ '--c': col(worldOf(s.universe)) }}>
              {s.src && <img src={s.src} alt="" loading="lazy" />}
              <span>{s.title}</span>
            </a>
          ))}
        </div>
        <a className="btn primary" href={`#/read/${c.slug}`}>
          Read this chapter →
        </a>
        <h4>Where next?</h4>
        <div className="tw-doors">
          {doors.map((d) => {
            const x = list[d.i];
            return (
              <button key={d.i + d.why} onClick={() => go(d.i)} style={{ '--c': col(d.u || x.main) }}>
                {x.src && <img src={x.src} alt="" loading="lazy" />}
                <span>
                  <small>{d.why}</small>
                  <b>{x.story.title}</b>
                </span>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
