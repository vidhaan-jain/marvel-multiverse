// Lays out the book's rift timeline: lanes become columns, every event gets its own row,
// labels sit on whichever side of the lane is free, and branches get dashed arrows.
// `gap` is the space between events, which is what zooming changes.

export const STYLES = {
  beginning: { stops: ['#f2f2f2', '#9a9a9a', '#3a3a3a', '#bdbdbd'], core: '#ffffff', arrow: '#333333' },
  other: { stops: ['#f2f2f2', '#9a9a9a', '#3a3a3a', '#bdbdbd'], core: '#ffffff', arrow: '#333333' },
  'earth-616': { stops: ['#2b1036', '#a8325a', '#f08a5a', '#5a1a5a'], core: '#ffe2c4', arrow: '#c0201f' },
  'earth-616-shield': { stops: ['#0e1a33', '#2f5f9e', '#9fc3ef', '#1c3360'], core: '#e6f0ff', arrow: '#2f5f9e' },
  'what-if': { stops: ['#3b1236', '#b8325a', '#e86a6a', '#6a1a4a'], core: '#ffd6d6', arrow: '#c0201f' },
  'earth-10005': { stops: ['#151a6a', '#5a4ae0', '#a99cff', '#2a2aa0'], core: '#e6e4ff', arrow: '#8a5cff' },
  'earth-10005-a': { stops: ['#151a6a', '#5a4ae0', '#a99cff', '#2a2aa0'], core: '#e6e4ff', arrow: '#5fbf73', halo: '#7ee08a' },
  'earth-10005-b': { stops: ['#151a6a', '#5a4ae0', '#a99cff', '#2a2aa0'], core: '#e6e4ff', arrow: '#b45ae6', halo: '#e07cf0' },
  'earth-10005-b1': { stops: ['#151a6a', '#5a4ae0', '#a99cff', '#2a2aa0'], core: '#fff2cc', arrow: '#ffcf5a', halo: '#ffd97a' },
  'earth-10005-b2': { stops: ['#151a6a', '#5a4ae0', '#a99cff', '#2a2aa0'], core: '#ffd6da', arrow: '#ff4d5e', halo: '#ff7a86' },
  'earth-828': { stops: ['#0b4a6a', '#1aa6c8', '#7ee8f2', '#0e6a8a'], core: '#ffffff', arrow: '#2bbbe0' },
  'earth-26320': { stops: ['#3a3020', '#7a6a48', '#b8aa80', '#4a3e28'], core: '#f2ead2', arrow: '#333333' },
  'earth-96283': { stops: ['#3a1a5a', '#8a3a9a', '#d0508a', '#4a2070'], core: '#ffd0ea', arrow: '#333333' },
  'earth-701306': { stops: ['#4a0606', '#a01818', '#f0503a', '#600a0a'], core: '#ffd2c8', arrow: '#333333' },
  'earth-121698': { stops: ['#1a2a32', '#3e5a66', '#7e9aa6', '#24363e'], core: '#e2eef2', arrow: '#333333' },
  'earth-121347': { stops: ['#0a0a0a', '#3a1a0a', '#ff6a1f', '#1a0a04'], core: '#ffd29a', arrow: '#333333' },
  'earth-688': { stops: ['#1a0a1e', '#5a1a4a', '#c23a6a', '#2a0e2a'], core: '#ffd0e0', arrow: '#333333' },
  'earth-1127': { stops: ['#0e0904', '#5a3410', '#d98a2b', '#2a1a08'], core: '#ffe6c2', arrow: '#333333' },
  'earth-838': { stops: ['#070c16', '#1e3a64', '#d9b45a', '#13223a'], core: '#fff4d6', arrow: '#333333' },
  'spider-verse': { stops: ['#0a0610', '#5a1240', '#e0306a', '#20101f'], core: '#ffe6f0', arrow: '#333333' },
  'earth-65': { stops: ['#0a0912', '#3a2a5a', '#f2a7d0', '#1d1a2e'], core: '#fff0f8', arrow: '#333333' },
  'earth-1610': { stops: ['#14060e', '#7a0f2a', '#ff2d55', '#2a0a18'], core: '#ffe0ea', arrow: '#333333' },
  'earth-trn1832': { stops: ['#0a0a0a', '#3a3a3a', '#bdbdbd', '#1a1a1a'], core: '#ffffff', arrow: '#333333' },
  // X-Men '97 (Earth-92131)
  x97: { stops: ['#0b1c4a', '#1f4fd1', '#f6c21a', '#14307a'], core: '#fff6cc', arrow: '#f6c21a' },
  'x97-future': { stops: ['#2a0606', '#8a1414', '#ff5a3a', '#4a0a0a'], core: '#ffd8cc', arrow: '#ff5a3a' },
  'x97-past': { stops: ['#2a1a06', '#8a5a14', '#f2c46a', '#4a300a'], core: '#fff0cc', arrow: '#d9a03a' },
  'x97-space': { stops: ['#160a33', '#5a2ab0', '#c8a0ff', '#2a1460'], core: '#f0e6ff', arrow: '#a070ff' },
  'x97-mind': { stops: ['#06222a', '#147a8a', '#6ae6f2', '#0a3a44'], core: '#dcfbff', arrow: '#3ac8d8' },
  // Marvel Rivals
  rivals: { stops: ['#1a0a2a', '#6a1a8a', '#ff4ad0', '#2a0a3a'], core: '#ffe0f6', arrow: '#ff4ad0' },
  'rv-ygg': { stops: ['#0a1a10', '#1a6a3a', '#8ae0a0', '#0e3a20'], core: '#e6ffec', arrow: '#4ac070' },
  'rv-klyntar': { stops: ['#050505', '#2a2a2a', '#9a9a9a', '#121212'], core: '#ffffff', arrow: '#888888' },
  'rv-wakanda': { stops: ['#14061e', '#4a1a7a', '#b47aff', '#24103a'], core: '#f0e2ff', arrow: '#9a5aff' },
  'rv-kunlun': { stops: ['#2a1606', '#9a4a0a', '#ffb43a', '#4a2408'], core: '#fff0d6', arrow: '#ff9a2a' },
  'rv-2099': { stops: ['#04121e', '#0a5a8a', '#3ae0ff', '#082a44'], core: '#dcf8ff', arrow: '#3ac8ff' },
  'rv-krakoa': { stops: ['#06200e', '#0e7a3a', '#7aff9a', '#0a3a1c'], core: '#e2ffe8', arrow: '#3ae070' },
  'rv-ny': { stops: ['#200608', '#8a0e1a', '#ff3a4a', '#3a0a10'], core: '#ffdce0', arrow: '#ff3a4a' },
  'rv-elders': { stops: ['#1e1606', '#7a5a0e', '#ffd84a', '#3a2c08'], core: '#fff8d6', arrow: '#e0b02a' },
  'rv-thebes': { stops: ['#241606', '#8a5a1a', '#f2c88a', '#44300e'], core: '#fff4e0', arrow: '#d09a4a' },
};
export const styleOf = (s) => STYLES[s] || STYLES['earth-616'];

const COL_W = 140; // space between parallel lanes
const MARGIN_X = 280; // room on the left for Earth-616's labels
const TOP = 90;
const FAN = 190; // height of the split where the grey line becomes every universe

// rough size of a label so rows never overlap
const LABEL_W = 210;
const lineCount = (title) => {
  const words = title.toUpperCase().split(/\s+/);
  let lines = 1;
  let w = 0;
  for (const word of words) {
    const ww = word.length * 13.5 + 8;
    if (w + ww > LABEL_W && w > 0) {
      lines++;
      w = ww;
    } else w += ww;
  }
  return lines;
};

// Lanes are one of three kinds:
//   trunk     – the grey Beginning line at the top
//   universe  – splits off the trunk, all at the same moment (Earth-616 and every other Earth)
//   offshoot  – splits off a universe later (What Ifs, 10005 A and B), then runs alongside it
export function layoutRift(data, gap = 54) {
  const { lanes, events, links } = data;
  const laneById = Object.fromEntries(lanes.map((l) => [l.id, l]));
  const idx = Object.fromEntries(events.map((e, i) => [e.id, i]));
  const used = new Set(events.map((e) => e.lane));
  const trunk = lanes.find((l) => !l.from);
  // a lane that only exists to group others (like "Other earths") is skipped; its children hang off the trunk
  const isGroup = (l) => l.from === trunk.id && !used.has(l.id);
  const kind = (l) => (l === trunk ? 'trunk' : l.from === trunk.id || isGroup(laneById[l.from] || {}) ? 'universe' : 'offshoot');

  // ---------- column order: each universe, followed by its offshoots.
  // What Ifs are short, so they share columns: one What If column holds several, one after another.
  const kids = (id) => lanes.filter((l) => l.from === id && used.has(l.id));
  const firstRow = (id) => events.findIndex((e) => e.lane === id);
  const lastRow = (id) => events.map((e) => e.lane).lastIndexOf(id);
  const order = []; // one entry per column: a list of lanes
  const add = (l) => {
    order.push([l]);
    const whatIfCols = [];
    for (const k of kids(l.id)) {
      if (k.style !== 'what-if') continue;
      let col = whatIfCols.find((c) => lastRow(c[c.length - 1].id) < firstRow(k.id) - 1);
      if (!col) {
        col = [];
        whatIfCols.push(col);
        order.push(col);
      }
      col.push(k);
    }
    kids(l.id).filter((k) => k.style !== 'what-if').forEach(add);
  };
  for (const l of lanes) {
    if (l === trunk || !used.has(l.id) || kind(l) !== 'universe') continue;
    add(l);
  }
  const colOf = {};
  order.forEach((col, i) => col.forEach((l) => (colOf[l.id] = i)));
  const xOfCol = (c) => MARGIN_X + c * COL_W;
  const lastCol = order.length - 1;
  const width = xOfCol(lastCol) + LABEL_W + 90;
  const trunkX = (xOfCol(0) + xOfCol(lastCol)) / 2;

  // ---------- rows: each event gets its own row
  const split = events.findIndex((e) => e.lane !== trunk.id); // first event after the grey line splits
  const rows = [];
  let y = TOP;
  let splitY = 0;
  const pageStarts = new Set(data.pages.map((p) => p.first));
  const linkRows = new Set(links.map((l) => l.at));
  events.forEach((e, i) => {
    if (pageStarts.has(i) && i > 0) y += gap * 0.9 + 40;
    if (i === split) {
      splitY = y - gap / 2;
      y = splitY + FAN + 30;
    }
    const lane = laneById[e.lane];
    const first = events.findIndex((x) => x.lane === e.lane) === i;
    if (first && lane && kind(lane) === 'offshoot') y += 80; // room for the curve where it splits off
    if (linkRows.has(i)) y += 40;
    const h = lineCount(e.title) * 24 + (e.date ? 16 : 0);
    rows.push({ y: y + h / 2, h });
    y += h + gap;
  });
  const height = y + 120;
  const bottom = height - 70;

  // ---------- lanes as drawable segments
  const laneShapes = [
    { ...trunk, kind: 'trunk', x: trunkX, y0: rows[0].y - 70, y1: splitY, col: -1 },
    ...order.flat().map((l) => {
      const k = kind(l);
      const r = rows[firstRow(l.id)];
      const y0 = k === 'universe' ? splitY + FAN : r.y - r.h / 2 - 34;
      // a What If ends a little after its last event; everything else runs to the bottom
      const end = rows[lastRow(l.id)];
      const y1 = l.style === 'what-if' ? end.y + end.h / 2 + 70 : bottom;
      return { ...l, kind: k, x: xOfCol(colOf[l.id]), y0, y1, col: colOf[l.id], ends: l.style === 'what-if' };
    }),
  ];
  const shapeOf = Object.fromEntries(laneShapes.map((l) => [l.id, l]));

  // ---------- labels: Earth-616 (first column) and the last column face outwards; the rest face right
  const placed = events.map((e, i) => {
    const l = shapeOf[e.lane];
    const side = l.kind === 'trunk' ? (i % 2 ? 1 : -1) : l.col === 0 || l.col === lastCol ? (l.col === 0 ? -1 : 1) : 1;
    return { ...e, x: l.x, y: rows[i].y, h: rows[i].h, side, style: l.style, index: i };
  });

  // ---------- the curves where lanes split off
  const branches = laneShapes
    .filter((l) => l.kind !== 'trunk')
    .map((l) => {
      if (l.kind === 'universe') return { id: l.id, kind: 'fan', style: l.style, from: { x: trunkX, y: splitY - 4 }, to: { x: l.x, y: l.y0 + 2 }, label: '' };
      const p = shapeOf[l.from];
      return { id: l.id, kind: 'offshoot', style: l.style, from: { x: p.x, y: l.y0 - 80 }, to: { x: l.x, y: l.y0 + 2 }, label: l.label, color: styleOf(l.style).arrow };
    });
  const connectors = links
    .filter((k) => shapeOf[k.from] && shapeOf[k.to])
    .map((k) => {
      const row = rows[Math.min(k.at, rows.length - 1)];
      const src = shapeOf[k.from];
      // a What If that ended long before: the dotted line starts from where that branch ended,
      // and runs down into the event it connects to
      if (src.ends && src.y1 < row.y - 120)
        return { from: { x: src.x, y: src.y1 }, to: { x: shapeOf[k.to].x, y: row.y }, label: k.label, reach: true };
      const y = row.y - 40;
      return { from: { x: src.x, y: y + 30 }, to: { x: shapeOf[k.to].x, y: y - 60 }, label: k.label };
    });

  const pages = data.pages.map((p) => ({ ...p, y: rows[p.first] ? rows[p.first].y - rows[p.first].h / 2 - 30 : 0 }));
  // names for the pinned row at the top: a shared What If column is just called "What If…"
  const heads = order.map((col) => {
    const l = col[0];
    const name = col.length > 1 || l.style === 'what-if' ? 'What If…?' : l.name;
    return { id: l.id, name, x: xOfCol(colOf[l.id]), style: l.style, y0: Math.min(...col.map((c) => shapeOf[c.id].y0)) };
  });
  const laneNames = order.flat().map((l) => ({ id: l.id, name: l.name.replace(/^What If… /, ''), x: shapeOf[l.id].x, y0: shapeOf[l.id].y0, whatIf: kind(l) !== 'universe' }));
  return { width, height, lanes: laneShapes, events: placed, branches, connectors, pages, heads, laneNames, splitY, idx };
}
