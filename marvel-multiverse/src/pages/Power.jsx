import { useMemo, useState } from 'react';
import SiteHeader, { Gem } from '../components/SiteHeader.jsx';
import Emblem, { Symbol } from '../components/Emblem.jsx';
import { entries, SOURCES, inSource } from '../lib/glossary.js';
import { bySlug } from '../lib/book.js';
import { POWERS, powerOf } from '../lib/powers.js';
import { href, go } from '../lib/router.js';
import { unlock } from '../lib/fun.js';

// POWER: every character sorted by what they can do. Each power is the symbol on their card.
const characters = entries.filter((e) => e.cat === 'characters');
const POWER_OF = Object.fromEntries(characters.map((e) => [e.id, powerOf(e)]));
const total = (e) => e.appearances.reduce((n, a) => n + a.count, 0);

export default function Power({ query }) {
  const picked = POWERS.some(([k]) => k === query.p) ? query.p : '';
  const [src, setSrc] = useState('all');
  const [q, setQ] = useState('');

  const pool = useMemo(() => (src === 'all' ? characters : characters.filter((e) => inSource(e, src, bySlug))), [src]);
  const counts = useMemo(() => {
    const c = {};
    for (const e of pool) c[POWER_OF[e.id]] = (c[POWER_OF[e.id]] || 0) + 1;
    return c;
  }, [pool]);
  const needle = q.trim().toLowerCase();
  const list = useMemo(
    () =>
      pool
        .filter((e) => (needle ? e.name.toLowerCase().includes(needle) || e.aliases.some((a) => a.toLowerCase().includes(needle)) : POWER_OF[e.id] === picked))
        .sort((a, b) => total(b) - total(a)),
    [pool, picked, needle]
  );
  const info = POWERS.find(([k]) => k === picked);
  const pick = (k) => {
    unlock('power');
    go(href('power') + (k && k !== picked ? '?p=' + k : ''));
  };

  return (
    <div className="page power-page">
      <SiteHeader active="power" />
      <main className="wide">
        <header className="page-head stone-head" style={{ '--stone': '#b05cff' }}>
          <p className="stone-kicker">
            <Gem c="#b05cff" size={16} /> The Power Stone
          </p>
          <h1>Power</h1>
          <p>
            Every character’s card carries one symbol, and the symbol is their power: lightning for Thor, a crown for Odin, a star for a trained fighter like Yelena. Pick a power to see everyone who has it.
          </p>
        </header>

        <div className="pw-tools">
          <div className="pw-src" role="tablist">
            {[['all', 'Everything'], ...SOURCES].map(([k, t]) => (
              <button key={k} className={src === k ? 'on' : ''} onClick={() => setSrc(k)}>
                {t}
              </button>
            ))}
          </div>
          <input className="pw-search" type="search" placeholder="Find a character’s power…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="pw-grid">
          {POWERS.map(([k, name]) => (
            <button key={k} className={`pw-tile ${picked === k && !needle ? 'on' : ''}`} onClick={() => pick(k)} disabled={!counts[k]}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <Symbol kind={k} c="currentColor" />
              </svg>
              <b>{name}</b>
              <small>{counts[k] || 0}</small>
            </button>
          ))}
        </div>

        {(info || needle) && (
          <section className="pw-panel">
            {needle ? (
              <h2>
                Characters matching “{q.trim()}” <small>{list.length}</small>
              </h2>
            ) : (
              <>
                <h2>
                  {info[1]} <small>{list.length}</small>
                </h2>
                <p className="dim">{info[2]}</p>
              </>
            )}
            <div className="pw-people">
              {list.map((e) => (
                <a key={e.id} className="pw-person" href={href('glossary', e.id)} title={e.description[0]}>
                  <Emblem entry={e} size="md" />
                  <span>{e.name}</span>
                  {needle && <em>{POWERS.find(([k]) => k === POWER_OF[e.id])[1]}</em>}
                </a>
              ))}
              {!list.length && <p className="dim">Nobody here yet.</p>}
            </div>
          </section>
        )}
        {!info && !needle && <p className="pw-hint">↑ Pick a power</p>}
      </main>
    </div>
  );
}
