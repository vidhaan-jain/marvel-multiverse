// Turns raw spreadsheet rows into clean event objects for the website.
// Kept separate from convert.mjs so the logic can be tested without Excel.

const clean = (v) => {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
};

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// "Iron Fist, S1, E10" -> "Iron Fist"; "Loki, S2" -> "Loki"
// "X-Men '97: S2 Strike Files, Issue 5" -> "X-Men '97: S2 Strike Files"
export const baseTitle = (title) =>
  title
    .replace(/,\s*(S\d|Issue|E\d).*$/i, '')
    .replace(/\s*#\d+$/, '')
    .trim();

// Converts the "Timeline Year" cell into a number we can bucket by.
// Returns null for things that sit outside normal time (TVA HQ, Various).
export const parseYear = (raw) => {
  if (raw === null) return null;
  if (typeof raw === 'number') return raw;
  const s = String(raw).trim();
  if (/^beginning$/i.test(s)) return -1e12;
  if (/^(tva hq|various|\?)$/i.test(s)) return null;

  const bc = s.match(/^(pre-)?([\d.]+)\s*([BM])?\s*BC$/i);
  if (bc) {
    const mult = { B: 1e9, M: 1e6 }[(bc[3] || '').toUpperCase()] || 1;
    return -(parseFloat(bc[2]) * mult) - (bc[1] ? 1 : 0);
  }
  const first = s.match(/\d{3,4}/); // "2017 - 2018", "1800s", "2018, 2023"
  return first ? parseInt(first[0], 10) : null;
};

// Human-friendly section heading for a year.
export const eraFor = (year, raw) => {
  if (year === null) {
    if (raw && /tva/i.test(String(raw))) return 'Outside Time · TVA';
    return 'Across the Multiverse';
  }
  if (year <= -1e12) return 'The Beginning';
  if (year <= -1e6) return 'Cosmic Ages';
  if (year < 0) return 'Ancient World';
  if (year < 1800) return 'Before 1800';
  if (year < 1900) return '1800s';
  return `${Math.floor(year / 10) * 10}s`;
};

// From 2000 on there is enough happening to give every year its own section.
const section = (year) => (year >= 2000 ? String(year) : eraFor(year, null));

export function transform(rows, notesRows = []) {
  const events = rows
    .filter((r) => r['Timeline Order'] != null && clean(r['Title']))
    .map((r) => {
      const title = clean(r['Title']);
      const timelineOrder = Number(r['Timeline Order']);
      const rawYear = clean(r['Timeline Year']);
      const year = parseYear(r['Timeline Year'] ?? null);
      const releaseYear = r['Release Year'] != null ? Number(r['Release Year']) : null;
      return {
        id: `${slugify(title)}-${timelineOrder}`,
        timelineOrder,
        releaseOrder: Number(r['Release Order']),
        universe: clean(r['Universe']),
        type: clean(r['Type']),
        title,
        series: baseTitle(title),
        designation: clean(r['Designation']),
        releaseMonth: clean(r['Release Month']),
        releaseYear,
        timelineMonth: clean(r['Timeline Month']),
        timelineYear: rawYear,
        year,
        era: eraFor(year, rawYear),
        notes: clean(r['Notes']),
      };
    })
    .sort((a, b) => a.timelineOrder - b.timelineOrder);

  // The sheet's timeline order is a curated "story" order: other universes,
  // flashbacks and time travel are slotted in where they matter to the main
  // Earth-616 story. So section headings follow the main MCU story clock
  // (the furthest point Earth-616 has reached), never jumping backwards.
  // Each event still shows its own local date on its card.
  let storyYear = null;
  for (const e of events) {
    const isMainline = e.designation === 'Earth-616' && /^MCU/.test(e.universe || '');
    if (isMainline && e.year !== null && (storyYear === null || e.year > storyYear)) {
      storyYear = e.year;
    }
    e.storyEra = storyYear === null ? e.era : section(storyYear);
    // true when this event happens at a different point in time than the section it sits in
    e.offStory = e.year === null ? e.storyEra !== e.era : section(e.year) !== e.storyEra;
  }

  const notes = notesRows.map((r) => clean(r)).filter(Boolean);

  const count = (key) =>
    Object.fromEntries(
      Object.entries(
        events.reduce((acc, e) => ((acc[e[key]] = (acc[e[key]] || 0) + 1), acc), {})
      ).sort((a, b) => b[1] - a[1])
    );

  const meta = {
    generatedAt: new Date().toISOString(),
    totalEvents: events.length,
    universes: count('universe'),
    types: count('type'),
    designations: count('designation'),
    notes,
  };
  return { events, meta };
}
