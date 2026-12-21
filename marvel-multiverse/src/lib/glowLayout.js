import { SCENES, SCENE_PAGES } from './sceneIndex.js';
import { THEMES } from './themes.js';
import { uColour } from '../components/ChapterWeb.jsx';
import bookTimeline from '../data/book-timeline.json';

// The shape of the glowing Yggdrasil.
//
//   Roots    the scenes outside space and time (the TVA, the Watchers, the void)
//   Trunk    The Beginning: every universe's strand twisted together, so no world is the trunk
//   Limbs    one per universe, all coming out of the top of the trunk as equals
//   Twigs    the chapters (or the What Ifs, or a universe's own splits like 10005 A and B)
//   Blossoms the scenes; the further along a limb, the later it happens
//
// Everything is worked out once, with a fixed random seed, so the tree always grows the same way.

export const W = 3000;
export const H = 2300;
const BASE = { x: W / 2, y: 1640 }; // where the trunk meets the roots
const FORK = { x: W / 2, y: 1250 }; // where the limbs come out

const laneName = Object.fromEntries(bookTimeline.lanes.map((l) => [l.id, l.name]));

const hex = (c) => /^#[0-9a-f]{6}$/i.test(c || '');
const lum = (c) => {
  const n = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  return (0.299 * n[0] + 0.587 * n[1] + 0.114 * n[2]) / 255;
};
const mix = (a, b, t) => {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
// a universe's book colour, brightened so it glows on the dark sky
export function glowColour(u) {
  if (u === 'outside') return '#cfe6ff';
  if (u === 'other') return '#9fe8d0';
  const id = u === 'what-if' || /^wi-/.test(u) ? 'what-if' : u;
  if (!THEMES[id]) return '#9fe8c0';
  let c = uColour(id);
  if (!hex(c)) c = '#9fe8c0';
  // dark colours are lifted so they still glow on the night sky; the hue stays the book's
  if (lum(c) < 0.5) c = mix(c, '#ffffff', Math.min(0.5, 0.58 - lum(c)));
  return c;
}

// families: a universe and the worlds that split off it grow on the same limb
const FAMILY = {
  'earth-10005-a': 'earth-10005',
  'earth-10005-b': 'earth-10005',
  'earth-10005-b1': 'earth-10005',
  'earth-10005-b2': 'earth-10005',
};
const worldOf = (s) => (s.universe === 'what-if' || /^wi-/.test(s.lane) ? 'what-if' : FAMILY[s.lane] || s.lane);
export const worldName = (id) => (id === 'what-if' ? 'What If…?' : id === 'other' ? 'Other earths' : THEMES[id]?.name || laneName[id] || id);

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const eraIndex = Object.fromEntries(SCENE_PAGES.map((p, i) => [p, i]));

// split a list of scenes into k groups, cutting only between chapters (or lanes) where possible
function chunk(list, k, keyOf) {
  if (k <= 1) return [list];
  const runs = [];
  for (const s of list) {
    const key = keyOf(s);
    const last = runs[runs.length - 1];
    if (last && last.key === key) last.items.push(s);
    else runs.push({ key, items: [s] });
  }
  if (runs.length <= k) {
    // fewer runs than groups: split the biggest runs
    const out = runs.map((r) => r.items);
    while (out.length < k) {
      out.sort((a, b) => b.length - a.length);
      const big = out.shift();
      if (big.length < 4) {
        out.push(big);
        break;
      }
      const h = Math.ceil(big.length / 2);
      out.push(big.slice(0, h), big.slice(h));
    }
    return out.sort((a, b) => a[0]._t - b[0]._t);
  }
  const target = list.length / k;
  const out = [];
  let cur = [];
  for (const r of runs) {
    if (cur.length && cur.length + r.items.length / 2 > target && out.length < k - 1) {
      out.push(cur);
      cur = [];
    }
    cur.push(...r.items);
  }
  if (cur.length) out.push(cur);
  return out;
}

export function buildGlowTree() {
  const rand = rng(20261221);
  const branches = []; // { pts:[[x,y]], w0, w1, c, d }
  const blossoms = []; // { x, y, scene, c, limb }
  const sparks = []; // decoration only
  const limbs = [];

  // time order inside the tree
  const ordered = [...SCENES].sort((a, b) => a.pos - b.pos || a.order - b.order);
  ordered.forEach((s, i) => (s._t = i));
  const isBeginning = (s) => eraIndex[s.page] === 0;
  const trunkScenes = ordered.filter((s) => isBeginning(s));
  const rootScenes = ordered.filter((s) => !isBeginning(s) && s.universe === 'outside');
  const rest = ordered.filter((s) => !isBeginning(s) && s.universe !== 'outside');

  // ---------- a curved, tapering stem
  function stem(x, y, ang, len, w0, w1, c, d, curl) {
    const pts = [];
    const n = Math.max(6, Math.round(len / 18));
    let a = ang;
    let px = x;
    let py = y;
    pts.push([px, py]);
    for (let i = 1; i <= n; i++) {
      a += curl / n + (rand() - 0.5) * 0.025;
      px += (Math.cos(a) * len) / n;
      py += (Math.sin(a) * len) / n;
      pts.push([px, py]);
    }
    branches.push({ pts, w0, w1, c, d });
    return { pts, end: [px, py], endAng: a };
  }
  const at = (pts, t) => {
    const f = Math.max(0, Math.min(1, t)) * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(f));
    const k = f - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
  };
  const dirAt = (pts, t) => {
    const f = Math.max(0, Math.min(1, t)) * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(f));
    return Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
  };

  // ---------- blossoms around the end of a twig, oldest nearest the twig
  function bloom(list, pts, c, limb, spread) {
    const tip = pts[pts.length - 1];
    const a = dirAt(pts, 1);
    list.forEach((s, j) => {
      const n = list.length;
      let x, y;
      if (n <= 3) {
        const p = at(pts, 0.55 + (0.45 * (j + 1)) / n);
        const side = j % 2 ? 1 : -1;
        x = p[0] + Math.cos(a + (Math.PI / 2) * side) * 9;
        y = p[1] + Math.sin(a + (Math.PI / 2) * side) * 9;
      } else {
        // a sunflower spiral, pushed forward along the twig
        const r = spread * Math.sqrt((j + 0.6) / n);
        const th = j * 2.39996 + a;
        x = tip[0] + Math.cos(th) * r + Math.cos(a) * spread * 0.45;
        y = tip[1] + Math.sin(th) * r * 0.85 + Math.sin(a) * spread * 0.45;
      }
      blossoms.push({ x, y, scene: s, c: glowColour(s.lane), limb, world: worldOf(s) });
    });
    for (let k = 0; k < Math.min(14, list.length * 2); k++) {
      const r = spread * (0.6 + rand() * 0.9);
      const th = rand() * Math.PI * 2;
      sparks.push({ x: tip[0] + Math.cos(th) * r, y: tip[1] + Math.sin(th) * r, r: 1 + rand() * 2.4, c: rand() < 0.45 ? '#ff9ad8' : c });
    }
  }

  // ---------- grow a branch for a list of scenes
  function grow(list, x, y, ang, len, w, c, limb, depth, keyOf) {
    const n = list.length;
    const leaf = n <= 7 || depth >= 4 || len < 40;
    // branches bend upwards and outwards, like a real crown
    const up = Math.cos(ang) < 0 ? 1 : -1; // which way of turning points the branch upwards
    const curl = (rand() - 0.5) * 0.45 + (depth ? -0.3 : 0.28) * up;
    const s = stem(x, y, ang, len, w, Math.max(1.8, w * (leaf ? 0.3 : 0.6)), c, depth, curl);
    if (leaf) {
      bloom(list, s.pts, c, limb, 10 + Math.sqrt(n) * 7);
      return;
    }
    const k = Math.max(2, Math.min(6, Math.round(Math.sqrt(n) / 1.7)));
    const groups = chunk(list, k, depth === 0 ? keyOf : (q) => q.slug);
    groups.forEach((g, j) => {
      const last = j === groups.length - 1;
      const t = last ? 1 : 0.3 + (0.62 * (j + 0.5)) / groups.length;
      const [bx, by] = at(s.pts, t);
      const base = dirAt(s.pts, t);
      const side = j % 2 ? 1 : -1;
      const off = last ? (rand() - 0.5) * 0.3 : side * (0.42 + rand() * 0.35);
      const share = Math.pow(g.length / n, 0.45);
      const cl = last ? len * 0.55 : len * (0.38 + 0.4 * share);
      const cw = Math.max(2.2, w * (0.4 + 0.45 * share));
      const sub = g[0].lane !== list[0].lane && depth === 0 ? glowColour(g[0].lane) : c;
      grow(g, bx, by, base + off, cl, cw, sub, limb, depth + 1, keyOf);
    });
  }

  // ---------- limbs: one per universe (families together), as equals around the crown
  // small universes share one limb, "Other earths", where each gets its own branch
  const size = {};
  for (const s of rest) size[worldOf(s)] = (size[worldOf(s)] || 0) + 1;
  const limbOf = (s) => (size[worldOf(s)] < 25 ? 'other' : worldOf(s));
  const byLimb = {};
  for (const s of rest) (byLimb[limbOf(s)] ||= []).push(s);
  const ids = Object.keys(byLimb).sort((a, b) => byLimb[b].length - byLimb[a].length);
  // biggest limbs sit either side of the middle, smaller ones further out, so nothing grows straight up the centre
  const left = [];
  const right = [];
  ids.forEach((id, i) => (i % 2 ? right : left).push(id));
  const weight = (id) => Math.pow(byLimb[id].length, 0.42) + 1.2;
  const SPAN = Math.PI * 0.8; // from upper-left to upper-right
  const GAP = 0.2; // nothing grows straight up out of the middle
  const total = ids.reduce((a, id) => a + weight(id), 0);
  const placed = {};
  let acc = 0;
  for (const id of left) {
    placed[id] = -Math.PI / 2 - GAP - (SPAN * (acc + weight(id) / 2)) / total;
    acc += weight(id);
  }
  acc = 0;
  for (const id of right) {
    placed[id] = -Math.PI / 2 + GAP + (SPAN * (acc + weight(id) / 2)) / total;
    acc += weight(id);
  }

  const strands = []; // colours of the strands twisted into the trunk
  ids.forEach((id, i) => {
    const list = byLimb[id];
    const n = list.length;
    const ang = placed[id];
    const c = glowColour(id);
    strands.push(c);
    const h = FORK.y + 40 - Math.min(110, Math.sqrt(n) * 4.5) + (i % 3) * 14;
    const sx = FORK.x + Math.cos(ang) * 26;
    const len = Math.min(560, 200 + Math.sqrt(n) * 15);
    const w = Math.min(30, 7 + Math.sqrt(n) * 1.05);
    const start = branches.length;
    const startB = blossoms.length;
    grow(list, sx, h, ang, len, w, c, id, 0, id === 'what-if' || id === 'other' ? (q) => q.lane : (q) => (q.lane !== id ? q.lane : q.slug));
    const bl = blossoms.slice(startB);
    const xs = bl.map((b) => b.x);
    const ys = bl.map((b) => b.y);
    const P = branches[start].pts;
    const mid = P[Math.floor(P.length * 0.7)];
    limbs.push({
      id,
      name: worldName(id),
      c,
      n,
      label: { x: mid[0], y: mid[1] },
      root0: branches[start].pts[0],
      box: [Math.min(...xs) - 40, Math.min(...ys) - 40, Math.max(...xs) + 40, Math.max(...ys) + 40],
    });
  });

  // ---------- trunk: the strands twist round each other from the roots up to the fork
  const trunk = { strands: [], body: [] };
  const TW0 = 165;
  const TW1 = 88;
  for (let y = BASE.y + 30; y >= FORK.y - 10; y -= 10) {
    const t = (BASE.y + 30 - y) / (BASE.y + 40 - FORK.y);
    const flare = Math.pow(1 - Math.min(1, t * 2.2), 2) * 70;
    trunk.body.push([BASE.x + Math.sin(t * 5.2) * 10, y, TW0 + (TW1 - TW0) * t + flare]);
  }
  strands.forEach((c, k) => {
    const pts = [];
    const ph = (k / strands.length) * Math.PI * 2;
    trunk.body.forEach(([x, y, w], j) => {
      const t = j / (trunk.body.length - 1);
      pts.push([x + Math.sin(ph + t * 3.4) * w * 0.34, y]);
    });
    // the strand runs on into its limb
    const L = limbs[k];
    pts.push(L.root0);
    trunk.strands.push({ pts, c });
  });
  // The Beginning climbs the trunk
  trunkScenes.forEach((s, j) => {
    const t = 0.12 + (0.8 * j) / Math.max(1, trunkScenes.length - 1);
    const row = trunk.body[Math.round(t * (trunk.body.length - 1))];
    const side = j % 2 ? 1 : -1;
    blossoms.push({ x: row[0] + side * row[2] * (0.22 + 0.12 * (j % 3)), y: row[1], scene: s, c: '#eaffd8', limb: 'beginning', world: 'beginning' });
  });

  // ---------- roots: outside space and time
  const roots = [];
  const R = 11;
  for (let k = 0; k < R; k++) {
    const f = k / (R - 1);
    const ang = Math.PI * (0.06 + 0.88 * f) + (rand() - 0.5) * 0.12;
    const len = 210 + rand() * 230 + Math.sin(f * Math.PI) * 60;
    const x = BASE.x + Math.cos(ang) * 30;
    const y = BASE.y + 10;
    const s = stem(x, y, ang, len, 16 - Math.abs(f - 0.5) * 12, 1.2, '#7fd8b0', -1, (f < 0.5 ? 0.9 : -0.9) * (0.4 + rand() * 0.6));
    roots.push(s);
    // little side roots
    for (let j = 0; j < 3; j++) {
      const t = 0.3 + j * 0.22 + rand() * 0.1;
      const [bx, by] = at(s.pts, t);
      stem(bx, by, dirAt(s.pts, t) + (rand() - 0.5) * 1.6, len * (0.25 + rand() * 0.25), 4, 0.8, '#5fbf98', -2, (rand() - 0.5) * 1.8);
    }
  }
  rootScenes.forEach((s, j) => {
    const r = roots[j % R];
    const t = 0.35 + 0.6 * ((Math.floor(j / R) + 0.5) / Math.ceil(rootScenes.length / R));
    const [x, y] = at(r.pts, t);
    blossoms.push({ x, y, scene: s, c: '#cfe6ff', limb: 'outside', world: 'outside' });
  });
  limbs.push({ id: 'beginning', name: 'The Beginning', c: '#eaffd8', n: trunkScenes.length, label: { x: BASE.x + 90, y: (BASE.y + FORK.y) / 2 }, box: [BASE.x - 200, FORK.y - 40, BASE.x + 200, BASE.y + 60], trunk: true });
  limbs.push({ id: 'outside', name: 'Outside space and time', c: '#cfe6ff', n: rootScenes.length, label: { x: BASE.x + 220, y: BASE.y + 200 }, box: [BASE.x - 520, BASE.y - 20, BASE.x + 520, BASE.y + 480], root: true });

  // ---------- floating petals in the crown
  for (let k = 0; k < 160; k++) {
    const th = -Math.PI * (0.05 + rand() * 0.9);
    const r = 200 + Math.pow(rand(), 0.7) * 760;
    sparks.push({ x: FORK.x + Math.cos(th) * r * 1.15, y: FORK.y - 40 + Math.sin(th) * r * 0.82, r: 0.8 + rand() * 2.2, c: rand() < 0.5 ? '#ff9ad8' : rand() < 0.5 ? '#b8a8ff' : '#9fffd0', a: 0.25 + rand() * 0.5 });
  }

  // move everything so the drawing sits inside its canvas with room for the mist around it
  const all = [...branches.flatMap((b) => b.pts), ...blossoms.map((b) => [b.x, b.y])];
  const bx0 = Math.min(...all.map((p) => p[0]));
  const by0 = Math.min(...all.map((p) => p[1]));
  const bx1 = Math.max(...all.map((p) => p[0]));
  const by1 = Math.max(...all.map((p) => p[1]));
  const M = 380;
  const dx = M - bx0;
  const dy = M - by0;
  const moved = new Set();
  const mv = (p) => {
    if (moved.has(p)) return;
    moved.add(p);
    p[0] += dx;
    p[1] += dy;
  };
  const mvo = (o) => {
    o.x += dx;
    o.y += dy;
  };
  branches.forEach((b) => b.pts.forEach(mv));
  trunk.strands.forEach((t) => t.pts.forEach(mv));
  trunk.body.forEach(mv);
  blossoms.forEach(mvo);
  sparks.forEach(mvo);
  limbs.forEach((L) => {
    mvo(L.label);
    L.box = [L.box[0] + dx, L.box[1] + dy, L.box[2] + dx, L.box[3] + dy];
  });
  const base = { x: BASE.x + dx, y: BASE.y + dy };
  const fork = { x: FORK.x + dx, y: FORK.y + dy };
  const Wd = Math.round(bx1 - bx0 + M * 2);
  const Hd = Math.round(by1 - by0 + M * 2);
  const box = [M - 30, M - 150, Wd - M + 30, Hd - M + 20];
  // one entry per universe, for the list beside the tree
  const worlds = {};
  blossoms.forEach((b) => {
    const w = (worlds[b.world] ||= { id: b.world, name: worldName(b.world), c: b.world === 'beginning' ? '#eaffd8' : b.world === 'outside' ? '#cfe6ff' : glowColour(b.world), n: 0, xs: [], ys: [] });
    w.n++;
    w.xs.push(b.x);
    w.ys.push(b.y);
  });
  const worldList = Object.values(worlds).map(({ xs, ys, ...w }) => ({ ...w, box: [Math.min(...xs) - 50, Math.min(...ys) - 50, Math.max(...xs) + 50, Math.max(...ys) + 50] }));
  worldList.find((w) => w.id === 'beginning').name = 'The Beginning (trunk)';
  worldList.find((w) => w.id === 'outside').name = 'Outside space and time (roots)';
  return { W: Wd, H: Hd, BASE: base, FORK: fork, branches, blossoms, sparks, limbs, trunk, box, worlds: worldList.sort((a, b) => b.n - a.n) };
}

export const GLOW_TREE = buildGlowTree();
