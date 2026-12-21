import { useMemo } from 'react';
import { THEMES } from '../lib/themes.js';

// The map of a chapter for the "Web" way of reading.
// Every scene is a picture on a web. Each universe in the chapter is its own strand, coming out
// from the centre; no strand is the main one. The faint gold thread joins the scenes in the
// order the book tells them, so you can see where the story jumps between worlds.
// Scenes you have read get a gold ring.

const W = 640;
const H = 600;
const CX = W / 2;
const CY = H / 2;

export const uColour = (u) => {
  const t = THEMES[u];
  if (!t) return '#8b6d4a';
  // the brighter of the two book colours, so dark frames still show up
  const lum = (c) => {
    if (!/^#[0-9a-f]{6}$/i.test(c || '')) return 0;
    const n = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    return (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) / 255;
  };
  const pick = lum(t.frame) < 0.18 && lum(t.border) > 0.18 && lum(t.border) < 0.85 ? t.border : t.frame;
  return pick;
};

export function layoutWeb(scenes) {
  const order = [];
  scenes.forEach((s) => {
    const u = s.universe || 'outside';
    if (!order.includes(u)) order.push(u);
  });
  const strands = order.map((u, k) => {
    const list = scenes.map((s, i) => ({ s, i })).filter((x) => (x.s.universe || 'outside') === u);
    // spread the strands around the centre; a chapter in one world becomes a spiral
    const a0 = -Math.PI * 0.85 + (k * Math.PI * 2) / order.length;
    return { u, a0, list };
  });
  // each universe gets a slice of the circle in proportion to its number of scenes,
  // and its scenes curl outwards through that slice like the arm of a spiral web
  const pos = {};
  const R = Math.min(W, H) / 2 - 50;
  const total = scenes.length;
  let at = -Math.PI * 0.9;
  strands.forEach((st) => {
    const n = st.list.length;
    const share = strands.length === 1 ? Math.PI * 3 : ((Math.PI * 2) * n) / total;
    const sweep = strands.length === 1 ? share : Math.max(0.35, share * 0.78);
    st.a0 = at + (share - sweep) / 2 + sweep / 2; // middle of the slice, for the label
    st.aEnd = at + (share - sweep) / 2 + sweep;
    st.list.forEach((x, j) => {
      const t = n === 1 ? 0.6 : j / (n - 1);
      const r = 62 + t * (R - 62);
      const a = at + (share - sweep) / 2 + t * sweep;
      pos[x.i] = { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) * 0.92 };
    });
    at += strands.length === 1 ? 0 : share;
  });
  return { strands, pos };
}

export default function ChapterWeb({ scenes, orbs, cur, visited, onPick }) {
  const { strands, pos } = useMemo(() => layoutWeb(scenes), [scenes]);
  const big = scenes.length <= 14;
  const r = big ? 19 : scenes.length <= 30 ? 15 : 11;
  return (
    <svg className="chapter-web" viewBox={`0 0 ${W} ${H}`} role="navigation" aria-label="Map of the scenes in this chapter">
      <defs>
        {scenes.map((s, i) =>
          orbs[i] ? (
            <pattern key={i} id={`cw-img-${i}`} patternContentUnits="objectBoundingBox" width="1" height="1">
              <image href={orbs[i].src} width="1" height="1" preserveAspectRatio="xMidYMid slice" />
            </pattern>
          ) : null
        )}
      </defs>
      <g className="cw-rings">
        {[0.3, 0.6, 0.92].map((k) => (
          <ellipse key={k} cx={CX} cy={CY} rx={(W / 2 - 40) * k} ry={(H / 2 - 40) * k * 0.9} />
        ))}
      </g>
      <g className="cw-strands">
        {strands.map(({ u, list }) => (
          <path
            key={u}
            d={`M${CX} ${CY} ` + list.map((x) => `L${pos[x.i].x.toFixed(1)} ${pos[x.i].y.toFixed(1)}`).join(' ')}
            stroke={uColour(u)}
          />
        ))}
      </g>
      <path className="cw-order" d={'M' + scenes.map((_, i) => `${pos[i].x.toFixed(1)} ${pos[i].y.toFixed(1)}`).join(' L')} />
      <circle className="cw-heart" cx={CX} cy={CY} r={7} />
      {strands.map(({ u, list }) => {
        const last = pos[list[list.length - 1].i];
        const ang = Math.atan2(last.y - CY, last.x - CX);
        const lx = strands.length === 1 ? CX : Math.min(W - 60, Math.max(60, last.x + Math.cos(ang) * 52));
        const ly = strands.length === 1 ? H - 10 : Math.min(H - 8, Math.max(18, last.y + Math.sin(ang) * 40 + 5));
        return (
          <text key={u} className="cw-label" x={lx} y={ly} textAnchor="middle" fill={uColour(u)}>
            {THEMES[u]?.name || 'Outside the multiverse'}
          </text>
        );
      })}
      {scenes.map((s, i) => {
        const p = pos[i];
        const on = i === cur;
        const rr = on ? r + 9 : r;
        return (
          <g
            key={s.key}
            className={`cw-node ${on ? 'on' : ''} ${visited.has(i) ? 'seen' : ''}`}
            transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
            onClick={() => onPick(i)}
            tabIndex={0}
            role="button"
            aria-label={s.title || `Scene ${i + 1}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPick(i)}
          >
            <title>{(s.title || `Scene ${i + 1}`) + (THEMES[s.universe] ? ' · ' + THEMES[s.universe].name : '')}</title>
            <circle className="cw-halo" r={rr + 6} />
            <circle r={rr} fill={orbs[i] ? `url(#cw-img-${i})` : 'var(--paper-2)'} stroke={uColour(s.universe)} strokeWidth={on ? 4 : 3} />
            {!orbs[i] && (
              <text className="cw-no" dy="0.35em" textAnchor="middle">
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
