// Turns content/glossary/*.md into src/data/glossary.json.
// Runs after build-book.mjs (it needs src/data/book.json) — both run automatically before `npm run dev`.
//
// Entry format (in any glossary file):
//   ## Tony Stark
//   aliases: Iron Man, Tony, Stark          other names used in the book (matched exactly, case-sensitive)
//   universe: earth-616                     only match the names in sections of these universes
//   kind: realm                             (locations only) place | realm | dimension
//   image: images/book/c17-2.webp           optional; otherwise a captioned picture from the book is used
//   related: Howard Stark, Pepper Potts     other entries to link to
//   Description paragraph(s)…

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'content', 'glossary');
const book = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'book.json'), 'utf8'));

const CATEGORIES = {
  characters: 'Characters',
  locations: 'Locations',
  objects: 'Objects',
  groups: 'Groups & species',
  concepts: 'The multiverse explained',
};
const FIELDS = new Set(['aliases', 'universe', 'kind', 'image', 'related', 'figure', 'wiki', 'members']);
const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const list = (v) => (v ? v.split(',').map((x) => x.trim()).filter(Boolean) : []);

const entries = [];
for (const [cat, catName] of Object.entries(CATEGORIES)) {
  const file = path.join(dir, `${cat}.md`);
  if (!fs.existsSync(file)) continue;
  const chunks = fs.readFileSync(file, 'utf8').split(/^## /m).slice(1);
  for (const chunk of chunks) {
    const lines = chunk.split(/\r?\n/);
    const name = lines.shift().trim();
    const meta = {};
    const text = [];
    for (const line of lines) {
      const kv = line.match(/^(\w+):\s*(.*)$/);
      if (kv && FIELDS.has(kv[1]) && text.length === 0) meta[kv[1]] = kv[2].trim();
      else if (!line.startsWith('#') && !line.trim().startsWith('<!--')) text.push(line);
    }
    entries.push({
      id: slugify(name),
      cat,
      catName,
      name,
      aliases: [...new Set([name.replace(/\s*\(.*\)$/, ''), ...list(meta.aliases)])].filter((a) => a.length > 1),
      universes: list(meta.universe),
      kind: meta.kind || null,
      image: meta.image || null,
      related: list(meta.related),
      membersRaw: meta.members ? meta.members.split(/,(?![^()]*\))/).map((x) => x.trim()).filter(Boolean) : [],
      wiki: meta.wiki || null, // optional: the exact Marvel wiki page, if the automatic link finds the wrong one
      description: text.join('\n').trim().split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ')),
    });
  }
}

// ---------- which entries can be mentioned in a section of a given universe
const allowed = (entry, universe) => {
  // the Marvel Rivals story has its own entries (universe: rivals), kept apart from the book's
  if (universe === 'rivals' || entry.universes.includes('rivals')) return universe === 'rivals' && entry.universes.includes('rivals');
  if (!entry.universes.length) return true;
  if (entry.universes.includes(universe)) return true;
  // What If…? and "outside" sections mostly retell Earth-616 characters
  return (universe === 'what-if' || universe === 'outside' || universe === 'earth-616-shield' || !universe) && entry.universes.includes('earth-616');
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const regexFor = (entry) =>
  new RegExp(`(?<![\\w-])(?:${[...entry.aliases].sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\w-])`, 'g');

// ---------- appearances
// a longer name wins: "Aunt May" is not also a mention of Melinda May ("May"), "Sara Grey" is not Sara of Kamar-Taj
const wordIn = (short, long) => new RegExp(`(?<![\\w-])${esc(short)}(?![\\w-])`).test(long);
const shadows = new Map();
for (const e of entries) {
  const list = [];
  for (const o of entries) {
    if (o === e) continue;
    for (const b of o.aliases)
      if (!e.aliases.includes(b) && e.aliases.some((a) => b.length > a.length && b.includes(a) && wordIn(a, b))) list.push({ o, b });
  }
  shadows.set(e, list);
}
for (const e of entries) {
  const re = regexFor(e);
  const shadow = shadows.get(e);
  e.appearances = [];
  const lifeHits = [];
  if (e.cat === 'concepts' && e.aliases.length <= 1 && !e.aliases[0]) continue;
  for (const s of [...book.stories, ...(book.rivals || []), ...(book.xmen97 || [])]) {
    let count = 0;
    let first = null;
    const hits = [];
    s.sections.forEach((sec, si) => {
      if (!allowed(e, sec.universe)) return;
      sec.blocks.forEach((b, bi) => {
        if (!b.text || b.t === 'img') return;
        let text = b.text;
        for (const { o, b: phrase } of shadow) if (allowed(o, sec.universe) && text.includes(phrase)) text = text.split(phrase).join(' ');
        const n = (text.match(re) || []).length;
        if (n && !first) first = `${si}-${bi}`;
        if (n) hits.push({ si, bi, n });
        count += n;
      });
    });
    if (count) {
      e.appearances.push({ slug: s.slug, count, first });
      if (s.type !== 'rivals' && s.type !== 'xmen97') lifeHits.push({ s, hits });
    }
  }
  e.total = e.appearances.reduce((n, a) => n + a.count, 0);
  // ---------- a life in one-liners: for characters, objects and places, a sentence or two from each story they are in,
  // each one a link to that paragraph of the book
  e.life = [];
  if (['characters', 'objects', 'locations'].includes(e.cat)) {
    const one = new RegExp(re.source);
    for (const { s, hits } of lifeHits) {
      // the first mention, plus the busiest moments later in the story (at most three lines per story)
      const pick = [hits[0], ...[...hits.slice(1)].sort((a, b) => b.n - a.n).slice(0, 2)].sort((a, b) => a.si - b.si || a.bi - b.bi);
      const seen = new Set();
      for (const h of pick) {
        const key = h.si + '-' + h.bi;
        if (seen.has(key)) continue;
        seen.add(key);
        const text = (s.sections[h.si].blocks[h.bi].text || '').replace(/[*_]/g, '');
        const sentences = text.match(/[^.!?]+[.!?]+["”’]?/g) || [text];
        let line = (sentences.find((x) => one.test(x)) || sentences[0]).trim();
        if (line.length > 170) line = line.slice(0, 165).replace(/\s+\S*$/, '') + '…';
        if (line.length < 12) continue;
        e.life.push({ slug: s.slug, p: key, text: line });
      }
    }
  }
}

// ---------- portraits: a captioned picture from the book whose caption is the entry's name
const captions = [];
for (const s of book.stories)
  for (const sec of s.sections)
    for (const b of sec.blocks) if (b.t === 'img' && b.alt) captions.push({ src: b.src, slug: s.slug, universe: sec.universe, parts: b.alt.toLowerCase().split(' · ').map((x) => x.trim()) });
for (const e of entries) {
  if (e.image) continue;
  const names = e.aliases.map((a) => a.toLowerCase());
  const mine = captions.filter((c) => allowed(e, c.universe));
  const hit = mine.find((c) => c.parts.length === 1 && names.includes(c.parts[0])) || mine.find((c) => c.parts.some((p) => names.includes(p)));
  if (hit) e.image = hit.src;
}

// ---------- gallery of looks: every captioned book picture of the entry, plus your own pictures
// in public/images/looks/<entry-id>/ (any .webp, .jpg or .png; the file name becomes the caption)
const looksDir = path.join(root, 'public', 'images', 'looks');
const qFile = path.join(root, 'src', 'data', 'image-quality.json');
const quality = fs.existsSync(qFile) ? JSON.parse(fs.readFileSync(qFile, 'utf8')) : {};
// two fingerprints are "the same picture" if they differ in only a few bits
const similar = (a, b) => {
  if (a.length !== 16 || b.length !== 16) return a === b;
  let x = BigInt('0x' + a) ^ BigInt('0x' + b);
  let n = 0;
  while (x) { n += Number(x & 1n); x >>= 1n; }
  return n <= 8;
};
for (const e of entries) {
  const names = e.aliases.map((a) => a.toLowerCase());
  const own = [];
  const folder = path.join(looksDir, e.id);
  if (fs.existsSync(folder))
    for (const f of fs.readdirSync(folder).sort())
      if (/\.(webp|jpe?g|png|gif)$/i.test(f)) own.push({ src: `images/looks/${e.id}/${f}`, label: f.replace(/\.\w+$/, '').replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ') });
  const fromBook = captions.filter((c) => allowed(e, c.universe) && c.parts.some((p) => names.includes(p))).map((c) => ({ src: c.src, slug: c.slug }));
  // the book sometimes reuses a picture: drop repeats by comparing the files themselves
  const seen = new Set();
  const fingerprint = (src) => {
    if (quality[src]) return quality[src].dhash;
    const file = path.join(root, 'public', src);
    return fs.existsSync(file) ? crypto.createHash('md5').update(fs.readFileSync(file)).digest('hex') : src;
  };
  const kept = [];
  e.gallery = [...own, ...fromBook].filter((g) => {
    const k = fingerprint(g.src);
    if ([...seen].some((s) => similar(s, k))) return false;
    seen.add(k);
    kept.push(g);
    return true;
  });
  if (!e.image && e.gallery.length) e.image = e.gallery[0].src;
}

// ---------- family trees (content/glossary/families.md)
const families = [];
const famFile = path.join(dir, 'families.md');
const nameIndex = Object.fromEntries(entries.map((e) => [e.name.toLowerCase(), e]));
const resolve = (text, universe) => {
  let label = text.trim();
  const notes = [];
  for (;;) {
    const exact = nameIndex[label.toLowerCase()];
    // a name only counts if it lives in the same universe (What If…? stories reuse Earth-616 people)
    const fits = (x) => !universe || !x.universes.length || x.universes.some((v) => v === universe || v.startsWith(universe + '-')) || ['what-if', 'outside'].includes(universe);
    if (exact && fits(exact)) return { id: exact.id, name: exact.name.replace(/\s*\(Earth-[^)]*\)$/, ''), note: notes.reverse().join(', ') || null };
    const alias = entries.find((e) => e.cat === 'characters' && e.aliases.some((a) => a.toLowerCase() === label.toLowerCase()) && (!universe || !e.universes.length || e.universes.includes(universe)));
    if (alias) return { id: alias.id, name: alias.name.replace(/\s*\(Earth-[^)]*\)$/, ''), note: notes.reverse().join(', ') || null };
    const m = label.match(/^(.*\S)\s*\(([^()]*)\)$/);
    if (!m) break;
    notes.push(m[2]);
    label = m[1];
  }
  const m = text.trim().match(/^(.*?)\s*\(([^()]*)\)$/);
  return { id: null, name: m ? m[1] : text.trim(), note: m ? m[2] : null };
};
if (fs.existsSync(famFile)) {
  const chunks = fs.readFileSync(famFile, 'utf8').split(/^## /m).slice(1);
  for (const chunk of chunks) {
    const lines = chunk.split(/\r?\n/);
    const fam = { name: lines.shift().trim(), universe: null, roots: [] };
    const stack = [{ depth: -1, children: fam.roots }];
    for (const line of lines) {
      const u = line.match(/^universe:\s*(.+)$/);
      if (u) {
        fam.universe = u[1].trim();
        continue;
      }
      const m = line.match(/^(\s*)-\s+(.+)$/);
      if (!m) continue;
      const depth = m[1].replace(/\t/g, '  ').length / 2;
      const node = { members: m[2].split(/\s+\+\s+/).map((t) => resolve(t, fam.universe)), children: [] };
      while (stack[stack.length - 1].depth >= depth) stack.pop();
      stack[stack.length - 1].children.push(node);
      stack.push({ depth, children: node.children });
    }
    families.push(fam);
  }
  const walk = (nodes, fi) => nodes.forEach((n) => { n.members.forEach((m) => m.id && entries.find((e) => e.id === m.id).families.add(fi)); walk(n.children, fi); });
  entries.forEach((e) => (e.families = new Set()));
  families.forEach((f, i) => walk(f.roots, i));
  entries.forEach((e) => (e.families = [...e.families]));
}

// The site only shows its own illustrations: drop any other picture (old book pictures, looks)
for (const e of entries) {
  if (e.image && !/^images\/art\//.test(e.image)) e.image = null;
  e.gallery = (e.gallery || []).filter((g) => /^images\/art\//.test(g.src));
}

// illustrations drawn for places and objects (public/images/art/gl/<id>.svg)
for (const e of entries) {
  const f = path.join(root, 'public', 'images', 'art', 'gl', `${e.id}.svg`);
  e.art = fs.existsSync(f) ? `images/art/gl/${e.id}.svg` : null;
}

// related names → ids
const byId = Object.fromEntries(entries.map((e) => [e.id, e]));
const byName = Object.fromEntries(entries.map((e) => [e.name.toLowerCase(), e.id]));
for (const e of entries) e.related = e.related.map((r) => byName[r.toLowerCase()]).filter(Boolean);

// group and species members (content/glossary/groups.md, "members:" line): "Name (note)" each
for (const e of entries) e.memberOf = [];
for (const e of entries) {
  const u = e.universes.find((x) => x !== 'outside') || null;
  e.members = (e.membersRaw || []).map((t) => resolve(t, u));
  delete e.membersRaw;
  for (const m of e.members) if (m.id) byId[m.id].memberOf.push(e.id);
}
// ---------- a team's roster over time: for each member, the first and last story they share with the team
const storyIndex = Object.fromEntries([...book.stories, ...(book.rivals || []), ...(book.xmen97 || [])].map((s, i) => [s.slug, i]));
for (const e of entries) {
  if (!e.members.length || !e.appearances.length) continue;
  const mine = e.appearances.filter((a) => storyIndex[a.slug] != null).sort((a, b) => storyIndex[a.slug] - storyIndex[b.slug]);
  const pos = Object.fromEntries(mine.map((a, i) => [a.slug, i]));
  e.roster = e.members
    .map((m) => {
      const who = m.id && byId[m.id];
      const shared = who ? who.appearances.filter((a) => pos[a.slug] != null).sort((a, b) => pos[a.slug] - pos[b.slug]) : [];
      if (!shared.length) return { id: m.id || null, name: m.name, note: m.note || null, from: null, to: null };
      const a = shared[0];
      const z = shared[shared.length - 1];
      return { id: m.id, name: m.name, note: m.note || null, from: pos[a.slug], to: pos[z.slug], first: { slug: a.slug, p: a.first }, last: { slug: z.slug, p: z.first }, n: shared.length };
    })
    .sort((a, b) => (a.from ?? 1e9) - (b.from ?? 1e9) || (a.to ?? 0) - (b.to ?? 0));
  e.rosterSpan = mine.map((a) => a.slug);
}
const out = { categories: CATEGORIES, entries, families };
fs.writeFileSync(path.join(root, 'src', 'data', 'glossary.json'), JSON.stringify(out));
const withImg = entries.filter((e) => e.image).length;
console.log(`✔ Glossary: ${entries.length} entries (${withImg} with pictures), ${families.length} family trees → src/data/glossary.json`);
