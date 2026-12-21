import data from './sceneTimeline.js';
import { entries } from './glossary.js';

// A character's (or object's) journey through the book timeline.
// Every row of the timeline is a scene of the book; a scene is a stop when the name turns up in its text.

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const passages = Object.fromEntries(data.events.map((e) => [e.id, e.scene?.text || '']));

const cache = {};
export function journeyStops(entry) {
  if (cache[entry.id]) return cache[entry.id];
  const names = [entry.name.replace(/\s*\(.*\)$/, ''), ...(entry.aliases || [])].filter((n) => n.length > 2);
  if (!names.length) return (cache[entry.id] = []);
  const re = new RegExp(`(?<![\\w-])(${names.map(esc).join('|')})(?![\\w-])`);
  // a variant ("Wanda Maximoff (Earth-838)") only counts in its own universe, not every time the main one is named
  const variant = /\(Earth-[^)]+\)$/i.test(entry.name);
  const own = (entry.universes || []).filter((u) => data.events.some((e) => e.lane === u || e.lane.startsWith(u + '-')));
  const laneOk = (lane) => !variant || (own.length ? own.some((u) => lane === u || lane.startsWith(u + '-')) : !['earth-616', 'earth-616-shield', 'beginning'].includes(lane));
  const ids = data.events.filter((e) => passages[e.id] && laneOk(e.lane) && re.test(passages[e.id])).map((e) => e.id);
  return (cache[entry.id] = ids);
}

export const journeyPool = entries.filter((e) => (e.cat === 'characters' || e.cat === 'objects') && !(e.universes || []).includes('rivals') && (e.appearances?.length || 0) >= 1);
