import { useEffect, useState } from 'react';

// Doomsday: once a reader reaches the Doomsday chapter, the multiverse collapses.
// Every timeline crashes and falls apart except three, the site turns green,
// and a button lets the reader reset everything to before it happened.
// Remembered in this browser only.

export const DOOM_SLUG = 'chapter-72-doomsday';
const KEY = 'mcu-doomsday';
const SEEN = 'mcu-doomsday-seen-'; // + 'rift' / 'tree': the collapse has already been watched there

// the three universes that survive
export const SURVIVE_RIFT = new Set(['earth-616', 'earth-10005-b1', 'earth-828']);
export const SURVIVE_TREE = new Set(['Earth-616', 'Earth-828', 'Earth-10005', 'earth-10005-b']);

const get = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const set = (k, v) => {
  try {
    if (v == null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {}
};

export const isDoom = () => get(KEY) === '1';
const apply = (on) => {
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('doomsday', on);
};
apply(isDoom());

export function setDoom(on) {
  set(KEY, on ? '1' : null);
  if (!on) {
    set(SEEN + 'rift', null);
    set(SEEN + 'tree', null);
  }
  apply(on);
  window.dispatchEvent(new Event('doomsday'));
}

// has the collapse animation already been shown in this view? (it only plays once)
export const collapseSeen = (view) => get(SEEN + view) === '1';
export const markCollapseSeen = (view) => set(SEEN + view, '1');

export function useDoom() {
  const [on, setOn] = useState(isDoom);
  useEffect(() => {
    const f = () => setOn(isDoom());
    window.addEventListener('doomsday', f);
    window.addEventListener('storage', f);
    return () => {
      window.removeEventListener('doomsday', f);
      window.removeEventListener('storage', f);
    };
  }, []);
  return on;
}
