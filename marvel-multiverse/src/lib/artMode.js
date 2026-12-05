import { useEffect, useState } from 'react';

// Which pictures the site shows:
//   'art'      – the illustrations in public/images/art/ and emblem cards in the glossary (default)
//   'original' – the pictures you placed in the book yourself
// Your own pictures and their layouts are never deleted; this only hides one set or the other.
const KEY = 'art-mode';
// The site now only uses its own illustrations, so the mode is always 'art'.
export const getArtMode = () => 'art';
export function useArtMode() {
  const [mode, setMode] = useState(getArtMode);
  useEffect(() => {
    const f = () => setMode(getArtMode());
    window.addEventListener('art-mode', f);
    return () => window.removeEventListener('art-mode', f);
  }, []);
  const set = (v) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
    window.dispatchEvent(new Event('art-mode'));
  };
  return [mode, set];
}
export const isIllustration = (src) => typeof src === 'string' && /^\/?images\/(art|rivals)\//.test(src);
// should this picture be visible in the current mode?
export const showPicture = (src, mode) => (mode === 'art' ? isIllustration(src) : !/^\/?images\/art\//.test(src));
