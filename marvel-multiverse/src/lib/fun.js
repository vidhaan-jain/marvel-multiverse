import { useEffect, useState } from 'react';
import { stories } from './book.js';
import { entries } from './glossary.js';

// The fun layer: chapters read, cards collected, achievements unlocked, Easter eggs found, theme chosen.
// Everything is kept in this browser only.
const K = { read: 'fun-read', ach: 'fun-ach', eggs: 'fun-eggs', theme: 'fun-theme', stats: 'fun-stats' };
const load = (k, d) => {
  try {
    const v = JSON.parse(localStorage.getItem(k));
    return v ?? d;
  } catch {
    return d;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
const ping = () => window.dispatchEvent(new Event('fun'));
export function useFun() {
  const [, set] = useState(0);
  useEffect(() => {
    const f = () => set((n) => n + 1);
    window.addEventListener('fun', f);
    return () => window.removeEventListener('fun', f);
  }, []);
}

// ---------- achievements
export const ACHIEVEMENTS = [
  // reading
  { id: 'first-page', icon: '📖', name: 'Once upon a time', text: 'Open your first chapter.' },
  { id: 'read-10', icon: '📚', name: 'Bookworm', text: 'Read 10 stories.' },
  { id: 'read-30', icon: '🗂️', name: 'Archivist', text: 'Read 30 stories.' },
  { id: 'read-all', icon: '🏆', name: 'The Whole Saga', text: 'Read every story in the book.' },
  { id: 'part-1', icon: '🌌', name: 'Before Time', text: 'Finish Part 1.' },
  { id: 'infinity', icon: '💎', name: 'Inevitable', text: 'Read Infinity War.' },
  { id: 'endgame', icon: '⏳', name: 'Whatever It Takes', text: 'Read Endgame.' },
  { id: 'what-if-1', icon: '👁️', name: 'Curious', text: 'Read a What If…? story.' },
  { id: 'what-if-all', icon: '🔮', name: 'Every Possibility', text: 'Read every What If…? story.' },
  { id: 'night-owl', icon: '🦉', name: 'Night Watch', text: 'Read a chapter between midnight and 4 a.m.' },
  { id: 'doomsday', icon: '☢️', name: 'Doomsday Survivor', text: 'Reach the Doomsday chapter.' },
  { id: 'reset', icon: '↺', name: 'Time Heist', text: 'Reset the multiverse after Doomsday.' },
  // exploring
  { id: 'ygg', icon: '🌳', name: 'World Tree', text: 'Visit Yggdrasil.' },
  { id: 'journey', icon: '🧭', name: 'Follow the Thread', text: 'Follow a character through the book timeline.' },
  { id: 'object-journey', icon: '💠', name: 'Chain of Custody', text: 'Follow an object through the book timeline.' },
  { id: 'tour', icon: '🧭', name: 'Know Your Way Around', text: 'Finish the tour of the site.' },
  { id: 'space', icon: '🔵', name: 'Space Stone', text: 'Open a place on the map of Earth or the cosmos.' },
  { id: 'reality', icon: '🔴', name: 'Reality Stone', text: 'Step into another dimension or What If reality.' },
  { id: 'power', icon: '🟣', name: 'Power Stone', text: 'Look up a power on the Power page.' },
  { id: 'mind', icon: '🟡', name: 'Mind Stone', text: 'Trace someone’s connections in the Web of Minds.' },
  { id: 'soul', icon: '🟠', name: 'Soul Stone', text: 'Follow a character from who they were to who they became.' },
  { id: 'time-stone', icon: '🟢', name: 'Time Stone', text: 'Open the Time section.' },
  { id: 'gauntlet', icon: '✊', name: 'All Six Stones', text: 'Visit all six Infinity Stone sections of the site.' },
  { id: 'feedback', icon: '✉️', name: 'Word from the Reader', text: 'Open the feedback form.' },
  { id: 'timeline', icon: '📜', name: 'Sacred Timeline', text: 'Open the book timeline.' },
  { id: 'glossary-10', icon: '🔎', name: 'Researcher', text: 'Open 10 glossary entries.' },
  { id: 'threads', icon: '🧵', name: 'Loose Ends', text: 'Visit the Loose ends page.' },
  { id: 'whatif-btn', icon: '❓', name: 'What If?', text: 'Open a What If…? question in a chapter.' },
  // collecting
  { id: 'cards-25', icon: '🃏', name: 'Collector', text: 'Unlock 25 cards.' },
  { id: 'cards-100', icon: '🗃️', name: 'The Collector', text: 'Unlock 100 cards.' },
  { id: 'cards-250', icon: '🏛️', name: 'Museum of Knowhere', text: 'Unlock 250 cards.' },
  { id: 'legendary', icon: '✨', name: 'Rare Find', text: 'Unlock a legendary card.' },
  // games
  { id: 'quiz', icon: '🌍', name: 'Know Your Earth', text: 'Find out which universe you are from.' },
  { id: 'sorter', icon: '🧩', name: 'Timekeeper', text: 'Play the timeline sorter.' },
  { id: 'sorter-perfect', icon: '⏱️', name: 'Perfectly Balanced', text: 'Sort a timeline round perfectly.' },
  { id: 'sorter-5', icon: '🔥', name: 'Nexus Being', text: 'Get 5 perfect sorter rounds in a row.' },
  { id: 'whois', icon: '🕵️', name: 'Who Is It?', text: 'Play Who is it?' },
  { id: 'whois-10', icon: '🧠', name: 'Watcher-Level', text: 'Get 10 Who is it? answers right in a row.' },
  { id: 'daily', icon: '📅', name: 'Variant of the Day', text: 'Look at the daily variant.' },
  // eggs
  { id: 'egg-1', icon: '🥚', name: 'Easter Egg', text: 'Find a hidden Easter egg.' },
  { id: 'egg-5', icon: '🐣', name: 'Egg Hunter', text: 'Find 5 hidden Easter eggs.' },
  { id: 'egg-all', icon: '🐉', name: 'Nothing Is Hidden', text: 'Find every hidden Easter egg.' },
];
export const achieved = () => load(K.ach, {});
export function unlock(id) {
  const a = achieved();
  if (a[id] || !ACHIEVEMENTS.find((x) => x.id === id)) return;
  a[id] = Date.now();
  save(K.ach, a);
  window.dispatchEvent(new CustomEvent('achievement', { detail: id }));
  ping();
}

// ---------- reading and collecting
export const readSet = () => new Set(load(K.read, []));
const RARITY = (n) => (n <= 2 ? 'legendary' : n <= 5 ? 'rare' : n <= 15 ? 'uncommon' : 'common');
export const cardEntries = entries.filter((e) => ['characters', 'objects', 'locations', 'groups'].includes(e.cat) && !e.universes.includes('rivals') && e.appearances?.some((a) => stories.some((s) => s.slug === a.slug)));
export const rarityOf = (e) => RARITY(e.appearances.filter((a) => stories.some((s) => s.slug === a.slug)).length);
export function unlockedCards() {
  const r = readSet();
  return new Set(cardEntries.filter((e) => e.appearances.some((a) => r.has(a.slug))).map((e) => e.id));
}
export function markRead(slug) {
  const r = readSet();
  const s = stories.find((x) => x.slug === slug);
  if (!s) return;
  const before = unlockedCards();
  r.add(slug);
  save(K.read, [...r]);
  const after = unlockedCards();
  const fresh = [...after].filter((id) => !before.has(id));
  if (fresh.length) window.dispatchEvent(new CustomEvent('cards', { detail: fresh }));
  // achievements for reading
  unlock('first-page');
  const n = stories.filter((x) => r.has(x.slug)).length;
  if (n >= 10) unlock('read-10');
  if (n >= 30) unlock('read-30');
  if (n >= stories.length) unlock('read-all');
  if (stories.filter((x) => x.part === 1).every((x) => r.has(x.slug))) unlock('part-1');
  if (/infinity-war/.test(slug)) unlock('infinity');
  if (/endgame/.test(slug)) unlock('endgame');
  if (s.type === 'what-if') unlock('what-if-1');
  if (stories.filter((x) => x.type === 'what-if').every((x) => r.has(x.slug))) unlock('what-if-all');
  const h = new Date().getHours();
  if (h < 4) unlock('night-owl');
  if (after.size >= 25) unlock('cards-25');
  if (after.size >= 100) unlock('cards-100');
  if (after.size >= 250) unlock('cards-250');
  if (fresh.some((id) => rarityOf(cardEntries.find((e) => e.id === id)) === 'legendary')) unlock('legendary');
  ping();
}
// small counters (glossary pages opened, streaks…)
export const stat = (k) => load(K.stats, {})[k] || 0;
export function bump(k, by = 1, set = null) {
  const s = load(K.stats, {});
  s[k] = set ?? (s[k] || 0) + by;
  save(K.stats, s);
  return s[k];
}

// ---------- Easter eggs found
export const eggsFound = () => load(K.eggs, []);
export function foundEgg(id, total) {
  const f = new Set(eggsFound());
  if (f.has(id)) return;
  f.add(id);
  save(K.eggs, [...f]);
  unlock('egg-1');
  if (f.size >= 5) unlock('egg-5');
  if (f.size >= total) unlock('egg-all');
  ping();
}

// ---------- universe themes (skins for the whole site)
export const THEMES_FUN = [
  { id: '', name: 'Classic' },
  { id: 'quantum', name: 'Quantum Realm' },
  { id: 'tva', name: 'TVA' },
  { id: 'asgard', name: 'Asgard' },
  { id: 'westview', name: 'Westview' },
  { id: 'wakanda', name: 'Wakanda' },
  { id: 'spider', name: 'Spider-Verse' },
];
export const getSkin = () => load(K.theme, '');
const applySkin = (id) => {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  THEMES_FUN.forEach((t) => t.id && el.classList.remove('skin-' + t.id));
  if (id) el.classList.add('skin-' + id);
};
applySkin(getSkin());
export function setSkin(id) {
  save(K.theme, id);
  applySkin(id);
  if (id) {
    unlock('theme');
    const tried = new Set(load('fun-themes-tried', []));
    tried.add(id);
    save('fun-themes-tried', [...tried]);
    if (THEMES_FUN.filter((t) => t.id).every((t) => tried.has(t.id))) unlock('all-themes');
  }
  ping();
}

// ---------- the six stones: visiting all of them unlocks the gauntlet
export function visitStone(id) {
  const v = new Set(load('fun-stones', []));
  if (v.has(id)) return;
  v.add(id);
  save('fun-stones', [...v]);
  if (id === 'time') unlock('time-stone');
  if (['time', 'space', 'reality', 'power', 'mind', 'soul'].every((k) => v.has(k))) unlock('gauntlet');
}
