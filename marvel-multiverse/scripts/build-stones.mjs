// Builds src/data/stones.json for the Space, Reality, Mind and Soul pages from content/stones/*.mjs.
// Every event names a chapter and a word from it; this finds the paragraph, so links open the book at the right place.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = async (f) => import(pathToFileURL(path.join(root, 'content/stones', f)).href + '?' + Date.now());
const book = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json')));
const glossary = JSON.parse(fs.readFileSync(path.join(root, 'src/data/glossary.json')));
const bySlug = Object.fromEntries([...book.stories, ...book.rivals, ...book.xmen97].map((s) => [s.slug, s]));
const problems = [];

// [title, slug, find] → { t, slug, p }
function link([t, slug, find], where) {
  const s = bySlug[slug];
  if (!s) {
    problems.push(`${where}: no story "${slug}"`);
    return null;
  }
  // "a&&b" needs every part in the same paragraph; "word#2" means the second paragraph that matches
  const [body, nth = '1'] = find.split('#');
  const parts = body.split('&&').map((x) => new RegExp(x));
  let n = +nth;
  for (let si = 0; si < s.sections.length; si++)
    for (let bi = 0; bi < s.sections[si].blocks.length; bi++) {
      const text = s.sections[si].blocks[bi].text || '';
      if (parts.every((rx) => rx.test(text)) && --n === 0) return { t, slug, p: `${si}-${bi}` };
    }
  problems.push(`${where}: "${find}" not found in ${slug}`);
  return { t, slug, p: null };
}
const links = (evs, where) => (evs || []).map((e) => link(e, where)).filter(Boolean);

// ---------- SPACE
const space = await load('space.mjs');
const { LAND, HOLES } = await load('world.mjs');
const inPoly = (x, y, poly) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const dots = [];
const STEP = 1.6;
for (let lat = 82; lat >= -56; lat -= STEP)
  for (let lon = -180; lon < 180; lon += STEP) {
    const x = lon + STEP / 2;
    const y = lat - STEP / 2;
    if (LAND.some((p) => inPoly(x, y, p)) && !HOLES.some((p) => inPoly(x, y, p))) dots.push([+x.toFixed(1), +y.toFixed(1)]);
  }
const out = {
  space: {
    dots,
    earth: space.earth.map((p) => ({ ...p, ev: links(p.ev, 'space/' + p.id) })),
    cosmos: space.cosmos.map((p) => ({ ...p, ev: links(p.ev, 'space/' + p.id) })),
  },
};

// ---------- REALITY, MIND, SOUL (added as they are written)
for (const [key, file] of [
  ['reality', 'reality.mjs'],
  ['mind', 'mind.mjs'],
  ['soul', 'soul.mjs'],
  ['hq', 'hq.mjs'],
]) {
  if (!fs.existsSync(path.join(root, 'content/stones', file))) continue;
  const mod = await load(file);
  out[key] = await mod.build({ links, link, glossary, book, bySlug, problems });
}

fs.writeFileSync(path.join(root, 'src/data/stones.json'), JSON.stringify(out));
console.log(`stones.json: ${dots.length} land dots, ${out.space.earth.length} Earth places, ${out.space.cosmos.length} cosmos places${Object.keys(out).length > 1 ? ', ' + Object.keys(out).slice(1).join(', ') : ''}`);
if (problems.length) {
  console.log(`${problems.length} links to check:`);
  for (const p of problems) console.log('  ' + p);
}
