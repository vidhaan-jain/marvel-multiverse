// Turns content/xmen97-timeline.md and content/rivals-timeline.md into src/data/<name>-timeline.json,
// in the same shape as the book's timeline, so the same rift drawing can show them. Runs with `npm run book`.
// Every event names its episode (and paragraph) itself, so nothing is guessed here.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function build(name) {
  const src = fs.readFileSync(path.join(root, 'content', `${name}-timeline.md`), 'utf8');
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
      const [id, lname, style, from, label] = line.slice(5).split('|').map((s) => s.trim());
      lanes.push({ id, name: lname, style: style || id, from: from || null, label: label || null, story: null });
      continue;
    }
    if (line.startsWith('link:')) {
      const m = line.slice(5).match(/^\s*([\w-]+)\s*->\s*([\w-]+)\s*(?:\|\s*(.*))?$/);
      if (m) links.push({ from: m[1], to: m[2], label: m[3] || '', at: events.length });
      continue;
    }
    const [lane, title, date = '', target = ''] = line.split('|').map((s) => s.trim());
    if (!lane || !title) continue;
    const [slug, p] = target.split('?p=');
    events.push({ id: `${name}-e${events.length}`, lane, title, date, page, target: target || null, link: slug ? { slug, p: p || null } : null });
  }
  const byStory = {};
  events.forEach((e) => e.link && (byStory[e.link.slug] ||= []).push(e.id));
  fs.writeFileSync(path.join(root, 'src', 'data', `${name}-timeline.json`), JSON.stringify({ lanes, events, links, pages, byStory }));
  console.log(`✔ ${name} timeline: ${events.length} events on ${lanes.length} lanes → src/data/${name}-timeline.json`);
}

build('xmen97');
build('rivals');
