// Works out where everything sits on Yggdrasil.
//
// There is no main trunk: every universe (Earth-616 included) is a branch growing
// out of one shared starting point, the moment the multiverse began.
//
//  START            the glowing point where every universe begins
//  ROOTS            what came before: the events of "The Beginning"
//  BRANCH           each universe. Distance from START = time (rings mark eras and decades)
//  FORK             a timeline splitting inside a universe (Earth-10005 → A and B, Steve's 1949 branch)
//  WHAT IF TWIG     a purple twig for each What If…? reality (spreadsheet + the book's own stories)
//  REALM LEAF       Asgard, Jotunheim… places of the gods, hanging on their universe's branch
//  DIMENSION RING   a glowing bubble around the events that happen in a dimension (Quantum Realm…)
//  TVA              outside time, floating above the whole tree
//  INCURSION        two branches crashing together
//
// Settings (forks, realms, dimensions, incursions) come from content/yggdrasil.json.

import { THEMES } from './themes.js';

export const MAIN = 'Earth-616'; // only used to place realms, What Ifs and forks that belong to it

// ---------- time → distance from the start (each era has its own scale)
const ERAS = [
  { label: 'The Beginning', from: -Infinity, to: -1e12, r0: 0, r1: 40, f: () => 1 },
  { label: 'Cosmic ages', from: -1e12, to: -1e6, r0: 40, r1: 190, f: (y) => (12.2 - Math.log10(-y)) / 6.2 },
  { label: 'Ancient world', from: -1e6, to: 0, r0: 190, r1: 420, f: (y) => (6 - Math.log10(1 - y)) / 6 },
  { label: '1 – 1800', from: 0, to: 1800, r0: 420, r1: 640, f: (y) => y / 1800 },
  { label: '1800s', from: 1800, to: 1900, r0: 640, r1: 840, f: (y) => (y - 1800) / 100 },
  { label: '1900s', from: 1900, to: 2061, r0: 840, r1: 840 + 161 * 15, f: (y) => (y - 1900) / 161 },
];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const radiusForYear = (y, month) => {
  if (typeof y !== 'number' || y > 2100) return null; // far-future dates sit at the branch tip
  const era = ERAS.find((e) => y >= e.from && y < e.to) || ERAS[ERAS.length - 1];
  const m = MONTHS.indexOf(month);
  const yy = y >= 1800 && m >= 0 ? y + m / 12 : y;
  return era.r0 + Math.max(0, Math.min(1, era.f(yy))) * (era.r1 - era.r0);
};
const R_MAX = radiusForYear(2035);

// ---------- helpers
const jitter = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
const mostCommon = (arr) => {
  const c = {};
  for (const a of arr) c[a] = (c[a] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0];
};
const P = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
const rx = (s) => (s ? new RegExp(s, 'i') : null);

export function matches(e, when = {}) {
  const text = `${e.title} ${e.notes || ''}`;
  if (when.designation && e.designation !== when.designation) return false;
  if (when.timelineYear && String(e.timelineYear) !== String(when.timelineYear)) return false;
  if (when.order && e.timelineOrder !== when.order) return false;
  if (when.minYear !== undefined && !(typeof e.year === 'number' && e.year >= when.minYear)) return false;
  if (when.notes && !rx(when.notes).test(e.notes || '')) return false;
  if (when.text && !rx(when.text).test(text)) return false;
  if (when.notNotes && rx(when.notNotes).test(e.notes || '')) return false;
  return true;
}

export const themeIdFor = (designation) => {
  const id = (designation || '').toLowerCase();
  return THEMES[id] ? id : null;
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
// Universes that aren't in the book glow in Yggdrasil's own greens and blues
const YGG = ['#3fbf86', '#2fb7c9', '#5fd39a', '#3c8fe0', '#7be0b4', '#2a9fd6', '#56c26f'];
export const YGG_GREEN = YGG[0];
export const visibleColour = (themeId, seed = 0) => {
  const t = THEMES[themeId];
  if (!t) return YGG[seed % YGG.length];
  return lum(t.frame) < 0.22 ? t.border : t.frame;
};

// A wavy branch: position at distance r from its origin.
// Near the start every branch hugs the centre, then sways outward like a living thing.
function curve({ origin = { x: 0, y: 0 }, r0 = 0, angle, amp, wave, phase, curl = 0 }) {
  const a = (angle * Math.PI) / 180;
  return (r, lateral = 0) => {
    const d = Math.max(0, r - r0);
    const bend = a + ((curl * Math.PI) / 180) * (d / R_MAX); // slow drift of direction
    const dir = { x: Math.sin(bend), y: -Math.cos(bend) };
    const perp = { x: -dir.y, y: dir.x };
    const ease = r0 === 0 ? Math.min(1, d / 360) : Math.min(1, d / 120);
    const sway = Math.sin(d / wave + phase) * amp * ease + lateral;
    return { x: origin.x + dir.x * d + perp.x * sway, y: origin.y + dir.y * d + perp.y * sway };
  };
}
const pathOf = (f, r0, r1, step = 40) => {
  const pts = [];
  for (let r = r0; r < r1; r += step) pts.push(f(r));
  pts.push(f(r1));
  if (pts.length < 2) pts.push(f(r1 + 1));
  let d = `M${P(pts[0])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m = { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 };
    d += ` Q${P(pts[i])} ${P(m)}`;
  }
  return d + ` L${P(pts[pts.length - 1])}`;
};

export function buildTree(events, config = {}, book = null, links = null) {
  const ordered = [...events].sort((a, b) => a.timelineOrder - b.timelineOrder);
  const subRules = (config.branches || []).filter((b) => b.when);
  const linked = (e) => !!(links && links.events[e.id]);
  const isTVA = (e) => /tva/i.test(String(e.timelineYear || ''));
  const isBeginning = (e) => typeof e.year === 'number' && e.year <= -1e12;

  // ---------- sort events onto lines
  const byLine = {};
  const roots = [];
  const tva = [];
  for (const e of ordered) {
    if (isBeginning(e)) roots.push(e);
    else if (isTVA(e)) tva.push(e);
    else {
      let line = e.designation === 'Various' ? 'what-if' : e.designation;
      for (const r of subRules) if (matches(e, r.when)) line = r.id;
      (byLine[line] ||= []).push(e);
    }
  }

  const dots = [];
  const lines = [];
  const curves = {};
  const START = { x: 0, y: 0 };

  // ---------- universe branches, fanned out evenly above the start
  const universeIds = Object.keys(byLine).filter((k) => k !== 'what-if' && !subRules.some((r) => r.id === k));
  for (const r of subRules) if (!universeIds.includes(r.parent) && byLine[r.id]) universeIds.push(r.parent);
  const evsOf = (id) => [...(byLine[id] || []), ...subRules.filter((r) => r.parent === id).flatMap((r) => byLine[r.id] || [])];
  // big universes spread across the fan, small ones fill the gaps, so no branch looks "central"
  const bySize = [...universeIds].sort((a, b) => evsOf(b).length - evsOf(a).length);
  const slots = bySize.length;
  const slotOrder = [];
  for (let i = 0; i < slots; i++) slotOrder.push(Math.round(((0.4 + i * 0.618034) % 1) * (slots - 1)));
  const used = new Set();
  const angleOf = {};
  bySize.forEach((id, i) => {
    let s = slotOrder[i];
    while (used.has(s)) s = (s + 1) % slots;
    used.add(s);
    angleOf[id] = -64 + (128 * s) / Math.max(1, slots - 1);
  });

  const lastRadius = (evs) => Math.max(...evs.map((e) => radiusForYear(e.year, e.timelineMonth) ?? R_MAX * 0.97));
  universeIds.forEach((id, i) => {
    const evs = byLine[id] || [];
    const all = evsOf(id);
    const n = all.length;
    const angle = angleOf[id];
    const f = curve({ angle, amp: 26 + jitter(i + 3) * 46, wave: 140 + jitter(i + 9) * 160, phase: jitter(i + 1) * 6.28, curl: (jitter(i + 13) - 0.5) * 30 });
    curves[id] = f;
    const subs = subRules.filter((r) => r.parent === id && byLine[r.id]);
    // the stem stops where its forks take over
    const forkR = subs.length ? Math.min(...subs.map((r) => radiusForYear(Math.min(...byLine[r.id].map((e) => e.year ?? 9999))) ?? R_MAX)) : null;
    const end = Math.max(forkR ?? 0, evs.length ? lastRadius(evs) : 0, 260);
    placeDots(evs, f, id);
    const universe = mostCommon(all.map((e) => e.universe));
    lines.push({
      id,
      kind: 'universe',
      label: id,
      subtitle: mostCommon(evs.map((e) => e.series)) || subs.map((r) => r.subtitle).join(' / '),
      theme: themeIdFor(id),
      universe,
      color: visibleColour(themeIdFor(id), i),
      count: n,
      side: angle < 0 ? -1 : 1,
      path: pathOf(f, 0, end),
      width: Math.min(13, 2 + Math.sqrt(n) * 1.5),
      tip: f(end),
      start: START,
      from: Math.min(...all.map((e) => e.timelineOrder)),
      showLabel: !subs.length,
    });
  });

  // dots along a branch; events in the same year spread sideways so they don't cover each other
  function placeDots(evs, f, line, r) {
    const buckets = {};
    for (const e of evs) {
      const rad = r ?? radiusForYear(e.year, e.timelineMonth) ?? lastRadius(evs) + 30;
      const key = Math.round(rad / 9);
      const k = (buckets[key] = (buckets[key] || 0) + 1) - 1;
      // busy years: spread events in a narrow zig-zag along the branch instead of a wide fan
      const lateral = k === 0 ? 0 : (k % 2 ? 1 : -1) * (5 + ((k >> 1) % 3) * 5);
      const p = f(rad + Math.floor(k / 6) * 6, lateral);
      dots.push({ id: e.id, x: p.x, y: p.y, r: line === MAIN ? 3.6 : 5, line, event: e, order: e.timelineOrder, linked: linked(e) });
    }
  }

  // ---------- forks: timelines splitting inside a universe
  subRules.forEach((rule, k) => {
    const evs = byLine[rule.id];
    const parent = curves[rule.parent];
    if (!evs || !parent) return;
    const years = evs.map((e) => e.year).filter((y) => typeof y === 'number');
    const r0 = radiusForYear(Math.min(...years)) ?? R_MAX * 0.8;
    const origin = parent(r0);
    const siblings = subRules.filter((x) => x.parent === rule.parent && byLine[x.id]);
    const idx = siblings.indexOf(rule);
    const spread = siblings.length > 1 ? (idx / (siblings.length - 1) - 0.5) * 2 : k % 2 ? 1 : -1;
    const angle = angleOf[rule.parent] + spread * 16;
    const f = curve({ origin, r0, angle, amp: 14, wave: 110, phase: k * 1.7, curl: spread * 10 });
    const fr = (r, lat) => f(r, lat);
    curves[rule.id] = fr;
    placeDots(evs, fr, rule.id);
    const end = Math.max(lastRadius(evs), r0 + 160);
    const endsAt = rule.ends ? evs.find((e) => (e.notes || '').includes(rule.ends)) : null;
    lines.push({
      id: rule.id,
      kind: 'timeline',
      label: rule.name,
      subtitle: rule.subtitle,
      theme: rule.theme || themeIdFor(rule.parent),
      color: rule.theme && THEMES[rule.theme] ? visibleColour(rule.theme) : visibleColour(themeIdFor(rule.parent), k),
      count: evs.length,
      side: angle < 0 ? -1 : 1,
      path: pathOf(fr, r0, end),
      width: Math.min(9, 2.2 + Math.sqrt(evs.length) * 1.3),
      tip: fr(end),
      start: origin,
      from: evs[0].timelineOrder,
      parent: rule.parent,
      ended: !!endsAt,
      showLabel: true,
    });
  });

  // ---------- What If…? twigs, budding off Earth-616 where they diverge
  const twigs = [];
  (byLine['what-if'] || []).forEach((e) => twigs.push({ year: typeof e.year === 'number' ? e.year : 2021.5, order: e.timelineOrder, event: e, label: e.title }));
  if (book) {
    const byId = Object.fromEntries(events.map((e) => [e.id, e]));
    book.stories.forEach((s, i) => {
      if (s.type !== 'what-if') return;
      let year = null;
      let order = null;
      for (let j = i - 1; j >= 0 && year === null; j--) {
        const ids = (links?.stories[book.stories[j].slug] || []).map((id) => byId[id]).filter((e) => e && typeof e.year === 'number');
        if (ids.length) {
          year = Math.max(...ids.map((e) => e.year));
          order = Math.max(...ids.map((e) => e.timelineOrder));
        }
      }
      twigs.push({ year: year ?? 2000, order: order ?? 1, story: s, label: s.title });
    });
  }
  const host = curves[MAIN] || Object.values(curves)[0];
  twigs.sort((a, b) => a.year - b.year);
  twigs.forEach((w, i) => {
    const r0 = radiusForYear(w.year);
    const side = i % 2 === 0 ? -1 : 1;
    const origin = host(r0, side * 6);
    const f = curve({ origin, r0, angle: (angleOf[MAIN] || 0) + side * (34 + jitter(i + 7) * 22), amp: 10, wave: 40, phase: i, curl: side * 40 });
    const len = 90 + jitter(i + 31) * 60;
    const tipP = f(r0 + len);
    const id = w.event ? w.event.id : 'story:' + w.story.slug;
    dots.push({ id, x: tipP.x, y: tipP.y, r: 7, line: 'what-if', event: w.event || null, story: w.story || null, order: w.order, linked: !!w.story || (w.event && linked(w.event)), whatIf: true });
    lines.push({ id: 'twig-' + id, kind: 'whatif', label: w.label, theme: 'what-if', color: '#bc3fde', side, path: pathOf(f, r0, r0 + len, 15), width: 2.4, tip: tipP, start: origin, from: w.order, showLabel: false, fromBook: !!w.story });
  });

  // ---------- roots: what came before
  const rootLines = [];
  const rootDots = roots.length || 1;
  for (let i = 0; i < 7; i++) {
    const angle = 180 + (i - 3) * 19 + (jitter(i + 40) - 0.5) * 10;
    const f = curve({ angle, amp: 24 + jitter(i + 2) * 30, wave: 70 + jitter(i + 5) * 60, phase: i * 1.3, curl: (jitter(i + 8) - 0.5) * 60 });
    const len = 330 + jitter(i + 11) * 260;
    rootLines.push({ d: pathOf(f, 0, len, 25), width: 9 - i % 3 * 2.5, f, len });
  }
  roots.forEach((e, i) => {
    const rl = rootLines[(i * 2 + 1) % rootLines.length];
    const p = rl.f(rl.len * (0.45 + (0.5 * i) / rootDots));
    dots.push({ id: e.id, x: p.x, y: p.y, r: 6, line: 'roots', event: e, order: e.timelineOrder, linked: linked(e) });
  });

  // ---------- TVA: outside time, above the tree
  const tvaC = { x: -R_MAX * 0.42, y: -R_MAX - 520 };
  const tvaR = 120 + Math.sqrt(tva.length) * 26;
  tva.forEach((e, i) => {
    const a = (i / Math.max(1, tva.length)) * Math.PI * 2;
    const rr = tva.length === 1 ? 0 : tvaR * 0.55;
    dots.push({ id: e.id, x: tvaC.x + Math.cos(a) * rr, y: tvaC.y + Math.sin(a) * rr, r: 6, line: 'tva', event: e, order: e.timelineOrder, linked: linked(e) });
  });

  // ---------- realms: leaves on their universe's branch
  const realms = [];
  (config.realms || []).forEach((r, i) => {
    const hit = ordered.find((e) => matches(e, r.when) && curves[e.designation] && !isBeginning(e));
    if (!hit) return;
    const rad = radiusForYear(hit.year, hit.timelineMonth);
    if (rad === null) return;
    const side = i % 2 === 0 ? 1 : -1;
    const p = curves[hit.designation](rad, side * 16);
    realms.push({ ...r, x: p.x, y: p.y, side, angle: (angleOf[hit.designation] || 0) + side * (55 + jitter(i + 51) * 25), from: hit.timelineOrder, eventId: hit.id });
  });

  // ---------- dimensions: bubbles around the events that happen there
  const dimensions = [];
  (config.dimensions || []).forEach((d) => {
    if (/tva/i.test(d.id)) {
      if (tva.length) dimensions.push({ ...d, cx: tvaC.x, cy: tvaC.y, rx: tvaR, ry: tvaR * 0.8, from: Math.min(...tva.map((e) => e.timelineOrder)), count: tva.length, tva: true });
      return;
    }
    const ds = dots.filter((p) => p.event && matches(p.event, d.when) && p.line !== 'tva');
    if (!ds.length) return;
    const xs = ds.map((p) => p.x);
    const ys = ds.map((p) => p.y);
    dimensions.push({
      ...d,
      cx: (Math.min(...xs) + Math.max(...xs)) / 2,
      cy: (Math.min(...ys) + Math.max(...ys)) / 2,
      rx: Math.max(44, (Math.max(...xs) - Math.min(...xs)) / 2 + 30),
      ry: Math.max(36, (Math.max(...ys) - Math.min(...ys)) / 2 + 26),
      from: Math.min(...ds.map((p) => p.order)),
      count: ds.length,
    });
  });

  // ---------- incursions
  const incursions = [];
  (config.incursions || []).forEach((inc, i) => {
    let a;
    let b;
    let at;
    let from = 0;
    if (inc.a && inc.b) {
      const la = lines.find((l) => l.id === inc.a);
      const lb = lines.find((l) => l.id === inc.b);
      if (!la || !lb) return;
      a = la.tip;
      b = lb.tip;
      at = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 120 };
      from = Math.max(la.from, lb.from);
    } else {
      const hit = ordered.find((e) => matches(e, inc.when || {}));
      if (!hit) return;
      from = hit.timelineOrder;
      // two of the outermost branches on one side bend in and collide
      const side = i % 2 === 0 ? 1 : -1;
      const outer = lines.filter((l) => l.kind === 'universe' && l.side === side).sort((x, y) => Math.abs(y.tip.x) - Math.abs(x.tip.x)).slice(1, 3);
      if (outer.length < 2) return;
      a = outer[0].tip;
      b = outer[1].tip;
      at = { x: (a.x + b.x) / 2 + side * 120, y: Math.min(a.y, b.y) - 160 };
    }
    const ctrl = (p) => ({ x: (p.x + at.x) / 2, y: Math.max(p.y, at.y) + 30 });
    incursions.push({ ...inc, x: at.x, y: at.y, paths: [a, b].map((p) => `M${P(p)} Q${P(ctrl(p))} ${P(at)}`), from });
  });

  // ---------- tree rings (time marks) and the sidebar's jump list
  const rings = [];
  ERAS.slice(1).forEach((e) => rings.push({ r: e.r0, label: e.label, major: true }));
  for (let y = 1910; y <= 2030; y += 10) rings.push({ r: radiusForYear(y), label: `${y}s`, major: y % 50 === 0 });
  const ticks = rings.map((g) => {
    const firstAfter = ordered.find((e) => (radiusForYear(e.year) ?? -1) >= g.r);
    return { label: g.label, y: -g.r, x: 0, order: firstAfter ? firstAfter.timelineOrder : ordered.length, major: g.major };
  });

  const xs = dots.map((d) => d.x).concat(lines.map((l) => l.tip.x));
  const ys = dots.map((d) => d.y).concat(lines.map((l) => l.tip.y), [tvaC.y - tvaR, 700]);
  const bounds = { minX: Math.min(...xs) - 260, maxX: Math.max(...xs) + 260, minY: Math.min(...ys) - 120, maxY: Math.max(...ys) + 60 };

  return {
    noTrunk: true,
    dots,
    lines,
    branches: lines.filter((l) => l.kind === 'universe' || l.kind === 'timeline'),
    rootLines: rootLines.map((r) => ({ d: r.d, width: r.width })),
    rings,
    realms,
    dimensions,
    incursions,
    ticks,
    bounds,
    tva: tva.length ? { x: tvaC.x, y: tvaC.y, r: tvaR } : null,
    maxOrder: ordered.length ? ordered[ordered.length - 1].timelineOrder : 0,
    start: START,
    crown: { x: 0, y: -R_MAX },
    base: START,
  };
}
