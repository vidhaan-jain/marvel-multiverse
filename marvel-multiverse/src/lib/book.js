import book from '../data/book.json';

export default book;
export const stories = book.stories;
export const rivals = book.rivals || [];
export const xmen97 = book.xmen97 || [];
// the side stories: told on their own pages, separate from the book
export const SIDE = {
  rivals: { name: 'Marvel Rivals', page: 'rivals', list: rivals, universe: 'rivals' },
  xmen97: { name: "X-Men ’97", page: 'xmen97', list: xmen97, universe: 'earth-92131' },
};
export const isSide = (s) => !!(s && SIDE[s.type]);
export const bySlug = Object.fromEntries([...stories, ...rivals, ...xmen97].map((s) => [s.slug, s]));
export const readingOrder = stories; // files are numbered in reading order
export const partByNumber = Object.fromEntries(book.parts.map((p) => [p.number, p]));
export const sagaOfPart = (n) => book.sagas.find((s) => s.parts.includes(n));
export const storiesInPart = (n) => stories.filter((s) => s.part === n);

export const neighbours = (slug) => {
  // the Rivals episodes have their own reading order, separate from the book
  const s = bySlug[slug];
  const list = isSide(s) ? SIDE[s.type].list : stories;
  const i = list.findIndex((s) => s.slug === slug);
  return { prev: list[i - 1] || null, next: list[i + 1] || null };
};

// "Read only one universe": does a section's universe belong to the chosen one?
// Earth-10005 includes its A, B, B.1 and B.2 lines; Earth-616 includes the S.H.I.E.L.D. branch.
export const inUniverse = (u, only) => !!u && (u === only || u.startsWith(only + '-'));
export const neighboursIn = (slug, only) => {
  const list = stories.filter((s) => s.sections.some((x) => inUniverse(x.universe, only)));
  const i = list.findIndex((s) => s.slug === slug);
  return { prev: i > 0 ? list[i - 1] : null, next: i >= 0 ? list[i + 1] || null : list[0] || null, first: list[0] || null, count: list.length };
};
export const firstIn = (only) => neighboursIn(null, only).first;

export const label = (s) =>
  s.type === 'chapter'
    ? `Chapter ${s.number}`
    : s.type === 'what-if'
      ? 'What If…?'
      : s.type === 'rivals'
        ? `Rivals · Episode ${s.number}`
        : s.type === 'xmen97'
          ? `X-Men · Episode ${s.number}`
          : s.title;

// Remembers where the reader stopped (this browser only)
export const saveProgress = (slug) => {
  try {
    localStorage.setItem('mcu-last-read', slug);
  } catch {}
};
export const lastRead = () => {
  try {
    return localStorage.getItem('mcu-last-read');
  } catch {
    return null;
  }
};

// Plain-text search across the whole book
export function searchBook(query, limit = 60) {
  const q = query.trim().toLowerCase();
  if (q.length < 3) return [];
  const out = [];
  for (const s of stories) {
    s.sections.forEach((sec, si) =>
      sec.blocks.forEach((b, bi) => {
        const text = b.text || '';
        const at = text.toLowerCase().indexOf(q);
        if (at === -1 || out.length >= limit) return;
        const from = Math.max(0, at - 70);
        out.push({
          story: s,
          universe: sec.universe,
          anchor: `${si}-${bi}`,
          before: (from > 0 ? '…' : '') + text.slice(from, at),
          match: text.slice(at, at + q.length),
          after: text.slice(at + q.length, at + q.length + 110) + '…',
        });
      })
    );
  }
  return out;
}

// Which picture to show for a story, part or book cover, depending on the picture switch (see lib/artMode.js)
export const storyPic = (s, mode) => (mode === 'art' ? s.art || (isSide(s) ? s.banner : null) : s.banner);
export const partPic = (p, mode) => (mode === 'art' ? `images/art/part-${p.number}.svg` : p.image);
export const sagaPic = (g, mode) => (mode === 'art' ? `images/art/saga-${g.number}.svg` : g.image);
