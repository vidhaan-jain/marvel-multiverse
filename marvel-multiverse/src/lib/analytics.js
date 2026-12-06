import { useEffect } from 'react';
import cfg from '../../content/analytics.json';

// Anonymous visitor counting with GoatCounter (no cookies, no personal data).
// Every page of this site lives after the "#", so each change of page is counted by hand.
export const CODE = (cfg.goatcounter || '').trim();
const ON = !!CODE && typeof window !== 'undefined' && !/^(localhost|127\.)/.test(window.location.hostname);

// the address a page is counted under: #/read/chapter-03?p=4 → /read/chapter-03
export const pathOf = (hash) => '/' + (hash || '').replace(/^#\/?/, '').split('?')[0];

let loaded = false;
function load() {
  if (loaded || !ON) return;
  loaded = true;
  window.goatcounter = { no_onload: true };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  s.onload = () => count();
  document.head.appendChild(s);
}
let last = null;
function count() {
  const path = pathOf(window.location.hash);
  if (!window.goatcounter?.count || path === last || path === '/stats') return;
  last = path;
  window.goatcounter.count({ path, title: document.title });
}

export function useAnalytics() {
  useEffect(() => {
    if (!ON) return;
    load();
    const f = () => setTimeout(count, 300); // let the page set its title first
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
}

// read the public counts back (needs "Allow adding visitor counts on your website" turned on)
export async function countFor(path) {
  if (!CODE) return null;
  try {
    const r = await fetch(`https://${CODE}.goatcounter.com/counter/${path === 'TOTAL' ? 'TOTAL' : encodeURIComponent(path)}.json`);
    if (r.status === 404) return 0;
    if (!r.ok) return null;
    const j = await r.json();
    return Number(String(j.count).replace(/[^\d]/g, '')) || 0;
  } catch {
    return null;
  }
}
