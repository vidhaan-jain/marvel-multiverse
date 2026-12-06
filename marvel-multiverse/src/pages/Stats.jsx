import { useEffect, useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import { stories, label } from '../lib/book.js';
import { href } from '../lib/router.js';
import { CODE, countFor } from '../lib/analytics.js';

// A private-ish page (not in the menu): #/stats
// How many visits the site has had, and how often each page has been opened.
const PAGES = [
  { path: '/', name: 'Home' },
  { path: '/read', name: 'Contents' },
  { path: '/glossary', name: 'Glossary' },
  { path: '/universes', name: 'Universes' },
  { path: '/yggdrasil', name: 'Yggdrasil' },
  { path: '/timeline', name: 'Timeline' },
  { path: '/threads', name: 'Loose ends' },
  ...stories.map((s) => ({ path: '/read/' + s.slug, name: (s.type === 'intro' ? '' : label(s) + ' · ') + s.title, slug: s.slug })),
];

export default function Stats() {
  const [total, setTotal] = useState(null);
  const [rows, setRows] = useState([]);
  const [done, setDone] = useState(0);
  const [sort, setSort] = useState('count');

  useEffect(() => {
    if (!CODE) return;
    let live = true;
    countFor('TOTAL').then((n) => live && setTotal(n));
    // a few at a time, so the counter isn't flooded
    (async () => {
      const out = [];
      for (let i = 0; i < PAGES.length; i += 6) {
        const part = await Promise.all(PAGES.slice(i, i + 6).map(async (p) => ({ ...p, n: await countFor(p.path) })));
        out.push(...part);
        if (!live) return;
        setRows([...out]);
        setDone(out.length);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const max = Math.max(1, ...rows.map((r) => r.n || 0));
  const list = sort === 'count' ? [...rows].sort((a, b) => (b.n || 0) - (a.n || 0)) : rows;
  const read = rows.filter((r) => r.slug && r.n > 0).length;

  return (
    <div className="page stats-page">
      <SiteHeader active="" />
      <main className="wide">
        <header className="page-head">
          <h1>Visitors</h1>
          <p>Anonymous counts: how many times the site and each page have been opened. Nobody is identified, and no cookies are used.</p>
        </header>
        {!CODE ? (
          <div className="stats-setup">
            <h2>Turn on visitor counts</h2>
            <ol>
              <li>Make a free account at goatcounter.com and choose a code, for example <code>mcu-retelling</code>.</li>
              <li>In its Settings, turn on <b>Allow adding visitor counts on your website</b>.</li>
              <li>Put the code in <code>content/analytics.json</code>, then commit and push.</li>
            </ol>
            <p className="dim">From then on, every visit to the published site is counted and shows up here.</p>
          </div>
        ) : (
          <>
            <div className="stats-tiles">
              <div>
                <b>{total == null ? '…' : total.toLocaleString()}</b>
                <span>visits to the site</span>
              </div>
              <div>
                <b>{rows.reduce((n, r) => n + (r.n || 0), 0).toLocaleString()}</b>
                <span>page views counted below</span>
              </div>
              <div>
                <b>
                  {read} / {stories.length}
                </b>
                <span>chapters opened at least once</span>
              </div>
            </div>
            <div className="stats-bar">
              <span className="dim">
                {done < PAGES.length ? `Loading ${done} of ${PAGES.length}…` : `${PAGES.length} pages`}
              </span>
              <button className={sort === 'count' ? 'on' : ''} onClick={() => setSort('count')}>
                Most opened
              </button>
              <button className={sort === 'book' ? 'on' : ''} onClick={() => setSort('book')}>
                Book order
              </button>
              <a href={`https://${CODE}.goatcounter.com`} target="_blank" rel="noreferrer">
                Full dashboard ↗
              </a>
            </div>
            <div className="stats-rows">
              {list.map((r) => (
                <a key={r.path} className="stats-row" href={'#' + r.path}>
                  <span className="stats-name">{r.name}</span>
                  <span className="stats-track">
                    <i style={{ width: `${((r.n || 0) / max) * 100}%` }} />
                  </span>
                  <span className="stats-n">{r.n == null ? '–' : r.n.toLocaleString()}</span>
                </a>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
