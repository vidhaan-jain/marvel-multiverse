import SiteHeader from '../components/SiteHeader.jsx';
import UniversePill from '../components/UniversePill.jsx';
import book, { stories, bySlug, storiesInPart, lastRead, label, sagaPic, rivals, xmen97 } from '../lib/book.js';
import { useArtMode } from '../lib/artMode.js';
import { UNIVERSE_ORDER, themeVars } from '../lib/themes.js';
import { href } from '../lib/router.js';
import events from '../data/events.json';

export default function Home() {
  const [mode] = useArtMode();
  const last = bySlug[lastRead()];
  const chapters = stories.filter((s) => s.type === 'chapter').length;
  const whatIfs = stories.filter((s) => s.type === 'what-if').length;

  return (
    <div className="page home">
      <SiteHeader active="home" />

      <section className="hero">
        <div className="hero-glow" />
        <p className="hero-kicker">Marvel Cinematic Universe</p>
        <h1 className="hero-title">A Retelling</h1>
        <p className="hero-by">by {book.author}</p>
        <p className="hero-lede">
          The whole Marvel multiverse as one story: from the first spark of creation to the age of heroes. Every page is colour-coded by
          the universe it's set in, so you always know which world you're in.
        </p>
        <div className="hero-actions">
          {last && last.slug !== 'introduction' ? (
            <a className="btn primary" href={href('read', last.slug)}>
              Continue: {label(last)} · {last.title}
            </a>
          ) : (
            <a className="btn primary" href={href('read', 'introduction')}>
              Start reading
            </a>
          )}
          <a className="btn" href={href('yggdrasil')}>
            Explore Yggdrasil
          </a>
        </div>
        <p className="hero-stats">
          {chapters} chapters · {whatIfs} What If…? stories · {events.length} timeline events
        </p>
      </section>

      <section className="wide sagas-grid">
        {book.sagas.map((saga) => {
          const list = saga.parts.flatMap((n) => storiesInPart(n));
          const first = list[0];
          return (
            <a
              key={saga.number}
              className={`saga-card ${list.length ? '' : 'soon'}`}
              href={first ? href('read', first.slug) : href('read')}
            >
              {sagaPic(saga, mode) && <img className="saga-img" src={sagaPic(saga, mode)} alt="" />}
              <span className="saga-no">Book {saga.number}</span>
              <h2>{saga.title}</h2>
              <p>{saga.tagline}</p>
              <span className="saga-foot">
                {list.length
                  ? `Parts ${saga.parts[0]}–${saga.parts[saga.parts.length - 1]} · ${list.length} stories`
                  : 'Coming soon'}
              </span>
            </a>
          );
        })}
      </section>

      <section className="wide side-stories">
        <h2 className="side-h">Side stories</h2>
        <p className="dim side-sub">Told on their own, apart from the three books.</p>
        <div className="side-grid">
          <a className="side-card side-rivals" href={href('rivals')}>
            <img src="images/rivals/hero.svg" alt="" />
            <span className="side-tag">From the game · {rivals.length} episodes</span>
            <h3>Marvel Rivals</h3>
            <p>Two Dooms break time, and every hero ends up in the Chronoverse.</p>
          </a>
          <a className="side-card side-xmen" href={href('xmen97')}>
            <img src="images/xmen97/hero.svg" alt="" />
            <span className="side-tag">From the animated series · {xmen97.length} episodes</span>
            <h3>X-Men ’97</h3>
            <p>From the 1992 cartoon to X-Men ’97: Sentinels, the Phoenix, Genosha and Apocalypse.</p>
          </a>
        </div>
      </section>

      <section className="wide features">
        <a className="feature" href={href('read')}>
          <h3>Read the story</h3>
          <p>Chapter by chapter, with What If…? detours from the Watcher. Search the whole book for any character.</p>
        </a>
        <a className="feature" href={href('yggdrasil')}>
          <h3>Yggdrasil</h3>
          <p>The Sacred Timeline as a glowing tree. Every branch is a reality, and every dot is an event you can click.</p>
        </a>
        <a className="feature" href={href('universes')}>
          <h3>The universes</h3>
          <p>Meet every Earth in the multiverse, with its colours from the book and the chapters set there.</p>
        </a>
      </section>

      <section className="wide strip">
        {UNIVERSE_ORDER.map((u) => (
          <a key={u} href={href('universes') + '?u=' + u} style={themeVars(u)} className="strip-link">
            <UniversePill id={u} small />
          </a>
        ))}
      </section>

      <footer className="footer">Fan project for learning purposes. Not affiliated with Marvel or Disney.</footer>
    </div>
  );
}
