import { useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import Emblem from '../components/Emblem.jsx';
import { cardEntries, unlockedCards, rarityOf, useFun } from '../lib/fun.js';
import { href } from '../lib/router.js';
import { bySlug, label } from '../lib/book.js';

// #/collection: every character, object, place and team is a card.
// A card unlocks the first time you read a story it appears in.
const CATS = [
  ['characters', 'Characters'],
  ['objects', 'Objects'],
  ['locations', 'Places'],
  ['groups', 'Teams'],
];
const RAR = ['legendary', 'rare', 'uncommon', 'common'];

export default function Collection() {
  useFun();
  const have = unlockedCards();
  const [cat, setCat] = useState('characters');
  const [only, setOnly] = useState('all'); // all | have | missing
  const [rar, setRar] = useState('');
  const list = cardEntries
    .filter((e) => e.cat === cat)
    .filter((e) => (only === 'have' ? have.has(e.id) : only === 'missing' ? !have.has(e.id) : true))
    .filter((e) => !rar || rarityOf(e) === rar)
    .sort((a, b) => (have.has(b.id) - have.has(a.id)) || RAR.indexOf(rarityOf(a)) - RAR.indexOf(rarityOf(b)) || a.name.localeCompare(b.name));
  return (
    <div className="page collection-page">
      <SiteHeader active="collection" />
      <main className="wide">
        <header className="page-head">
          <h1>Your collection</h1>
          <p>Every character, object, place and team in the book is a card. Read a story to unlock everyone in it. The fewer stories someone appears in, the rarer their card.</p>
        </header>
        <div className="stats-tiles">
          {CATS.map(([c, name]) => {
            const all = cardEntries.filter((e) => e.cat === c);
            const got = all.filter((e) => have.has(e.id)).length;
            return (
              <button key={c} className={`col-tile ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
                <b>
                  {got} / {all.length}
                </b>
                <span>{name}</span>
                <i style={{ width: `${(got / Math.max(1, all.length)) * 100}%` }} />
              </button>
            );
          })}
        </div>
        <div className="stats-bar">
          {[
            ['all', 'All'],
            ['have', 'Unlocked'],
            ['missing', 'Still to find'],
          ].map(([k, n]) => (
            <button key={k} className={only === k ? 'on' : ''} onClick={() => setOnly(k)}>
              {n}
            </button>
          ))}
          <span className="dim" style={{ marginLeft: 12 }}>
            Rarity:
          </span>
          {['', ...RAR].map((r) => (
            <button key={r || 'any'} className={rar === r ? 'on' : ''} onClick={() => setRar(r)}>
              {r || 'any'}
            </button>
          ))}
        </div>
        <div className="card-grid">
          {list.map((e) => {
            const got = have.has(e.id);
            const r = rarityOf(e);
            const first = e.appearances.find((a) => bySlug[a.slug]);
            return got ? (
              <a key={e.id} className={`tcard ${r}`} href={href('glossary', e.id)}>
                <Emblem entry={e} universe={e.universes[0] || 'earth-616'} size="md" />
                <b>{e.name}</b>
                <span className="tcard-r">{r}</span>
              </a>
            ) : (
              <div key={e.id} className={`tcard locked ${r}`} title={first ? `Read ${label(bySlug[first.slug])} to unlock` : ''}>
                <span className="tcard-q">?</span>
                <b>???</b>
                <span className="tcard-r">{r}</span>
                {first && <small>Found in {label(bySlug[first.slug])}</small>}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
