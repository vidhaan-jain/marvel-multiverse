import glossary from '../data/glossary.json';

export default glossary;
export const entries = glossary.entries;
export const byId = Object.fromEntries(entries.map((e) => [e.id, e]));
export const CATEGORIES = glossary.categories;

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const allowed = (e, u) =>
  u === 'rivals' || e.universes.includes('rivals')
    ? u === 'rivals' && e.universes.includes('rivals')
    : !e.universes.length || e.universes.includes(u) || ((u === 'what-if' || u === 'outside' || u === 'earth-616-shield' || !u) && e.universes.includes('earth-616'));

// One big regex per universe, mapping every alias to its entry
const cache = {};
function matcherFor(universe) {
  const key = universe || 'none';
  if (cache[key]) return cache[key];
  const map = new Map();
  for (const e of entries) {
    if (e.cat === 'concepts' || !allowed(e, universe)) continue;
    for (const a of e.aliases) if (a.length > 2 && !map.has(a)) map.set(a, e.id);
  }
  const names = [...map.keys()].sort((a, b) => b.length - a.length).map(esc);
  cache[key] = { re: names.length ? new RegExp(`(?<![\\w-])(${names.join('|')})(?![\\w-])`, 'g') : null, map };
  return cache[key];
}

// Splits text into plain strings and { id, text } pieces for glossary links.
// `seen` is a Set shared across a story so each entry is linked only on its first mention.
export function linkify(text, universe, seen) {
  const { re, map } = matcherFor(universe);
  if (!re) return [text];
  const out = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const id = map.get(m[1]);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ id, text: m[1] });
    last = m.index + m[1].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// ---------- which story an entry belongs to: the main book, the What If…? stories, or Marvel Rivals
export const SOURCES = [
  ['main', 'Main story'],
  ['whatif', 'What If…?'],
  ['rivals', 'Marvel Rivals'],
  ['xmen97', "X-Men ’97"],
];
export const sourceOfSlug = (slug, stories) => {
  const s = stories[slug];
  if (!s) return null;
  return s.type === 'rivals' ? 'rivals' : s.type === 'xmen97' ? 'xmen97' : s.type === 'what-if' ? 'whatif' : 'main';
};
// does an entry appear in (or belong to) a source?
export function inSource(e, src, stories) {
  const isRivals = e.universes.includes('rivals');
  if (src === 'rivals') return isRivals;
  if (isRivals) return false;
  const isX = e.universes.includes('earth-92131');
  if (src === 'xmen97') return isX;
  if (isX && e.universes.length === 1) return false;
  const srcs = new Set(e.appearances.map((a) => sourceOfSlug(a.slug, stories)));
  if (src === 'whatif') return srcs.has('whatif');
  return srcs.has('main') || !e.appearances.length;
}
export const regexFor = (e) =>
  new RegExp(`(?<![\\w-])(?:${[...e.aliases].filter((a) => a.length > 1).sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\w-])`, 'g');

// ---------- link to the entry's page on a Marvel wiki
// MCU entries go to the Marvel Cinematic Universe Wiki, the Fox X-Men films to the X-Men Movies Wiki,
// Marvel Rivals to the Marvel Rivals Wiki, and other film universes to the Marvel Database.
// "go=Go" opens the page straight away when the name matches one; otherwise it shows search results.
// Add  wiki: <address>  to a glossary entry to point it at an exact page instead.
const WIKIS = {
  mcu: ['Marvel Cinematic Universe Wiki', 'https://marvelcinematicuniverse.fandom.com'],
  xmen: ['X-Men Movies Wiki', 'https://xmenmovies.fandom.com'],
  rivals: ['Marvel Rivals Wiki', 'https://marvelrivals.fandom.com'],
  db: ['Marvel Database', 'https://marvel.fandom.com'],
};
export function wikiFor(e) {
  const u = e.universes.find((x) => x !== 'outside') || e.universes[0] || 'earth-616';
  const key = u === 'rivals' ? 'rivals' : /^earth-10005/.test(u) ? 'xmen' : u === 'earth-92131' ? 'db' : /^earth-(616|828)|what-if|outside/.test(u) ? 'mcu' : 'db';
  const [name, base] = WIKIS[key];
  const q = e.name.replace(/\s*\((Rivals|Earth-[^)]*)\)$/i, '').replace(/^(.*)$/, (n) => (u === 'earth-92131' ? n + ' (Earth-92131)' : n));
  return { name, url: e.wiki || `${base}/wiki/Special:Search?query=${encodeURIComponent(q)}&go=Go` };
}
