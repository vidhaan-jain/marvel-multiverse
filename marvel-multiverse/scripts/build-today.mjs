// Character of the day → src/data/today.json (for the website) and widget/schedule.txt
// (for the Rainmeter desktop widget). Runs with `npm run book`, so with every `npm run dev`.
//
// Pin a character to a date in content/character-of-the-day.md, one per line:
//   2026-12-25: Thor
//   2027-01-01: Wanda Maximoff
// (a name, an alias or the glossary id all work). Everything else is picked automatically.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, pick, dateKey, addDays } from '../src/lib/today.js';
import { THEMES } from '../src/lib/themes.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const glossary = JSON.parse(fs.readFileSync(path.join(root, 'src/data/glossary.json'), 'utf8'));
const byId = Object.fromEntries(glossary.entries.map((e) => [e.id, e]));
const order = pool(glossary.entries);

// ---------- pinned dates
const pins = {};
const pinFile = path.join(root, 'content', 'character-of-the-day.md');
if (!fs.existsSync(pinFile))
  fs.writeFileSync(
    pinFile,
    `# Character of the day
# The site picks a character for every day by itself. To choose one for a date,
# add a line like the examples below (remove the # at the start). Then run npm run dev.
#
# 2026-12-25: Thor
# 2027-01-01: Wanda Maximoff
`
  );
const find = (text) => {
  const t = text.trim().toLowerCase();
  const chars = glossary.entries.filter((e) => e.cat === 'characters');
  return (
    chars.find((e) => e.id === t) ||
    chars.find((e) => e.name.toLowerCase() === t) ||
    chars.filter((e) => e.aliases.some((a) => a.toLowerCase() === t)).sort((a, b) => b.total - a.total)[0]
  );
};
for (const line of fs.readFileSync(pinFile, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*(\d{4}-\d{2}-\d{2})\s*[:=-]\s*(.+?)\s*$/);
  if (!m) continue;
  const e = find(m[2]);
  if (e) pins[m[1]] = e.id;
  else console.warn(`⚠ character-of-the-day.md: no character called "${m[2]}"`);
}

fs.writeFileSync(path.join(root, 'src/data/today.json'), JSON.stringify({ order, pins }));

// ---------- the widget's list: a year of days, plain text, one per line
// date|id|name|universe|colour|one line about them
const plain = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/\|/g, '/')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/#/g, 'No. ')
    .replace(/[^\x20-\x7e]/g, '');
const firstSentence = (e) => {
  const d = (e.description[0] || '').trim();
  const s = (d.match(/^.+?[.!?](?=\s|$)/) || [d])[0];
  return s.length > 150 ? s.slice(0, 147).replace(/\s+\S*$/, '') + '...' : s;
};
const today = dateKey();
const lines = [];
for (let i = -7; i <= 366; i++) {
  const key = addDays(today, i);
  const e = byId[pick(key, order, pins)];
  if (!e) continue;
  const u = e.universes.find((x) => x !== 'outside') || e.universes[0] || 'earth-616';
  const t = THEMES[u] || THEMES['earth-616'];
  const name = e.name.replace(/\s*\((Earth|Universe)-[^)]*\)$/, '');
  lines.push([key, e.id, plain(name), plain(t.name), t.frame.replace('#', ''), plain(firstSentence(e))].join('|'));
}
fs.mkdirSync(path.join(root, 'widget'), { recursive: true });
fs.writeFileSync(path.join(root, 'widget', 'schedule.txt'), lines.join('\r\n') + '\r\n');

// today's picture folder, ready for you to drop pictures in
const todayId = pick(today, order, pins);
fs.mkdirSync(path.join(root, 'public', 'images', 'looks', todayId), { recursive: true });

console.log(`✔ Character of the day: ${byId[todayId].name} (${order.length} characters take turns${Object.keys(pins).length ? `, ${Object.keys(pins).length} pinned` : ''}) → widget/schedule.txt`);
