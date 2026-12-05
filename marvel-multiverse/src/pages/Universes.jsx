import { useEffect } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import UniversePill from '../components/UniversePill.jsx';
import { stories, rivals, xmen97, label, firstIn, neighboursIn, SIDE } from '../lib/book.js';

const ALL = [...stories, ...rivals, ...xmen97];
import { THEMES, themeVars, UNIVERSE_ORDER } from '../lib/themes.js';
import { href } from '../lib/router.js';

export default function Universes({ query }) {
  useEffect(() => {
    if (query.u) document.getElementById('u-' + query.u)?.scrollIntoView({ block: 'center' });
  }, [query.u]);

  return (
    <div className="page universes">
      <SiteHeader active="universes" />
      <main className="wide">
        <header className="page-head">
          <h1>The Universes</h1>
          <p>
            Every page of the book is colour-coded by the universe its story is set in. These are the worlds you'll travel between, and
            the colours that mark each one.
          </p>
        </header>
        <div className="u-grid">
          {UNIVERSE_ORDER.map((id) => {
            const t = THEMES[id];
            const list = ALL.filter((s) => s.universes.includes(id));
            const side = Object.values(SIDE).find((x) => x.universe === id);
            const first = side ? null : firstIn(id);
            return (
              <article key={id} id={'u-' + id} className={`u-card ${query.u === id ? 'picked' : ''}`} style={themeVars(id)}>
                <div className="u-inner">
                  <UniversePill id={id} />
                  <p className="u-nick">{t.nickname}</p>
                  <p className="u-count">
                    {list.length ? `${list.length} ${list.length === 1 ? 'story' : 'stories'}` : 'Coming soon'}
                  </p>
                  {first && (
                    <a className="u-only" href={href('read', first.slug) + '?only=' + id}>
                      Read only {t.name}, start to finish ({neighboursIn(null, id).count} {neighboursIn(null, id).count === 1 ? 'story' : 'stories'}) →
                    </a>
                  )}
                  {side && (
                    <a className="u-only" href={href(side.page)}>
                      Read {side.name} →
                    </a>
                  )}
                  <ul>
                    {list.slice(0, 8).map((s) => (
                      <li key={s.slug}>
                        <a href={href('read', s.slug)}>
                          <span>{label(s)}</span> {s.title}
                        </a>
                      </li>
                    ))}
                    {list.length > 8 && (
                      <li>
                        <a href={href('read') + '?u=' + id}>+ {list.length - 8} more</a>
                      </li>
                    )}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
