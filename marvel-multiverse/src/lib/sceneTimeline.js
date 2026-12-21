import bookTimeline from '../data/book-timeline.json';
import { SCENES_BY_TIME } from './sceneIndex.js';

// The book timeline, rebuilt from the website's scenes.
// It has the same shape as src/data/book-timeline.json (lanes, events, links, pages, byStory),
// so the rift drawing works the same, but every row is now a scene with its picture,
// and clicking it opens that scene in the reader.

const lanes = bookTimeline.lanes.map((l) => ({ ...l }));
const has = new Set(lanes.map((l) => l.id));
const add = (l) => {
  if (!has.has(l.id)) {
    lanes.push(l);
    has.add(l.id);
  }
};
add({ id: 'outside', name: 'Outside space-time', style: 'beginning', from: 'beginning', label: null, story: null });

const laneOf = (s) => {
  if (s.page === bookTimeline.pages[0].name) return 'beginning';
  if (has.has(s.lane)) return s.lane;
  // a universe the old timeline didn't have yet: it splits off from the other earths
  add({ id: s.lane, name: s.lane.replace(/^earth/, 'Earth'), style: s.lane, from: 'other', label: null, story: null });
  return s.lane;
};

const events = SCENES_BY_TIME.map((s) => ({
  id: s.id,
  lane: laneOf(s),
  title: s.title,
  date: s.date || '',
  page: s.page,
  target: null,
  src: s.src,
  scene: s,
  link: { slug: s.slug, p: s.key, scene: s.i },
}));

// a lane whose parent has no scenes of its own (like the Spider-Verse group) hangs off the parent's parent
const used = new Set(events.map((e) => e.lane));
const laneById = Object.fromEntries(lanes.map((l) => [l.id, l]));
for (const l of lanes) {
  let p = laneById[l.from];
  while (p && !used.has(p.id) && p.from && p.from !== 'beginning') p = laneById[p.from];
  if (p) l.from = p.id;
}

// eras: where each one starts
const pages = [];
events.forEach((e, i) => {
  if (!pages.length || pages[pages.length - 1].name !== e.page) {
    if (!pages.some((p) => p.name === e.page)) pages.push({ name: e.page, first: i });
  }
});

// the dashed "crosses over" arrows pointed at old rows: move them to the first scene at or after that moment
const rowAt = (at) => {
  const i = SCENES_BY_TIME.findIndex((s) => s.pos >= at);
  return i < 0 ? events.length - 1 : i;
};
const links = bookTimeline.links.map((k) => ({ ...k, at: rowAt(k.at) }));

const byStory = {};
events.forEach((e) => (byStory[e.link.slug] ||= []).push(e.id));

export default { lanes, events, links, pages, byStory };

// an entry of the old book timeline (e12) → the scene it falls in
export function sceneIdOf(id) {
  if (events.some((e) => e.id === id)) return id;
  const old = bookTimeline.events.find((e) => e.id === id);
  if (!old?.link?.slug) return id;
  const k = (p) => p.split('-').map(Number).reduce((a, b) => a * 10000 + b);
  const mine = events.filter((e) => e.link.slug === old.link.slug).sort((a, b) => a.scene.i - b.scene.i);
  if (!old.link.p) return mine[0]?.id || id;
  let best = mine[0];
  for (const e of mine) if (k(e.link.p) <= k(old.link.p)) best = e;
  return best?.id || id;
}
