import SiteHeader from '../components/SiteHeader.jsx';
import { ACHIEVEMENTS, achieved, eggsFound, readSet, unlockedCards, cardEntries, useFun } from '../lib/fun.js';
import { EGGS } from '../components/EasterEggs.jsx';
import { SecretInput } from '../components/SecretBox.jsx';
import { stories } from '../lib/book.js';
import { href } from '../lib/router.js';

// #/trophies: achievements, the secret words found so far, and a peek at the collection
export default function Trophies() {
  useFun();
  const got = achieved();
  const eggs = new Set(eggsFound());
  const read = readSet();
  const cards = unlockedCards();
  const n = ACHIEVEMENTS.filter((a) => got[a.id]).length;
  return (
    <div className="page trophies-page">
      <SiteHeader active="trophies" />
      <main className="wide">
        <header className="page-head">
          <h1>Achievements</h1>
          <p>Everything is saved in this browser only.</p>
        </header>
        <div className="stats-tiles">
          <div>
            <b>
              {n} / {ACHIEVEMENTS.length}
            </b>
            <span>achievements</span>
          </div>
          <div>
            <b>
              {stories.filter((s) => read.has(s.slug)).length} / {stories.length}
            </b>
            <span>stories read</span>
          </div>
          <a href={href('collection')}>
            <b>
              {cards.size} / {cardEntries.length}
            </b>
            <span>cards collected →</span>
          </a>
          <div>
            <b>
              {eggs.size} / {EGGS.length}
            </b>
            <span>Easter eggs found</span>
          </div>
        </div>
        <div className="ach-grid">
          {ACHIEVEMENTS.map((a) => (
            <div key={a.id} className={`ach ${got[a.id] ? 'got' : ''}`}>
              <span className="ach-icon">{got[a.id] ? a.icon : '🔒'}</span>
              <b>{a.name}</b>
              <span>{a.text}</span>
              {got[a.id] && <small>{new Date(got[a.id]).toLocaleDateString()}</small>}
            </div>
          ))}
        </div>
        <h2 className="eggs-h">Easter eggs</h2>
        <p className="dim">
          Hidden surprises, each set off by a famous word or line from the films. Type one in the box below, or in the 🔮 box in the bottom corner of any page, and see what happens. (You can also just type it on the page, without any box.) Each egg has a clue.
        </p>
        <SecretInput />
        <div className="egg-grid">
          {EGGS.map((e) => (
            <div key={e.id} className={`egg-card ${eggs.has(e.id) ? 'got' : ''}`}>
              <span>{eggs.has(e.id) ? '🐣' : '🥚'}</span>
              <b>{eggs.has(e.id) ? e.say || e.words[0] : '? ? ?'}</b>
              <small>{e.hint}</small>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
