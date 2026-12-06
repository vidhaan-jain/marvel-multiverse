import { useEffect, useRef, useState } from 'react';
import { foundEgg } from '../lib/fun.js';
import { bySlug } from '../lib/book.js';

// Secret words: type one anywhere on the site (not inside a search box) and something happens.
export const EGGS = [
  { id: 'dormammu', say: "Dormammu, I've come to bargain", words: ['dormammu', 'ivecometobargain'], hint: 'A sorcerer comes to bargain' },
  { id: 'snap', say: "Snap", words: ['snap'], hint: 'Half of everything' },
  { id: 'chimichanga', say: "Chimichanga", words: ['chimichanga', 'chimichangas'], hint: "Wade's favourite food" },
  { id: 'groot', say: "I am Groot", words: ['iamgroot'], hint: 'Three words, one vocabulary' },
  { id: 'luis', say: "Luis / Check it out", words: ['luis', 'checkitout'], hint: "Scott's friend tells a story" },
  { id: 'allday', say: "I can do this all day", words: ['icandothisallday'], hint: 'A kid from Brooklyn' },
  { id: 'ironman', say: "I am Iron Man", words: ['iamironman'], hint: 'The last words of a genius' },
  { id: 'inevitable', say: "I am inevitable", words: ['iaminevitable'], hint: 'A Titan snaps… or tries to' },
  { id: 'assemble', say: "Avengers assemble", words: ['avengersassemble'], hint: 'A captain calls everyone' },
  { id: 'wakanda', say: "Wakanda forever", words: ['wakandaforever'], hint: 'A salute from a hidden kingdom' },
  { id: 'smash', say: "Hulk smash", words: ['hulksmash', 'smash'], hint: 'A big green opinion' },
  { id: '3000', say: "I love you 3000", words: ['iloveyou3000', 'loveyou3000'], hint: 'A daughter’s goodnight' },
  { id: 'excelsior', say: "Excelsior", words: ['excelsior'], hint: 'A man who was in everything' },
];

const RANTS = [
  'Hey! Eyes up here. This is MY header now.',
  'Did you just type “chimichanga”? Bless you. Literally the best word.',
  'Vidhaan put me in a book. A BOOK. Do you know how hard it is to break the fourth wall on paper?',
  'Fun fact: this website has a timeline. I hate timelines.',
  'Maximum effort! …on reading. Go read a chapter.',
];

// Luis tells the story: a chapter, retold the way Luis tells everything
function luisTell(slug) {
  const s = bySlug[slug] || bySlug['chapter-52-endgame'] || Object.values(bySlug)[0];
  const paras = s.sections.flatMap((sec) => sec.blocks.filter((b) => b.text && b.t !== 'img').map((b) => b.text));
  const picks = [];
  const n = Math.min(6, paras.length);
  for (let i = 0; i < n; i++) {
    const p = paras[Math.floor((i * paras.length) / n)];
    const first = (p.match(/[^.!?]+[.!?]/) || [p])[0].trim().replace(/[*_]/g, '');
    if (first.length > 20) picks.push(first.replace(/\.$/, ''));
  }
  const COMMON = /^(The|A|An|He|She|It|They|We|In|On|At|When|Then|But|And|So|Now|There|This|That|His|Her|Their|After|Before|For|Years|One|Two|Three|Every|Somewhere|Far|Inside|Outside|Back|Later|Soon)\b/;
  const low = (t) => (COMMON.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);
  const glue = ['So check it out. I was talking to my cousin, right, and she knows a guy who read this thing called', 'And he goes,', 'And I was like, whoa, whoa, whoa. Then', 'So then my abuela, who knows everybody, tells me', 'And I’m like, hold up, hold up.', 'Then outta nowhere,', 'And that’s when I knew,'];
  let out = `${glue[0]} “${s.title}”. ${glue[1]} “${picks[0] || 'it was a whole thing'}.”`;
  picks.slice(1).forEach((p, i) => {
    out += ` ${glue[2 + (i % 5)]} ${low(p)}.`;
  });
  out += ' And that’s the whole thing, man. You gotta read it. It’s beautiful, it’s tragic, it’s… you know.';
  return { title: s.title, text: out };
}

export default function EasterEggs() {
  const buf = useRef('');
  const [show, setShow] = useState(null); // { id, ... }
  useEffect(() => {
    const onKey = (ev) => {
      if (/input|select|textarea/i.test(document.activeElement?.tagName || '') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = (ev.key || '').toLowerCase();
      if (!/^[a-z0-9]$/.test(k)) return;
      buf.current = (buf.current + k).slice(-24);
      for (const egg of EGGS)
        if (egg.words.some((w) => buf.current.endsWith(w))) {
          buf.current = '';
          trigger(egg.id);
          break;
        }
    };
    // a line typed into the 🔮 box
    const onTry = (ev) => {
      const said = (ev.detail?.text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const egg = said.length > 2 && EGGS.find((g) => g.words.some((w) => said === w || (w.length > 5 && said.includes(w))));
      ev.detail?.reply?.(egg ? egg.id : null);
      if (egg) trigger(egg.id);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('try-egg', onTry);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('try-egg', onTry);
    };
  }, []);

  const done = (ms) => setTimeout(() => setShow(null), ms);
  function trigger(id) {
    foundEgg(id, EGGS.length);
    const root = document.documentElement;
    if (id === 'snap') {
      const els = [...document.querySelectorAll('main a, main p, main h2, main h3, main li, main img, main button, .rift-label, .tree .dots circle, .tree .ln')].filter((el) => !el.closest('.egg') && Math.random() < 0.5);
      els.forEach((el, i) => {
        el.style.animationDelay = (i % 30) * 0.06 + 's';
        el.classList.add('snap-dust');
      });
      setShow({ id, text: 'Perfectly balanced. As all things should be.' });
      setTimeout(() => els.forEach((el) => el.classList.remove('snap-dust')), 7000);
      return done(7000);
    }
    if (id === 'groot') {
      const els = [...document.querySelectorAll('h1, h2, h3, .cast-item span, .site-nav a, .res-text, .thread-title')];
      const old = els.map((el) => el.textContent);
      els.forEach((el) => (el.textContent = 'I am Groot'));
      setShow({ id, text: 'I am Groot. (Everything will go back to normal in a moment.)' });
      setTimeout(() => els.forEach((el, i) => (el.textContent = old[i])), 15000);
      return done(5000);
    }
    if (id === 'dormammu') {
      let n = 0;
      root.classList.add('egg-loop');
      const loop = () => {
        window.scrollTo({ top: 0, behavior: 'auto' });
        setTimeout(() => window.scrollTo({ top: document.body.scrollHeight / 3, behavior: 'smooth' }), 120);
        if (++n < 4) setTimeout(loop, 1300);
        else setTimeout(() => root.classList.remove('egg-loop'), 1300);
      };
      loop();
      setShow({ id, text: 'Dormammu, I’ve come to bargain.' });
      return done(5600);
    }
    if (id === 'smash') {
      root.classList.add('egg-smash');
      setTimeout(() => root.classList.remove('egg-smash'), 1600);
      setShow({ id, text: 'HULK SMASH!' });
      return done(2600);
    }
    if (id === 'ironman') {
      root.classList.add('egg-ironman');
      setTimeout(() => root.classList.remove('egg-ironman'), 9000);
      setShow({ id, text: 'I am… Iron Man.' });
      return done(6000);
    }
    if (id === 'luis') {
      const slug = (window.location.hash.match(/#\/read\/([^?]+)/) || [])[1];
      setShow({ id, ...luisTell(slug) });
      return;
    }
    if (id === 'chimichanga') {
      setShow({ id, text: RANTS[Math.floor(Math.random() * RANTS.length)] });
      return done(7000);
    }
    const LINES = {
      allday: 'I can do this all day.',
      inevitable: 'I am… inevitable. (Nothing happened. Someone took the stones.)',
      assemble: 'Avengers… assemble.',
      wakanda: 'Wakanda Forever!',
      3000: 'I love you 3000.',
      excelsior: 'Excelsior! ’Nuff said.',
    };
    setShow({ id, text: LINES[id] });
    return done(id === 'allday' ? 4200 : 4500);
  }

  if (!show) return null;
  if (show.id === 'luis')
    return (
      <div className="egg-modal" onClick={() => setShow(null)}>
        <div className="egg-luis" onClick={(e) => e.stopPropagation()}>
          <p className="egg-kicker">Luis tells it · {show.title}</p>
          <p>{show.text}</p>
          <button onClick={() => setShow(null)}>OK, OK, I get it</button>
        </div>
      </div>
    );
  return (
    <div className={`egg egg-${show.id}`} aria-live="polite">
      {show.id === 'allday' && <span className="egg-shield" />}
      {show.id === '3000' && Array.from({ length: 24 }, (_, i) => <span key={i} className="egg-heart" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.25}s` }}>♥</span>)}
      {show.id === 'assemble' && Array.from({ length: 12 }, (_, i) => <span key={i} className="egg-a" style={{ '--a': `${i * 30}deg` }}>A</span>)}
      {show.id === 'chimichanga' && <span className="egg-dp" />}
      <p className="egg-line">{show.text}</p>
    </div>
  );
}
