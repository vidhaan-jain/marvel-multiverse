import { useEffect, useState } from 'react';
// Light and dark mode.
// Each look is a full set of the site's style sheets: the light (paper) ones are
// site.css, styles.css and scenes.css; the dark (candlelit) ones are the same names with .dark.
// The chosen set is put into the page, and the choice is remembered in this browser.
import lightStyles from '../styles.css?inline';
import lightSite from '../site.css?inline';
import lightScenes from '../scenes.css?inline';
import darkStyles from '../styles.dark.css?inline';
import darkSite from '../site.dark.css?inline';
import darkScenes from '../scenes.dark.css?inline';

const KEY = 'mcu-colour-mode';
const SHEETS = { light: lightStyles + lightSite + lightScenes, dark: darkStyles + darkSite + darkScenes };

export const getMode = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {}
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export function applyMode(mode) {
  let tag = document.getElementById('colour-mode-css');
  if (!tag) {
    tag = document.createElement('style');
    tag.id = 'colour-mode-css';
    // before codex.css, so the codex layer always wins
    document.head.insertBefore(tag, document.head.querySelector('style, link[rel="stylesheet"]'));
  }
  tag.textContent = SHEETS[mode];
  document.documentElement.classList.toggle('dark', mode === 'dark');
  document.documentElement.style.colorScheme = mode;
  try {
    localStorage.setItem(KEY, mode);
  } catch {}
  window.dispatchEvent(new CustomEvent('colour-mode', { detail: mode }));
}

export function useColourMode() {
  const [mode, setMode] = useState(getMode);
  useEffect(() => {
    const on = (e) => setMode(e.detail);
    window.addEventListener('colour-mode', on);
    return () => window.removeEventListener('colour-mode', on);
  }, []);
  return [mode, (m) => applyMode(m)];
}
