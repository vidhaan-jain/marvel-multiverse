import SiteHeader, { Gem } from '../components/SiteHeader.jsx';
import book, { stories, bySlug, storiesInPart, lastRead, label, sagaPic, rivals, xmen97 } from '../lib/book.js';
import { useArtMode } from '../lib/artMode.js';
import { href } from '../lib/router.js';
import { Daily } from './Play.jsx';
import { STONES } from '../lib/stones.js';
import MiniYggdrasil from '../components/MiniYggdrasil.jsx';

export default function Home() {
  const [mode] = useArtMode();
  const last = bySlug[lastRead()];
  const chapters = stories.filter((s) => s.type === 'chapter').length;
  const whatIfs = stories.filter((s) => s.type === 'what-if').length;

  return (
    <div className="page home">
      <SiteHeader active="home" />

      <section className="codex-hero">
        <div>
          <p className="codex-kicker">The Marvel Multiverse · One Story</p>
          <h1 className="codex-title">
            Every world,
            <br />
            <i>one story.</i>
          </h1>
          <p className="codex-by">by {book.author}</p>
          <p className="codex-lede">
            The whole Marvel multiverse retold in the order it happened: {chapters} chapters and {whatIfs} What If…? stories, every
            universe in its own colour.
          </p>
          <div className="codex-actions">
            {last && last.slug !== 'introduction' ? (
              <a className="btn primary" href={href('read', last.slug)}>
                Continue: {label(last)}
              </a>
            ) : (
              <a className="btn primary" href={href('read', 'introduction')}>
                Begin reading
              </a>
            )}
            <a className="btn" href={href('yggdrasil')}>
              Open Yggdrasil
            </a>
          </div>
          <nav className="codex-stones" aria-label="The six Stones">
            {STONES.filter((st) => st.gem).map((st) => (
              <a key={st.id} className="codex-stone" href={st.tabs[0][2]} style={{ '--stone': st.colour }} data-tour={'home-' + st.id}>
                <Gem c={st.colour} size={22} />
                <b>{st.name}</b>
                <span>{st.blurb}</span>
              </a>
            ))}
          </nav>
        </div>
        <MiniYggdrasil />
      </section>

      <section className="codex-section">
        <h2 className="codex-h">The Books</h2>
        <div className="codex-books">
          {book.sagas.map((saga) => {
            const list = saga.parts.flatMap((n) => storiesInPart(n));
            const first = list[0];
            const pic = sagaPic(saga, mode);
            return (
              <a key={saga.number} className={`codex-book ${list.length ? '' : 'soon'}`} href={first ? href('read', first.slug) : href('read')}>
                {pic && <img src={pic} alt="" />}
                <span className="no">Book {saga.number}</span>
                <h3>{saga.title}</h3>
                <p>{saga.tagline}</p>
                <span className="foot">
                  {list.length ? `Parts ${saga.parts[0]}–${saga.parts[saga.parts.length - 1]} · ${list.length} stories` : 'Coming soon'}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="codex-section">
        <h2 className="codex-h">Side Stories</h2>
        <div className="codex-side">
          <a href={href('rivals')}>
            <img src="images/rivals/hero.svg" alt="" />
            <div className="txt">
              <small>From the game · {rivals.length} episodes</small>
              <h3>Marvel Rivals</h3>
              <p>Two Dooms break time, and every hero ends up in the Chronoverse.</p>
            </div>
          </a>
          <a href={href('xmen97')}>
            <img src="images/xmen97/hero.svg" alt="" />
            <div className="txt">
              <small>From the animated series · {xmen97.length} episodes</small>
              <h3>X-Men ’97</h3>
              <p>From the 1992 cartoon to X-Men ’97: Sentinels, the Phoenix, Genosha and Apocalypse.</p>
            </div>
          </a>
        </div>
      </section>

      <section className="codex-section">
        <h2 className="codex-h">In the Margins</h2>
        <div className="codex-more">
          <Daily compact />
          <a className="codex-card" href={href('play')}>
            <span className="ic">🎮</span>
            <b>Play</b>
            <span>Which universe are you from? Sort the timeline. Guess who.</span>
          </a>
          <a className="codex-card" href={href('collection')}>
            <span className="ic">🃏</span>
            <b>Your collection</b>
            <span>Read chapters to unlock every character, object, place and team.</span>
          </a>
          <a className="codex-card" href={href('feedback')}>
            <span className="ic">✉️</span>
            <b>Feedback</b>
            <span>Tell Vidhaan what you think. Anonymous.</span>
          </a>
        </div>
      </section>

      <footer className="footer">A fan project for learning purposes. Not affiliated with Marvel or Disney.</footer>
    </div>
  );
}
