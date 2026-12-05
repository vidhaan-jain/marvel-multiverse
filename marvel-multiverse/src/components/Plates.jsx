import { entries, regexFor, allowed } from '../lib/glossary.js';
import { href } from '../lib/router.js';
import Emblem from './Emblem.jsx';

// Extra pictures inside a chapter (Illustrations mode only): the first time a place or an object
// from the glossary is mentioned, its illustration appears beside the text; the main characters
// get their card the first time they appear. Nothing is added to the story files.

const MAX = 10; // pictures per story
const GAP = 3; // paragraphs between two pictures

export function platesFor(story) {
  // a running number for every block, so distance can be measured across sections
  const order = {};
  let n = 0;
  story.sections.forEach((sec, si) => sec.blocks.forEach((b, bi) => (order[`${si}-${bi}`] = { n: n++, b })));
  // only the pictures that are actually shown in Illustrations mode take up room
  const taken = Object.values(order).filter((x) => x.b.t === 'img' && /images\/(art|rivals)\//.test(x.b.src)).map((x) => x.n);

  const here = entries
    .map((e) => ({ e, a: e.appearances.find((a) => a.slug === story.slug) }))
    .filter((x) => x.a && order[x.a.first]);
  const places = here.filter((x) => x.e.art).sort((x, y) => y.a.count - x.a.count);
  const people = here
    .filter((x) => x.e.cat === 'characters')
    .sort((x, y) => y.a.count - x.a.count)
    .slice(0, 5);
  const picks = [];
  const blocks = Object.entries(order).map(([key, v]) => ({ key, ...v, universe: story.sections[+key.split('-')[0]].universe }));
  const free = (pos) => ![...taken, ...picks.map((p) => p.pos)].some((t) => Math.abs(t - pos) < GAP);
  for (const x of [...places, ...people]) {
    if (picks.length >= MAX) break;
    // the first mention where there is room for a picture (within the first few mentions)
    const re = regexFor(x.e);
    let tries = 0;
    for (const bl of blocks) {
      if (!bl.b.text || bl.b.t === 'h' || bl.b.t === 'say' || !allowed(x.e, bl.universe)) continue;
      re.lastIndex = 0;
      if (!re.test(bl.b.text)) continue;
      if (free(bl.n)) {
        picks.push({ ...x, pos: bl.n, key: bl.key });
        break;
      }
      if (++tries > 4) break;
    }
  }
  picks.sort((a, b) => a.pos - b.pos);
  const out = {};
  picks.forEach((p, i) => (out[p.key] = { e: p.e, side: i % 2 ? 'left' : 'right' }));
  return out;
}

export function Plate({ e, side, universe, onOpen }) {
  const short = e.name.replace(/\s*\(.*\)$/, '');
  if (e.art)
    return (
      <figure className={`plate plate-${side}`}>
        <img src={e.art} alt={short} loading="lazy" onClick={() => onOpen?.({ src: e.art, alt: short })} />
        <figcaption>
          <a href={href('glossary', e.id)}>{short}</a>
          <span>{e.catName.replace(/s$/, '').replace('Location', 'Place').replace('Object', 'Object')}</span>
        </figcaption>
      </figure>
    );
  return (
    <a className={`plate-card plate-${side}`} href={href('glossary', e.id)}>
      <Emblem entry={e} universe={universe} size="lg" />
      <b>{short}</b>
    </a>
  );
}
