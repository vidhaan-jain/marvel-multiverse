import { useEffect, useMemo, useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import Emblem from '../components/Emblem.jsx';
import timeline from '../data/book-timeline.json';
import { entries, byId } from '../lib/glossary.js';
import { stories, bySlug, label } from '../lib/book.js';
import { THEMES, themeVars } from '../lib/themes.js';
import { href } from '../lib/router.js';
import { unlock, bump, stat } from '../lib/fun.js';

// #/play: four little games built out of the book
const GAMES = [
  { id: 'quiz', icon: '🌍', name: 'Which universe are you from?', text: 'Ten questions. One Earth.' },
  { id: 'sorter', icon: '🧩', name: 'Timeline sorter', text: 'Put five moments from the book in order.' },
  { id: 'whois', icon: '🕵️', name: 'Who is it?', text: 'Guess the character from their glossary entry.' },
  { id: 'daily', icon: '📅', name: 'Variant of the day', text: 'A new character, place or object every day.' },
];

const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export default function Play({ game }) {
  const g = GAMES.find((x) => x.id === game);
  return (
    <div className="page play-page">
      <SiteHeader active="play" />
      <main className="wide">
        {!g ? (
          <>
            <header className="page-head">
              <h1>Play</h1>
              <p>Games made out of the book. Every one of them unlocks achievements.</p>
            </header>
            <div className="play-grid">
              {GAMES.map((x) => (
                <a key={x.id} className="play-card" href={href('play', x.id)}>
                  <span className="play-icon">{x.icon}</span>
                  <b>{x.name}</b>
                  <span>{x.text}</span>
                </a>
              ))}
            </div>
            <p className="play-more">
              <a href={href('trophies')}>🏆 Achievements</a> · <a href={href('collection')}>🃏 Your card collection</a>
            </p>
          </>
        ) : (
          <>
            <a className="back-link" href={href('play')}>
              ← All games
            </a>
            <h1 className="play-title">
              {g.icon} {g.name}
            </h1>
            {game === 'quiz' && <Quiz />}
            {game === 'sorter' && <Sorter />}
            {game === 'whois' && <WhoIs />}
            {game === 'daily' && <Daily />}
          </>
        )}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------- 1. the universe quiz
const U = {
  'earth-616': 'Earth-616',
  'earth-10005-b1': 'Earth-10005 B.1',
  'earth-828': 'Earth-828',
  'earth-838': 'Earth-838',
  'earth-1610': 'Earth-1610',
  'what-if': 'a What If…? world',
  outside: 'outside time, at the TVA',
};
const BLURB = {
  'earth-616': 'The Sacred Timeline. You are a team player who still believes things can be fixed, even after everything goes wrong. You would answer the call, every time.',
  'earth-10005-b1': 'The world of mutants and one very loud mercenary. You are an outsider with a big heart and a bigger mouth, and you protect your found family at any cost.',
  'earth-828': 'A retro-future of rocket ships and big ideas. You are a builder and an optimist, and you think every problem is a puzzle that the right family can solve.',
  'earth-838': 'The Illuminati’s world. You are clever, careful and a little too sure you know best. You keep secrets for everybody’s own good.',
  'earth-1610': 'A world of comics, graffiti and leaps of faith. You are young at heart, you make your own rules, and you would jump off a building to prove you can fly.',
  'what-if': 'A world where one choice went differently. You never do things the expected way, and somewhere out there, a Watcher is very interested in you.',
  outside: 'The Time Variance Authority. You love order, paperwork and a good cup of coffee, and you find the multiverse slightly exhausting.',
};
const QUESTIONS = [
  ['It is Saturday. You…', [['Train with friends', 'earth-616'], ['Sleep till noon, then tacos', 'earth-10005-b1'], ['Build something in the garage', 'earth-828'], ['Spray-paint a wall', 'earth-1610']]],
  ['Pick a sidekick.', [['A talking raccoon', 'earth-616'], ['A dog with one eye', 'earth-10005-b1'], ['A robot called H.E.R.B.I.E.', 'earth-828'], ['Miss Minutes', 'outside']]],
  ['Your secret weapon is…', [['A shield', 'earth-616'], ['Healing from anything', 'earth-10005-b1'], ['Knowing every possible outcome', 'earth-838'], ['Doing the opposite of what fate says', 'what-if']]],
  ['The world is ending. You…', [['Assemble the team', 'earth-616'], ['Make a joke, then save it anyway', 'earth-10005-b1'], ['Hold a secret meeting of the smartest people alive', 'earth-838'], ['File a report', 'outside']]],
  ['Choose a place to live.', [['New York, any borough', 'earth-616'], ['A school for gifted youngsters', 'earth-10005-b1'], ['A tower with a rocket on top', 'earth-828'], ['A tavern at the edge of the multiverse', 'what-if']]],
  ['Your favourite colour is…', [['Red, white and blue', 'earth-616'], ['Red and black', 'earth-10005-b1'], ['Blue with a big 4', 'earth-828'], ['Whatever the sky is doing', 'earth-1610']]],
  ['How do you feel about time travel?', [['Only to fix a snap', 'earth-616'], ['Done it, broke it, would do it again', 'earth-10005-b1'], ['It must be regulated', 'outside'], ['Every timeline deserves a chance', 'what-if']]],
  ['Pick a rule to live by.', [['Whatever it takes', 'earth-616'], ['Maximum effort', 'earth-10005-b1'], ['Anyone can wear the mask', 'earth-1610'], ['We know better', 'earth-838']]],
  ['Your ideal snack.', [['Shawarma', 'earth-616'], ['Chimichanga', 'earth-10005-b1'], ['Space food in a tube', 'earth-828'], ['Key lime pie at your desk', 'outside']]],
  ['Someone asks “What if…?” You say…', [['Let’s not find out', 'earth-616'], ['Ooh, let’s', 'what-if'], ['I already calculated it', 'earth-838'], ['Leap of faith', 'earth-1610']]],
];
function Quiz() {
  const [i, setI] = useState(0);
  const [score, setScore] = useState({});
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);
  const pick = (u) => {
    const s = { ...score, [u]: (score[u] || 0) + 1 };
    setScore(s);
    if (i + 1 < QUESTIONS.length) setI(i + 1);
    else {
      const best = Object.entries(s).sort((a, b) => b[1] - a[1])[0][0];
      setDone(best);
      unlock('quiz');
    }
  };
  if (done) {
    const share = `I’m from ${U[done]}! Which universe are you from? Find out in MCU: A Retelling.`;
    return (
      <div className="quiz-result" style={themeVars(done)}>
        <p className="dim">You are from</p>
        <h2>{U[done]}</h2>
        {THEMES[done]?.nickname && <p className="quiz-nick">{THEMES[done].nickname}</p>}
        <p>{BLURB[done]}</p>
        <div className="quiz-actions">
          <button
            className="btn primary"
            onClick={() => {
              navigator.clipboard?.writeText(share + ' ' + window.location.href.split('#')[0]);
              setCopied(true);
            }}
          >
            {copied ? 'Copied!' : 'Share my result'}
          </button>
          <button
            className="btn"
            onClick={() => {
              setI(0);
              setScore({});
              setDone(null);
              setCopied(false);
            }}
          >
            Take it again
          </button>
        </div>
      </div>
    );
  }
  const [q, answers] = QUESTIONS[i];
  return (
    <div className="quiz">
      <p className="dim">
        Question {i + 1} of {QUESTIONS.length}
      </p>
      <div className="quiz-bar">
        <i style={{ width: `${(i / QUESTIONS.length) * 100}%` }} />
      </div>
      <h2>{q}</h2>
      <div className="quiz-answers">
        {answers.map(([a, u]) => (
          <button key={a} onClick={() => pick(u)}>
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 2. timeline sorter
// the book timeline's events are already in story order; deal five of them and put them back in order
const POOL = timeline.events.map((e, i) => ({ ...e, order: i })).filter((e) => e.link?.slug && e.title.length < 80);
function deal(hard) {
  for (let tries = 0; tries < 50; tries++) {
    const lanes = hard ? null : 'earth-616';
    const pool = lanes ? POOL.filter((e) => e.lane === lanes) : POOL;
    const five = shuffle(pool).slice(0, 5);
    if (new Set(five.map((e) => e.date)).size === 5) return shuffle(five);
  }
  return shuffle(POOL).slice(0, 5);
}
function Sorter() {
  const [hard, setHard] = useState(false);
  const [cards, setCards] = useState(() => deal(false));
  const [checked, setChecked] = useState(false);
  const [streak, setStreak] = useState(() => stat('sorter-streak'));
  const move = (i, d) => {
    if (checked) return;
    const j = i + d;
    if (j < 0 || j >= cards.length) return;
    const c = [...cards];
    [c[i], c[j]] = [c[j], c[i]];
    setCards(c);
  };
  const right = [...cards].sort((a, b) => a.order - b.order);
  const correct = cards.filter((c, i) => c.id === right[i].id).length;
  const check = () => {
    setChecked(true);
    unlock('sorter');
    const perfect = cards.every((c, i) => c.id === right[i].id);
    const s = perfect ? bump('sorter-streak') : bump('sorter-streak', 0, 0);
    setStreak(s);
    if (perfect) unlock('sorter-perfect');
    if (s >= 5) unlock('sorter-5');
  };
  const again = (h = hard) => {
    setCards(deal(h));
    setChecked(false);
  };
  return (
    <div className="sorter">
      <p className="dim">
        Put these moments in the order they happen in the book, earliest at the top. Use the arrows to move them.
        {streak > 0 && <b className="streak"> 🔥 {streak} perfect in a row</b>}
      </p>
      <div className="sorter-mode">
        <button
          className={!hard ? 'on' : ''}
          onClick={() => {
            setHard(false);
            again(false);
          }}
        >
          Earth-616 only
        </button>
        <button
          className={hard ? 'on' : ''}
          onClick={() => {
            setHard(true);
            again(true);
          }}
        >
          Hard: the whole multiverse
        </button>
      </div>
      <ol className="sorter-list">
        {cards.map((c, i) => {
          const ok = checked && c.id === right[i].id;
          return (
            <li key={c.id} className={checked ? (ok ? 'ok' : 'no') : ''}>
              <span className="sorter-arrows">
                <button onClick={() => move(i, -1)} disabled={checked || i === 0} aria-label="Move up">
                  ▲
                </button>
                <button onClick={() => move(i, 1)} disabled={checked || i === cards.length - 1} aria-label="Move down">
                  ▼
                </button>
              </span>
              <span className="sorter-text">
                <b>{c.title}</b>
                {checked && (
                  <small>
                    {c.date} ·{' '}
                    <a href={href('read', c.link.slug) + (c.link.p ? '?p=' + c.link.p : '')}>
                      {bySlug[c.link.slug] ? label(bySlug[c.link.slug]) : 'read it'}
                    </a>
                  </small>
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {!checked ? (
        <button className="btn primary" onClick={check}>
          Check my order
        </button>
      ) : (
        <div className="sorter-done">
          <b>{correct === 5 ? 'Perfectly balanced! 5 out of 5.' : `${correct} out of 5 in the right place.`}</b>
          {correct < 5 && (
            <p className="dim">
              The right order: {right.map((r) => r.title).join(' → ')}
            </p>
          )}
          <button className="btn primary" onClick={() => again()}>
            Deal again
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 3. who is it?
const descOf = (e) => (Array.isArray(e.description) ? e.description.join(' ') : e.description || '');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PEOPLE = entries.filter((e) => e.cat === 'characters' && descOf(e).length > 50 && (e.total || 0) >= 4 && !e.universes.includes('rivals'));
function hide(e) {
  let t = descOf(e);
  const names = [e.name.replace(/\s*\(.*\)$/, ''), ...e.aliases, ...e.name.replace(/\s*\(.*\)$/, '').split(' ').filter((w) => w.length > 3)];
  for (const n of names.sort((a, b) => b.length - a.length)) if (n.length > 2) t = t.replace(new RegExp(`(?<![\\w])${esc(n)}(?![\\w])`, 'gi'), '▢▢▢');
  return t;
}
function round() {
  const e = PEOPLE[Math.floor(Math.random() * PEOPLE.length)];
  const others = shuffle(PEOPLE.filter((x) => x.id !== e.id && x.universes.some((u) => e.universes.includes(u)))).slice(0, 3);
  while (others.length < 3) others.push(PEOPLE[Math.floor(Math.random() * PEOPLE.length)]);
  return { e, clue: hide(e), options: shuffle([e, ...others]) };
}
function WhoIs() {
  const [r, setR] = useState(round);
  const [chosen, setChosen] = useState(null);
  const [streak, setStreak] = useState(() => stat('whois-streak'));
  const choose = (x) => {
    if (chosen) return;
    setChosen(x.id);
    unlock('whois');
    const s = x.id === r.e.id ? bump('whois-streak') : bump('whois-streak', 0, 0);
    setStreak(s);
    if (s >= 10) unlock('whois-10');
  };
  return (
    <div className="whois">
      <p className="dim">
        Who is this?
        {streak > 0 && <b className="streak"> 🔥 {streak} right in a row</b>}
      </p>
      <blockquote className="whois-clue">{r.clue}</blockquote>
      <div className="quiz-answers">
        {r.options.map((x) => (
          <button key={x.id} className={chosen ? (x.id === r.e.id ? 'right' : x.id === chosen ? 'wrong' : 'dim') : ''} onClick={() => choose(x)}>
            {x.name}
          </button>
        ))}
      </div>
      {chosen && (
        <div className="sorter-done">
          <b>{chosen === r.e.id ? 'Correct!' : `It was ${r.e.name}.`}</b>
          <a href={href('glossary', r.e.id)}>Read about {r.e.name} →</a>
          <button
            className="btn primary"
            onClick={() => {
              setR(round());
              setChosen(null);
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 4. variant of the day
const DAILY_POOL = entries.filter((e) => ['characters', 'objects', 'locations'].includes(e.cat) && (e.life?.length || 0) >= 3 && (Array.isArray(e.description) ? e.description.join('') : e.description));
export function dailyEntry(d = new Date()) {
  const key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  let h = key;
  for (let i = 0; i < 5; i++) h = (h * 2654435761) % 4294967296;
  return DAILY_POOL[h % DAILY_POOL.length];
}
export function Daily({ compact = false }) {
  const e = useMemo(() => dailyEntry(), []);
  useEffect(() => {
    if (!compact) unlock('daily');
  }, [compact]);
  if (!e) return null;
  const u = e.universes[0] || 'earth-616';
  return (
    <div className={`daily ${compact ? 'compact' : ''}`} style={themeVars(u)}>
      <div className="daily-head">
        <Emblem entry={e} universe={u} size={compact ? 'md' : 'lg'} />
        <div>
          <p className="dim">Variant of the day · {new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</p>
          <h2>
            <a href={href('glossary', e.id)} onClick={() => unlock('daily')}>
              {e.name}
            </a>
          </h2>
          <p>{Array.isArray(e.description) ? e.description.join(' ') : e.description}</p>
        </div>
      </div>
      {!compact && (
        <ol className="life-list">
          {e.life.slice(0, 6).map((l, i) => (
            <li key={i}>
              <span className="life-where">{bySlug[l.slug] ? label(bySlug[l.slug]) : ''}</span>
              <a href={href('read', l.slug) + '?p=' + l.p}>{l.text}</a>
            </li>
          ))}
        </ol>
      )}
      <a className="daily-more" href={href('glossary', e.id)} onClick={() => unlock('daily')}>
        {compact ? 'Meet today’s variant →' : `Everything about ${e.name} →`}
      </a>
    </div>
  );
}
