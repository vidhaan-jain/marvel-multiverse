import threads from '../../content/threads.json';
import SiteHeader from '../components/SiteHeader.jsx';
import { bySlug, label } from '../lib/book.js';
import { themeVars } from '../lib/themes.js';
import { href } from '../lib/router.js';

// Loose ends: post-credits scenes and story threads the book has told, that nothing has followed up yet.
// The list lives in content/threads.json; each thread links to the paragraph where the book leaves it.
const where = (t) => {
  const s = bySlug[t.slug];
  if (!s) return null;
  const q = (t.find || '').toLowerCase();
  for (let si = 0; si < s.sections.length; si++)
    for (let bi = 0; bi < s.sections[si].blocks.length; bi++) {
      const b = s.sections[si].blocks[bi];
      if (q && b.text && b.text.toLowerCase().includes(q)) return { s, p: `${si}-${bi}`, universe: s.sections[si].universe };
    }
  return { s, p: null, universe: s.sections[0]?.universe };
};

export default function Threads() {
  const groups = [...new Set(threads.map((t) => t.group))];
  return (
    <div className="page threads-page">
      <SiteHeader active="threads" />
      <main className="wide">
        <header className="page-head">
          <h1>Loose ends</h1>
          <p>
            Post-credits scenes and stories the book has told that nothing has followed up yet. Each one opens the book at the moment it was left
            hanging.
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
                  return (
                    <a key={t.title} className="thread-card" href={w ? href('read', t.slug) + (w.p ? '?p=' + w.p : '') : '#'} style={themeVars(w?.universe || 'earth-616')}>
                      <span className="thread-src">{t.source}</span>
                      <b>{t.title}</b>
                      <span className="thread-note">{t.note}</span>
                      {w && (
                        <span className="thread-where">
                          Left in {label(w.s)} · {w.s.title} →
                        </span>
                      )}
                    </a>
                  );
                })}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
