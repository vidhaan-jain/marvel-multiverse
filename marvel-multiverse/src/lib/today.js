// Character of the day: one character from the book for every date.
// Used by the website (#/today) and by scripts/build-today.mjs, which writes the list
// the desktop widget reads, so the site and the widget always agree.
//
// The pool is every character who appears in the book at least MIN_MENTIONS times.
// Their order is shuffled once (by name), so it doesn't go A to Z, and repeats after
// the whole pool has had a day. Pin a character to a date in content/character-of-the-day.md.

export const MIN_MENTIONS = 20;
export const START = '2026-12-21';

const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return h;
};

export const pool = (entries) =>
  entries
    .filter((e) => e.cat === 'characters' && (e.total || 0) >= MIN_MENTIONS)
    .map((e) => e.id)
    .sort((a, b) => hash(a) - hash(b) || a.localeCompare(b));

// "2026-12-21" for a Date, in your own time zone
export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const dayNumber = (key) => Math.round((Date.UTC(...key.split('-').map((n, i) => +n - (i === 1 ? 1 : 0))) - Date.UTC(2026, 11, 21)) / 864e5);

export const addDays = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + n));
};

// order = pool(entries); pins = { '2026-12-25': 'thor' }
export function pick(key, order, pins = {}) {
  if (pins[key]) return pins[key];
  const n = order.length;
  return n ? order[((dayNumber(key) % n) + n) % n] : null;
}
