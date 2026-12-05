import { useEffect, useMemo, useRef, useState } from 'react';
import { colorFor } from '../lib/universes.js';
import { themeIdFor, visibleColour } from '../lib/treeLayout.js';
import { THEMES } from '../lib/themes.js';

// ---------------------------------------------------------------------------
// A time axis that can show the Big Bang and a single year on the same line.
// The axis is split into eras, each with its own scale (log for deep time,
// years for the modern age), so zooming feels natural everywhere.
// ---------------------------------------------------------------------------
const ERAS = [
  { label: 'The Beginning', from: -Infinity, to: -1e12, x0: 0, x1: 70, map: () => 0.5 },
  { label: 'Cosmic ages', from: -1e12, to: -1e6, x0: 70, x1: 300, map: (y) => (12.2 - Math.log10(-y)) / (12.2 - 6) },
  { label: 'Ancient world', from: -1e6, to: 0, x0: 300, x1: 620, map: (y) => (6 - Math.log10(1 - y)) / 6 },
  { label: '1 – 1800', from: 0, to: 1800, x0: 620, x1: 940, map: (y) => y / 1800 },
  { label: '1800s', from: 1800, to: 1900, x0: 940, x1: 1240, map: (y) => (y - 1800) / 100 },
  { label: '1900 – 2030', from: 1900, to: 2061, x0: 1240, x1: 1240 + 161 * 16, map: (y) => (y - 1900) / 161 },
];
const OUTSIDE = { label: 'Outside time', x0: ERAS[ERAS.length - 1].x1 + 60, x1: ERAS[ERAS.length - 1].x1 + 200 };
const WIDTH = OUTSIDE.x1 + 40;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const xOf = (e) => {
  if (typeof e.year !== 'number') return OUTSIDE.x0 + 30 + ((e.timelineOrder * 37) % 80);
  const era = ERAS.find((r) => e.year >= r.from && e.year < r.to) || ERAS[ERAS.length - 1];
  const m = MONTHS.indexOf(e.timelineMonth);
  const y = e.year >= 1800 && m >= 0 ? e.year + m / 12 : e.year;
  return era.x0 + Math.max(0, Math.min(1, era.map(y))) * (era.x1 - era.x0);
};

const LANE_H = 30;
const AXIS_H = 52;

export default function HorizontalTimeline({ events, mode, selectedId, onSelect, matchSet, links, colourMode = 'book' }) {
  const wrapRef = useRef(null);
  const [view, setView] = useState({ x: 0, k: 1 });
  const [tip, setTip] = useState(null);
  const [width, setWidth] = useState(1000);
  const dragRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // fit the whole axis at first
  useEffect(() => {
    setView({ x: 20, k: Math.max(0.2, (width - 60) / WIDTH) });
  }, [width, mode]);

  // ---------- lanes ----------
  const lanes = useMemo(() => {
    if (mode !== 'lanes') return [{ id: 'all', label: '', events }];
    const by = {};
    for (const e of events) (by[e.designation] ||= []).push(e);
    const main = by['Earth-616'] || [];
    const others = Object.entries(by)
      .filter(([d]) => d !== 'Earth-616')
      .sort((a, b) => (themeIdFor(b[0]) ? 1 : 0) - (themeIdFor(a[0]) ? 1 : 0) || b[1].length - a[1].length);
    const big = others.filter(([d, l]) => l.length >= 3 || themeIdFor(d));
    const small = others.filter((o) => !big.includes(o)).flatMap(([, l]) => l);
    return [
      { id: 'Earth-616', label: 'Earth-616', events: main },
      ...big.map(([d, l]) => ({ id: d, label: d === 'Various' ? 'What If…?' : d, events: l })),
      ...(small.length ? [{ id: 'other', label: 'Other realities', events: small }] : []),
    ];
  }, [events, mode]);

  // dots, stacked so that events in the same place don't hide each other
  const placed = useMemo(() => {
    const out = [];
    let y0 = AXIS_H + 10;
    for (const lane of lanes) {
      const cols = {};
      let maxStack = 0;
      const sorted = [...lane.events].sort((a, b) => xOf(a) - xOf(b) || a.timelineOrder - b.timelineOrder);
      for (const e of sorted) {
        const key = Math.round((xOf(e) * view.k) / 9); // 9px columns on screen
        const n = (cols[key] = (cols[key] || 0) + 1) - 1;
        maxStack = Math.max(maxStack, n);
        out.push({ e, lane: lane.id, x: xOf(e), stack: n, laneY: y0 });
      }
      const h = mode === 'lanes' ? Math.max(LANE_H, Math.min(maxStack + 1, 9) * 9 + 14) : Math.max(200, Math.min(maxStack + 1, 60) * 9 + 20);
      lane.y = y0;
      lane.h = h;
      y0 += h;
    }
    return { dots: out, height: y0 + 20 };
  }, [lanes, view.k, mode]);

  // ---------- zoom & pan ----------
  useEffect(() => {
    const el = wrapRef.current;
    const onWheel = (ev) => {
      if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) {
        ev.preventDefault();
        setView((v) => ({ ...v, x: v.x - ev.deltaX }));
        return;
      }
      if (mode === 'lanes' && !ev.ctrlKey && !ev.metaKey) return; // lanes: the wheel scrolls up and down
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      const mx = ev.clientX - r.left - 150 * (mode === 'lanes');
      setView((v) => {
        const k = Math.max(0.15, Math.min(60, v.k * Math.exp(-ev.deltaY * 0.0018)));
        return { k, x: mx - ((mx - v.x) * k) / v.k };
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [mode]);
  const onPointerDown = (e) => {
    dragRef.current = { x: e.clientX, vx: view.x, moved: false };
    const move = (ev) => {
      const d = dragRef.current;
      if (!d) return;
      if (Math.abs(ev.clientX - d.x) > 4) d.moved = true;
      setView((v) => ({ ...v, x: d.vx + ev.clientX - d.x }));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setTimeout(() => (dragRef.current = null), 0);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const zoomTo = (x0, x1) => {
    const k = Math.max(0.15, Math.min(60, (width - 220) / (x1 - x0)));
    setView({ k, x: 40 - x0 * k });
  };

  // ---------- ticks for the current zoom ----------
  const ticks = useMemo(() => {
    const out = ERAS.map((r) => ({ x: r.x0, label: r.label, era: true }));
    out.push({ x: OUTSIDE.x0, label: OUTSIDE.label, era: true });
    const modern = ERAS[ERAS.length - 1];
    const step = view.k > 3 ? 1 : view.k > 1.2 ? 5 : 10;
    for (let y = 1900; y <= 2060; y += step) out.push({ x: modern.x0 + ((y - 1900) / 161) * (modern.x1 - modern.x0), label: String(y), era: false, major: y % 10 === 0 });
    if (view.k > 1.5) for (let y = 1810; y < 1900; y += 10) out.push({ x: ERAS[4].x0 + ((y - 1800) / 100) * 300, label: String(y), era: false });
    return out;
  }, [view.k]);

  const colour = (e) => {
    if (colourMode === 'franchise') return colorFor(e.universe);
    const t = themeIdFor(e.designation);
    if (e.designation === 'Various') return '#bc3fde';
    return t ? visibleColour(t) : '#7fd8ac';
  };
  const laneOffset = mode === 'lanes' ? 150 : 0;
  const sx = (x) => laneOffset + view.x + x * view.k;
  const tipE = tip && events.find((e) => e.id === tip.id);

  return (
    <div className={`htl ${mode}`} ref={wrapRef} onPointerDown={onPointerDown}>
      <div className="htl-bar">
        <span className="dim">Jump to:</span>
        {ERAS.map((r) => (
          <button key={r.label} onClick={() => zoomTo(r.x0 - 20, r.x1 + 20)}>
            {r.label}
          </button>
        ))}
        <button onClick={() => zoomTo(ERAS[5].x0 + 100 * 16, ERAS[5].x1)}>2000 onwards</button>
        <button onClick={() => setView({ x: 20, k: Math.max(0.2, (width - 60 - laneOffset) / WIDTH) })}>Fit all</button>
        <span className="htl-zoom">
          <button onClick={() => setView((v) => ({ k: Math.min(60, v.k * 1.6), x: width / 2 - ((width / 2 - v.x) * Math.min(60, v.k * 1.6)) / v.k }))} aria-label="Zoom in">+</button>
          <button onClick={() => setView((v) => ({ k: Math.max(0.15, v.k / 1.6), x: width / 2 - ((width / 2 - v.x) * Math.max(0.15, v.k / 1.6)) / v.k }))} aria-label="Zoom out">−</button>
        </span>
        <span className="dim htl-hint">{mode === 'lanes' ? 'Ctrl + scroll or pinch to zoom · drag sideways to move' : 'Scroll to zoom · drag to move'}</span>
      </div>
      <svg width="100%" height={placed.height} className="htl-svg">
        {mode === 'lanes' &&
          lanes.map((l, i) => (
            <g key={l.id}>
              <rect x={0} y={l.y} width="100%" height={l.h} className={i % 2 ? 'lane odd' : 'lane'} />
              <rect x={0} y={l.y} width={4} height={l.h} fill={l.id === 'Various' ? '#bc3fde' : themeIdFor(l.id) ? visibleColour(themeIdFor(l.id)) : '#3a4a44'} />
            </g>
          ))}
        <g className="htl-ticks">
          {ticks.map((t, i) => {
            const x = sx(t.x);
            if (x < laneOffset - 2 || x > width + 40) return null;
            const nextEra = t.era ? ticks.filter((o) => o.era && o.x > t.x).sort((a, b) => a.x - b.x)[0] : null;
            const roomy = !t.era || !nextEra || (nextEra.x - t.x) * view.k > t.label.length * 7.5 + 10;
            return (
              <g key={i} transform={`translate(${x},0)`} className={t.era ? 'era' : t.major ? 'major' : ''}>
                <line y1={t.era ? 0 : 30} y2={placed.height} />
                {roomy && (
                  <text x={4} y={t.era ? 16 : 44}>
                    {t.label}
                  </text>
                )}
              </g>
            );
          })}
        </g>
        <g>
          {placed.dots.map(({ e, x, stack, laneY }) => {
            const X = sx(x);
            if (X < laneOffset - 10 || X > width + 10) return null;
            const Y = laneY + (mode === 'lanes' ? 12 + Math.min(stack, 8) * 9 : 180 - Math.min(stack, 58) * 9 + 10);
            const dim = matchSet && !matchSet.has(e.id);
            return (
              <circle
                key={e.id}
                cx={X}
                cy={Y}
                r={e.id === selectedId ? 7 : 4.2}
                fill={colour(e)}
                className={`${dim ? 'dim' : ''} ${links?.events[e.id] ? 'linked' : ''} ${e.id === selectedId ? 'sel' : ''}`}
                onPointerEnter={(ev) => {
                  const r = wrapRef.current.getBoundingClientRect();
                  setTip({ id: e.id, x: ev.clientX - r.left, y: ev.clientY - r.top + wrapRef.current.scrollTop });
                }}
                onPointerLeave={() => setTip(null)}
                onClick={() => !dragRef.current?.moved && onSelect(e.id)}
              />
            );
          })}
        </g>
        {mode === 'lanes' && (
          <g className="lane-labels">
            {lanes.map((l) => (
              <g key={l.id}>
                <rect x={0} y={l.y} width={150} height={l.h} className="lane-label-bg" />
                <text x={12} y={l.y + Math.min(l.h / 2, 20)} dy="0.35em">
                  {l.label}
                  <tspan className="n"> {l.events.length}</tspan>
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
      {tipE && (
        <div className="tree-tip" style={{ left: tip.x, top: tip.y }}>
          <b>{tipE.title}</b>
          <span>
            {[tipE.timelineMonth, tipE.timelineYear].filter((v) => v && v !== '?').join(' ')} · {tipE.designation}
          </span>
          {tipE.notes && <em>{tipE.notes}</em>}
          {links?.events[tipE.id] && <span className="tip-book">📖 Told in the book</span>}
        </div>
      )}
    </div>
  );
}
