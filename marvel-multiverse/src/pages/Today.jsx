import { useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import UniversePill from '../components/UniversePill.jsx';
import Emblem from '../components/Emblem.jsx';
import Looks from '../components/Looks.jsx';
import { byId } from '../lib/glossary.js';
import { bySlug, label } from '../lib/book.js';
import { themeVars } from '../lib/themes.js';
import { href } from '../lib/router.js';
import { pick, dateKey, addDays } from '../lib/today.js';
import today from '../data/today.json';

const clean = (n) => n.replace(/\s*\((Earth|Universe)-[^)]*\)$/, '');
const nice = (key, opts = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  new Date(...key.split('-').map((n, i) => +n - (i === 1 ? 1 : 0))).toLocaleDateString('en-GB', opts);
const universeOf = (e) => e.universes.find((x) => x !== 'outside') || e.universes[0] || 'outside';

// Character of the day: the same character your desktop widget shows
export default function Today({ query }) {
  const [zoom, setZoom] = useState(null);
  const [pic, setPic] = useState(null);
  const key = /^\d{4}-\d{2}-\d{2}$/.test(query.d || '') ? query.d : dateKey();
  const isToday = key === dateKey();
  const e = byId[pick(key, today.order, today.pins)];
  if (!e) return null;
  const u = universeOf(e);
  const first = e.appearances[0] && bySlug[e.appearances[0].slug];
  const day = (n) => {
    const k = addDays(key, n);
    return { k, e: byId[pick(k, today.order, today.pins)] };
  };

  return (
    <div className="page entry today-page">
      <SiteHeader active="today" />
      <main className="read-main">
        <p className="kicker today-kicker">
          <a href={href('today') + '?d=' + addDays(key, -1)} aria-label="Day before">‹</a>
          <span>
            {isToday ? 'Character of the day' : 'Character of'} · {nice(key)}
          </span>
          <a href={href('today') + '?d=' + addDays(key, 1)} aria-label="Next day">›</a>
        </p>

        <article className="ucard entry-card today-card" style={themeVars(u)}>
          <div className="entry-top">
            {pic || e.image ? <img className="entry-img" src={pic || e.image} alt="" onClick={() => setZoom(pic || e.image)} /> : <Emblem entry={e} universe={u} size="lg" />}
            <div>
              <h1 className="chapter-title" style={{ textAlign: 'left' }}>
                {clean(e.name)}
              </h1>
              {e.aliases.length > 1 && <p className="aliases">Also known as: {e.aliases.slice(1).join(', ')}</p>}
              <div className="meta-pills">
                {e.universes.map((x) => (
                  <UniversePill key={x} id={x} small />
                ))}
              </div>
            </div>
          </div>
          {e.description.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className="today-links">
            <a href={href('glossary', e.id)}>Everything about {clean(e.name)} ›</a>
            {first && (
              <a href={href('read', first.slug) + '?p=' + e.appearances[0].first}>
                First seen in {label(first)}: {first.title} ›
              </a>
            )}
          </p>
        </article>

        <Looks entry={e} onZoom={setZoom} onFirst={setPic} />

        <section className="appears">
          <h2>Coming up</h2>
          <p className="look-hint">Get pictures ready for the next few days.</p>
          <div className="today-row">
            {[1, 2, 3, 4, 5].map(day).map(({ k, e: x }) => (
              <a key={k} className="today-mini" href={href('today') + '?d=' + k} style={themeVars(universeOf(x))}>
                {x.image ? <img src={x.image} alt="" /> : <Emblem entry={x} universe={universeOf(x)} size="sm" />}
                <small>{nice(k, { weekday: 'short', day: 'numeric', month: 'short' })}</small>
                <b>{clean(x.name)}</b>
              </a>
            ))}
          </div>
          {!isToday && (
            <p>
              <a href={href('today')}>Back to today ›</a>
            </p>
          )}
          <p className="look-hint">
            To choose the character for a date yourself, add a line like <code>2026-12-25: Thor</code> to{' '}
            <code>content\character-of-the-day.md</code>.
          </p>
        </section>
      </main>
      {zoom && (
        <div className="lightbox" onClick={() => setZoom(null)}>
          <img src={zoom} alt="" />
        </div>
      )}
    </div>
  );
}
