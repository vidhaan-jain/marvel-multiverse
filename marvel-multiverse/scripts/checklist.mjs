// Reads content/checklist.md and checks each event against the chapters that exist.
// Run on its own with `npm run checklist`, or as part of `npm run book`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'content', 'checklist.md');
if (!fs.existsSync(file)) process.exit(0);
const storyDir = path.join(root, 'content', 'stories');
const chapters = {};
for (const f of fs.readdirSync(storyDir)) {
  const m = f.match(/chapter-(\d+)-/);
  if (m) chapters[+m[1]] = fs.readFileSync(path.join(storyDir, f), 'utf8').toLowerCase().replace(/’/g, "'");
}

const items = [];
let group = '';
for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
  if (line.startsWith('## ')) group = line.slice(3).trim();
  const m = line.match(/^\s*-\s*\[( |x|X)\]\s*(.+)$/);
  if (!m) continue;
  const parts = m[2].split('|').map((p) => p.trim());
  const item = { group, text: parts[0], ticked: m[1] !== ' ', chapter: null, check: [] };
  for (const p of parts.slice(1)) {
    const kv = p.match(/^(chapter|check):\s*(.*)$/);
    if (kv && kv[1] === 'chapter') item.chapter = /^\d+$/.test(kv[2]) ? +kv[2] : null;
    if (kv && kv[1] === 'check') item.check = kv[2].split(',').map((w) => w.trim().toLowerCase().replace(/’/g, "'")).filter(Boolean);
  }
  const text = item.chapter != null ? chapters[item.chapter] : null;
  if (item.ticked) item.status = 'done';
  else if (item.chapter == null) item.status = 'unplaced';
  else if (!text) item.status = 'waiting';
  else item.status = item.check.length && item.check.every((w) => text.includes(w)) ? 'done' : 'missed';
  items.push(item);
}

fs.writeFileSync(path.join(root, 'src', 'data', 'checklist.json'), JSON.stringify(items));
const n = (s) => items.filter((i) => i.status === s);
console.log(`✔ Checklist: ${n('done').length} done, ${n('waiting').length} waiting for their chapter, ${n('unplaced').length} not placed, ${n('missed').length} missed`);
const full = process.argv.includes('--all');
for (const i of n('missed')) console.log(`  ⚠ Chapter ${i.chapter} is written but doesn't have: ${i.text}`);
if (full) {
  for (const i of n('waiting')) console.log(`  … Chapter ${i.chapter}: ${i.text}`);
  for (const i of n('unplaced')) console.log(`  ? No chapter yet: ${i.text}`);
  for (const i of n('done')) console.log(`  ✓ ${i.chapter ? 'Chapter ' + i.chapter + ': ' : ''}${i.text}`);
}
