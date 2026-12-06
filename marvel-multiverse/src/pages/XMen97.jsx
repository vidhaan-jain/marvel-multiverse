import SiteHeader from '../components/SiteHeader.jsx';
import { xmen97 } from '../lib/book.js';
import { href } from '../lib/router.js';
import RiftTimeline from '../components/RiftTimeline.jsx';
import xmen97Timeline from '../data/xmen97-timeline.json';
import Emblem from '../components/Emblem.jsx';
import { castOf } from '../components/Cast.jsx';

// X-Men: The Animated Series (1992–97) and X-Men '97, a side story told in episodes (content/xmen97/*.md).
// It uses the same page layout as Marvel Rivals, recoloured in the show's blue and gold.

const CHEATS = [
  {
    t: 'Earth-92131',
    d: 'The world of the 1992 cartoon. Mutants are feared and hunted, Sentinels patrol the skies, and the X-Men live in a mansion in Westchester.',
  },
  {
    t: 'Two eras',
    d: 'Episodes 1–12 retell all five seasons of the original series (1992–97), every story arc in full. Episodes 13–18 are X-Men ’97, which picks up right where it ended.',
  },
  {
    t: 'The Phoenix',
    d: 'A cosmic firebird that chose Jean Grey. It saved her life, made her a god, and then made her hungry enough to eat a star.',
  },
  {
    t: 'Absolute points',
    d: 'Some moments in time can’t be changed, however many soldiers travel back to stop them. Genosha is one of them.',
  },
];

export default function XMen97() {
  const seen = new Map();
  for (const ep of xmen97)
    for (const c of castOf(ep)) {
      if (!seen.has(c.entry.id)) seen.set(c.entry.id, { entry: c.entry, link: c.link, eps: [] });
      seen.get(c.entry.id).eps.push(ep);
    }
  const roster = [...seen.values()].sort((a, b) => b.eps.length - a.eps.length || a.entry.name.localeCompare(b.entry.name));
  const minutes = xmen97.reduce((n, s) => n + s.minutes, 0);
  const eras = [
    ['X-Men: The Animated Series (1992–97)', xmen97.filter((s) => !/’97|'97/.test(s.sources.join(' ')))],
    ['X-Men ’97', xmen97.filter((s) => /’97|'97/.test(s.sources.join(' ')))],
  ];

  return (
    <div className="page rivals-page xmen-page">
      <SiteHeader active="home" />

      <header className="rivals-hero" style={{ backgroundImage: 'url(images/xmen97/hero.svg)' }}>
        <div className="rivals-hero-inner">
          <p className="rivals-eyebrow">A side story, separate from the book</p>
          <h1>
            X-Men ’97
            <span>From the 1992 animated series to X-Men ’97</span>
          </h1>
          <p className="rivals-lede">
            A runaway girl, a mansion full of mutants, giant robots in the sky, a firebird that eats stars, and a war against the first mutant
            that stretches from ancient Egypt to the year 3960.
          </p>
          <div className="rivals-cta">
            {xmen97[0] && (
              <a className="rivals-btn" href={href('read', xmen97[0].slug)}>
                ▶ Start with Episode 1
              </a>
            )}
            <span className="dim">
              {xmen97.length} episodes · about {Math.round(minutes / 5) * 5} minutes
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

        {eras.map(([name, list]) => (
          <section key={name}>
            <h2 className="rivals-h2">{name}</h2>
            <ol className="rivals-grid">
              {list.map((s) => (
                <li key={s.slug}>
                  <a className="rivals-card" href={href('read', s.slug)}>
                    <span className="rivals-card-art" style={{ backgroundImage: s.banner ? `url(${s.banner})` : undefined }} />
                    <span className="rivals-card-num">
                      Episode {s.number} · {s.time}
                    </span>
                    <b className="rivals-card-title">{s.title}</b>
                    {s.tagline && <span className="rivals-card-tag">{s.tagline}</span>}
                    <span className="rivals-card-mins">{s.minutes} min read</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <h2 className="rivals-h2" style={{ marginTop: 44 }} id="timeline">
          The timeline
        </h2>
        <p className="dim" style={{ marginTop: -8 }}>Every episode laid out in time, from 3000 BC to the year 3960. Click any event to read that part of the story.</p>
        <div className="side-timeline">
          <RiftTimeline data={xmen97Timeline} stories={xmen97} side="xmen97" />
        </div>

        <h2 className="rivals-h2" style={{ marginTop: 44 }}>The roster</h2>
        <p className="dim" style={{ marginTop: -8 }}>Everyone in the story, and the episodes they show up in.</p>
        <div className="rivals-roster">
          {roster.map(({ entry, link, eps }) => (
            <div key={entry.id} className="roster-card">
              <Emblem entry={entry} universe="earth-92131" size="md" />
              <b>{entry.name}</b>
              {link && (
                <a className="roster-follow" href={href('follow', entry.id) + '?src=xmen97'}>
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
      </main>
    </div>
  );
}
