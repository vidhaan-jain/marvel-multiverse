// Lists names that appear in the stories but have no glossary entry yet.
//   node scripts/find-missing.mjs        (run `npm run book` first)
// It looks for capitalised names (one to three words) that show up at least twice,
// skips anything the glossary already knows (names and aliases), and prints them by count.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const book = JSON.parse(fs.readFileSync(path.join(root, 'src/data/book.json'), 'utf8'));
const glossary = JSON.parse(fs.readFileSync(path.join(root, 'src/data/glossary.json'), 'utf8'));
const min = Number(process.argv[2] || 2);

const known = new Set();
for (const e of glossary.entries) for (const a of [e.name, ...e.aliases]) {
  known.add(a.toLowerCase());
  for (const w of a.split(/\s+/)) if (w.length > 3) known.add(w.toLowerCase()); // "Tony Stark" covers "Stark"
}
const SKIP = new Set(("The A An And But Or If When Then As At In On Of For To From By With Without After Before During While Once Now Later Back Even Still Only Just Every Each All No Not So Yet There Here This That These Those It Its He She They We You I His Her Their Our Your Who What Where Why How Meanwhile Outside Inside Over Under Above Below Across Around Through Between Into Onto Upon Within Instead Because Although Though Since Until Unless Whatever Whoever Some Many Most More Much Few Both Either Neither Another Other One Two Three Four Five Six Seven Eight Nine Ten First Second Third Last Next Chapter Part Book Season Episode Earth Universe Mr Mrs Ms Dr Doctor General Captain King Queen Prince Princess Lord Lady Sir Agent Director President Senator Professor Colonel Major Sergeant Commander Mister Miss God Gods January February March April May June July August September October November December Monday Tuesday Wednesday Thursday Friday Saturday Sunday America American Americans Soviet Soviets Russian British German Germans Nazi Nazis English French Chinese Japanese Indian Africa African Europe European Asia New York City Washington London Paris Berlin Moscow Tokyo Los Angeles Manhattan Brooklyn Queens Harlem World War Yes Oh Well Okay Sorry Thank Thanks Please Hey Hello Goodbye Everyone Someone Nothing Everything Nobody Somewhere Together Suddenly Finally Eventually Unfortunately Luckily However Meanwhile Years Days Months Hours Minutes What If Watcher").split(/\s+/).map((w) => w.toLowerCase()));

const counts = new Map();
const where = new Map();
const NAME = /(?<![\w'’])[A-Z][a-z’'-]+(?:[ -][A-Z][a-z’'-]+){0,2}/g;
const midSentence = new Map(); // a name must appear at least once in the middle of a sentence
for (const s of [...book.stories, ...(book.rivals || [])])
  for (const sec of s.sections)
    for (const b of sec.blocks) {
      const texts = [b.text, b.t === 'say' ? b.who + ': ' : null].filter(Boolean);
      for (const t of texts) {
        const clean = t.replace(/[*_“”"]/g, '');
        for (const m of clean.matchAll(NAME)) {
          const before = clean.slice(Math.max(0, m.index - 2), m.index);
          const starts = m.index === 0 || /[.!?:]\s$/.test(before);
          let words = m[0].replace(/[’']s$/, '').split(/[ ]/);
          while (words.length && SKIP.has(words[0].toLowerCase())) words.shift();
          while (words.length && SKIP.has(words[words.length - 1].toLowerCase())) words.pop();
          if (!words.length) continue;
          const name = words.join(' ');
          if (name.length < 3 || known.has(name.toLowerCase())) continue;
          if (words.every((w) => known.has(w.toLowerCase()) || SKIP.has(w.toLowerCase()))) continue;
          counts.set(name, (counts.get(name) || 0) + 1);
          if (!starts || words.length > 1) midSentence.set(name, true);
          if (!where.has(name)) where.set(name, s.slug);
        }
      }
    }
for (const k of [...counts.keys()]) if (!midSentence.get(k)) counts.delete(k);
const list = [...counts].filter(([, n]) => n >= min).sort((a, b) => b[1] - a[1]);
for (const [name, n] of list) console.log(String(n).padStart(4), name.padEnd(32), where.get(name));
console.log(`\n${list.length} names with ${min}+ mentions have no glossary entry.`);
