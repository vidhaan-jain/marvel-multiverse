import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { colorFor } from '../lib/universes.js';
import { useDoom, SURVIVE_TREE, collapseSeen, markCollapseSeen } from '../lib/doomsday.js';
import { THEMES } from '../lib/themes.js';
import { themeIdFor } from '../lib/treeLayout.js';

const MIN_K = 0.06;
const MAX_K = 6;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Pale colours vanish on paper, so they are drawn in a darker ink of the same hue.
const inkify = (c) => {
  if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c;
  const n = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const lum = (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) / 255;
  if (lum < 0.55) return c;
  const k = 0.55 / lum;
  return '#' + n.map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join('');
};
const when = (e) => [e.timelineMonth, e.timelineYear].filter((v) => v && v !== '?').join(' ') || 'Date unknown';

// Soft clouds of colour behind the tree, like the mist around Yggdrasil in Loki
function makeMist(b) {
  const cols = ['#d9c49a', '#c9b28a', '#e3d2ae', '#bfa77c', '#d6c29c', '#cbb48e', '#e0cba4']; // parchment stains
  const out = [];
  for (let i = 0; i < 16; i++) {
    const r1 = Math.abs(Math.sin(i * 4.1) * 1000) % 1;
    const r2 = Math.abs(Math.sin(i * 7.7) * 1000) % 1;
    const r3 = Math.abs(Math.sin(i * 2.3) * 1000) % 1;
    out.push({ x: b.minX + r1 * (b.maxX - b.minX), y: b.minY + r2 * (b.maxY - b.minY), rx: 500 + r3 * 900, ry: 300 + r1 * 600, c: cols[i % cols.length], o: 0.18 + r2 * 0.2 });
  }
  return out;
}

function makeStars(b, count = 300) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    const r2 = Math.abs(Math.sin(i * 78.233) * 12345.6789) % 1;
    const r3 = Math.abs(Math.sin(i * 3.7) * 999.1) % 1;
    out.push({ x: b.minX + r1 * (b.maxX - b.minX), y: b.minY + r2 * (b.maxY - b.minY), r: 0.6 + r3 * 2.2, o: 0.2 + r3 * 0.55, pink: i % 3 === 0 });
  }
  return out;
}

// Leaf shape for realms, pointing right, 46 units long
const LEAF = 'M0,0 C12,-15 32,-15 46,0 C32,15 12,15 0,0 Z';

const TOUR = [
  { focus: { type: 'all' }, title: 'This is Yggdrasil', text: 'The whole multiverse as one tree. Drag to move, scroll or pinch to zoom, and click any dot to read about that event.' },
  { focus: { type: 'base' }, title: 'Every universe starts here', text: 'There is no main universe. Every Earth, including Earth-616, grows out of this one glowing point. The roots below hold what came before time itself.' },
  { focus: { type: 'branch', id: 'Earth-10005' }, title: 'Branches, rings and forks', text: 'Each branch is a universe, and every dot is an event. The further a dot is from the start, the later it happens; the faint rings mark eras and decades. Earth-10005 even forks in 1973: the original timeline (A) ends, the revised one (B) carries on.' },
  { focus: { type: 'whatif' }, title: 'Purple twigs are What If…?', text: "Realities that budded off Earth-616 and could have happened differently, including every What If…? story in the book. Click a twig's tip to read it." },
  { focus: { type: 'realms' }, title: 'Leaves are realms, bubbles are dimensions', text: 'Realms like Asgard are places inside a universe, so they hang on its branch as leaves. Dimensions like the Quantum Realm sit beside reality, drawn as glowing bubbles. The TVA floats above the whole tree, outside time.' },
  { focus: { type: 'incursion' }, title: 'Incursions', text: 'When two universes collide, both are destroyed. Incursions are drawn as two branches crashing together.' },
  { focus: { type: 'all' }, title: 'Grow it yourself', text: 'Use the time slider at the bottom to grow the tree through the story, or press ▶ to watch it grow. Gold-ringed dots are told in the book: click one and press "Read in the book".' },
];

export default function YggdrasilTree({ layout, matchSet, selectedId, onSelect, focus, colourMode = 'book', journey = null }) {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const gRef = useRef(null);
  const view = useRef({ x: 0, y: 0, k: 1 });
  const drag = useRef({ moved: false });
  const anim = useRef(0);
  const [tip, setTip] = useState(null);
  const doom = useDoom();
  const [doomPlay, setDoomPlay] = useState(false);
  useEffect(() => {
    if (!doom || collapseSeen('tree')) return;
    setDoomPlay(true);
    const t = setTimeout(() => {
      setDoomPlay(false);
      markCollapseSeen('tree');
    }, 5200);
    return () => clearTimeout(t);
  }, [doom]);
  // which branches survive Doomsday (a What If twig never does)
  const lineDoomed = (id) => doom && !SURVIVE_TREE.has(id);
  const [until, setUntil] = useState(layout.maxOrder);
  const [playing, setPlaying] = useState(false);
  const [legend, setLegend] = useState(true);
  const [tour, setTour] = useState(() => {
    try {
      return localStorage.getItem('ygg-tour-done') ? -1 : 0;
    } catch {
      return 0;
    }
  });

  const dotById = useMemo(() => Object.fromEntries(layout.dots.map((d) => [d.id, d])), [layout]);
  const stars = useMemo(() => makeStars(layout.bounds, 420), [layout]);
  const mist = useMemo(() => makeMist(layout.bounds), [layout]);

  // ---------- camera ----------
  const apply = useCallback(() => {
    const { x, y, k } = view.current;
    gRef.current?.setAttribute('transform', `translate(${x},${y}) scale(${k})`);
    const svg = svgRef.current;
    if (svg) {
      svg.style.setProperty('--k', k);
      svg.classList.toggle('far', k < 0.32);
      svg.classList.toggle('tiny', k < 0.16);
      svg.classList.toggle('near', k > 1.1);
    }
  }, []);
  const size = () => {
    const r = wrapRef.current.getBoundingClientRect();
    return { w: r.width, h: r.height };
  };
  const flyToBox = useCallback(
    (x0, y0, x1, y1, maxK = 2) => {
      const { w, h } = size();
      const k = clamp(Math.min(w / (x1 - x0), h / (y1 - y0)), MIN_K, maxK);
      const target = { k, x: w / 2 - ((x0 + x1) / 2) * k, y: h / 2 - ((y0 + y1) / 2) * k };
      const from = { ...view.current };
      const start = performance.now();
      cancelAnimationFrame(anim.current);
      const step = (now) => {
        const t = Math.min(1, (now - start) / 650);
        const e = 1 - Math.pow(1 - t, 3);
        view.current = { k: from.k + (target.k - from.k) * e, x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e };
        apply();
        if (t < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [apply]
  );
  const fitAll = useCallback(() => {
    const b = layout.bounds;
    flyToBox(b.minX, b.minY, b.maxX, b.maxY);
  }, [layout, flyToBox]);
  const zoomBy = (f, cx, cy) => {
    const { w, h } = size();
    const px = cx ?? w / 2;
    const py = cy ?? h / 2;
    const v = view.current;
    const k = clamp(v.k * f, MIN_K, MAX_K);
    view.current = { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
    apply();
  };

  useEffect(() => {
    const b = layout.bounds;
    const { w, h } = size();
    const k = Math.min(w / (b.maxX - b.minX), h / (b.maxY - b.minY));
    view.current = { k, x: w / 2 - ((b.minX + b.maxX) / 2) * k, y: h / 2 - ((b.minY + b.maxY) / 2) * k };
    apply();
  }, [layout, apply]);

  useEffect(() => {
    const svg = svgRef.current;
    const onWheel = (ev) => {
      ev.preventDefault();
      cancelAnimationFrame(anim.current);
      const r = svg.getBoundingClientRect();
      const d = ev.ctrlKey ? ev.deltaY * 3 : ev.deltaY;
      zoomBy(Math.exp(-d * 0.0015), ev.clientX - r.left, ev.clientY - r.top);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  });

  const onPointerDown = (ev) => {
    cancelAnimationFrame(anim.current);
    drag.current = { moved: false, pointers: new Map([[ev.pointerId, { x: ev.clientX, y: ev.clientY }]]) };
    const sx = ev.clientX;
    const sy = ev.clientY;
    let last = { x: ev.clientX, y: ev.clientY };
    let lastDist = null;
    const move = (e) => {
      const ps = drag.current.pointers;
      if (!ps.has(e.pointerId)) return;
      ps.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 4) drag.current.moved = true;
      if (ps.size === 2) {
        const [a, b] = [...ps.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const r = svgRef.current.getBoundingClientRect();
        if (lastDist) zoomBy(dist / lastDist, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        lastDist = dist;
        return;
      }
      view.current.x += e.clientX - last.x;
      view.current.y += e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      apply();
    };
    const down = (e) => {
      if (e.pointerType === 'touch') drag.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const up = (e) => {
      drag.current.pointers.delete(e.pointerId);
      lastDist = null;
      if (drag.current.pointers.size === 1) last = [...drag.current.pointers.values()][0];
      if (drag.current.pointers.size === 0) {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        window.removeEventListener('pointerdown', down);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('pointerdown', down);
  };

  // ---------- flying to things ----------
  const flyTo = useCallback(
    (f) => {
      if (!f) return;
      if (f.type === 'all') return fitAll();
      if (f.type === 'y') return flyToBox(-500, f.y - 350, 500, f.y + 350, 1.4);
      if (f.type === 'base') return flyToBox(-420, layout.base.y - 420, 420, layout.base.y + 160, 1.4);
      const box = (pts, pad = 160, maxK = 2) => {
        if (!pts.length) return;
        const xs = pts.map((p) => p.x);
        const ys = pts.map((p) => p.y);
        flyToBox(Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad, maxK);
      };
      if (f.type === 'journey') return box(layout.dots.filter((d) => f.ids.has(d.id)).map((d) => ({ x: d.x, y: d.y })), 220, 1.2);
      if (f.type === 'whatif') return box(layout.lines.filter((l) => l.kind === 'whatif').slice(0, 6).flatMap((l) => [l.start, l.tip]), 120);
      if (f.type === 'realms') return box([...layout.realms, ...layout.dimensions.map((d) => ({ x: d.cx, y: d.cy }))].slice(0, 6), 220, 1.3);
      if (f.type === 'incursion') return box(layout.incursions.map((c) => ({ x: c.x, y: c.y })), 320, 1.2);
      // a branch and its sub-branches
      const ids = new Set([f.id, ...layout.lines.filter((l) => l.parent === f.id).map((l) => l.id)]);
      const pts = layout.dots.filter((d) => ids.has(d.line)).map((d) => ({ x: d.x, y: d.y }));
      const br = layout.lines.find((l) => l.id === f.id);
      if (br) pts.push(br.start);
      box(pts, 200, 2.2);
    },
    [layout, fitAll, flyToBox]
  );
  useEffect(() => flyTo(focus), [focus, flyTo]);

  // ---------- keyboard: + and − zoom, arrows move, 0 shows the whole tree
  useEffect(() => {
    const onKey = (ev) => {
      if (/input|select|textarea/i.test(document.activeElement?.tagName || '')) return;
      const step = 120;
      if (ev.key === '+' || ev.key === '=') zoomBy(1.3);
      else if (ev.key === '-' || ev.key === '_') zoomBy(1 / 1.3);
      else if (ev.key === '0') fitAll();
      else if (ev.key.startsWith('Arrow')) {
        cancelAnimationFrame(anim.current);
        view.current.x += ev.key === 'ArrowLeft' ? step : ev.key === 'ArrowRight' ? -step : 0;
        view.current.y += ev.key === 'ArrowUp' ? step : ev.key === 'ArrowDown' ? -step : 0;
        apply();
      } else return;
      ev.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const onDouble = (ev) => {
    const r = svgRef.current.getBoundingClientRect();
    cancelAnimationFrame(anim.current);
    zoomBy(ev.shiftKey ? 1 / 1.8 : 1.8, ev.clientX - r.left, ev.clientY - r.top);
  };
  // quick places to fly to
  const QUICK = [
    { label: 'Whole tree', f: { type: 'all' } },
    { label: 'The Beginning', f: { type: 'base' } },
    { label: 'Earth-616', f: { type: 'branch', id: 'Earth-616' } },
    { label: 'Earth-10005', f: { type: 'branch', id: 'Earth-10005' } },
    { label: 'Earth-828', f: { type: 'branch', id: 'Earth-828' } },
    { label: 'What Ifs', f: { type: 'whatif' } },
    { label: 'Realms', f: { type: 'realms' } },
    { label: 'Incursions', f: { type: 'incursion' } },
  ].filter((q) => q.f.type !== 'branch' || layout.lines.some((l) => l.id === q.f.id));

  useEffect(() => {
    const d = selectedId && dotById[selectedId];
    if (!d) return;
    const { w, h } = size();
    const v = view.current;
    const sx = d.x * v.k + v.x;
    const sy = d.y * v.k + v.y;
    if (sx < 40 || sy < 40 || sx > w - 40 || sy > h - 40 || v.k < 0.6) flyToBox(d.x - 260, d.y - 200, d.x + 260, d.y + 200, Math.max(v.k, 1.2));
  }, [selectedId, dotById, flyToBox]);

  // ---------- grow the tree with the time slider ----------
  useEffect(() => {
    if (!playing) return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      setUntil((u) => {
        const next = u + ((now - last) / 1000) * 45;
        if (next >= layout.maxOrder) {
          setPlaying(false);
          return layout.maxOrder;
        }
        return next;
      });
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, layout.maxOrder]);
  const play = () => {
    if (until >= layout.maxOrder) setUntil(1);
    setPlaying((p) => !p);
  };
  const shownUntil = Math.round(until);
  const eraAt = useMemo(() => {
    let best = null;
    for (const d of layout.dots) if (d.event && d.order <= shownUntil && (!best || d.order > best.order)) best = d;
    return best ? best.event.storyEra : 'The Beginning';
  }, [layout, shownUntil]);

  // ---------- tour ----------
  useEffect(() => {
    if (tour >= 0 && TOUR[tour]) flyTo(TOUR[tour].focus);
  }, [tour, flyTo]);
  const endTour = () => {
    setTour(-1);
    try {
      localStorage.setItem('ygg-tour-done', '1');
    } catch {}
    fitAll();
  };

  // ---------- hover + click ----------
  const idFrom = (t) => t?.closest?.('[data-id]')?.getAttribute('data-id');
  const onOver = (ev) => {
    const id = idFrom(ev.target);
    if (!id) return setTip(null);
    const r = wrapRef.current.getBoundingClientRect();
    setTip({ id, x: ev.clientX - r.left, y: ev.clientY - r.top });
  };
  const onClick = (ev) => {
    if (drag.current.moved) return;
    const id = idFrom(ev.target);
    if (!id) return;
    const d = dotById[id];
    if (d?.story) window.location.hash = '#/read/' + d.story.slug;
    else if (d) onSelect(id);
    else if (id.startsWith('glossary:')) window.location.hash = '#/glossary/' + id.slice(9);
  };

  // ---------- drawing ----------
  const lineMatches = useMemo(() => {
    if (!matchSet) return null;
    const s = new Set();
    for (const d of layout.dots) if (matchSet.has(d.id)) s.add(d.line);
    return s;
  }, [matchSet, layout]);

  const dotFill = (d) => {
    if (d.whatIf) return '#e07cff';
    if (d.line === 'roots') return '#d9a066';
    if (d.line === 'tva') return '#f0a830';
    if (colourMode === 'franchise') return colorFor(d.event?.universe);
    if (!themeIdFor(d.event?.designation)) return '#3f7f62';
    const sub = layout.lines.find((l) => l.id === d.line && l.kind === 'timeline');
    const t = THEMES[sub?.theme || themeIdFor(d.event.designation)];
    return inkify(t.border === '#000000' || t.border === '#ffffff' ? t.frame : t.border);
  };
  const lineColour = (l) => inkify(colourMode === 'franchise' && l.kind !== 'whatif' ? colorFor(l.universe) : l.color);

  const scene = useMemo(() => {
    const vis = (from) => from <= shownUntil;
    const lineDots = {};
    for (const d of layout.dots) (lineDots[d.line] ||= []).push(d);
    const growth = (l) => {
      const ds = lineDots[l.id] || [];
      if (!ds.length) return vis(l.from) ? 1 : 0;
      const shown = ds.filter((d) => d.order <= shownUntil).length;
      return shown ? Math.max(0.35, shown / ds.length) : 0;
    };
    return (
      <>
        <g className="mist">
          {mist.map((m, i) => (
            <ellipse key={i} cx={m.x} cy={m.y} rx={m.rx} ry={m.ry} fill={m.c} opacity={m.o} />
          ))}
        </g>
        <circle className="start-glow" cx={layout.start.x} cy={layout.start.y - 300} r={1100} />
        <g className="stars">
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} className={s.pink ? 'pink' : ''} />
          ))}
        </g>

        <g className="rings">
          {layout.rings.map((g) => {
            const a = (70 * Math.PI) / 180;
            const x1 = -Math.sin(a) * g.r;
            const y1 = -Math.cos(a) * g.r;
            return (
              <g key={g.label} className={g.major ? 'major' : ''}>
                <path d={`M${x1},${y1} A${g.r},${g.r} 0 0 1 ${-x1},${y1}`} />
                <text x={0} y={-g.r - 8} textAnchor="middle">
                  {g.label}
                </text>
              </g>
            );
          })}
        </g>

        <g className="roots">
          {layout.rootLines.map((r, i) => (
            <path key={i} d={r.d} strokeWidth={r.width} />
          ))}
        </g>

        <g className="dims">
          {layout.dimensions.map((d) => (
            <g key={d.id} data-id={'glossary:' + d.id} className={`dim-ring ${vis(d.from) ? '' : 'hidden'}`} style={{ '--c': d.color }}>
              <ellipse cx={d.cx} cy={d.cy} rx={d.rx} ry={d.ry} />
              <ellipse className="dim-inner" cx={d.cx} cy={d.cy} rx={d.rx - 10} ry={d.ry - 8} />
              <text x={d.cx + d.rx + 12} y={d.cy} dy="0.35em">
                {d.name}
              </text>
            </g>
          ))}
        </g>

        <g className="lines">
          {layout.lines.map((l) => {
            const g = growth(l);
            if (!g) return null;
            return (
              <path
                key={l.id}
                d={l.path}
                pathLength={1}
                strokeDasharray={l.ended ? '0.82 0.03 0.02 0.03 0.01 0.09' : `${g} 1`}
                strokeWidth={l.width}
                stroke={lineColour(l)}
                className={`ln ${l.kind} ${lineDoomed(l.id) ? 'doomed' : doom ? 'survivor' : ''} ${lineMatches && !lineMatches.has(l.id) && !lineMatches.has(l.id.replace('twig-', '')) ? 'dim' : ''}`}
              />
            );
          })}
        </g>

        <circle className="start-core" cx={layout.start.x} cy={layout.start.y} r={90} />

        <g className="realms">
          {layout.realms.map((r) => (
            <g
              key={r.id}
              data-id={'glossary:' + r.id}
              className={`realm ${vis(r.from) ? '' : 'hidden'}`}
              transform={`translate(${r.x},${r.y}) rotate(${r.side < 0 ? 180 - r.angle : -r.angle})`}
            >
              <path d={LEAF} />
              <path className="vein" d="M2,0 L42,0" />
              <text x={54} dy="0.35em" transform={r.side < 0 ? 'rotate(180 54 0)' : undefined} textAnchor={r.side < 0 ? 'end' : 'start'}>
                {r.name}
              </text>
            </g>
          ))}
        </g>

        <g className="incursions">
          {layout.incursions.map((c, i) => (
            <g key={i} className={`incursion ${vis(c.from) ? '' : 'hidden'} ${doom ? 'doomed' : ''}`}>
              {c.paths.map((p, j) => (
                <path key={j} d={p} className={`inc-branch b${j}`} />
              ))}
              <g transform={`translate(${c.x},${c.y})`} className="burst">
                {Array.from({ length: 12 }, (_, k) => (
                  <line key={k} x1={0} y1={0} x2={Math.cos((k * Math.PI) / 6) * (k % 2 ? 26 : 44)} y2={Math.sin((k * Math.PI) / 6) * (k % 2 ? 26 : 44)} />
                ))}
                <circle r={11} />
              </g>
              <text x={c.x} y={c.y - 58} textAnchor="middle" className="inc-label">
                {c.name}
              </text>
              {c.subtitle && (
                <text x={c.x} y={c.y - 58} dy="1.3em" textAnchor="middle" className="inc-sub">
                  {c.subtitle}
                </text>
              )}
            </g>
          ))}
        </g>

        {doom && (
          <g className="doom-tips">
            {layout.lines
              .filter((l) => lineDoomed(l.id) && l.kind !== 'whatif' && growth(l))
              .map((l) => (
                <g key={l.id} transform={`translate(${l.tip.x},${l.tip.y})`} className="doom-burst">
                  {Array.from({ length: 12 }, (_, k) => (
                    <line key={k} x1={0} y1={0} x2={Math.cos((k * Math.PI) / 6) * (k % 2 ? 40 : 80)} y2={Math.sin((k * Math.PI) / 6) * (k % 2 ? 40 : 80)} />
                  ))}
                  <circle r={18} />
                </g>
              ))}
          </g>
        )}

        {journey && journey.points.length > 1 && (
          <g className="journey">
            <path className="journey-glow" d={'M' + journey.points.map((p) => `${p.x},${p.y}`).join(' L')} />
            <path className="journey-path" d={'M' + journey.points.map((p) => `${p.x},${p.y}`).join(' L')} />
            {journey.points.map((p, i) => (
              <g key={p.id} transform={`translate(${p.x},${p.y})`} className="journey-stop" onClick={() => onSelect(p.id)}>
                <circle r={11} />
                <text y={4} textAnchor="middle">
                  {i + 1}
                </text>
              </g>
            ))}
          </g>
        )}

        <g className="dots">
          {layout.dots.map((d) =>
            d.order > shownUntil ? null : (
              <circle
                key={d.id}
                data-id={d.id}
                cx={d.x}
                cy={d.y}
                r={d.r}
                fill={dotFill(d)}
                className={`${lineDoomed(d.line) && d.line !== 'roots' && d.line !== 'tva' ? 'doomed' : ''} ${matchSet ? (matchSet.has(d.id) || (d.story && !matchSet.size) ? 'hit' : 'dim') : ''} ${d.id === selectedId ? 'sel' : ''} ${d.linked ? 'linked' : ''} ${d.whatIf ? 'wi' : ''}`}
              />
            )
          )}
        </g>

        <g className="labels">
          <text className="trunk-label" x={layout.start.x} y={layout.start.y + 150} textAnchor="middle">
            Where every universe begins
          </text>
          {layout.lines
            .filter((l) => l.showLabel && growth(l))
            .map((l) => (
              <text
                key={l.id}
                x={l.tip.x + l.side * 12}
                y={l.tip.y}
                textAnchor={l.side < 0 ? 'end' : 'start'}
                className={`branch-label ${lineDoomed(l.id) ? 'doomed' : ''} ${l.kind} ${l.count >= 8 || l.kind === 'timeline' ? 'major' : ''} ${lineMatches && !lineMatches.has(l.id) ? 'dim' : ''}`}
              >
                <tspan className="bl-name">{l.label}</tspan>
                <tspan className="bl-sub" x={l.tip.x + l.side * 12} dy="1.25em">
                  {l.subtitle}
                  {l.count ? ` · ${l.count}` : ''}
                  {l.ended ? ' · ended' : ''}
                </tspan>
              </text>
            ))}
          {layout.lines
            .filter((l) => l.kind === 'whatif' && growth(l))
            .map((l) => (
              <text key={l.id} x={l.tip.x + l.side * 12} y={l.tip.y} dy="0.35em" textAnchor={l.side < 0 ? 'end' : 'start'} className={`twig-label ${doom ? 'doomed' : ''} ${l.fromBook ? 'book' : ''}`}>
                {l.label.replace(/^What If\.\.\.\s*/i, '')}
              </text>
            ))}
        </g>
      </>
    );
  }, [layout, stars, matchSet, lineMatches, selectedId, shownUntil, colourMode, doom]);

  const tipDot = tip && dotById[tip.id];

  return (
    <div className={`tree-wrap ${doom ? 'doom' : ''} ${doomPlay ? 'doom-play' : ''}`} ref={wrapRef}>
      {doom && (
        <div className="doom-caption">
          <b>Doomsday</b>
          <span>The multiverse has collapsed. Only Earth-616, Earth-10005 B.1 and Earth-828 are left.</span>
        </div>
      )}
      <svg ref={svgRef} className="tree" onDoubleClick={onDouble} onPointerDown={onPointerDown} onPointerOver={onOver} onPointerLeave={() => setTip(null)} onClick={onClick}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="trunkGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#3b1410" />
            <stop offset="45%" stopColor="#ad1d1d" />
            <stop offset="80%" stopColor="#cd7760" />
            <stop offset="100%" stopColor="#f6e8c0" />
          </linearGradient>
          <radialGradient id="startGlow">
            <stop offset="0%" stopColor="#e9c98c" stopOpacity="0.55" />
            <stop offset="35%" stopColor="#d9b877" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#f3ead8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="startCore">
            <stop offset="0%" stopColor="#fffaf0" stopOpacity="1" />
            <stop offset="30%" stopColor="#c9a24a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#a8822e" stopOpacity="0" />
          </radialGradient>
          <filter id="mistBlur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="120" />
          </filter>
        </defs>
        <g ref={gRef}>{scene}</g>
      </svg>

      {legend && (
        <aside className="ygg-legend">
          <div className="lg-head">
            <b>How to read Yggdrasil</b>
            <button onClick={() => setLegend(false)} aria-label="Hide legend">
              ×
            </button>
          </div>
          <ul>
            <li><i className="lg-start" /> Start: where every universe begins</li>
            <li><i className="lg-root" /> Roots: The Beginning, before time</li>
            <li><i className="lg-branch" /> Branch: a universe (Earth-616 is one of many)</li>
            <li><i className="lg-ring2" /> Rings: time. Further from the start = later</li>
            <li><i className="lg-fork" /> Fork: a timeline splitting inside a universe</li>
            <li><i className="lg-twig" /> Purple twig: a What If…? reality</li>
            <li><i className="lg-leaf" /> Leaf: a realm (Asgard, Jotunheim…)</li>
            <li><i className="lg-ring" /> Ring: a dimension (TVA, Quantum Realm…)</li>
            <li><i className="lg-burst" /> Burst: an incursion, universes colliding</li>
            <li><i className="lg-dot" /> Dot: an event · <i className="lg-linked" /> told in the book</li>
          </ul>
          <button className="link" onClick={() => setTour(0)}>
            Take the tour →
          </button>
        </aside>
      )}
      {!legend && (
        <button className="lg-open" onClick={() => setLegend(true)}>
          Legend
        </button>
      )}

      <div className="time-bar">
        <button onClick={play} aria-label={playing ? 'Pause' : 'Grow the tree'}>
          {playing ? '❚❚' : '▶'}
        </button>
        <input
          type="range"
          min={1}
          max={layout.maxOrder}
          value={shownUntil}
          onChange={(e) => {
            setPlaying(false);
            setUntil(Number(e.target.value));
          }}
          aria-label="Grow the tree up to this point in the story"
        />
        <span className="time-label">{shownUntil >= layout.maxOrder ? 'Whole story' : eraAt}</span>
      </div>

      <div className="tree-quick" role="toolbar" aria-label="Fly to">
        {QUICK.map((q) => (
          <button key={q.label} onClick={() => flyTo(q.f)}>
            {q.label}
          </button>
        ))}
        <span className="tree-keys">Drag to move · scroll or double-click to zoom · + − 0 and arrow keys</span>
      </div>

      <div className="tree-controls">
        <button onClick={() => zoomBy(1.4)} aria-label="Zoom in">+</button>
        <button onClick={() => zoomBy(1 / 1.4)} aria-label="Zoom out">−</button>
        <button onClick={fitAll}>Whole tree</button>
      </div>

      {tour >= 0 && TOUR[tour] && (
        <div className="tour">
          <p className="tour-step">
            {tour + 1} / {TOUR.length}
          </p>
          <h3>{TOUR[tour].title}</h3>
          <p>{TOUR[tour].text}</p>
          <div className="tour-btns">
            <button className="link" onClick={endTour}>
              Skip
            </button>
            {tour > 0 && <button onClick={() => setTour(tour - 1)}>Back</button>}
            <button className="primary" onClick={() => (tour === TOUR.length - 1 ? endTour() : setTour(tour + 1))}>
              {tour === TOUR.length - 1 ? 'Start exploring' : 'Next'}
            </button>
          </div>
        </div>
      )}

      {tipDot && (
        <div className="tree-tip" style={{ left: tip.x, top: tip.y }}>
          {tipDot.story ? (
            <>
              <b>{tipDot.story.title}</b>
              <span>A What If…? story in the book · click to read</span>
            </>
          ) : (
            <>
              <b>{tipDot.event.title}</b>
              <span>
                {when(tipDot.event)} · {tipDot.event.designation}
              </span>
              {tipDot.event.notes && <em>{tipDot.event.notes}</em>}
              {tipDot.linked && <span className="tip-book">📖 Told in the book</span>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
