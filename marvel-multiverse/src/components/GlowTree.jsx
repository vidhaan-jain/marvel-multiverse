import { useEffect, useMemo, useRef, useState } from 'react';
import { GLOW_TREE as T } from '../lib/glowLayout.js';
import { SCENE_PAGES, sceneHref } from '../lib/sceneIndex.js';
import { THEMES } from '../lib/themes.js';

// Yggdrasil, the World Tree, drawn like a page of an illuminated book: ink and gold on parchment.
// Every leaf is a scene from the website, in its universe's colour from the book.
// The whole tree (page, branches and leaves) is painted ONCE into a single picture.
// Moving and zooming only redraw that one picture, so it stays light on slower laptops.

const R = 6.5; // a blossom's size in tree units

// the two looks of the page: paper (light) and candlelit vellum (dark)
export const INK = {
  light: { paper: '#f3ead6', stain: 'rgba(150,105,45,A)', ink: '#3a2a18', gold: '#b08a3a', bark: '#6b4a2a', root: '#8a6a40', veil: 'rgba(243,234,214,0.74)', tag: '#fbf5e6', text: '#3a2a18', halo: 'rgba(243,234,214,0.92)' },
  dark: { paper: '#17120b', stain: 'rgba(200,150,60,A)', ink: '#0b0805', gold: '#c9a24a', bark: '#4a3520', root: '#6a5030', veil: 'rgba(23,18,11,0.74)', tag: '#241b10', text: '#f1e3bf', halo: 'rgba(23,18,11,0.92)' },
};
const isDark = () => document.documentElement.classList.contains('dark');

const LAYERS = {};
function paintLayers() {
  const mode = isDark() ? 'dark' : 'light';
  if (LAYERS[mode]) return LAYERS[mode];
  const P = INK[mode];
  const small = window.innerWidth < 700 || (navigator.hardwareConcurrency || 4) <= 4;
  const S = small ? 0.38 : 0.55;
  const c = document.createElement('canvas');
  c.width = Math.round(T.W * S);
  c.height = Math.round(T.H * S);
  const k = c.getContext('2d');
  k.scale(S, S);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const blob = (g, x, y, r, col, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col.replace('A', a));
    gr.addColorStop(1, col.replace('A', 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const { FORK, BASE } = T;
  const per = {};
  for (const b of T.blossoms) per[b.world] = (per[b.world] || 0) + 1;

  // ---- the page: parchment with soft age stains and a warm glow behind the crown
  // (the page itself is see-through, so it has no edge; the colour of the paper is filled in on screen)
  for (let i = 0; i < 26; i++) {
    const r = 120 + rnd() * 260;
    blob(k, r + rnd() * (T.W - 2 * r), r + rnd() * (T.H - 2 * r), r, P.stain, 0.035 + rnd() * 0.04);
  }
  const hr = Math.min(1100, FORK.x, FORK.y - 420);
  blob(k, FORK.x, FORK.y - 420, hr, mode === 'dark' ? 'rgba(201,162,74,A)' : 'rgba(255,250,232,A)', mode === 'dark' ? 0.1 : 0.75);
  // fine gold rings behind the crown, like the halo in an illuminated page
  k.strokeStyle = P.gold;
  k.globalAlpha = 0.28;
  for (const [r, lw] of [[1260, 3], [1236, 1]]) {
    k.lineWidth = lw;
    k.beginPath();
    k.ellipse(FORK.x, FORK.y - 170, r, r * 0.78, 0, Math.PI, Math.PI * 2);
    k.stroke();
  }
  k.globalAlpha = 1;
  k.lineCap = 'round';
  k.lineJoin = 'round';

  // ---- branches and roots: an ink outline first, then the colour inside, so joins melt together
  const sorted = [...T.branches].sort((a, b) => b.w0 - a.w0);
  const wide = (b) => [b.w0 + 3.2, b.w1 + 2.2];
  for (const b of sorted) {
    const [w0, w1] = wide(b);
    taper(k, b.pts, w0, w1, mode === 'dark' ? P.gold : P.ink);
  }
  // the trunk: brown bark with every universe's thread braided through it
  k.fillStyle = P.ink;
  trunkShape(k, 1.04);
  const tg = k.createLinearGradient(0, FORK.y, 0, BASE.y + 40);
  tg.addColorStop(0, P.bark);
  tg.addColorStop(1, mixA(P.bark, '#000000', 0.25, 1));
  k.fillStyle = tg;
  trunkShape(k, 1);
  for (const b of sorted) taper(k, b.pts, b.w0, b.w1, b.d < 0 ? P.root : b.ink || P.root);
  for (const s of T.trunk.strands) {
    k.strokeStyle = mode === 'dark' ? P.ink : 'rgba(40,25,10,0.85)';
    k.lineWidth = 5.5;
    poly(k, s.pts);
    k.strokeStyle = s.ink || s.c;
    k.lineWidth = 3;
    poly(k, s.pts);
  }
  // a gold line down each limb, the gilding
  k.globalAlpha = mode === 'dark' ? 0.55 : 0.4;
  for (const b of sorted) if (b.d === 0) taper(k, b.pts, b.w0 * 0.18, b.w1 * 0.2, '#f6dc8a');
  k.globalAlpha = 1;

  // ---- leaves: one for every scene, in its universe's colour
  T.blossoms.forEach((b, i) => {
    k.save();
    k.translate(b.x, b.y);
    k.rotate(turn(i));
    leaf(k, b.ink || b.c, P.ink, 1);
    k.restore();
  });

  // ---- crossings: dotted gold threads between worlds; incursions: a ghost branch and a red burst
  for (const x of T.crossings || []) {
    const mx = (x.x1 + x.x2) / 2;
    const my = (x.y1 + x.y2) / 2;
    const len = Math.hypot(x.x2 - x.x1, x.y2 - x.y1);
    // bow the thread upward so it arcs over the branches between
    const cx = mx;
    const cy = my - Math.min(220, len * 0.3);
    if (x.ghost) {
      k.save();
      k.setLineDash([14, 10]);
      k.lineCap = 'round';
      k.strokeStyle = P.ink;
      k.globalAlpha = 0.55;
      k.lineWidth = 9;
      k.beginPath();
      k.moveTo(x.x1, x.y1);
      k.lineTo(x.x2, x.y2);
      k.stroke();
      k.strokeStyle = '#9a8c7a';
      k.lineWidth = 5;
      k.stroke();
      k.restore();
    } else {
      k.save();
      k.setLineDash([3, 9]);
      k.lineCap = 'round';
      k.strokeStyle = x.incursion ? '#b3261e' : P.gold;
      k.lineWidth = 3;
      k.beginPath();
      k.moveTo(x.x1, x.y1);
      k.quadraticCurveTo(cx, cy, x.x2, x.y2);
      k.stroke();
      k.restore();
      for (const [px, py] of [[x.x1, x.y1], [x.x2, x.y2]]) {
        k.fillStyle = P.gold;
        k.strokeStyle = P.ink;
        k.lineWidth = 1.2;
        k.beginPath();
        k.arc(px, py, 4.5, 0, Math.PI * 2);
        k.fill();
        k.stroke();
      }
    }
    if (x.incursion) burst(k, x.x2, x.y2, 58, P);
  }
  LAYERS[mode] = { bark: c, P };
  return LAYERS[mode];
}

// an incursion: a jagged red sun where two universes collide
function burst(g, x, y, r, P) {
  g.save();
  g.translate(x, y);
  g.beginPath();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const rr = i % 2 ? r * 0.5 : r * (i % 4 ? 0.85 : 1.1);
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  g.fillStyle = '#b3261e';
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = P.gold;
  g.stroke();
  g.beginPath();
  g.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  g.fillStyle = '#f6dc8a';
  g.fill();
  g.strokeStyle = P.ink;
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

// each leaf points its own way, the same every time
const turn = (i) => {
  const h = Math.sin(i * 12.9898) * 43758.5453;
  return (h - Math.floor(h)) * Math.PI * 2;
};

// a small pointed leaf, centred on 0,0
function leaf(g, fill, line, z) {
  g.beginPath();
  g.moveTo(-9 * z, 0);
  g.quadraticCurveTo(0, -5.2 * z, 9 * z, 0);
  g.quadraticCurveTo(0, 5.2 * z, -9 * z, 0);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 0.9 * z;
  g.strokeStyle = line;
  g.stroke();
}

function poly(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}
// a filled shape that narrows from w0 to w1 along the points
function taper(g, pts, w0, w1, fill) {
  const L = [];
  const Rr = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([pts[i][0] + Math.cos(ang) * w, pts[i][1] + Math.sin(ang) * w]);
    Rr.push([pts[i][0] - Math.cos(ang) * w, pts[i][1] - Math.sin(ang) * w]);
  }
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(L[0][0], L[0][1]);
  for (const p of L.slice(1)) g.lineTo(p[0], p[1]);
  for (const p of Rr.reverse()) g.lineTo(p[0], p[1]);
  g.closePath();
  g.fill();
  const e = pts[pts.length - 1];
  g.beginPath();
  g.arc(e[0], e[1], w1 / 2, 0, Math.PI * 2);
  g.fill();
}
function trunkShape(g, scale) {
  const body = T.trunk.body;
  g.beginPath();
  body.forEach(([x, y, w], i) => (i ? g.lineTo(x - (w / 2) * scale, y) : g.moveTo(x - (w / 2) * scale, y)));
  [...body].reverse().forEach(([x, y, w]) => g.lineTo(x + (w / 2) * scale, y));
  g.closePath();
  g.fill();
}
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hexA = (c, a) => `rgba(${rgb(c).join(',')},${a})`;
const mixA = (a, b, t, al) => {
  const A = rgb(a);
  const B = rgb(b);
  return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')},${al})`;
};

const uName = (s) => (s.universe === 'what-if' ? 'What If…?' : THEMES[s.lane]?.name || THEMES[s.universe]?.name || s.lane);

export default function GlowTree({ query = '', mini = false }) {
  const wrap = useRef(null);
  const cv = useRef(null);
  const view = useRef(null); // { s, x, y }: screen = world * s + (x, y)
  const [tick, setTick] = useState(0);
  const pending = useRef(false);
  const redraw = () => {
    if (pending.current) return;
    pending.current = true;
    requestAnimationFrame(() => {
      pending.current = false;
      setTick((t) => t + 1);
    });
  };
  const [hover, setHover] = useState(null);
  const [sel, setSel] = useState(null);
  const [limb, setLimb] = useState(null);
  const pickRef = useRef(() => {});
  const stepRef = useRef({ on: false, go: () => {} });
  const [era, setEra] = useState(SCENE_PAGES.length - 1);
  const [keyOpen, setKeyOpen] = useState(() => {
    try {
      return window.innerWidth > 760 && localStorage.getItem('ygg-key') !== 'closed';
    } catch {
      return true;
    }
  });

  const q = query.trim().toLowerCase();
  const eraOf = useMemo(() => Object.fromEntries(SCENE_PAGES.map((p, i) => [p, i])), []);
  const lit = useMemo(() => {
    if (!q && limb == null && era === SCENE_PAGES.length - 1) return null;
    const set = new Set();
    T.blossoms.forEach((b, i) => {
      const s = b.scene;
      if (q && !(s.title.toLowerCase().includes(q) || s.story.toLowerCase().includes(q) || (s.events || []).some((e) => e.toLowerCase().includes(q)))) return;
      if (limb && b.world !== limb) return;
      if ((eraOf[s.page] ?? 0) > era) return;
      set.add(i);
    });
    return set;
  }, [q, limb, era, eraOf]);

  // ---------- fit the whole tree, or a part of it
  const fit = (box, pad = 30, most = 1.3) => {
    const el = cv.current;
    if (!el) return null;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const [x0, y0, x1, y1] = box;
    // never closer than "most", so a small world still shows its branch and neighbours
    const s = Math.min(most, (w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0));
    return { s, x: w / 2 - ((x0 + x1) / 2) * s, y: h / 2 - ((y0 + y1) / 2) * s };
  };
  const WHOLE = T.box;
  const fly = (to, ms = 650) => {
    const from = view.current;
    if (!to) return;
    if (!from || mini) {
      view.current = to;
      redraw();
      return;
    }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      // zoom in log space so it feels even
      const s = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e);
      view.current = { s, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
      redraw();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // ---------- size the canvas
  useEffect(() => {
    const el = cv.current;
    const resize = () => {
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      if (!view.current || mini) view.current = fit(WHOLE, mini ? 4 : 30);
      redraw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    // light or dark: the page is painted again in the other look
    window.addEventListener('colour-mode', redraw);
    return () => {
      ro.disconnect();
      window.removeEventListener('colour-mode', redraw);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- paint
  useEffect(() => {
    const el = cv.current;
    const v = view.current;
    if (!el || !v) return;
    const Ls = paintLayers();
    const g = el.getContext('2d');
    const dpr = el.width / el.clientWidth;
    const w = el.clientWidth;
    const h = el.clientHeight;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = Ls.P;
    g.fillStyle = P.paper;
    g.fillRect(0, 0, w, h);
    g.setTransform(dpr * v.s, 0, 0, dpr * v.s, dpr * v.x, dpr * v.y);
    g.imageSmoothingEnabled = true;
    g.drawImage(Ls.bark, 0, 0, T.W, T.H);
    // searching or picking a world: dim the tree and light up only what matches
    if (lit) {
      g.fillStyle = P.veil;
      g.fillRect(0, 0, T.W, T.H);
      for (const x of T.crossings || []) if (x.incursion) burst(g, x.x2, x.y2, 58, P);
      lit.forEach((i) => {
        const b = T.blossoms[i];
        g.save();
        g.translate(b.x, b.y);
        g.rotate(turn(i));
        leaf(g, b.ink || b.c, P.ink, 1.35);
        g.restore();
      });
    }
    // the chosen and the hovered blossom
    for (const [b, col] of [
      [sel, P.gold],
      [hover, P.text],
    ]) {
      if (!b) continue;
      g.strokeStyle = col;
      g.lineWidth = 2.2 / v.s;
      g.beginPath();
      g.arc(b.x, b.y, R + 5 / v.s, 0, Math.PI * 2);
      g.stroke();
    }

    // limb names
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!mini) {
      g.textAlign = 'center';
      const taken = [];
      // where one universe splits off another
      g.font = `italic 500 13px 'Cormorant Garamond', Georgia, serif`;
      g.textAlign = 'left';
      for (const f of T.forks) {
        const sx = f.x * v.s + v.x;
        const sy = f.y * v.s + v.y;
        // a gilded knot where the worlds part
        g.lineWidth = 1.6;
        g.strokeStyle = P.ink;
        g.fillStyle = P.gold;
        g.beginPath();
        g.arc(sx, sy, 6, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#f6dc8a';
        g.beginPath();
        g.arc(sx - 1.5, sy - 1.5, 2, 0, Math.PI * 2);
        g.fill();
        const txt = `${f.name} ${f.many ? 'split' : 'splits'} off`;
        g.lineWidth = 4;
        g.strokeStyle = P.halo;
        g.strokeText(txt, sx + 11, sy + 4);
        g.fillStyle = P.text;
        g.fillText(txt, sx + 11, sy + 4);
        taken.push([sx + 50, sy]);
      }
      // incursions are always named; crossings only once you zoom in, to keep the page calm
      for (const x of T.crossings || []) {
        if (!x.incursion && v.s < 0.7) continue;
        // an incursion's name sits to the left of its burst, clear of the branch's own labels
        const px = (x.incursion ? x.x2 : (x.x1 + x.x2) / 2) * v.s + v.x - (x.incursion ? 64 * v.s + 8 : 0);
        const py = (x.incursion ? x.y2 : (x.y1 + x.y2) / 2 - Math.min(220, Math.hypot(x.x2 - x.x1, x.y2 - x.y1) * 0.3) / 2) * v.s + v.y;
        if (px < -200 || px > w + 200 || py < -40 || py > h + 40) continue;
        const txt = x.incursion ? `Incursion: ${x.from} and ${x.to}` : x.label;
        g.font = x.incursion ? `italic 700 14px 'Cormorant Garamond', Georgia, serif` : `italic 500 12.5px 'Cormorant Garamond', Georgia, serif`;
        g.textAlign = x.incursion ? 'right' : 'center';
        g.lineWidth = 4;
        g.strokeStyle = P.halo;
        g.strokeText(txt, px, py);
        g.fillStyle = x.incursion ? '#b3261e' : P.text;
        g.fillText(txt, px, py);
        taken.push([px, py]);
      }
      g.textAlign = 'center';
      for (const L of T.limbs) {
                const sx = L.label.x * v.s + v.x;
        const sy = L.label.y * v.s + v.y;
        if (sx < -100 || sx > w + 100 || sy < -40 || sy > h + 40) continue;
        const dim = limb && limb !== L.id;
        const bw = L.name.length * 8 + 40;
        if (taken.some(([x, y]) => Math.abs(x - sx) < bw && Math.abs(y - sy) < 22)) continue;
        taken.push([sx, sy]);
        g.font = `italic 600 15px 'Cormorant Garamond', Georgia, serif`; // every universe's name the same size
        // a little name ribbon, the same for every universe
        const tw = g.measureText(L.name).width + 22;
        g.globalAlpha = dim ? 0.4 : 1;
        g.fillStyle = P.tag;
        g.strokeStyle = P.gold;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(sx - tw / 2 - 7, sy - 13);
        g.lineTo(sx + tw / 2 + 7, sy - 13);
        g.lineTo(sx + tw / 2, sy - 4);
        g.lineTo(sx + tw / 2 + 7, sy + 6);
        g.lineTo(sx - tw / 2 - 7, sy + 6);
        g.lineTo(sx - tw / 2, sy - 4);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = L.ink || L.c;
        g.beginPath();
        g.arc(sx - tw / 2 + 7, sy - 3.5, 3.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = P.text;
        g.fillText(L.name, sx + 5, sy + 1);
        g.globalAlpha = 1;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, lit, hover, sel]);

  // ---------- find the blossom under the pointer
  const near = (cx, cy) => {
    const v = view.current;
    const x = (cx - v.x) / v.s;
    const y = (cy - v.y) / v.s;
    const lim = Math.max(R * 1.6, 12 / v.s);
    let best = null;
    let bd = lim * lim;
    T.blossoms.forEach((b, i) => {
      if (lit && !lit.has(i)) return;
      const d = (b.x - x) ** 2 + (b.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = b;
      }
    });
    return best;
  };

  // ---------- drag, pinch, wheel
  useEffect(() => {
    if (mini) return;
    const el = cv.current;
    const pts = new Map();
    let moved = 0;
    let pinch = null;
    const local = (e) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const zoomAt = (cx, cy, f) => {
      const v = view.current;
      const s = Math.max(0.15, Math.min(4, v.s * f));
      const k = s / v.s;
      view.current = { s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
      redraw();
    };
    const down = (e) => {
      el.setPointerCapture?.(e.pointerId);
      pts.set(e.pointerId, local(e));
      moved = 0;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) };
      }
    };
    const move = (e) => {
      const p = local(e);
      if (!pts.has(e.pointerId)) {
        const b = near(p[0], p[1]);
        setHover((h) => (h === b ? h : b));
        el.style.cursor = b ? 'pointer' : 'grab';
        return;
      }
      const prev = pts.get(e.pointerId);
      pts.set(e.pointerId, p);
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch.d);
        pinch.d = d;
        moved += 10;
        return;
      }
      const dx = p[0] - prev[0];
      const dy = p[1] - prev[1];
      moved += Math.abs(dx) + Math.abs(dy);
      const v = view.current;
      view.current = { ...v, x: v.x + dx, y: v.y + dy };
      el.style.cursor = 'grabbing';
      redraw();
    };
    const up = (e) => {
      const p = local(e);
      const was = pts.has(e.pointerId);
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      el.style.cursor = 'grab';
      if (was && moved < 6 && pts.size === 0) {
        const b = near(p[0], p[1]);
        if (b) return setSel(b);
        const v = view.current;
        const L = T.limbs.find((l) => Math.abs(l.label.x * v.s + v.x - p[0]) < l.name.length * 4 + 8 && Math.abs(l.label.y * v.s + v.y - 5 - p[1]) < 12);
        if (L) pickRef.current(L.id);
        else setSel(null);
      }
    };
    const wheel = (e) => {
      e.preventDefault();
      const [cx, cy] = local(e);
      zoomAt(cx, cy, Math.exp(-e.deltaY * 0.0015));
    };
    const dbl = (e) => {
      const [cx, cy] = local(e);
      zoomAt(cx, cy, 2);
    };
    const leave = () => setHover(null);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('dblclick', dbl);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('dblclick', dbl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lit]);

  // keys: + - 0 and arrows
  useEffect(() => {
    if (mini) return;
    const key = (e) => {
      if (/input|select|textarea/i.test(e.target.tagName)) return;
      const v = view.current;
      const el = cv.current;
      if (!v || !el) return;
      const cx = el.clientWidth / 2;
      const cy = el.clientHeight / 2;
      const zoom = (f) => fly({ s: v.s * f, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f }, 250);
      if (e.key === '+' || e.key === '=') zoom(1.5);
      else if (e.key === '-') zoom(1 / 1.5);
      else if (e.key === '0') fly(fit(WHOLE));
      else if (stepRef.current.on && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) stepRef.current.go(e.key === 'ArrowLeft' ? -1 : 1);
      else if (e.key.startsWith('Arrow')) {
        const d = 80;
        const dx = e.key === 'ArrowLeft' ? d : e.key === 'ArrowRight' ? -d : 0;
        const dy = e.key === 'ArrowUp' ? d : e.key === 'ArrowDown' ? -d : 0;
        fly({ ...v, x: v.x + dx, y: v.y + dy }, 150);
      } else if (e.key === 'Escape') setSel(null);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // search: fly to what matches
  useEffect(() => {
    if (mini || !q || !lit || !lit.size) return;
    const bs = [...lit].map((i) => T.blossoms[i]);
    const xs = bs.map((b) => b.x);
    const ys = bs.map((b) => b.y);
    const box = [Math.min(...xs) - 60, Math.min(...ys) - 60, Math.max(...xs) + 60, Math.max(...ys) + 60];
    const t = setTimeout(() => fly(fit(box)), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const pickLimb = (id) => {
    const next = limb === id ? null : id;
    setLimb(next);
    setSel(null);
    const L = T.worlds.find((l) => l.id === id);
    fly(fit(next && L ? L.box : WHOLE, 60));
  };
  pickRef.current = pickLimb;
  // a universe's scenes, earliest first, for the list and for stepping with the arrows
  const worldScenes = useMemo(() => {
    const w = sel ? sel.world : limb;
    if (!w) return [];
    return T.blossoms.filter((b) => b.world === w).sort((a, b) => a.scene._t - b.scene._t);
  }, [limb, sel]);
  const pickScene = (b) => {
    setSel(b);
    const el = cv.current;
    const s = Math.max(view.current.s, 1.6);
    // keep the scene clear of the card in the corner
    fly({ s, x: el.clientWidth * 0.55 - b.x * s, y: el.clientHeight * 0.45 - b.y * s }, 500);
  };
  const step = (d) => {
    const i = worldScenes.indexOf(sel);
    const nx = worldScenes[i + d];
    if (nx) pickScene(nx);
  };
  stepRef.current = { on: !!sel, go: step };
  const chapters = useMemo(() => {
    if (!limb) return [];
    const out = [];
    for (const b of T.blossoms.filter((x) => x.world === limb).sort((a, c) => a.scene._t - c.scene._t)) {
      const last = out[out.length - 1];
      if (last && last.slug === b.scene.slug) last.list.push(b);
      else out.push({ slug: b.scene.slug, name: b.scene.type === 'chapter' ? `Chapter ${b.scene.number}: ${b.scene.story}` : b.scene.story, list: [b] });
    }
    return out;
  }, [limb]);
  const zoomBtn = (f) => {
    const v = view.current;
    const el = cv.current;
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    fly({ s: Math.max(0.15, Math.min(4, v.s * f)), x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f }, 300);
  };
  const closeKey = () => {
    setKeyOpen(false);
    try {
      localStorage.setItem('ygg-key', 'closed');
    } catch {}
  };

  if (mini)
    return (
      <div className="glow-tree mini">
        <canvas ref={cv} aria-label="Yggdrasil, the World Tree" />
      </div>
    );

  const tip = hover && hover !== sel ? hover : null;
  const v = view.current;
  // the list goes in the same order as the branches (when each universe first appears), not by size
  const order = Object.fromEntries(T.limbs.map((l, i) => [l.id, i]));
  const limbsShown = [...T.worlds].sort((a, b) => (order[a.id] ?? -1) - (order[b.id] ?? -1));
  const curL = limb && T.worlds.find((w) => w.id === limb);
  const count = lit ? lit.size : T.blossoms.length;
  return (
    <div className="glow-tree" ref={wrap}>
      <canvas ref={cv} aria-label="Yggdrasil, the World Tree. Every blossom is a scene of the book." />

      <div className="gt-top">
        <b>Yggdrasil</b>
        <span>
          {count === T.blossoms.length ? `${T.blossoms.length.toLocaleString()} scenes across ${T.worlds.length - 2} worlds` : `${count} of ${T.blossoms.length.toLocaleString()} scenes`}
          {q && lit && !lit.size && ' · nothing matches'}
        </span>
      </div>

      {keyOpen ? (
        <div className="gt-key">
          <button className="gt-x" onClick={closeKey} aria-label="Close">
            ×
          </button>
          <h4>How to read the tree</h4>
          <p>
            <i className="k-root" /> <b>Roots</b> the scenes outside space and time
          </p>
          <p>
            <i className="k-trunk" /> <b>Trunk</b> The Beginning, with every world's strand twisted together
          </p>
          <p>
            <i className="k-limb" /> <b>Branches</b> one for each universe, all equal
          </p>
          <p>
            <i className="k-bloom" /> <b>Leaves</b> the scenes. Further out along a branch is later in time
          </p>
          <p>
            <i className="k-cross" /> <b>Gold threads</b> crossings between worlds: portals, time travel, someone pulled through
          </p>
          <p>
            <i className="k-burst" /> <b>Red burst</b> an incursion, two universes colliding
          </p>
          <p className="dim">Drag to move, scroll or pinch to zoom. Point at a leaf to see its scene; click it to read.</p>
        </div>
      ) : (
        <button className="gt-key-btn" onClick={() => setKeyOpen(true)}>
          How to read
        </button>
      )}

      {curL ? (
        <div className="gt-limbs gt-world" style={{ '--c': curL.ink || curL.c }} aria-label={curL.name}>
          <button className="gt-back" onClick={() => pickLimb(limb)}>
            ← Every world
          </button>
          <h4>{curL.name}</h4>
          <p className="dim">{curL.n === 1 ? 'One scene' : `${curL.n} scenes, earliest first`}</p>
          {chapters.map((c) => (
            <div key={c.slug} className="gt-ch">
              <b>{c.name}</b>
              {c.list.map((b) => (
                <button key={b.scene.id} className={sel === b ? 'on' : ''} onClick={() => pickScene(b)} onMouseEnter={() => setHover(b)} onMouseLeave={() => setHover(null)}>
                  {b.scene.src && <img src={b.scene.src} alt="" loading="lazy" />}
                  <span>{b.scene.title}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="gt-limbs" aria-label="Branches">
          <p className="gt-pick">Pick a world to walk its branch</p>
          {limbsShown.map((L) => (
            <button key={L.id} style={{ '--c': L.ink || L.c }} onClick={() => pickLimb(L.id)}>
              <i />
              <span>{L.name}</span>
              <small>{L.n}</small>
            </button>
          ))}
        </div>
      )}

      <div className="gt-zoom">
        <button onClick={() => zoomBtn(1.6)} aria-label="Zoom in">
          +
        </button>
        <button onClick={() => zoomBtn(1 / 1.6)} aria-label="Zoom out">
          −
        </button>
        <button
          onClick={() => {
            setLimb(null);
            fly(fit(WHOLE));
          }}
          aria-label="Whole tree"
          title="Whole tree"
        >
          ⤢
        </button>
      </div>

      <div className="gt-era">
        <span>Grow the tree up to</span>
        <input type="range" min={0} max={SCENE_PAGES.length - 1} value={era} onChange={(e) => setEra(Number(e.target.value))} aria-label="Show scenes up to this time" />
        <b>{era === SCENE_PAGES.length - 1 ? 'the end of the book' : SCENE_PAGES[era]}</b>
      </div>

      {tip && v && (
        <div className="gt-tip" style={{ left: tip.x * v.s + v.x, top: tip.y * v.s + v.y }}>
          {tip.scene.src && <img src={tip.scene.src} alt="" />}
          <div>
            <b>{tip.scene.title}</b>
            <span>
              {tip.scene.type === 'chapter' ? `Chapter ${tip.scene.number}` : tip.scene.story} · {uName(tip.scene)}
            </span>
          </div>
        </div>
      )}

      {sel && (
        <div className="gt-card" style={{ '--c': sel.ink || sel.c }}>
          <button className="gt-x" onClick={() => setSel(null)} aria-label="Close">
            ×
          </button>
          {sel.scene.src && <img src={sel.scene.src} alt={sel.scene.alt} />}
          <small>
            {uName(sel.scene)} · {sel.scene.page}
            {sel.scene.date ? ` · ${sel.scene.date}` : ''}
          </small>
          <h3>{sel.scene.title}</h3>
          <p>
            {sel.scene.type === 'chapter' ? `Chapter ${sel.scene.number}: ` : ''}
            {sel.scene.story} · scene {sel.scene.i + 1} of {sel.scene.n}
          </p>
          <div className="gt-step">
            <button onClick={() => step(-1)} disabled={worldScenes.indexOf(sel) <= 0} aria-label="Earlier scene in this world">
              ‹ Earlier
            </button>
            <span>
              {worldScenes.indexOf(sel) + 1} / {worldScenes.length}
            </span>
            <button onClick={() => step(1)} disabled={worldScenes.indexOf(sel) >= worldScenes.length - 1} aria-label="Later scene in this world">
              Later ›
            </button>
          </div>
          <a className="btn primary" href={sceneHref(sel.scene)}>
            Read this scene →
          </a>
        </div>
      )}
    </div>
  );
}
