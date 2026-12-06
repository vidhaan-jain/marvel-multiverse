import { useEffect } from 'react';
import { unlock } from '../lib/fun.js';
import threads from '../../content/threads.json';
import SiteHeader from '../components/SiteHeader.jsx';
import { bySlug, label } from '../lib/book.js';
import { themeVars } from '../lib/themes.js';
import { href } from '../lib/router.js';

// Loose ends: post-credits scenes and story threads the book has told, that nothing has followed up yet.
// The list lives in content/threads.json; each thread links to the paragraph where the book leaves it.
const where = (t) => {
  const s = bySlug[t.slug];
  return locate(s, t.find);
};
const locate = (s, find) => {
  if (!s) return null;
  const q = (find || '').toLowerCase();
  for (let si = 0; si < s.sections.length; si++)
    for (let bi = 0; bi < s.sections[si].blocks.length; bi++) {
      const b = s.sections[si].blocks[bi];
      if (q && b.text && b.text.toLowerCase().includes(q)) return { s, p: `${si}-${bi}`, universe: s.sections[si].universe };
    }
  return { s, p: null, universe: s.sections[0]?.universe };
};

export default function Threads() {
  useEffect(() => unlock('threads'), []);
  const ORDER = ['Post-credits scenes', 'Story threads', 'Expected in Doomsday'];
  const groups = [...new Set(threads.map((t) => t.group))].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  return (
    <div className="page threads-page">
      <SiteHeader active="threads" />
      <main className="wide">
        <header className="page-head">
          <h1>Loose ends</h1>
          <p>
            Post-credits scenes and stories the book has told that nothing has followed up yet. Each one opens the book at the moment it was left
            hanging. The last few are expected to be picked up in Doomsday.
          </p>
        </header>
        {groups.map((g) => (
          <section key={g} className="threads-group">
            <h2>{g}</h2>
            <div className="threads-grid">
              {threads
                .filter((t) => t.group === g)
                .map((t) => {
                  const w = where(t);
                  const also = t.also && locate(bySlug[t.also.slug], t.also.find);
                  const link = (w2, slug) => href('read', slug) + (w2?.p ? '?p=' + w2.p : '');
                  return (
                    <div key={t.title} className={`thread-card ${g === 'Expected in Doomsday' ? 'soon' : ''}`} style={themeVars(w?.universe || 'earth-616')}>
                      <span className="thread-src">{t.source}</span>
                      <a className="thread-title" href={w ? link(w, t.slug) : '#'}>
                        {t.title}
                      </a>
                      <span className="thread-note">{t.note}</span>
                      {also && (
                        <a className="thread-where also" href={link(also, t.also.slug)}>
                          {t.also.label} · {also.s.title} →
                        </a>
                      )}
                      {w && (
                        <a className="thread-where" href={link(w, t.slug)}>
                          Left in {label(w.s)} · {w.s.title} →
                        </a>
                      )}
                    </div>
                  );
                })}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
