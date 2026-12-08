import { useEffect, useLayoutEffect, useState } from 'react';
import { unlock } from '../lib/fun.js';

// A short guided tour of the site. It opens by itself the first time someone visits,
// and again whenever they press the "?" button in the header.

const KEY = 'mcu-site-tour';

const STEPS = [
  {
    icon: '👋',
    title: 'Welcome to MCU: A Retelling',
    body: 'The whole Marvel multiverse told as one book, in the order it happened. This quick tour shows you where everything is. It takes about a minute.',
  },
  {
    sel: 'read',
    icon: '📖',
    title: 'Read',
    body: 'All the chapters, in story order. The colour of each one tells you which universe it is set in. "Continue" on the Home page takes you back to where you stopped.',
  },
  {
    icon: '🔎',
    title: 'Inside a chapter',
    list: [
      ['♪ Song', 'a song that goes with the chapter, to play while you read'],
      ['A− A+', 'make the text smaller or bigger'],
      ['¶ Headings', 'shows headings between the scenes'],
      ['Underlined names', 'open a card about that character, place or object'],
      ['On the timeline', 'the panel beside the story shows where you are in time'],
      ['What if…?', 'questions at the end of a chapter, some leading to What If stories'],
    ],
  },
  { sel: 'read', icon: '🧵', title: 'More under Read', body: 'Read also holds the Loose ends still waiting for Doomsday, and the X-Men ’97 and Marvel Rivals side stories.' },
  { sel: 'glossary', icon: '📇', title: 'Glossary', body: 'Every character, object, place and team in the book, with which chapters they appear in. Teams show who joined and left over time.' },
  { icon: '💎', title: 'The six Stones', body: 'The rest of the site is arranged around the six Infinity Stones. Each one looks at the whole story from a different side. Visit all six for a special achievement.' },
  { sel: 'time', icon: '🟢', title: 'Time', body: 'When everything happened: Yggdrasil, the tree of every reality, and the book timeline, one lane per universe. Type a name like Loki in the 🧭 box to follow them through it.' },
  { sel: 'space', icon: '🔵', title: 'Space', body: 'Where everything happened: a map of Earth, a map of the cosmos, and Headquarters, where you can step inside Avengers Tower, the X-Mansion, Knowhere and more, and meet the people living there.' },
  { sel: 'reality', icon: '🔴', title: 'Reality', body: 'The other dimensions, like the Quantum Realm and the Dark Dimension, and every What If reality, shown where it splits from the main story.' },
  { sel: 'power', icon: '🟣', title: 'Power', body: 'The symbol on every character card is their power. Pick lightning, magic, armour or any other power to see everyone who has it.' },
  { sel: 'mind', icon: '🟡', title: 'Mind', body: 'The Web of Minds: who is family, friend, mentor, rival or enemy to whom, and the chapters they share.' },
  { sel: 'soul', icon: '🟠', title: 'Soul', body: 'Who They Became: walk a character’s path from who they were on their first page to who they became.' },
  { sel: 'play', icon: '🎮', title: 'Play', body: 'Games made from the book: find out which universe you are from, put events in order, guess the character, and a new variant every day.' },
  { sel: 'trophies', icon: '🏆', title: 'Achievements and cards', body: 'Reading unlocks trading cards for everyone in a chapter, and doing things around the site earns achievements.' },
  { sel: 'secret', icon: '🔮', title: 'Secret lines', body: 'The site has hidden Easter eggs. Press this button, type a famous word or line from the films (try "I am Groot"), and press Enter. The trophy page has a clue for each one.' },
  { sel: 'feedback', icon: '✉️', title: 'Feedback', body: 'Tell the writer what you think. It is anonymous.' },
  { sel: 'help', icon: '🧭', title: 'You are ready', body: 'Press this button any time to see the tour again. Enjoy the story.' },
];

export default function SiteTour() {
  const [step, setStep] = useState(-1);
  const [rect, setRect] = useState(null);

  // first visit: open by itself
  useEffect(() => {
    let seen = true;
    try {
      seen = localStorage.getItem(KEY) === 'done';
    } catch {}
    const t = !seen && setTimeout(() => setStep(0), 900);
    const open = () => setStep(0);
    window.addEventListener('open-tour', open);
    return () => {
      clearTimeout(t);
      window.removeEventListener('open-tour', open);
    };
  }, []);

  const s = STEPS[step];

  // find the header item this step points at
  useLayoutEffect(() => {
    if (!s?.sel) return setRect(null);
    const el = document.querySelector(`[data-tour="${s.sel}"]`);
    if (!el) return setRect(null);
    el.scrollIntoView({ block: 'nearest', inline: 'center' });
    const measure = () => setRect(el.getBoundingClientRect());
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = (finished) => {
    try {
      localStorage.setItem(KEY, 'done');
    } catch {}
    if (finished) unlock('tour');
    setStep(-1);
  };

  useEffect(() => {
    if (step < 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close(false);
      if (e.key === 'ArrowRight') setStep((n) => Math.min(STEPS.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setStep((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!s) return null;
  const last = step === STEPS.length - 1;

  // place the card under the highlighted item, kept on screen
  const W = Math.min(360, window.innerWidth - 24);
  let style = {};
  if (rect) {
    const left = Math.max(12, Math.min(window.innerWidth - W - 12, rect.left + rect.width / 2 - W / 2));
    const below = rect.top < window.innerHeight / 2;
    style = below ? { left, top: rect.bottom + 16, width: W } : { left, bottom: window.innerHeight - rect.top + 16, width: W };
    style.below = below;
  }

  return (
    <div className="stour" role="dialog" aria-modal="true" aria-label="How to use this site">
      {rect ? (
        <>
          <div className="stour-block" />
          <div className="stour-hole" style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12 }} />
        </>
      ) : (
        <div className="stour-dim" onClick={() => close(false)} />
      )}
      <div className={`stour-card ${rect ? 'pinned' : 'center'} ${rect && !style.below ? 'above' : ''}`} style={{ ...style, below: undefined }}>
        {rect && <span className="stour-arrow" style={{ left: rect.left + rect.width / 2 - (style.left || 0) - 8 }} />}
        <div className="stour-icon">{s.icon}</div>
        <h3>{s.title}</h3>
        {s.body && <p>{s.body}</p>}
        {s.list && (
          <dl className="stour-list">
            {s.list.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="stour-foot">
          <span className="stour-dots">
            {STEPS.map((_, i) => (
              <i key={i} className={i === step ? 'on' : ''} onClick={() => setStep(i)} />
            ))}
          </span>
          <span className="stour-btns">
            {step === 0 ? (
              <button className="stour-ghost" onClick={() => close(false)}>
                Skip
              </button>
            ) : (
              <button className="stour-ghost" onClick={() => setStep(step - 1)}>
                Back
              </button>
            )}
            <button className="stour-go" onClick={() => (last ? close(true) : setStep(step + 1))}>
              {step === 0 ? 'Show me' : last ? 'Done' : 'Next'}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
