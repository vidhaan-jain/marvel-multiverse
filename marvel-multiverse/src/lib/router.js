import { useEffect, useState } from 'react';

// A tiny hash router: #/read/chapter-03?p=4 → { path: ['read','chapter-03'], query: { p: '4' } }
// Hash links work on any free host without extra server setup.
const parse = () => {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [p, q = ''] = raw.split('?');
  return {
    path: p.split('/').filter(Boolean).map(decodeURIComponent),
    query: Object.fromEntries(new URLSearchParams(q)),
  };
};

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const href = (...parts) => '#/' + parts.filter((p) => p !== undefined && p !== null).join('/');
export const go = (url) => {
  window.location.hash = url.replace(/^#/, '');
};
