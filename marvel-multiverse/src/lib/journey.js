import data from '../data/book-timeline.json';
import book from '../data/book.json';
import { entries } from './glossary.js';

// A character's (or object's) journey through the book timeline.
// Every event on the timeline points at a paragraph of a chapter. The event "covers" the passage from that
// paragraph up to the next event of the same chapter, and it is a stop when the name turns up in that passage.

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const stories = Object.fromEntries(book.stories.map((s) => [s.slug, s]));
const key = (p) => p.split('-').map(Number);

// the text each event covers
const passages = (() => {
  const out = {};
  const bySlug = {};
  for (const e of data.events) if (e.link?.p && stories[e.link.slug]) (bySlug[e.link.slug] ||= []).push(e);
  for (const [slug, evs] of Object.entries(bySlug)) {
    const st = stories[slug];
    const flat = []; // every block in reading order
    st.sections.forEach((sec, si) => sec.blocks.forEach((b, bi) => flat.push({ si, bi, text: b.text || '' })));
    const idx = (p) => {
      const [si, bi] = key(p);
      return flat.findIndex((x) => x.si === si && x.bi === bi);
    };
    const sorted = evs.map((e) => ({ e, i: idx(e.link.p) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
    sorted.forEach((x, k) => {
      const next = k + 1 < sorted.length && sorted[k + 1].i > x.i ? sorted[k + 1].i : flat.length;
      const end = Math.min(next, x.i + 6);
      out[x.e.id] = flat
        .slice(x.i, Math.max(end, x.i + 1))
        .map((b) => b.text)
        .join(' ');
    });
  }
  return out;
})();

const cache = {};
export function journeyStops(entry) {
  if (cache[entry.id]) return cache[entry.id];
  const names = [entry.name.replace(/\s*\(.*\)$/, ''), ...(entry.aliases || [])].filter((n) => n.length > 2);
  if (!names.length) return (cache[entry.id] = []);
  const re = new RegExp(`(?<![\\w-])(${names.map(esc).join('|')})(?![\\w-])`);
  // a variant ("Wanda Maximoff (Earth-838)") only counts in its own universe, not every time the main one is named
  const variant = /\(Earth-[^)]+\)$/i.test(entry.name);
  const own = (entry.universes || []).filter((u) => data.events.some((e) => e.lane === u || e.lane.startsWith(u + '-')));
  const laneOk = (lane) => !variant || (own.length ? own.some((u) => lane === u || lane.startsWith(u + '-')) : !['earth-616', 'earth-616-shield', 'beginning'].includes(lane));
  const ids = data.events.filter((e) => passages[e.id] && laneOk(e.lane) && re.test(passages[e.id])).map((e) => e.id);
  return (cache[entry.id] = ids);
}

export const journeyPool = entries.filter((e) => (e.cat === 'characters' || e.cat === 'objects') && !(e.universes || []).includes('rivals') && (e.appearances?.length || 0) >= 1);
