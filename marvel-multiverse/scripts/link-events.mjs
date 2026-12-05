// Links every timeline event (from the spreadsheet) to the paragraph of the book that tells it.
// Writes src/data/links.json. Runs automatically with `npm run book`.
//
// It works by matching words: the event's title + notes against every paragraph set in the
// same universe, preferring paragraphs that mention the same year. It is good but not perfect, so
// you can correct or add links by hand in content/links.json:
//   { "iron-man-299": "chapter-30-man-in-a-cave", "thor-27": "chapter-05-families?p=0-3", "some-event-12": null }
// (event id → story, optionally ?p=<paragraph>; null removes a wrong link)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const book = read('src/data/book.json');
const events = read('src/data/events.json');
const overridesFile = path.join(root, 'content', 'links.json');
const filmFile = path.join(root, 'content', 'film-chapters.json');
const films = fs.existsSync(filmFile) ? JSON.parse(fs.readFileSync(filmFile, 'utf8')) : {};
const overrides = fs.existsSync(overridesFile) ? JSON.parse(fs.readFileSync(overridesFile, 'utf8')) : {};

const STOP = new Set(
  'the and with that this from into after before their they them then than when where while which there these those about against during under over were have has had been being also only just more most some such very what will would could should does doing done back first second third last part season episode scene scenes movie series post credit credits mid shows show takes place happens happen time years year later earlier version story movie film earth timeline revised original'.split(' ')
);
const words = (s) =>
  (s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9']+/)
    .map((w) => w.replace(/'s$/, ''))
    .filter((w) => w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w));

const universesFor = (d) => {
  if (d === 'Various') return ['what-if'];
  if (d === 'Earth-616') return ['earth-616', 'outside'];
  if (d === 'Earth-10005') return ['earth-10005', 'earth-10005-a', 'earth-10005-b', 'earth-10005-b1', 'earth-10005-b2'];
  return [d.toLowerCase()];
};

// ---------- index every paragraph
const paras = [];
book.stories.forEach((s, storyIndex) =>
  s.sections.forEach((sec, si) =>
    sec.blocks.forEach((b, bi) => {
      if (!b.text || b.t === 'img' || b.t === 'h') return;
      paras.push({ slug: s.slug, storyIndex, universe: sec.universe, anchor: `${si}-${bi}`, text: b.text, set: new Set(words(b.text)) });
    })
  )
);
const df = new Map();
for (const p of paras) for (const w of p.set) df.set(w, (df.get(w) || 0) + 1);
const idf = (w) => Math.log((paras.length + 1) / ((df.get(w) || 0) + 1));

// ---------- score
const family = (d) => (d === 'Earth-616' || d === 'Various' ? '616' : d === 'Earth-10005' ? '10005' : d);
const scoreAll = (e, filter, bonus, minWords = 7) => {
  const allowed = universesFor(e.designation);
  const tokens = [...new Set([...words(e.notes), ...words(e.series)])];
  const year = /^\d{3,4}$/.test(String(e.timelineYear)) ? String(e.timelineYear) : null;
  let best = null;
  for (const p of paras) {
    if (!allowed.includes(p.universe) || (filter && !filter(p))) continue;
    let score = 0;
    for (const w of tokens) if (p.set.has(w)) score += idf(w);
    if (score < minWords || score === 0) continue; // the paragraph must share real words with the event
    if (year && p.text.includes(year)) score += 8;
    if (bonus) score += bonus(p);
    if (!best || score > best.score) best = { ...p, score };
  }
  return best;
};

// Each story's time span: from its "time:" header (e.g. "1960s", "18th century") and the years it mentions
const yearsIn = (text) => {
  const out = [];
  for (const m of text.matchAll(/\b(\d{1,4}(?:\.\d+)?)\s*(B|M)?\s*B\.?\s?C\b/g)) out.push(-parseFloat(m[1]) * (m[2] === 'B' ? 1e9 : m[2] === 'M' ? 1e6 : 1));
  for (const m of text.matchAll(/\b(1[0-9]{3}|20[0-9]{2})\b/g)) out.push(Number(m[1]));
  return out;
};
const spanFromHeader = (raw) => {
  if (raw === null || raw === undefined) return null;
  const t = String(raw);
  const c = t.match(/(\d{1,2})(?:st|nd|rd|th) century/i);
  if (c) return [(c[1] - 1) * 100, c[1] * 100 - 1];
  const d = t.match(/(\d{4})s/);
  if (d) return [Number(d[1]), Number(d[1]) + 9];
  if (/million|big bang/i.test(t)) return [-1e12, 0];
  if (/before the common era/i.test(t)) return [-1e6, 0];
  const ys = yearsIn(t);
  if (/onward/i.test(t) && ys.length) return [ys[0], ys[0] + 150];
  if (ys.length) return [Math.min(...ys), Math.max(...ys) + 1];
  return null;
};
const spans = book.stories.map((s) => {
  const ys = yearsIn(s.sections.flatMap((x) => x.blocks.map((b) => b.text || '')).join(' ')).sort((a, b) => a - b);
  const head = spanFromHeader(s.time);
  if (s.type === 'chapter' && s.number === 1) return [-1e13, -1e4]; // Before Time
  if (head) return [head[0] - 3, head[1] + 3];
  if (!ys.length) return null;
  return [ys[Math.floor(ys.length * 0.1)] - 2, ys[Math.floor(ys.length * 0.9)] + 2];
});
const latest = Math.max(...spans.filter(Boolean).map((x) => x[1]));

const indexOf = Object.fromEntries(book.stories.map((s, i) => [s.slug, i]));
const links = {};
for (const e of events) {
  const chapters = films[e.series];
  if (!chapters) continue; // the book doesn't retell this film or show (yet)
  const ids = new Set(chapters.map((c) => indexOf[c]).filter((i) => i !== undefined));
  const y = typeof e.year === 'number' ? e.year : null;
  const fits = (i) => {
    const span = spans[i];
    return y === null || !span || (y >= span[0] && y <= span[1]);
  };
  const candidates = [...ids].filter(fits);
  if (!candidates.length) continue; // e.g. a 2016 scene of a film whose earlier scenes the book covers
  const allowedSet = new Set(candidates);
  const best = scoreAll(e, (p) => allowedSet.has(p.storyIndex), (p) => 0, 0);
  if (best) links[e.id] = { slug: best.slug, p: best.anchor, score: Math.round(best.score * 10) / 10 };
  else if (candidates.length === 1 && universesFor(e.designation).some((u) => book.stories[candidates[0]].universes.includes(u)))
    links[e.id] = { slug: book.stories[candidates[0]].slug, p: null, score: 0 };
}

// ---------- manual corrections win
for (const [id, target] of Object.entries(overrides)) {
  if (id.startsWith('_')) continue;
  if (target === null) delete links[id];
  else {
    const [slug, q] = target.split('?p=');
    links[id] = { slug, p: q || null, manual: true };
  }
}

const byStory = {};
for (const [id, l] of Object.entries(links)) (byStory[l.slug] ||= []).push(id);

fs.writeFileSync(path.join(root, 'src', 'data', 'links.json'), JSON.stringify({ events: links, stories: byStory }));
const n = Object.keys(links).length;
console.log(`✔ Links: ${n} of ${events.length} timeline events linked to a chapter → src/data/links.json`);
