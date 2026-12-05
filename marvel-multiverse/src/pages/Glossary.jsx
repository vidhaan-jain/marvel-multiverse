import { useMemo, useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import UniversePill from '../components/UniversePill.jsx';
import { entries, CATEGORIES, SOURCES, inSource } from '../lib/glossary.js';
import { bySlug } from '../lib/book.js';
import { THEMES, UNIVERSE_ORDER } from '../lib/themes.js';
import { href } from '../lib/router.js';
import Emblem, { emblemSymbol } from '../components/Emblem.jsx';
import CardKey from '../components/CardKey.jsx';
import { useArtMode } from '../lib/artMode.js';

const KIND = { place: 'Place', realm: 'Realm', dimension: 'Dimension', species: 'Species' };

export default function Glossary({ query }) {
  const [mode] = useArtMode();
  const [cat, setCat] = useState(query.cat || 'characters');
  const [src, setSrc] = useState(query.src || 'main');
  const pool = useMemo(() => entries.filter((e) => inSource(e, src, bySlug)), [src]);
  const [q, setQ] = useState('');
  const [universe, setUniverse] = useState('');
  const [sort, setSort] = useState('az');
  const [symbol, setSymbol] = useState('');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const l = pool.filter(
      (e) =>
        (needle ? true : e.cat === cat) &&
        (!universe || e.universes.includes(universe)) &&
        (!symbol || emblemSymbol(e) === symbol) &&
        (!needle || e.name.toLowerCase().includes(needle) || e.aliases.some((a) => a.toLowerCase().includes(needle)))
    );
    return sort === 'az' ? l.sort((a, b) => a.name.localeCompare(b.name)) : l.sort((a, b) => b.total - a.total);
  }, [cat, q, universe, sort, pool, symbol]);

  const isConcepts = cat === 'concepts' && !q;

  return (
    <div className="page glossary">
      <SiteHeader active="glossary" />
      <main className="wide">
        <header className="page-head">
          <h1>Glossary</h1>
          <p>Everyone and everything in the story, with the chapters where they appear.</p>
          <input className="search big" type="search" placeholder="Search names: Thanos, Mjolnir, Talokan…" value={q} onChange={(e) => setQ(e.target.value)} />
        </header>

        <CardKey pool={pool.filter((e) => q || e.cat === cat)} picked={symbol} onPick={setSymbol} />

        <nav className="gl-source" aria-label="Which story">
          {SOURCES.map(([k, v]) => (
            <button
              key={k}
              className={`${src === k ? 'on' : ''} src-${k}`}
              onClick={() => {
                setSrc(k);
                setUniverse('');
              }}
            >
              {v}
              <span className="n">{entries.filter((e) => inSource(e, k, bySlug)).length}</span>
            </button>
          ))}
        </nav>

        {!q && (
          <nav className="gl-tabs">
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <button key={k} className={cat === k ? 'on' : ''} onClick={() => setCat(k)}>
                {v} <span className="n">{pool.filter((e) => e.cat === k).length}</span>
              </button>
            ))}
            <a className="gl-universes" href={href('universes')}>
              Universes →
            </a>
          </nav>
        )}

        {!isConcepts && (
          <div className="filter-row">
            <select value={universe} onChange={(e) => setUniverse(e.target.value)}>
              <option value="">Every universe</option>
              {UNIVERSE_ORDER.filter((u) => u !== 'what-if' && pool.some((e) => e.universes.includes(u))).map((u) => (
                <option key={u} value={u}>
                  {THEMES[u].name}
                </option>
              ))}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="az">A–Z</option>
              <option value="most">Most mentioned</option>
            </select>
            <span className="dim">{list.length} entries</span>
          </div>
        )}

        {isConcepts ? (
          <div className="concepts">
            {list.map((e) => (
              <article key={e.id} className="concept">
                <h3>{e.name}</h3>
                {e.description.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </article>
            ))}
          </div>
        ) : (
          <div className="gl-grid">
            {list.map((e) => {
              const u = e.universes.find((x) => x !== 'outside') || e.universes[0];
              return (
                <a key={e.id} className="gl-card" href={href('glossary', e.id)} style={{ '--frame': THEMES[u]?.frame || '#333' }}>
                  <span className="gl-img">{mode === 'art' || !e.image ? <Emblem entry={e} universe={u} size="md" /> : e.image ? <img src={e.image} alt="" loading="lazy" /> : <span>{e.name[0]}</span>}</span>
                  <span className="gl-body">
                    <b>{src === 'rivals' ? e.name.replace(/\s*\(Rivals\)$/, '') : src === 'xmen97' ? e.name.replace(/\s*\(Earth-92131\)$/, '') : e.name}</b>
                    <span className="gl-sub">
                      {e.kind ? KIND[e.kind] + ' · ' : ''}
                      {u ? THEMES[u]?.name : e.catName}
                    </span>
                    <span className="gl-desc">{e.description[0]?.split(/(?<=\.)\s/)[0]}</span>
                    <span className="gl-count">{e.total ? `${e.total} mentions · ${e.appearances.length} stories` : 'Not mentioned yet'}</span>
                    {e.members?.length > 0 && <span className="gl-members">{e.members.length} {e.kind === 'species' ? 'known' : e.members.length === 1 ? 'member' : 'members'} — open to see {e.members.length === 1 ? 'it' : 'them all'}</span>}
                  </span>
                </a>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
