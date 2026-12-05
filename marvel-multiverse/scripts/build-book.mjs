// Turns the book's story files (content/stories/*.md) into src/data/book.json for the website.
// Runs automatically before `npm run dev` and `npm run build`, so after editing a story
// you only need to restart the site (or run `npm run book`).
//
// Story file format:
//   ---
//   type: chapter            (chapter | what-if | intro)
//   number: 3
//   title: Gods, Kings, and Hidden Wars
//   part: 1
//   time: long before the common era
//   universe: earth 616
//   ---
//
//   ::: earth-616             <- everything until the closing ::: is set in that universe's colours
//
//   A paragraph. Leave a blank line between paragraphs. *Stars* make italics.
//
//   Tony: Lines like this become script-style dialogue.
//
//   ![Caption](images/book/a18-3.webp "side")   <- a picture: "wide", "side" or "plate"
//
//   :::
//
// Pictures live in public/images/. Add  banner: images/...  to the header for a top banner.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storyDir = path.join(root, 'content', 'stories');
const outFile = path.join(root, 'src', 'data', 'book.json');

const parseFrontMatter = (src, file) => {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) throw new Error(`${file}: missing the --- header block at the top`);
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const v = kv[2].trim();
    meta[kv[1]] = /^\d+$/.test(v) ? Number(v) : v;
  }
  return { meta, body: src.slice(m[0].length) };
};

const SPEAKER = /^([A-Z][\w.'’-]*(?: [A-Z0-9][\w.'’-]*){0,2}):\s+(.+)$/;

const IMAGE = /^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/;

const toBlock = (para) => {
  const img = para.match(IMAGE);
  if (img) return { t: 'img', alt: img[1], src: img[2], layout: img[3] || 'wide' };
  if (para.startsWith('## ')) return { t: 'h', text: para.slice(3).trim() };
  if (para.startsWith('- ')) return { t: 'li', text: para.slice(2).trim() };
  if (para === '<!-- universe-key -->') return { t: 'key' };
  const say = para.match(SPEAKER);
  if (say && say[1].length <= 22) return { t: 'say', who: say[1], text: say[2] };
  return { t: 'p', text: para };
};

const parseBody = (body) => {
  const sections = [];
  let current = null;
  let buffer = [];
  const flush = () => {
    const text = buffer.join('\n').trim();
    buffer = [];
    if (!text) return;
    if (!current) {
      current = { universe: null, blocks: [] };
      sections.push(current);
    }
    for (const para of text.split(/\r?\n\s*\r?\n/)) {
      const p = para.replace(/\s*\r?\n\s*/g, ' ').trim();
      if (p) current.blocks.push(toBlock(p));
    }
  };
  for (const line of body.split(/\r?\n/)) {
    const open = line.match(/^:::\s*([\w-]+)\s*$/);
    if (open) {
      flush();
      current = { universe: open[1], blocks: [] };
      sections.push(current);
    } else if (/^:::\s*$/.test(line)) {
      flush();
      current = null;
    } else buffer.push(line);
  }
  flush();
  return sections.filter((s) => s.blocks.length);
};

const readStory = (dir) => (file) => {
  const src = fs.readFileSync(path.join(dir, file), 'utf8');
  const { meta, body } = parseFrontMatter(src, file);
  const sections = parseBody(body);
  const words = sections.reduce(
    (n, s) => n + s.blocks.reduce((m, b) => m + (b.t !== 'img' && b.text ? b.text.split(/\s+/).length : 0), 0),
    0
  );
  const slug = file.replace(/^\d+-/, '').replace(/\.md$/, '');
  return {
    slug,
    type: meta.type || 'chapter',
    number: meta.number ?? null,
    title: meta.title || slug,
    part: meta.part ?? null,
    time: meta.time || null,
    universeLabel: meta.universe || null,
    banner: meta.banner || null,
    // the illustration drawn for this story (public/images/art/<slug>.svg), shown when the site is in "Illustrations" mode
    art: fs.existsSync(path.join(root, 'public', 'images', 'art', `${slug}.svg`)) ? `images/art/${slug}.svg` : null,
    cast: meta.cast ? String(meta.cast).split(',').map((x) => x.trim()).filter(Boolean) : [],
    tagline: meta.tagline || null,
    // the films and shows this story retells:  source: Iron Man (2008); Daredevil, Season 1
    sources: meta.source ? String(meta.source).split(';').map((x) => x.trim()).filter(Boolean) : [],
    universes: [...new Set(sections.map((s) => s.universe).filter(Boolean))],
    words,
    minutes: Math.max(1, Math.round(words / 220)),
    sections,
  };
};
const files = fs.readdirSync(storyDir).filter((f) => f.endsWith('.md')).sort();
const stories = files.map(readStory(storyDir));

// The Marvel Rivals story lives on its own page, separate from the book (content/rivals/*.md)
const rivalsDir = path.join(root, 'content', 'rivals');
const rivals = fs.existsSync(rivalsDir)
  ? fs.readdirSync(rivalsDir).filter((f) => f.endsWith('.md')).sort().map(readStory(rivalsDir)).map((s) => ({ ...s, type: 'rivals' }))
  : [];

// X-Men: The Animated Series and X-Men '97, another side story with its own page (content/xmen97/*.md)
const xDir = path.join(root, 'content', 'xmen97');
const xmen97 = fs.existsSync(xDir)
  ? fs.readdirSync(xDir).filter((f) => f.endsWith('.md')).sort().map(readStory(xDir)).map((s) => ({ ...s, type: 'xmen97' }))
  : [];

const book = JSON.parse(fs.readFileSync(path.join(root, 'content', 'book.json'), 'utf8'));
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ ...book, stories, rivals, xmen97 }));

const total = stories.reduce((n, s) => n + s.words, 0);
console.log(`✔ Book: ${stories.length} stories, ${total.toLocaleString()} words, + ${rivals.length} Rivals and ${xmen97.length} X-Men episodes → src/data/book.json`);
