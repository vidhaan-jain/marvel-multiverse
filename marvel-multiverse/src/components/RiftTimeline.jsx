import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import bookTimeline, { sceneIdOf } from '../lib/sceneTimeline.js';
import bookData from '../data/book.json';
import { layoutRift, styleOf } from '../lib/riftLayout.js';
import { journeyStops, journeyPool } from '../lib/journey.js';
import { unlock } from '../lib/fun.js';
import { useDoom, DOOM_SLUG, SURVIVE_RIFT, collapseSeen, markCollapseSeen } from '../lib/doomsday.js';

// The book's own timeline, drawn the way it looks on the timeline pages:
// glowing "rift" lanes, italic labels with arrows, dashed arrows where universes split off.
// Zooming changes the SPACE between events (not the text size), so busy stretches open up.

const MIN_GAP = 14;
const MAX_GAP = 320;

// a deterministic wobble for the torn edges of a rift
const wob = (y, seed) => Math.sin(y / 23 + seed) * 2.6 + Math.sin(y / 9.7 + seed * 2.1) * 1.8 + Math.sin(y / 61 + seed * 0.7) * 3.2;

function riftPath(x, y0, y1, w, seed) {
  const left = [];
  const right = [];
  for (let y = y0; y <= y1; y += 14) {
    const taper = Math.min(1, (y - y0) / 50, (y1 - y) / 50);
    const half = (w / 2) * (0.35 + 0.65 * Math.max(0, taper));
    left.push(`${(x - half - Math.abs(wob(y, seed))).toFixed(1)},${y.toFixed(1)}`);
    right.unshift(`${(x + half + Math.abs(wob(y + 7, seed + 3))).toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${left.join(' L')} L${right.join(' L')} Z`;
}

// show only some universes: keep the chosen lanes (and the lanes they split off from), drop the rest,
// and close up the space so the timeline gets much shorter
function filterData(d, keep) {
  if (!keep) return d;
  const byId = Object.fromEntries(d.lanes.map((l) => [l.id, l]));
  const K = new Set();
  for (const id of keep) {
    let l = byId[id];
    while (l) {
      K.add(l.id);
      l = byId[l.from];
    }
  }
  const map = {};
  const events = [];
  d.events.forEach((e, i) => {
    if (K.has(e.lane)) {
      map[i] = events.length;
      events.push(e);
    }
  });
  const next = (i) => {
    for (let j = i; j < d.events.length; j++) if (map[j] != null) return map[j];
    return null;
  };
  const pages = [];
  d.pages.forEach((p, k) => {
    const end = d.pages[k + 1] ? d.pages[k + 1].first : d.events.length;
    const n = next(p.first);
    if (n != null && n < (next(end) ?? events.length + 1) && !pages.some((x) => x.first === n)) pages.push({ ...p, first: n });
  });
  const links = d.links.filter((k) => K.has(k.from) && K.has(k.to)).map((k) => ({ ...k, at: next(k.at) ?? events.length - 1 }));
  return { ...d, lanes: d.lanes.filter((l) => K.has(l.id)), events, pages, links };
}

// `data` and `stories` let the same drawing show another timeline (X-Men '97, Marvel Rivals);
// `side` names it, so its settings are saved apart and the book-only extras (Doomsday, journeys) stay off.
export default function RiftTimeline({ query = '', focusId = null, data = bookTimeline, stories = bookData.stories, side = null, print = false }) {
  const store = (k) => (side ? `${side}-${k}` : k);
  const scrollRef = useRef(null);
  const anchor = useRef(null);
  const [gap, setGap] = useState(() => {
    try {
      return Number(localStorage.getItem(store('rift-gap'))) || 54;
    } catch {
      return 54;
    }
  });
  // which universes to show (saved in this browser); null = all of them
  const [keep, setKeepState] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem(store('rift-lanes')) || 'null');
      return Array.isArray(v) && v.length ? v : null;
    } catch {
      return null;
    }
  });
  const setKeep = (v) => {
    setKeepState(v);
    try {
      localStorage.setItem(store('rift-lanes'), JSON.stringify(v));
    } catch {}
  };
  const shown = useMemo(() => filterData(data, focusId ? null : keep), [keep, focusId]);
  const base = useMemo(() => layoutRift(shown, gap), [gap, shown]);
  const bookDoom = useDoom();
  const doom = side || print ? null : bookDoom;
  // ---------- Doomsday: every lane but three crashes into its neighbours and breaks apart
  const L = useMemo(() => {
    if (!doom) return { ...base, doom: null };
    const hits = base.events.filter((e) => e.link?.slug === DOOM_SLUG);
    if (!hits.length) return { ...base, doom: null };
    const doomY = Math.min(...hits.map((e) => e.y - e.h / 2)) - 150;
    const dying = base.lanes.filter((l) => l.kind !== 'trunk' && l.style !== 'what-if' && !SURVIVE_RIFT.has(l.id) && l.y1 > doomY && l.y0 < doomY);
    const lanes = base.lanes.map((l) => (dying.includes(l) ? { ...l, y1: doomY + 40, ends: true, doomed: true } : SURVIVE_RIFT.has(l.id) ? { ...l, survivor: true } : l.kind === 'trunk' ? l : { ...l, dead: true }));
    const ids = new Set(dying.map((l) => l.id));
    const byX = [...dying].sort((a, b) => a.x - b.x);
    // neighbours pair up and crash into each other
    const crashes = [];
    for (let i = 0; i < byX.length; i += 2) {
      const a = byX[i];
      const b = byX[i + 1] || byX[i - 1];
      const mx = b ? (a.x + b.x) / 2 : a.x;
      crashes.push({ a, b: byX[i + 1] || null, mx, y: doomY });
    }
    const shards = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (const c of crashes)
      for (let k = 0; k < 16; k++) {
        const ang = rnd() * Math.PI * 2;
        const dist = 30 + rnd() * 140;
        shards.push({ x: c.mx, y: c.y, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist * 0.8 - 20, r: 3 + rnd() * 8, rot: rnd() * 360, d: (rnd() * 0.8).toFixed(2), style: (rnd() > 0.5 ? c.a : c.b || c.a).style });
      }
    const survivors = base.lanes.filter((l) => SURVIVE_RIFT.has(l.id));
    return { ...base, lanes, doom: { y: doomY, ids, crashes, shards, survivors } };
  }, [base, doom]);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!L.doom || collapseSeen('rift')) return;
    setPlaying(true);
    const el = scrollRef.current;
    if (el) setTimeout(() => el.scrollTo({ top: L.doom.y - el.clientHeight / 2, behavior: 'smooth' }), 200);
    const t = setTimeout(() => {
      setPlaying(false);
      markCollapseSeen('rift');
    }, 5200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!L.doom]);
  if (focusId && !side) focusId = sceneIdOf(focusId); // links from a chapter's mini timeline still use the old entry ids
  const [active, setActive] = useState(focusId);
  const [scrollY, setScrollY] = useState(0);
  // a lane's name shows in the pinned row once its lane has started on screen
  const showHeads = (h) => print || scrollY + 40 > h.y0 - 200;

  // ---------- semantic zoom: keep the event in the middle of the screen in place
  const zoomTo = (next) => {
    const el = scrollRef.current;
    const g = Math.max(MIN_GAP, Math.min(MAX_GAP, next));
    if (el) {
      const mid = el.scrollTop + el.clientHeight / 2;
      let best = L.events[0];
      for (const e of L.events) if (Math.abs(e.y - mid) < Math.abs(best.y - mid)) best = e;
      anchor.current = { id: best.id, offset: best.y - el.scrollTop };
    }
    setGap(g);
    try {
      localStorage.setItem(store('rift-gap'), String(Math.round(g)));
    } catch {}
  };
  useLayoutEffect(() => {
    const a = anchor.current;
    const el = scrollRef.current;
    if (!a || !el) return;
    const e = L.events.find((x) => x.id === a.id);
    if (e) el.scrollTop = e.y - a.offset;
    anchor.current = null;
  }, [L]);

  useEffect(() => {
    const el = scrollRef.current;
    const onWheel = (ev) => {
      if (!(ev.ctrlKey || ev.metaKey)) return; // plain wheel scrolls; Ctrl + wheel (or pinch) zooms
      ev.preventDefault();
      zoomTo(gap * Math.exp(-ev.deltaY * 0.004));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  // jump to an event (from a chapter's mini timeline)
  useEffect(() => {
    if (!focusId) return;
    const e = L.events.find((x) => x.id === focusId);
    if (e && scrollRef.current) scrollRef.current.scrollTo({ top: e.y - scrollRef.current.clientHeight / 2, behavior: 'smooth' });
    setActive(focusId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);

  const q = query.trim().toLowerCase();
  const match = (e) => !q || e.title.toLowerCase().includes(q) || e.date.toLowerCase().includes(q);
  // ---------- find: step through the matches
  const hits = useMemo(() => (q ? L.events.filter(match) : []), [q, L]); // eslint-disable-line react-hooks/exhaustive-deps
  const [hit, setHit] = useState(0);
  const goHit = (i) => {
    if (!hits.length) return;
    const k = (i + hits.length) % hits.length;
    setHit(k);
    const e = hits[k];
    setActive(e.id);
    scrollRef.current?.scrollTo({ top: e.y - scrollRef.current.clientHeight / 2, behavior: 'smooth' });
  };
  useEffect(() => {
    setHit(0);
    if (hits.length) goHit(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  // ---------- follow a character or object through the timeline
  const [jq, setJq] = useState('');
  const [journey, setJourney] = useState(null); // { entry, ids:Set }
  const [stop, setStop] = useState(0);
  const jOptions = useMemo(() => {
    const t = jq.trim().toLowerCase();
    if (t.length < 2) return [];
    return journeyPool
      .filter((e) => [e.name, ...(e.aliases || [])].some((n) => n.toLowerCase().includes(t)))
      .map((e) => ({ e, n: journeyStops(e).length }))
      .filter((o) => o.n >= 2)
      .sort((a, b) => b.n - a.n)
      .slice(0, 10);
  }, [jq]);
  const jStops = useMemo(() => (journey ? L.events.filter((e) => journey.ids.has(e.id)).sort((a, b) => a.y - b.y) : []), [journey, L]);
  const goStop = (k) => {
    if (!jStops.length) return;
    const i = (k + jStops.length) % jStops.length;
    setStop(i);
    setActive(jStops[i].id);
    scrollRef.current?.scrollTo({ top: jStops[i].y - scrollRef.current.clientHeight / 2, behavior: 'smooth' });
  };
  const startJourney = (e) => {
    setJourney({ entry: e, ids: new Set(journeyStops(e)) });
    setJq('');
    unlock(e.cat === 'objects' ? 'object-journey' : 'journey');
  };
  useEffect(() => {
    if (journey) goStop(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journey]);
  const inJourney = (e) => !journey || journey.ids.has(e.id);
  // ---------- jump to a chapter
  const chapters = useMemo(
    () =>
      stories
        .filter((st) => (data.byStory[st.slug] || []).length)
        .map((st) => ({ slug: st.slug, name: (st.type === 'chapter' ? `Ch. ${st.number}: ` : side ? `Ep. ${st.number}: ` : '') + st.title, ids: data.byStory[st.slug] })),
    []
  );
  const goChapter = (slug) => {
    const c = chapters.find((x) => x.slug === slug);
    const e = c && L.events.find((x) => c.ids.includes(x.id));
    if (!e) return;
    setActive(e.id);
    scrollRef.current?.scrollTo({ top: e.y - scrollRef.current.clientHeight / 3, behavior: 'smooth' });
  };
  // ---------- the lanes you can switch on and off
  const laneChoices = useMemo(() => {
    const used = new Set(data.events.map((e) => e.lane));
    return data.lanes.filter((l) => l.from && used.has(l.id) && l.style !== 'what-if');
  }, []);
  const whatIfIds = useMemo(() => data.lanes.filter((l) => l.style === 'what-if').map((l) => l.id), []);
  const isOn = (id) => !keep || keep.includes(id);
  const toggleLane = (ids) => {
    const all = [...laneChoices.map((l) => l.id), ...whatIfIds];
    const cur = keep || all;
    const on = ids.every((id) => cur.includes(id));
    const nxt = on ? cur.filter((x) => !ids.includes(x)) : [...cur, ...ids];
    setKeep(!nxt.length || all.every((id) => nxt.includes(id)) ? null : nxt);
  };
  const [lanesOpen, setLanesOpen] = useState(false);
  const [viewH, setViewH] = useState(800);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const f = () => setViewH(el.clientHeight);
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  const jumpTo = (y) => scrollRef.current?.scrollTo({ top: y - 20, behavior: 'smooth' });
  const styles = [...new Set(L.lanes.map((l) => l.style))];

  return (
    <div className={`rift-wrap ${L.doom ? 'doom' : ''} ${playing ? 'doom-play' : ''}`}>
      <div className="rift-bar">
        <div className="rift-pages">
          {L.pages.map((p) => (
            <button key={p.name} onClick={() => jumpTo(p.y)}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="rift-zoom" title="Zoom changes the space between events">
          <button onClick={() => zoomTo(gap / 1.5)} aria-label="Closer together">
            −
          </button>
          <input type="range" min={MIN_GAP} max={MAX_GAP} value={gap} onChange={(e) => zoomTo(Number(e.target.value))} aria-label="Space between events" />
          <button onClick={() => zoomTo(gap * 1.5)} aria-label="Further apart">
            +
          </button>
          <span className="dim">Ctrl + scroll to zoom</span>
        </div>
      </div>
      <div className="rift-tools">
        {!side && <div className="rj-pick">
          {journey ? (
            <div className="rj-on">
              <span>
                🧭 <b>{journey.entry.name}</b> · stop {jStops.length ? stop + 1 : 0} of {jStops.length}
              </span>
              <button onClick={() => goStop(stop - 1)} aria-label="Previous stop">
                ▲
              </button>
              <button onClick={() => goStop(stop + 1)} aria-label="Next stop">
                ▼
              </button>
              <a href={'#/glossary/' + journey.entry.id}>About</a>
              <button onClick={() => setJourney(null)} aria-label="Stop following">
                ✕
              </button>
            </div>
          ) : (
            <>
              <input placeholder="🧭 Follow a character or object…" value={jq} onChange={(e) => setJq(e.target.value)} />
              {jq.trim().length > 1 && (
                <div className="rj-list">
                  {jOptions.length === 0 && <span className="dim">Nobody by that name shows up enough on the timeline.</span>}
                  {jOptions.map((o) => (
                    <button key={o.e.id} onClick={() => startJourney(o.e)}>
                      <b>{o.e.name}</b>
                      <span>
                        {o.e.cat === 'objects' ? 'Object' : 'Character'} · {o.n} stops
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>}
        <select className="rift-chapter" value="" onChange={(e) => goChapter(e.target.value)} aria-label="Go to a chapter">
          <option value="">{side ? 'Go to an episode…' : 'Go to a chapter…'}</option>
          {chapters.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <button className={`rift-lanes-btn ${keep ? 'on' : ''}`} onClick={() => setLanesOpen((o) => !o)}>
          {side ? 'Places' : 'Universes'}{keep ? ` · ${keep.filter((k) => laneChoices.some((l) => l.id === k)).length} shown` : ': all'} ▾
        </button>
        {keep && (
          <button className="link" onClick={() => setKeep(null)}>
            Show all
          </button>
        )}
        {q && (
          <span className="rift-find">
            {hits.length ? `${hit + 1} of ${hits.length}` : 'No matches'}
            <button onClick={() => goHit(hit - 1)} disabled={!hits.length} aria-label="Previous match">
              ▲
            </button>
            <button onClick={() => goHit(hit + 1)} disabled={!hits.length} aria-label="Next match">
              ▼
            </button>
          </span>
        )}
        {lanesOpen && (
          <div className="rift-lanes">
            {laneChoices.map((l) => (
              <button key={l.id} className={isOn(l.id) ? 'on' : ''} style={{ '--c': styleOf(l.style).stops[1] }} onClick={() => toggleLane([l.id])}>
                <i />
                {l.name}
              </button>
            ))}
            <button className={whatIfIds.every(isOn) ? 'on' : ''} style={{ '--c': styleOf('what-if').stops[1] }} onClick={() => toggleLane(whatIfIds)}>
              <i />
              What If…? stories
            </button>
            <button className="link" onClick={() => setKeep(['earth-616'])}>
              Only Earth-616
            </button>
          </div>
        )}
      </div>
      <div className="rift-map" aria-label="Map of the whole timeline">
        {L.pages.map((p) => (
          <button key={p.name} style={{ top: `${(p.y / L.height) * 100}%` }} onClick={() => jumpTo(p.y)} title={p.name}>
            <span>{p.name}</span>
          </button>
        ))}
        <div className="rift-map-view" style={{ top: `${(scrollY / L.height) * 100}%`, height: `${Math.max(2, (viewH / L.height) * 100)}%` }} />
      </div>

      <div className="rift-scroll" ref={scrollRef} onScroll={(e) => setScrollY(e.currentTarget.scrollTop)}>
        <div className="rift-heads" style={{ width: L.width }}>
          {L.heads.map((h) => (
            <span key={h.id} className={`rift-head ${showHeads(h) ? 'show' : ''} ${L.doom && !SURVIVE_RIFT.has(h.id) ? 'gone' : ''}`} style={{ left: h.x, '--c': styleOf(h.style).stops[1] }}>
              {h.name.replace(/^What If… /, 'What If: ')}
            </span>
          ))}
        </div>
        <div className="rift-paper" style={{ width: L.width, height: L.height }}>
          <svg width={L.width} height={L.height} className="rift-svg">
            <defs>
              {styles.map((s) => {
                const st = styleOf(s);
                return (
                  <linearGradient key={s} id={`rg-${s}`} x1="0" y1="0" x2="0" y2="520" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
                    {st.stops.map((c, i) => (
                      <stop key={i} offset={`${(i / (st.stops.length - 1)) * 100}%`} stopColor={c} />
                    ))}
                  </linearGradient>
                );
              })}
              <filter id="rglow" x="-200%" y="-5%" width="500%" height="110%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
              <filter id="rhalo" x="-200%" y="-5%" width="500%" height="110%">
                <feGaussianBlur stdDeviation="10" />
              </filter>
              {['#c0201f', '#333333', '#8a5cff', '#5fbf73', '#b45ae6', '#2bbbe0', '#1c2445'].map((c) => (
                <marker key={c} id={`ah-${c.slice(1)}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill={c} />
                </marker>
              ))}
            </defs>

            {L.pages.map((p) => (
              <g key={p.name} className="rift-page">
                <line x1={20} x2={L.width - 20} y1={p.y} y2={p.y} />
                <text x={24} y={p.y - 8}>
                  {p.name}
                </text>
              </g>
            ))}

            {L.lanes.map((l, i) => {
              const st = styleOf(l.style);
              const w = l.style === 'what-if' ? 12 : l.kind === 'trunk' ? 26 : 20;
              return (
                <g key={l.id} className={`rift-lane ${l.doomed ? 'doomed' : ''} ${l.dead ? 'dead' : ''} ${l.survivor ? 'survivor' : ''}`}>
                  {st.halo && <rect x={l.x - 26} y={l.y0} width={52} height={l.y1 - l.y0} fill={st.halo} opacity={0.75} filter="url(#rhalo)" />}
                  <path d={riftPath(l.x, l.y0, l.y1, w, i * 1.7)} fill={`url(#rg-${l.style})`} mask={l.ends ? 'url(#rfade-' + l.id + ')' : undefined} />
                  {l.ends && (
                    <mask id={`rfade-${l.id}`} maskUnits="userSpaceOnUse">
                      <linearGradient id={`rfg-${l.id}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={l.y1 - 110} y2={l.y1}>
                        <stop offset="0" stopColor="#fff" />
                        <stop offset="1" stopColor="#000" />
                      </linearGradient>
                      <rect x={l.x - 40} y={l.y0 - 10} width={80} height={l.y1 - l.y0 + 20} fill={`url(#rfg-${l.id})`} />
                    </mask>
                  )}
                  <line x1={l.x} x2={l.x} y1={l.y0 + 20} y2={l.ends ? l.y1 - 90 : l.y1 - 20} stroke={st.core} strokeWidth={4} opacity={0.6} filter="url(#rglow)" />
                  <line x1={l.x} x2={l.x} y1={l.y0 + 20} y2={l.ends ? l.y1 - 90 : l.y1 - 20} stroke={st.core} strokeWidth={1.2} opacity={0.95} />
                </g>
              );
            })}

            {L.branches.map((b) => {
              // a glowing curve in the lane's own colours, from where it splits off to where its lane starts
              const st = styleOf(b.style);
              const my = (b.from.y + b.to.y) / 2;
              const d = `M${b.from.x},${b.from.y} C${b.from.x},${my} ${b.to.x},${my} ${b.to.x},${b.to.y}`;
              const w = b.style === 'what-if' ? 10 : b.kind === 'fan' ? 14 : 16;
              return (
                <g key={b.id} className={`rift-branch ${b.kind}`}>
                  {st.halo && <path d={d} stroke={st.halo} strokeWidth={w + 14} opacity={0.35} strokeLinecap="round" />}
                  <path d={d} stroke={`url(#rg-${b.style})`} strokeWidth={w} strokeLinecap="round" />
                  <path d={d} stroke={st.core} strokeWidth={1.2} opacity={0.9} />
                  {b.label && (
                    <text x={b.to.x + 12} y={b.to.y - 8}>
                      {b.label}
                    </text>
                  )}
                </g>
              );
            })}

            {L.doom && (
              <g className="doom-zone">
                <rect x={0} y={L.doom.y - 120} width={L.width} height={240} className="doom-band" />
                {L.doom.survivors.map((l) => (
                  <rect key={l.id} x={l.x - 30} y={L.doom.y - 60} width={60} height={L.height - L.doom.y} className="doom-aura" />
                ))}
                {L.doom.crashes.map((c, i) => (
                  <g key={i} className="doom-crash">
                    {[c.a, c.b].filter(Boolean).map((l) => (
                      <path key={l.id} d={`M${l.x},${c.y - 260} C${l.x},${c.y - 120} ${c.mx},${c.y - 90} ${c.mx},${c.y}`} stroke={`url(#rg-${l.style})`} strokeWidth={14} strokeLinecap="round" fill="none" className="doom-bend" />
                    ))}
                    <g transform={`translate(${c.mx},${c.y})`} className="doom-burst">
                      {Array.from({ length: 14 }, (_, k) => (
                        <line key={k} x1={0} y1={0} x2={Math.cos((k * Math.PI) / 7) * (k % 2 ? 30 : 58)} y2={Math.sin((k * Math.PI) / 7) * (k % 2 ? 30 : 58)} />
                      ))}
                      <circle r={13} />
                    </g>
                  </g>
                ))}
                {L.doom.shards.map((sh, i) => (
                  <rect
                    key={i}
                    className="doom-shard"
                    x={sh.x - sh.r / 2}
                    y={sh.y - sh.r / 2}
                    width={sh.r}
                    height={sh.r * 0.6}
                    fill={styleOf(sh.style).stops[2] || '#7dff5a'}
                    style={{ '--dx': sh.dx + 'px', '--dy': sh.dy + 'px', '--rot': sh.rot + 'deg', animationDelay: sh.d + 's', transformOrigin: `${sh.x}px ${sh.y}px`, transform: `translate(${sh.dx}px, ${sh.dy}px) rotate(${sh.rot}deg)` }}
                  />
                ))}
                <text x={L.width / 2} y={L.doom.y - 70} textAnchor="middle" className="doom-title">
                  DOOMSDAY
                </text>
                <text x={L.width / 2} y={L.doom.y - 44} textAnchor="middle" className="doom-sub">
                  The multiverse collapses. Only Earth-616, Earth-10005 B.1 and Earth-828 are left.
                </text>
              </g>
            )}

            {L.laneNames.filter((h) => !h.whatIf).map((h) => (
              <text key={h.id} className="rift-lane-name" x={h.x} y={h.y0 - 12} transform={`rotate(-90 ${h.x} ${h.y0 - 12})`} dx={-4} dy={-16}>
                {h.name}
              </text>
            ))}

            {L.connectors.map((c, i) => {
              if (c.reach) {
                // from the end of an old What If down to the event that pulls its hero back in
                // each dotted line gets its own track beside the target lane, so they don't sit on top of each other
                const n = L.connectors.filter((k) => k.reach).indexOf(c);
                const xv = c.to.x - 34 - n * 14;
                const d =
                  c.to.y - c.from.y < 420
                    ? `M${c.from.x},${c.from.y} C${c.from.x},${c.from.y + 120} ${c.to.x - 60},${c.to.y - 60} ${c.to.x - 8},${c.to.y - 4}`
                    : `M${c.from.x},${c.from.y} C${c.from.x},${c.from.y + 90} ${xv},${c.from.y + 60} ${xv},${c.from.y + 160} L${xv},${c.to.y - 120 - n * 10} C${xv},${c.to.y - 40} ${c.to.x - 30},${c.to.y - 8} ${c.to.x - 8},${c.to.y - 4}`;
                return (
                  <g key={i} className="rift-connector reach">
                    <path d={d} markerEnd="url(#ah-1c2445)" />
                    <text x={c.from.x + 8} y={c.from.y + 26} textAnchor="start">
                      {c.label}
                    </text>
                  </g>
                );
              }
              const d = `M${c.from.x},${c.from.y} C${c.from.x - 60},${c.from.y + 60} ${(c.from.x + c.to.x) / 2 + 40},${c.to.y + 90} ${c.to.x + 4},${c.to.y}`;
              return (
                <g key={i} className="rift-connector">
                  <path d={d} markerEnd="url(#ah-1c2445)" />
                  <text x={(c.from.x + c.to.x) / 2} y={(c.from.y + c.to.y) / 2 + 30}>
                    {c.label}
                  </text>
                </g>
              );
            })}

            {jStops.length > 1 && (
              <g className="rj-path">
                <path className="journey-glow" d={'M' + jStops.map((e) => `${e.x},${e.y}`).join(' L')} />
                <path className="journey-path" d={'M' + jStops.map((e) => `${e.x},${e.y}`).join(' L')} />
              </g>
            )}
            {L.events.map((e) => (
              <g key={e.id} className={`rift-tick ${match(e) && inJourney(e) ? "" : "dim"} ${L.doom && !SURVIVE_RIFT.has(e.lane) && e.lane !== "beginning" ? "ghost" : ""}`}>
                <line x1={e.x + e.side * (e.src ? 30 : 26)} x2={e.x + e.side * (e.src ? 20 : 9)} y1={e.y} y2={e.y} markerEnd="url(#ah-1c2445)" />
                {!e.src && <circle cx={e.x} cy={e.y} r={active === e.id ? 7 : 3.4} className={active === e.id ? 'on' : ''} />}
              </g>
            ))}
          </svg>

          {L.events.map((e) =>
            e.src ? (
              <a
                key={'b' + e.id}
                href={`#/read/${e.link.slug}?scene=${e.link.scene}`}
                className={`rl-bead ${match(e) && inJourney(e) ? '' : 'dim'} ${active === e.id ? 'on' : ''} ${L.doom && !SURVIVE_RIFT.has(e.lane) && e.lane !== 'beginning' ? 'ghost' : ''}`}
                style={{ left: e.x, top: e.y }}
                onMouseEnter={() => setActive(e.id)}
                aria-label={e.title}
              >
                <img src={e.src} alt="" loading="lazy" />
              </a>
            ) : null
          )}
          {jStops.map((e, i) => (
            <button key={'j' + e.id} className={`rj-stop ${i === stop ? 'on' : ''}`} style={{ left: e.x - 12, top: e.y - 12 }} onClick={() => goStop(i)} title={e.title}>
              {i + 1}
            </button>
          ))}
          {L.events.map((e) => {
            const Tag = e.link ? 'a' : 'div';
            const props = e.link ? { href: `#/read/${e.link.slug}${e.link.scene != null ? '?scene=' + e.link.scene : e.link.p ? '?p=' + e.link.p : ''}` } : {};
            return (
              <Tag
                key={e.id}
                {...props}
                className={`rift-label ${L.doom && !SURVIVE_RIFT.has(e.lane) && e.lane !== 'beginning' ? 'ghost' : ''} ${e.side > 0 ? 'right' : 'left'} ${e.link ? 'linked' : ''} ${match(e) && inJourney(e) ? '' : 'dim'} ${journey && journey.ids.has(e.id) ? 'rj-hit' : ''} ${active === e.id ? 'on' : ''}`}
                style={{ top: e.y - e.h / 2, left: e.side > 0 ? e.x + 30 : e.x - 30 - 210 }}
                title={e.link ? (e.scene ? `${e.scene.story} · read this scene` : 'Read this in the book') : undefined}
                onMouseEnter={() => setActive(e.id)}
              >
                <span className="rl-title">{e.title}</span>
                {e.date && <span className="rl-date">{e.date}</span>}
              </Tag>
            );
          })}
        </div>
      </div>
    </div>
  );
}
