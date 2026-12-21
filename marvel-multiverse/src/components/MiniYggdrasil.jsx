import { useMemo } from 'react';
import events from '../data/events.json';
import yggConfig from '../../content/yggdrasil.json';
import bookData from '../data/book.json';
import links from '../data/links.json';
import { buildTree, themeIdFor } from '../lib/treeLayout.js';
import { THEMES } from '../lib/themes.js';
import { href } from '../lib/router.js';

// Pale colours vanish on paper, so they are drawn in a darker ink of the same hue.
const inkify = (c) => {
  if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return c;
  const n = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const lum = (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) / 255;
  if (lum < 0.55) return c;
  const k = 0.55 / lum;
  return '#' + n.map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join('');
};

const dotColour = (d) => {
  if (d.whatIf) return '#8a3dbf';
  const t = THEMES[themeIdFor(d.event?.designation)];
  if (!t) return '#3f7f62';
  return inkify(t.border === '#000000' || t.border === '#ffffff' ? t.frame : t.border);
};

// The real Yggdrasil from the Time page, drawn small and still, as a plate in the book.
// Same layout as the full tree (src/lib/treeLayout.js), so it changes when the tree does.
export default function MiniYggdrasil() {
  const t = useMemo(() => buildTree(events, yggConfig, bookData, links), []);
  const b = t.bounds;
  return (
    <a className="mini-ygg" href={href('yggdrasil')} aria-label="Open Yggdrasil">
      <svg viewBox={`${b.minX} ${b.minY} ${b.maxX - b.minX} ${b.maxY - b.minY}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="mini-core">
            <stop offset="0%" stopColor="#fffaf0" />
            <stop offset="35%" stopColor="#c9a24a" stopOpacity=".8" />
            <stop offset="100%" stopColor="#a8822e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="mini-rings">
          {t.rings.filter((g) => g.major).map((g) => (
            <circle key={g.label} cx={0} cy={0} r={g.r} />
          ))}
        </g>
        <g className="mini-roots">
          {t.rootLines.map((r, i) => (
            <path key={i} d={r.d} strokeWidth={r.width} />
          ))}
        </g>
        <g className="mini-lines">
          {t.lines.map((l) => (
            <path key={l.id} d={l.path} strokeWidth={Math.max(l.width, 3)} stroke={inkify(l.color)} />
          ))}
        </g>
        <g className="mini-dots">
          {t.dots.map((d) => (
            <circle key={d.id} cx={d.x} cy={d.y} r={9} fill={dotColour(d)} />
          ))}
        </g>
        <circle cx={t.start.x} cy={t.start.y} r={160} fill="url(#mini-core)" />
      </svg>
      <span className="mini-cap">
        Yggdrasil · {t.lines.filter((l) => l.kind !== 'whatif').length} branches, {t.dots.length} moments
        <b>Open the tree →</b>
      </span>
    </a>
  );
}
