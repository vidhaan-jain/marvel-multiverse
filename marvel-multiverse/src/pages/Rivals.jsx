import SiteHeader from '../components/SiteHeader.jsx';
import { rivals } from '../lib/book.js';
import { href } from '../lib/router.js';
import RiftTimeline from '../components/RiftTimeline.jsx';
import rivalsTimeline from '../data/rivals-timeline.json';
import Emblem from '../components/Emblem.jsx';
import { castOf } from '../components/Cast.jsx';

// The Marvel Rivals story: a separate saga from the book, told in episodes (content/rivals/*.md).

const CHEATS = [
  {
    t: 'The Timestream Entanglement',
    d: 'Two Victor von Dooms, one from today and one from 2099, both tried to control time at once. Time broke, and every universe started spilling into every other.',
  },
  {
    t: 'The Chronoverse',
    d: 'The tangled-up multiverse that was left behind. Cities from different centuries sit side by side, and heroes keep waking up in the wrong world.',
  },
  {
    t: 'Chronovium',
    d: 'Crystallized time that grows wherever time snapped. It does something different in every realm, and everybody wants it.',
  },
  {
    t: 'Doom 2099',
    d: 'The older Doom from the future. He keeps a journal, the Book of Doom, and nudges heroes like chess pieces so they clean up the mess for him.',
  },
];

export default function Rivals() {
  const seen = new Map();
  for (const ep of rivals)
    for (const c of castOf(ep)) {
      if (!seen.has(c.entry.id)) seen.set(c.entry.id, { entry: c.entry, eps: [] });
      seen.get(c.entry.id).eps.push(ep);
    }
  const roster = [...seen.values()].sort((a, b) => b.eps.length - a.eps.length || a.entry.name.localeCompare(b.entry.name));

  const minutes = rivals.reduce((n, s) => n + s.minutes, 0);
  return (
    <div className="page rivals-page">
      <SiteHeader active="home" />

      <header className="rivals-hero" style={{ backgroundImage: 'url(images/rivals/hero.svg)' }}>
        <div className="rivals-hero-inner">
          <p className="rivals-eyebrow">A side story, separate from the book</p>
          <h1>
            Marvel Rivals
            <span>The Chronoverse Saga</span>
          </h1>
          <p className="rivals-lede">
            Two Dooms broke time. Now gods, mutants, monsters and one very good land shark are scattered across a tangled multiverse,
            and every one of them has a side.
          </p>
          <div className="rivals-cta">
            {rivals[0] && (
              <a className="rivals-btn" href={href('read', rivals[0].slug)}>
                ▶ Start with Episode 1
              </a>
            )}
            <span className="dim">
              {rivals.length} episodes · about {Math.round(minutes / 5) * 5} minutes
            </span>
          </div>
        </div>
      </header>

      <main className="rivals-main">
        <section className="rivals-cheats" aria-label="What you need to know">
          {CHEATS.map((c) => (
            <article key={c.t} className="rivals-cheat">
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </article>
          ))}
        </section>

        <h2 className="rivals-h2">The episodes</h2>
        <ol className="rivals-grid">
          {rivals.map((s) => (
            <li key={s.slug}>
              <a className="rivals-card" href={href('read', s.slug)}>
                <span className="rivals-card-art" style={{ backgroundImage: s.banner ? `url(${s.banner})` : undefined }} />
                <span className="rivals-card-num">Episode {s.number}</span>
                <b className="rivals-card-title">{s.title}</b>
                {s.tagline && <span className="rivals-card-tag">{s.tagline}</span>}
                <span className="rivals-card-mins">{s.minutes} min read</span>
              </a>
            </li>
          ))}
        </ol>

        <h2 className="rivals-h2" style={{ marginTop: 44 }} id="timeline">
          The timeline
        </h2>
        <p className="dim" style={{ marginTop: -8 }}>Every realm of the Chronoverse side by side, in the order the story happens. Click any event to read that part.</p>
        <div className="side-timeline">
          <RiftTimeline data={rivalsTimeline} stories={rivals} side="rivals" />
        </div>

        <h2 className="rivals-h2" style={{ marginTop: 44 }}>The roster</h2>
        <p className="dim" style={{ marginTop: -8 }}>Everyone pulled into the Chronoverse, and the episodes they show up in.</p>
        <div className="rivals-roster">
          {roster.map(({ entry, eps }) => (
            <div key={entry.id} className="roster-card">
              <Emblem entry={entry} universe="rivals" size="md" />
              <b>{entry.name}</b>
              {!entry.id.startsWith('rv-') && (
                <a className="roster-follow" href={href('follow', entry.id) + '?src=rivals'}>
                  Read their story →
                </a>
              )}
              <span>
                {eps.map((n) => (
                  <a key={n.slug} href={href('read', n.slug)}>
                    {n.number}
                  </a>
                ))}
              </span>
            </div>
          ))}
        </div>
        <p className="rivals-note">
          The story is still being told in the game. When new seasons arrive, they become new episodes here.
        </p>
      </main>
    </div>
  );
}
