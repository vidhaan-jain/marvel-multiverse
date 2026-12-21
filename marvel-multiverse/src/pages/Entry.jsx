import { unlock } from '../lib/fun.js';
import SiteHeader from '../components/SiteHeader.jsx';
import UniversePill from '../components/UniversePill.jsx';
import { useEffect, useState } from 'react';
import glossary, { byId } from '../lib/glossary.js';
import FamilyTree from '../components/FamilyTree.jsx';
import Looks from '../components/Looks.jsx';
import { bySlug, label } from '../lib/book.js';
import { themeVars } from '../lib/themes.js';
import { href } from '../lib/router.js';
import Emblem, { emblemSymbol, SYMBOL_INFO } from '../components/Emblem.jsx';
import { useArtMode } from '../lib/artMode.js';
import { SOURCES, sourceOfSlug, wikiFor } from '../lib/glossary.js';


// a life told in one-liners: each line opens the book at that paragraph
function Life({ e }) {
  const [all, setAll] = useState(false);
  const list = all ? e.life : e.life.slice(0, 40);
  let last = null;
  return (
    <section className="appears life">
      <h2>
        {e.cat === 'characters' ? 'Life in the book' : 'Timeline in the book'} <span className="count">{e.life.length}</span>
      </h2>
      <ol className="life-list">
        {list.map((l, i) => {
          const s = bySlug[l.slug];
          const head = l.slug !== last;
          last = l.slug;
          return (
            <li key={i} className={head ? 'head' : ''} style={themeVars(s?.universes?.[0] || 'outside')}>
              {head && <span className="life-where">{s ? label(s) + ' · ' + s.title : l.slug}</span>}
              <a href={href('read', l.slug) + '?p=' + l.p}>{l.text}</a>
            </li>
          );
        })}
      </ol>
      {e.life.length > 40 && (
        <button className="link" onClick={() => setAll(!all)}>
          {all ? 'Show less' : `Show all ${e.life.length}`}
        </button>
      )}
    </section>
  );
}

// a team over time: when each member is with the team in the book
function Roster({ e }) {
  const n = e.rosterSpan.length;
  const first = bySlug[e.rosterSpan[0]];
  const lastS = bySlug[e.rosterSpan[n - 1]];
  return (
    <section className="appears roster">
      <h2>
        Members over time <span className="count">{e.roster.length}</span>
      </h2>
      <p className="dim roster-axis">
        <span>{first ? label(first) : ''}</span>
        <span>{lastS ? label(lastS) : ''}</span>
      </p>
      <div className="roster-rows">
        {e.roster.map((m, i) => (
          <div key={i} className="roster-row">
            <span className="roster-name">
              {m.id ? <a href={href('glossary', m.id)}>{m.name}</a> : m.name}
              {m.note && <small> · {m.note}</small>}
            </span>
            <span className="roster-track">
              {m.from != null ? (
                <a
                  className="roster-bar"
                  href={href('read', m.first.slug) + '?p=' + m.first.p}
                  title={`With the team from ${label(bySlug[m.first.slug])} to ${label(bySlug[m.last.slug])} (${m.n} ${m.n === 1 ? 'story' : 'stories'})`}
                  style={{ left: `${(m.from / Math.max(1, n)) * 100}%`, width: `${(Math.max(1, m.to - m.from + 1) / Math.max(1, n)) * 100}%` }}
                />
              ) : (
                <em className="dim">not yet in the book</em>
              )}
            </span>
            <span className="roster-when dim">{m.from != null ? (m.from === m.to ? label(bySlug[m.first.slug]) : `${label(bySlug[m.first.slug])} → ${label(bySlug[m.last.slug])}`) : ''}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const KIND = { place: 'Place', realm: 'Realm (a world of the gods)', dimension: 'Dimension (a layer of reality beside a universe)', species: 'Species' };
const clean = (n) => n.replace(/\s*\((Rivals|Earth-[^)]*)\)$/i, '');

// everyone listed in a group's or species' "members:" line, as small emblem cards
function Members({ e, u }) {
  const [filter, setFilter] = useState('');
  const list = e.members.filter((m) => !filter || m.name.toLowerCase().includes(filter.toLowerCase()) || (m.note || '').toLowerCase().includes(filter.toLowerCase()));
  const word = e.kind === 'species' ? 'Known' : 'Members';
  return (
    <section className="appears members">
      <h2>
        {word} {e.kind === 'species' ? e.name.toLowerCase() : ''} <span className="count">{e.members.length}</span>
      </h2>
      {e.members.length > 12 && <input className="member-filter" placeholder="Find a member…" value={filter} onChange={(ev) => setFilter(ev.target.value)} />}
      <div className="member-grid">
        {list.map((m, i) => {
          const me = m.id && byId[m.id];
          const body = (
            <>
              {me ? <Emblem entry={me} universe={me.universes.includes(u) ? u : undefined} size="sm" /> : <span className="member-blank">{m.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2)}</span>}
              <span className="member-text">
                <b>{clean(me ? me.name : m.name)}</b>
                {m.note && <small>{m.note}</small>}
                {!me && <small className="member-none">not in the glossary yet</small>}
              </span>
            </>
          );
          return me ? (
            <a key={i} className="member" href={href('glossary', me.id)}>
              {body}
            </a>
          ) : (
            <span key={i} className="member off">
              {body}
            </span>
          );
        })}
      </div>
    </section>
  );
}

export default function Entry({ id }) {
  const e = byId[id];
  const [mode] = useArtMode();
  const [zoom, setZoom] = useState(null);
  useEffect(() => {
    if (!e) return;
    try {
      const seen = new Set(JSON.parse(localStorage.getItem('fun-gl-seen') || '[]'));
      seen.add(e.id);
      localStorage.setItem('fun-gl-seen', JSON.stringify([...seen]));
      if (seen.size >= 10) unlock('glossary-10');
    } catch {}
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!e)
    return (
      <div className="page">
        <SiteHeader active="glossary" />
        <main className="narrow">
          <h1>Not in the glossary</h1>
          <a href={href('glossary')}>Back to the glossary</a>
        </main>
      </div>
    );
  const u = e.universes.find((x) => x !== 'outside') || e.universes[0] || 'outside';
  const families = (e.families || []).map((i) => glossary.families[i]);
  const firstStory = e.appearances[0] && bySlug[e.appearances[0].slug];
  return (
    <div className="page entry" style={{ background: `linear-gradient(${themeVars(u)['--frame']} 0 260px, #0b0b0f 520px)` }}>
      <SiteHeader active="glossary" />
      <main className="read-main">
        <nav className="crumbs">
          <a href={href('glossary') + '?cat=' + e.cat}>Glossary</a>
          <span>{e.catName}</span>
        </nav>
        <article className="ucard entry-card" style={themeVars(u)}>
          <div className="entry-top">
            {mode === 'art' || !e.image ? <Emblem entry={e} universe={u} size="lg" /> : <img className="entry-img" src={e.image} alt="" />}
            <div>
              <p className="kicker" style={{ textAlign: 'left' }}>
                {e.kind ? KIND[e.kind] : e.catName}
              </p>
              <h1 className="chapter-title" style={{ textAlign: 'left' }}>
                {e.name}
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
          {!e.art && (
            <p className="card-meaning">
              {e.cat === 'characters' ? (
                <>
                  Power: <a href={'#/power?p=' + emblemSymbol(e)}><b>{SYMBOL_INFO[emblemSymbol(e)][0]}</b></a> ({SYMBOL_INFO[emblemSymbol(e)][1].replace(/\.$/, '')})
                </>
              ) : (
                <>
                  Card symbol: <b>{SYMBOL_INFO[emblemSymbol(e)][0]}</b> ({SYMBOL_INFO[emblemSymbol(e)][1].split(':')[0].replace(/\.$/, '')})
                </>
              )}
            </p>
          )}
          {e.appearances.length > 0 && (
            <div className="follow-cta">
              {SOURCES.filter(([k]) => e.appearances.some((a) => sourceOfSlug(a.slug, bySlug) === k)).map(([k, v]) => (
                <a key={k} className={`follow-btn src-${k}`} href={href('follow', e.id) + '?src=' + k}>
                  <span>Read {e.name.replace(/\s*\(.*\)$/, '')}’s story</span>
                  <small>{v} · {e.appearances.filter((a) => sourceOfSlug(a.slug, bySlug) === k).length} stories</small>
                </a>
              ))}
            </div>
          )}
          <a className="wiki-link" href={wikiFor(e).url} target="_blank" rel="noreferrer">
            Read about {e.name.replace(/\s*\((Rivals|Earth-[^)]*)\)$/i, '')} on the {wikiFor(e).name} ↗
          </a>
          {firstStory && (
            <p className="first">
              First mentioned in{' '}
              <a href={href('read', firstStory.slug) + '?p=' + e.appearances[0].first}>
                {label(firstStory)}: {firstStory.title}
              </a>
            </p>
          )}
        </article>

        {e.cat === 'characters' && <Looks entry={e} onZoom={setZoom} hint={false} />}

        {e.members?.length > 0 && <Members e={e} u={u} />}

        {e.memberOf?.length > 0 && (
          <section className="appears">
            <h2>Member of</h2>
            <div className="related-chips">
              {e.memberOf.map((g) => {
                const m = byId[g].members.find((x) => x.id === e.id);
                return (
                  <a key={g} href={href('glossary', g)} className="chip plain">
                    {clean(byId[g].name)}
                    {m?.note ? <small> · {m.note}</small> : null}
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {families.length > 0 && (
          <section className="appears">
            <h2>Family</h2>
            {families.map((f) => (
              <FamilyTree key={f.name} family={f} current={e.id} />
            ))}
          </section>
        )}

        {e.roster?.length > 0 && <Roster e={e} />}
        {e.life?.length > 0 && <Life e={e} />}

        {e.appearances.length > 0 && (
          <section className="appears">
            <h2>Appears in {e.appearances.length} {e.appearances.length === 1 ? 'story' : 'stories'}</h2>
            {e.appearances.map((a) => {
              const s = bySlug[a.slug];
              return (
                <a key={a.slug} className="result" href={href('read', a.slug) + '?p=' + a.first} style={themeVars(s.universes[0] || 'outside')}>
                  <span className="res-where">
                    {label(s)} · {a.count} {a.count === 1 ? 'mention' : 'mentions'}
                  </span>
                  <span className="res-text">{s.title}</span>
                </a>
              );
            })}
          </section>
        )}

        {e.related.length > 0 && (
          <section className="appears">
            <h2>Related</h2>
            <div className="related-chips">
              {e.related.map((r) => (
                <a key={r} href={href('glossary', r)} className="chip plain">
                  {byId[r]?.name}
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
      {zoom && (
        <div className="lightbox" onClick={() => setZoom(null)}>
          <img src={zoom} alt="" />
        </div>
      )}
    </div>
  );
}
