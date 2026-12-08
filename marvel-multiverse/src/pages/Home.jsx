import SiteHeader from '../components/SiteHeader.jsx';
import UniversePill from '../components/UniversePill.jsx';
import book, { stories, bySlug, storiesInPart, lastRead, label, sagaPic, rivals, xmen97 } from '../lib/book.js';
import { useArtMode } from '../lib/artMode.js';
import { href } from '../lib/router.js';
import { Daily } from './Play.jsx';
import { STONES } from '../lib/stones.js';
import { Gem } from '../components/SiteHeader.jsx';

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
          The whole Marvel multiverse as one story, colour-coded by universe.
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
      </section>

      <section className="wide home-stones">
        <h2 className="side-h">The six Stones</h2>
        <p className="dim">Six ways to explore the whole story, one for each Infinity Stone.</p>
        <div className="hs-grid">
          {STONES.filter((st) => st.gem).map((st) => (
            <a key={st.id} className="hs-card" href={st.tabs[0][2]} style={{ '--stone': st.colour }}>
              <Gem c={st.colour} size={34} />
              <b>{st.name}</b>
              <span>{st.blurb}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="wide home-fun">
        <Daily compact />
        <div className="home-fun-links">
          <a className="play-card" href={href('play')}>
            <span className="play-icon">🎮</span>
            <b>Play</b>
            <span>Which universe are you from? Sort the timeline. Guess who.</span>
          </a>
          <a className="play-card" href={href('collection')}>
            <span className="play-icon">🃏</span>
            <b>Your collection</b>
            <span>Read chapters to unlock every character, object, place and team.</span>
          </a>
          <a className="play-card" href={href('feedback')}>
            <span className="play-icon">✉️</span>
            <b>Feedback</b>
            <span>Tell Vidhaan what you think. Anonymous.</span>
          </a>
        </div>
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



      <footer className="footer">Fan project for learning purposes. Not affiliated with Marvel or Disney.</footer>
    </div>
  );
}
