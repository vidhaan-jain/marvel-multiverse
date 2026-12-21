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

// a universe's colour exactly as the book has it, for the ink drawing on parchment
export function inkColour(u) {
  if (u === 'outside') return '#4f6f8f';
  if (u === 'beginning') return '#6f8a3a';
  const id = u === 'what-if' || /^wi-/.test(u) ? 'what-if' : u;
  const c = THEMES[id] ? uColour(id) : null;
  return hex(c) ? c : '#6f8a3a';
}

// families: a universe and the worlds that split off it grow on the same limb
const FAMILY = {
  'earth-10005-a': 'earth-10005',
  'earth-10005-b': 'earth-10005',
  'earth-10005-b1': 'earth-10005',
  'earth-10005-b2': 'earth-10005',
};
const worldOf = (s) => (s.universe === 'what-if' || /^wi-/.test(s.lane) ? 'what-if' : s.lane);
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
  // a limb that rises first and then leans out, like a branch reaching for the light
  function bstem(p0, p3, w0, w1, c, d) {
    const dx = p3[0] - p0[0];
    const dy = p3[1] - p0[1];
    const p1 = [p0[0] + dx * 0.06, p0[1] + dy * 0.6 - 60];
    const p2 = [p0[0] + dx * 0.55, p0[1] + dy * 1.02];
    const len = Math.hypot(dx, dy);
    const n = Math.max(10, Math.round(len / 16));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      pts.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
    branches.push({ pts, w0, w1, c, d });
    return { pts, end: p3 };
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
  // Every universe's branch has exactly the same shape: one limb, the same length and thickness,
  // with four twigs and a tip. A universe's scenes are shared out along them in time order
  // (earliest on the twig nearest the trunk, latest at the tip), so no world looks bigger or smaller.
  function grow(list, x, y, tx, ty, c, limb, w0 = 13) {
    const len = Math.hypot(tx - x, ty - y);
    const s = bstem([x, y], [tx, ty], w0, 4, c, 0);
    const n = list.length;
    const parts = Math.min(5, n);
    const groups = [];
    for (let k = 0; k < parts; k++) groups.push(list.slice(Math.floor((k * n) / parts), Math.floor(((k + 1) * n) / parts)));
    // twigs at fixed places, so every branch looks the same
    const spots = [0.36, 0.52, 0.68, 0.84, 1];
    const use = parts === 5 ? spots : spots.slice(5 - parts);
    for (let k = 0; k < 4; k++) {
      // the twigs are drawn on every branch, even when a universe has fewer scenes than twigs
      const t = spots[k];
      const [bx, by] = at(s.pts, t);
      const side = k % 2 ? 1 : -1;
      stem(bx, by, dirAt(s.pts, t) + side * 0.42, Math.min(150, len * 0.32), 4.5, 1.6, c, 1, side * -0.25);
    }
    groups.forEach((g, k) => {
      const t = use[k];
      const twig = t === 1 ? null : branches[branches.length - 4 + spots.indexOf(t)];
      const pts = twig ? twig.pts : s.pts;
      bloom(g, pts, c, limb, Math.min(95, 10 + Math.sqrt(g.length) * 8.5));
    });
    return s;
  }

  // ---------- one equal branch for every universe, in the order they first appear in time.
  // A universe that splits off another (Earth-616 S from Earth-616; 10005 A and B from 10005; B.1 from B)
  // forks out of its parent's branch at the moment it splits, then grows on as a branch of its own.
  // Every branch tip ends the same distance out, so each world still gets the same room.
  const byLimb = {};
  for (const s of rest) (byLimb[worldOf(s)] ||= []).push(s);
  const first = (id) => byLimb[id][0]._t;
  const has = new Set(Object.keys(byLimb));
  const parentOf = {};
  for (const l of bookTimeline.lanes) if (has.has(l.id) && has.has(l.from) && l.style !== 'what-if') parentOf[l.id] = l.from;
  const kids = (id) => [...has].filter((k) => parentOf[k] === id).sort((a, b) => first(a) - first(b));
  const tops = [...has].filter((id) => !parentOf[id]).sort((a, b) => first(a) - first(b));
  const ids = []; // each universe followed by the ones that split off it, so families sit side by side
  const visit = (id) => {
    ids.push(id);
    kids(id).forEach(visit);
  };
  tops.forEach(visit);
  const A0 = -Math.PI + 0.3;
  const A1 = -0.3;
  const placed = {};
  ids.forEach((id, i) => (placed[id] = A0 + ((A1 - A0) * i) / Math.max(1, ids.length - 1)));
  // every branch tip sits on the same arch, so the crown is a rounded dome
  const tipOf = (ang) => [FORK.x + Math.cos(ang) * 1150, FORK.y - 170 + Math.sin(ang) * 860];
  const startOf = (ang) => [FORK.x + Math.cos(ang) * 46, FORK.y + 20 + Math.sin(ang) * 40];
  const stemOf = {};
  const forks = [];

  const strands = []; // the trunk strands: one for each universe that grows straight out of the trunk
  ids.forEach((id, i) => {
    const list = byLimb[id];
    const ang = placed[id];
    const c = glowColour(id);
    const start = branches.length;
    const startB = blossoms.length;
    const [sx, sy] = startOf(ang);
    let S;
    const par = parentOf[id];
    if (par && stemOf[par]) {
      // where on the parent it splits: how far through the parent's story it happens
      const pl = byLimb[par];
      const before = pl.filter((q) => q._t < first(id)).length / pl.length;
      const t = 0.22 + 0.5 * before;
      const P = at(stemOf[par], t);
      const [tx, ty] = tipOf(ang);
      S = grow(list, P[0], P[1], tx, ty, c, id, 10);
      forks.push({ x: P[0], y: P[1], c, ink: inkColour(id), from: glowColour(par), name: worldName(id), parent: worldName(par) });
    } else {
      const [tx, ty] = tipOf(ang);
      S = grow(list, sx, sy, tx, ty, c, id);
      strands.push({ c, ink: inkColour(id), i: limbs.length });
    }
    stemOf[id] = S.pts;
    const ink = inkColour(id);
    branches.slice(start).forEach((b) => (b.ink = ink));
    blossoms.slice(startB).forEach((b) => (b.ink = inkColour(b.scene.lane === id || !THEMES[b.scene.lane] ? id : b.scene.lane)));
    const bl = blossoms.slice(startB);
    const xs = bl.map((b) => b.x);
    const ys = bl.map((b) => b.y);
    const P = branches[start].pts;
    const tip = P[P.length - 1];
    const d = Math.atan2(tip[1] - P[P.length - 3][1], tip[0] - P[P.length - 3][0]);
    limbs.push({
      id,
      name: worldName(id),
      c,
      ink,
      n: list.length,
      parent: par || null,
      label: { x: tip[0] + Math.cos(d) * (i % 2 ? 150 : 95), y: tip[1] + Math.sin(d) * (i % 2 ? 150 : 95) + 5 },
      root0: P[0],
      box: [Math.min(...xs, P[0][0]) - 40, Math.min(...ys) - 60, Math.max(...xs, P[0][0]) + 40, Math.max(...ys, P[0][1]) + 40],
    });
  });
  // two worlds splitting at the same moment (10005 A and B) share one knot and one label
  for (let k = forks.length - 1; k > 0; k--) {
    const o = forks.find((f, j) => j < k && Math.hypot(f.x - forks[k].x, f.y - forks[k].y) < 4);
    if (o) {
      o.name = `${o.name} and ${forks[k].name.replace(/^Earth-\d+ /, '')}`;
      o.many = true;
      forks.splice(k, 1);
    }
  }
  // ---------- crossings and incursions, from the links in the book's timeline.
  // A crossing (a portal, a time jump, someone pulled through) is a gold thread between two branches,
  // tied on at the moment it happens. An incursion is two universes crashing together: a branch
  // that has no scenes of its own (like Earth-1127) is drawn as a ghost branch striking the other.
  const crossings = [];
  const wOf = (lane) => (/^wi-/.test(lane) || lane === 'what-if' ? 'what-if' : lane);
  const spotOn = (id, atPos) => {
    const pl = byLimb[id];
    const frac = pl.filter((q) => q.pos < atPos).length / pl.length;
    return at(stemOf[id], 0.25 + 0.5 * frac);
  };
  for (const l of bookTimeline.links) {
    const a = wOf(l.from);
    const b = wOf(l.to);
    if (a === b) continue; // the What Ifs meeting each other stay inside their own branch
    const incursion = /incursion/i.test(l.label);
    if (stemOf[a] && stemOf[b]) {
      const A = spotOn(a, l.at);
      const B = spotOn(b, l.at);
      crossings.push({ x1: A[0], y1: A[1], x2: B[0], y2: B[1], label: l.label, from: worldName(a), to: worldName(b), incursion });
    } else if (incursion && (stemOf[a] || stemOf[b])) {
      const real = stemOf[a] ? a : b;
      const ghost = stemOf[a] ? b : a;
      const B = spotOn(real, l.at);
      // the ghost world comes in from outside the crown, aimed straight at the point of impact
      const ang = Math.atan2(B[1] - FORK.y, B[0] - FORK.x);
      const G = [B[0] + Math.cos(ang - 0.5) * 420, B[1] + Math.sin(ang - 0.5) * 420];
      crossings.push({ x1: G[0], y1: G[1], x2: B[0], y2: B[1], label: 'Incursion', from: laneName[ghost] || ghost, to: worldName(real), incursion: true, ghost: true });
    }
  }

  // a bright knot where one universe splits from another
  for (const f of forks) for (let k = 0; k < 10; k++) sparks.push({ x: f.x + (rand() - 0.5) * 26, y: f.y + (rand() - 0.5) * 26, r: 1.5 + rand() * 2.5, c: k % 2 ? f.c : '#ffffff', a: 0.8 });

  // ---------- trunk: the strands twist round each other from the roots up to the fork
  const trunk = { strands: [], body: [] };
  const TW0 = 165;
  const TW1 = 88;
  for (let y = BASE.y + 30; y >= FORK.y - 10; y -= 10) {
    const t = (BASE.y + 30 - y) / (BASE.y + 40 - FORK.y);
    const flare = Math.pow(1 - Math.min(1, t * 2.2), 2) * 70;
    trunk.body.push([BASE.x + Math.sin(t * 5.2) * 10, y, TW0 + (TW1 - TW0) * t + flare]);
  }
  strands.forEach(({ c, ink, i: li }, k) => {
    const pts = [];
    const ph = (k / strands.length) * Math.PI * 2;
    trunk.body.forEach(([x, y, w], j) => {
      const t = j / (trunk.body.length - 1);
      pts.push([x + Math.sin(ph + t * 3.4) * w * 0.34, y]);
    });
    // the strand runs on into its limb
    pts.push(limbs[li].root0);
    trunk.strands.push({ pts, c, ink });
  });
  // The Beginning climbs the trunk
  trunkScenes.forEach((s, j) => {
    const t = 0.12 + (0.8 * j) / Math.max(1, trunkScenes.length - 1);
    const row = trunk.body[Math.round(t * (trunk.body.length - 1))];
    const side = j % 2 ? 1 : -1;
    blossoms.push({ x: row[0] + side * row[2] * (0.22 + 0.12 * (j % 3)), y: row[1], scene: s, c: '#eaffd8', ink: inkColour('beginning'), limb: 'beginning', world: 'beginning' });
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
    blossoms.push({ x, y, scene: s, c: '#cfe6ff', ink: inkColour('outside'), limb: 'outside', world: 'outside' });
  });
  limbs.push({ id: 'beginning', name: 'The Beginning', c: '#eaffd8', ink: inkColour('beginning'), n: trunkScenes.length, label: { x: BASE.x + 90, y: (BASE.y + FORK.y) / 2 }, box: [BASE.x - 200, FORK.y - 40, BASE.x + 200, BASE.y + 60], trunk: true });
  limbs.push({ id: 'outside', name: 'Outside space and time', c: '#cfe6ff', ink: inkColour('outside'), n: rootScenes.length, label: { x: BASE.x + 220, y: BASE.y + 200 }, box: [BASE.x - 520, BASE.y - 20, BASE.x + 520, BASE.y + 480], root: true });

  // ---------- floating petals in the crown
  for (let k = 0; k < 160; k++) {
    const th = -Math.PI * (0.05 + rand() * 0.9);
    const r = 200 + Math.pow(rand(), 0.7) * 760;
    sparks.push({ x: FORK.x + Math.cos(th) * r * 1.15, y: FORK.y - 40 + Math.sin(th) * r * 0.82, r: 0.8 + rand() * 2.2, c: rand() < 0.5 ? '#ff9ad8' : rand() < 0.5 ? '#b8a8ff' : '#9fffd0', a: 0.25 + rand() * 0.5 });
  }

  // move everything so the drawing sits inside its canvas with room for the mist around it
  const all = [...crossings.flatMap((k) => [[k.x1, k.y1]]), ...branches.flatMap((b) => b.pts), ...blossoms.map((b) => [b.x, b.y]), ...limbs.map((L) => [L.label.x, L.label.y])];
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
  forks.forEach(mvo);
  crossings.forEach((k) => {
    k.x1 += dx;
    k.y1 += dy;
    k.x2 += dx;
    k.y2 += dy;
  });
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
    const w = (worlds[b.world] ||= { id: b.world, name: worldName(b.world), c: b.world === 'beginning' ? '#eaffd8' : b.world === 'outside' ? '#cfe6ff' : glowColour(b.world), ink: inkColour(b.world), n: 0, xs: [], ys: [] });
    w.n++;
    w.xs.push(b.x);
    w.ys.push(b.y);
  });
  const worldList = Object.values(worlds).map(({ xs, ys, ...w }) => ({ ...w, box: [Math.min(...xs) - 50, Math.min(...ys) - 50, Math.max(...xs) + 50, Math.max(...ys) + 50] }));
  worldList.find((w) => w.id === 'beginning').name = 'The Beginning (trunk)';
  worldList.find((w) => w.id === 'outside').name = 'Outside space and time (roots)';
  return { W: Wd, H: Hd, BASE: base, FORK: fork, forks, crossings, branches, blossoms, sparks, limbs, trunk, box, worlds: worldList.sort((a, b) => b.n - a.n) };
}

export const GLOW_TREE = buildGlowTree();
