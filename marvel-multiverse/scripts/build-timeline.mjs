// Turns content/book-timeline.md (the book's rift timeline) into src/data/book-timeline.json,
// and finds the chapter + paragraph that tells each event. Runs with `npm run book`.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'content', 'book-timeline.md'), 'utf8');
const book = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'book.json'), 'utf8'));

const lanes = [];
const events = [];
const links = [];
const pages = [];
let page = null;
for (const raw of src.split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('==')) {
    page = line.replace(/^=+\s*/, '');
    pages.push({ name: page, first: events.length });
    continue;
  }
  if (line.startsWith('lane:')) {
    const parts = line.slice(5).split('|').map((s) => s.trim());
    const storyPart = parts.find((p) => p.startsWith('story:'));
    const [id, name, style, from, label] = parts.filter((p) => !p.startsWith('story:'));
    lanes.push({ id, name, style: style || id, from: from || null, label: label || null, story: storyPart ? storyPart.slice(6).trim() : null });
    continue;
  }
  if (line.startsWith('link:')) {
    const m = line.slice(5).match(/^\s*([\w-]+)\s*->\s*([\w-]+)\s*(?:\|\s*(.*))?$/);
    if (m) links.push({ from: m[1], to: m[2], label: m[3] || '', at: events.length });
    continue;
  }
  const [lane, title, date = '', target = ''] = line.split('|').map((s) => s.trim());
  if (!lane || !title) continue;
  events.push({ id: `e${events.length}`, lane, title, date, page, target: target || null });
}

// ---------- find the chapter + paragraph for each event
const STOP = new Set('the and of to in a an vs on with for her his its into goes comes takes puts'.split(' '));
const words = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));
const paras = [];
book.stories.forEach((s, storyIndex) =>
  s.sections.forEach((sec, si) =>
    sec.blocks.forEach((b, bi) => {
      if (!b.text || b.t === 'img') return;
      paras.push({ slug: s.slug, storyIndex, universe: sec.universe, anchor: `${si}-${bi}`, text: b.text.toLowerCase(), set: new Set(words(b.text)) });
    })
  )
);
const df = new Map();
for (const p of paras) for (const w of p.set) df.set(w, (df.get(w) || 0) + 1);
const idf = (w) => Math.log((paras.length + 1) / ((df.get(w) || 0) + 1));
const laneById = Object.fromEntries(lanes.map((l) => [l.id, l]));
const universesFor = (lane) => {
  const s = lane.style;
  if (s === 'beginning' || s === 'earth-616' || s === 'other') return ['earth-616', 'outside'];
  if (s.startsWith('earth-10005')) return ['earth-10005', 'earth-10005-a', 'earth-10005-b', 'earth-10005-b1', 'earth-10005-b2'];
  if (s === 'what-if') return ['what-if'];
  return [s];
};
// Best paragraph of each story for each event
const bestIn = (e, lane, storyIndex) => {
  const allowed = universesFor(lane);
  const tokens = [...new Set(words(e.title))];
  const year = (e.date.match(/^\d{3,4}$/) || [])[0];
  let best = null;
  for (const p of paras) {
    if (p.storyIndex !== storyIndex) continue;
    if (lane.story ? p.slug !== lane.story : !allowed.includes(p.universe)) continue;
    let score = 0;
    for (const w of tokens) if (p.set.has(w)) score += idf(w);
    if (year && p.text.includes(year)) score += 4;
    if (!best || score > best.score) best = { ...p, score };
  }
  return best;
};

// The timeline and the book both run in story order, so events are matched to chapters
// in the same order (a later event can never point to an earlier chapter than the one before it).
const family = (lane) => (lane.story ? 'story:' + lane.id : lane.style.startsWith('earth-10005') ? '10005' : ['beginning', 'earth-616', 'other'].includes(lane.style) ? '616' : lane.style);
const groups = {};
for (const e of events) {
  const lane = laneById[e.lane];
  if (!lane) continue;
  if (e.target) {
    const [slug, p] = e.target.split('?p=');
    const si = book.stories.findIndex((s) => s.slug === slug);
    // no paragraph given: pick the best one inside the chosen chapter (any universe)
    const best = !p && si >= 0 ? bestIn(e, { ...lane, story: slug }, si) : null;
    e.link = { slug, p: p || (best && best.score > 0 ? best.anchor : null) };
    continue;
  }
  (groups[family(lane)] ||= []).push(e);
}
const S = book.stories.length;
const MIN = 4;
for (const list of Object.values(groups)) {
  const n = list.length;
  const score = list.map((e) => Array.from({ length: S }, (_, j) => bestIn(e, laneById[e.lane], j)));
  const val = (i, j) => (score[i][j] && score[i][j].score >= MIN ? score[i][j].score : 0);
  // G[i][j]: best total for the first i events with every match in a story ≤ j
  const G = Array.from({ length: n + 1 }, () => new Array(S).fill(0));
  const pick = Array.from({ length: n + 1 }, () => new Array(S).fill(0)); // 0 = carry, 1 = skip, 2 = match here
  for (let i = 1; i <= n; i++)
    for (let j = 0; j < S; j++) {
      let best = j > 0 ? G[i][j - 1] : -Infinity;
      let how = 0;
      if (G[i - 1][j] >= best) { best = G[i - 1][j]; how = 1; }
      const v = val(i - 1, j);
      if (v > 0 && G[i - 1][j] + v > best) { best = G[i - 1][j] + v; how = 2; }
      G[i][j] = best;
      pick[i][j] = how;
    }
  let i = n;
  let j = S - 1;
  while (i > 0 && j >= 0) {
    const how = pick[i][j];
    if (how === 0) j--;
    else {
      if (how === 2) {
        const b = score[i - 1][j];
        list[i - 1].link = { slug: b.slug, p: b.anchor, auto: true };
      }
      i--;
    }
  }
  for (const e of list) {
    const lane = laneById[e.lane];
    if (!e.link && lane.story) e.link = { slug: lane.story, p: null, auto: true };
  }
}

const byStory = {};
events.forEach((e) => e.link && (byStory[e.link.slug] ||= []).push(e.id));

fs.writeFileSync(path.join(root, 'src', 'data', 'book-timeline.json'), JSON.stringify({ lanes, events, links, pages, byStory }));
console.log(`✔ Book timeline: ${events.length} events on ${lanes.length} lanes, ${events.filter((e) => e.link).length} linked to the book → src/data/book-timeline.json`);
