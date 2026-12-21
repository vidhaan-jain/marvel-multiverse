import { useEffect, useMemo, useRef, useState } from 'react';
import { GLOW_TREE as T } from '../lib/glowLayout.js';
import { SCENE_PAGES, sceneHref } from '../lib/sceneIndex.js';
import { THEMES } from '../lib/themes.js';

// Yggdrasil, the World Tree, drawn as a glowing tree in a misty sky.
// Every blossom is a scene from the website. Zoom in and the blossoms turn into the scenes' pictures.
// The whole tree (mist, glow, branches and blossoms) is painted ONCE into a single picture.
// Moving and zooming only redraw that one picture, so it stays light on slower laptops.

const R = 6.5; // a blossom's size in tree units

let LAYERS = null;
function paintLayers() {
  if (LAYERS) return LAYERS;
  const small = window.innerWidth < 700 || (navigator.hardwareConcurrency || 4) <= 4;
  const make = (s) => {
    const c = document.createElement('canvas');
    c.width = Math.round(T.W * s);
    c.height = Math.round(T.H * s);
    const g = c.getContext('2d');
    g.scale(s, s);
    return [c, g];
  };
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
  const per = {}; // scenes in each universe
  for (const b of T.blossoms) per[b.world] = (per[b.world] || 0) + 1;

  // ---- mist: the sky, the glow behind the tree, drifting smoke
  const [mist, m] = make(0.1);
  blob(m, FORK.x, FORK.y - 80, 980, 'rgba(46,92,150,A)', 0.55);
  blob(m, FORK.x - 60, FORK.y - 330, 520, 'rgba(120,150,230,A)', 0.4);
  blob(m, FORK.x - 40, FORK.y - 380, 170, 'rgba(225,245,215,A)', 0.55);
  blob(m, BASE.x, (BASE.y + FORK.y) / 2 + 40, 430, 'rgba(70,210,140,A)', 0.55);
  blob(m, BASE.x, BASE.y + 40, 300, 'rgba(160,240,150,A)', 0.4);
  for (let i = 0; i < 30; i++) {
    const x = rnd() * T.W;
    const y = rnd() * T.H;
    const r = 90 + rnd() * 260;
    blob(m, x, y, r, rnd() < 0.5 ? 'rgba(40,140,130,A)' : 'rgba(60,90,170,A)', 0.12 + rnd() * 0.16);
  }
  // dark smoke banks, mostly at the sides and the bottom
  for (let i = 0; i < 24; i++) {
    const side = rnd() < 0.5 ? rnd() * 0.3 : 0.7 + rnd() * 0.3;
    const x = (i % 3 === 0 ? rnd() : side) * T.W;
    const y = (0.15 + rnd() * 0.85) * T.H;
    blob(m, x, y, 120 + rnd() * 220, 'rgba(2,10,14,A)', 0.55 + rnd() * 0.3);
  }
  // light rays from the top corners
  m.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const x0 = i < 5 ? -100 + i * 60 : T.W + 100 - (i - 5) * 60;
    m.strokeStyle = 'rgba(120,200,190,0.05)';
    m.lineWidth = 40 + rnd() * 80;
    m.beginPath();
    m.moveTo(x0, -50);
    m.lineTo(FORK.x + (x0 < FORK.x ? -200 : 200), FORK.y + 200);
    m.stroke();
  }
  // fade the edges into the night so the sky has no border
  m.globalCompositeOperation = 'destination-in';
  const fade = m.createRadialGradient(FORK.x, FORK.y - 150, 0, FORK.x, FORK.y - 150, Math.max(T.W, T.H) * 0.55);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(0.65, 'rgba(0,0,0,0.9)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  m.fillStyle = fade;
  m.fillRect(0, 0, T.W, T.H);
  m.globalCompositeOperation = 'source-over';

  // ---- glow: the branches and blossoms, thick and very blurred
  const [glow, g] = make(0.1);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const b of T.branches) {
    g.strokeStyle = b.d < 0 ? 'rgba(110,230,170,0.35)' : hexA(b.c, b.d === 0 ? 0.45 : 0.3);
    g.lineWidth = Math.max(6, b.w0 * 2.4);
    poly(g, b.pts);
  }
  for (const s of T.trunk.strands) {
    g.strokeStyle = hexA(s.c, 0.35);
    g.lineWidth = 24;
    poly(g, s.pts);
  }
  g.fillStyle = 'rgba(150,255,170,0.5)';
  trunkShape(g, 1.25);
  // soft clouds of light around the blossoms, like leaves in a mist
  T.blossoms.forEach((b, i) => {
    if (i % 4 === 0) blob(g, b.x, b.y, 80, hexA(b.c, 'A'), 0.2 * Math.min(1, 4 / Math.sqrt(per[b.world])));
  });

  // ---- branches: crisp bark with a bright core
  const S = small ? 0.38 : 0.55;
  const [bark, k] = make(S);
  k.save();
  k.setTransform(1, 0, 0, 1, 0, 0);
  k.imageSmoothingEnabled = true;
  k.drawImage(mist, 0, 0, bark.width, bark.height);
  k.globalCompositeOperation = 'lighter';
  k.drawImage(glow, 0, 0, bark.width, bark.height);
  k.restore();
  k.lineCap = 'round';
  k.lineJoin = 'round';
  // trunk body
  const tg = k.createLinearGradient(0, T.FORK.y, 0, T.BASE.y + 40);
  tg.addColorStop(0, '#0f3a40');
  tg.addColorStop(0.5, '#1d6b4e');
  tg.addColorStop(1, '#2d8a50');
  k.fillStyle = tg;
  trunkShape(k, 1);
  k.globalCompositeOperation = 'lighter';
  for (const s of T.trunk.strands) {
    k.strokeStyle = hexA(s.c, 0.22);
    k.lineWidth = 9;
    poly(k, s.pts);
    k.strokeStyle = hexA(s.c, 0.5);
    k.lineWidth = 2.2;
    poly(k, s.pts);
  }
  // the bright heart of the trunk
  const hg = k.createLinearGradient(0, T.FORK.y, 0, T.BASE.y);
  hg.addColorStop(0, 'rgba(180,255,190,0.05)');
  hg.addColorStop(0.6, 'rgba(230,255,170,0.45)');
  hg.addColorStop(1, 'rgba(200,255,170,0.2)');
  k.fillStyle = hg;
  trunkShape(k, 0.28);
  k.globalCompositeOperation = 'source-over';
  const sorted = [...T.branches].sort((a, b) => b.w0 - a.w0);
  for (const b of sorted) {
    // dark tapering bark, tinted by the universe
    taper(k, b.pts, b.w0, b.w1, mixA(b.d < 0 ? '#5fbf98' : b.c, '#0a2228', 0.62, 0.95));
  }
  k.globalCompositeOperation = 'lighter';
  for (const b of sorted) taper(k, b.pts, b.w0 * 0.34, b.w1 * 0.4, hexA(b.d < 0 ? '#9fffd0' : b.c, b.d < 0 ? 0.35 : 0.55));
  for (const s of T.sparks) {
    k.fillStyle = hexA(s.c, s.a ?? 0.6);
    k.beginPath();
    k.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    k.fill();
  }
  k.globalCompositeOperation = 'source-over';

  // a glowing dot for each colour of blossom
  const sprites = {};
  const dots = [];
  for (const b of T.blossoms) {
    if (sprites[b.c]) continue;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    blob(x, 32, 32, 32, hexA(b.c, 'A'), 0.85);
    blob(x, 32, 32, 9, 'rgba(255,255,255,A)', 0.95);
    sprites[b.c] = c;
  }
  // the blossoms go into the same picture
  k.globalCompositeOperation = 'lighter';
  // busy universes get softer blossoms, so a world with many scenes doesn't outshine the rest
  for (const b of T.blossoms) {
    k.globalAlpha = Math.max(0.14, Math.min(1, 6 / Math.sqrt(per[b.world])));
    k.drawImage(sprites[b.c], b.x - 11, b.y - 11, 22, 22);
  }
  k.globalAlpha = 1;
  k.globalCompositeOperation = 'source-over';
  LAYERS = { bark, sprites, dots };
  return LAYERS;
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
  const fit = (box, pad = 30) => {
    const el = cv.current;
    if (!el) return null;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const [x0, y0, x1, y1] = box;
    const s = Math.min((w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0));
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
    return () => ro.disconnect();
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
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#06141c');
    bg.addColorStop(1, '#06141c');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.setTransform(dpr * v.s, 0, 0, dpr * v.s, dpr * v.x, dpr * v.y);
    g.imageSmoothingEnabled = true;
    g.drawImage(Ls.bark, 0, 0, T.W, T.H);
    // searching or picking a world: dim the tree and light up only what matches
    if (lit) {
      g.fillStyle = 'rgba(4, 14, 18, 0.62)';
      g.fillRect(0, 0, T.W, T.H);
      g.globalCompositeOperation = 'lighter';
      lit.forEach((i) => {
        const b = T.blossoms[i];
        g.drawImage(Ls.sprites[b.c], b.x - 15, b.y - 15, 30, 30);
      });
      g.globalCompositeOperation = 'source-over';
    }
    // the chosen and the hovered blossom
    for (const [b, col] of [
      [sel, '#ffe9a8'],
      [hover, '#ffffff'],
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
        g.strokeStyle = 'rgba(4,14,18,0.85)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(sx, sy, 5, 0, Math.PI * 2);
        g.fillStyle = '#ffffff';
        g.fill();
        g.stroke();
        const txt = `${f.name} ${f.many ? 'split' : 'splits'} off`;
        g.lineWidth = 4;
        g.strokeText(txt, sx + 9, sy + 4);
        g.fillStyle = hexA(f.c, 1);
        g.fillText(txt, sx + 9, sy + 4);
        taken.push([sx + 50, sy]);
      }
      g.textAlign = 'center';
      for (const L of T.limbs) {
                const sx = L.label.x * v.s + v.x;
        const sy = L.label.y * v.s + v.y;
        if (sx < -100 || sx > w + 100 || sy < -40 || sy > h + 40) continue;
        const dim = limb && limb !== L.id;
        const bw = L.name.length * 8 + 10;
        if (taken.some(([x, y]) => Math.abs(x - sx) < bw && Math.abs(y - sy) < 22)) continue;
        taken.push([sx, sy]);
        g.font = `italic 600 15px 'Cormorant Garamond', Georgia, serif`; // every universe's name the same size
        g.lineWidth = 4;
        g.strokeStyle = 'rgba(4,14,18,0.85)';
        g.strokeText(L.name, sx, sy);
        g.fillStyle = dim ? 'rgba(220,235,230,0.35)' : hexA(L.c, 1);
        g.fillText(L.name, sx, sy);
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
            <i className="k-bloom" /> <b>Blossoms</b> the scenes. Further out along a branch is later in time
          </p>
          <p className="dim">Drag to move, scroll or pinch to zoom. Point at a blossom to see its scene; click it to read.</p>
        </div>
      ) : (
        <button className="gt-key-btn" onClick={() => setKeyOpen(true)}>
          How to read
        </button>
      )}

      {curL ? (
        <div className="gt-limbs gt-world" style={{ '--c': curL.c }} aria-label={curL.name}>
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
            <button key={L.id} style={{ '--c': L.c }} onClick={() => pickLimb(L.id)}>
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
        <div className="gt-card" style={{ '--c': sel.c }}>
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
