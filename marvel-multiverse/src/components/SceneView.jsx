import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import UniversePill from './UniversePill.jsx';
import { themeVars } from '../lib/themes.js';
import { parseLayout } from '../lib/figure.js';
import sceneImages from '../../content/scene-images.json';
import '../scenes.css';

// The "scenes" way of reading a chapter.
// A chapter is cut into scenes at its subheadings. Each scene gets its heading, the story in a card,
// and a round picture beside it (alternating left and right). A full-width picture sits wherever
// something big happens.
//
// Pictures come from content/scene-images.json:
//   "chapter-01-before-time": [
//     { "scene": "Nothing at All", "src": "images/scenes/ch01-void.jpg" },              round picture for that scene
//     { "start": "0-6", "src": "images/scenes/ch01-stones.svg" },                      round picture for the scene that starts at paragraph 0-6 (scenes without a heading)
//     { "scene": "Ego", "src": "images/scenes/ch01-planet.jpg", "big": true },          full-width, after the scene
//     { "at": "0-4", "src": "images/scenes/ch01-bang.jpg", "big": true }                full-width, after paragraph 0-4
//   ]
// Any picture already in the chapter that is wide becomes a full-width picture; a narrow one becomes
// the round picture of its scene. A scene with no picture gets a numbered medallion instead.

const MAX_PARAS = 6; // a long stretch without a heading is split so that cards stay readable

function isBig(b) {
  return parseLayout(b.layout).w >= 60;
}

export function buildScenes(story, sections, headAt, keep) {
  const scenes = [];
  let cur = null;
  let paras = 0;
  const start = (title, u, si, bi) => {
    cur = { title, universe: u, items: [], key: `${si}-${bi}` };
    scenes.push(cur);
    paras = 0;
  };
  sections.forEach((sec, si) => {
    if (!keep(sec)) return;
    sec.blocks.forEach((b, bi) => {
      const h = headAt[`${si}-${bi}`];
      if (!cur || h || (bi === 0 && sec.universe !== cur.universe) || (paras >= MAX_PARAS && b.t === 'p' && !h)) {
        start(h || null, sec.universe, si, bi);
      }
      cur.items.push({ si, bi, b });
      if (b.t !== 'img') paras++;
    });
  });
  return scenes;
}

function Medallion({ n, title }) {
  return (
    <span className="orb-medal" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" className="m-ring" />
        <circle cx="50" cy="50" r="38" className="m-ring2" />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <circle key={i} cx={50 + Math.cos(a) * 42} cy={50 + Math.sin(a) * 42} r={i % 6 === 0 ? 1.8 : 0.9} className="m-dot" />;
        })}
      </svg>
      <small>Scene</small>
      <b>{n}</b>
    </span>
  );
}

export default function SceneView({ story, sections, headAt, keep, keepKey, blockEl, talkRuns, register, onOpen, head }) {
  const slug = story.slug;
  const scenes = useMemo(() => buildScenes(story, sections, headAt, keep), // eslint-disable-next-line
    [story, sections, keepKey]);
  const manifest = sceneImages[slug] || [];
  const rootRef = useRef(null);
  const [active, setActive] = useState(0);

  // cards slide in as they reach the screen
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = root.querySelectorAll('.scene, .scene-big');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            const n = Number(e.target.dataset.n);
            if (!Number.isNaN(n)) setActive(n);
          }
        });
      },
      { rootMargin: '0px 0px -35% 0px', threshold: 0.05 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [scenes]);

  const jump = (i) => {
    const el = rootRef.current?.querySelector(`.scene[data-n="${i}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  let lastU = null;
  let count = 0;
  return (
    <div className="scenes" ref={rootRef}>
      <section className="scene-top ucard" style={themeVars(scenes[0]?.universe || 'outside')} data-universe={scenes[0]?.universe || 'intro'} ref={(el) => register(0, el)}>
        {head}
      </section>

      {scenes.length > 2 && (
        <nav className="scene-rail" aria-label="Scenes in this chapter">
          {scenes.map((s, i) => (
            <button key={s.key} className={i === active ? 'on' : ''} onClick={() => jump(i)} title={s.title || `Scene ${i + 1}`}>
              <span>{s.title || `Scene ${i + 1}`}</span>
            </button>
          ))}
        </nav>
      )}

      {scenes.map((s, i) => {
        const u = s.universe;
        const showSwitch = i > 0 && u && u !== lastU;
        lastU = u;
        const side = count++ % 2 === 0 ? 'right' : 'left';
        // the round picture: from the manifest, else a narrow picture in the scene
        const fromList = manifest.find((m) => !m.big && ((m.start && m.start === s.key) || (m.scene && s.title && m.scene.toLowerCase() === s.title.toLowerCase())));
        const narrow = s.items.find((x) => x.b.t === 'img' && !isBig(x.b));
        const orb = fromList ? { src: fromList.src, alt: fromList.alt || s.title } : narrow ? { src: narrow.b.src, alt: narrow.b.alt || '' } : null;
        // split the scene's blocks into text runs and full-width pictures
        const parts = [];
        let run = [];
        const flush = () => {
          if (run.length) parts.push({ text: run });
          run = [];
        };
        s.items.forEach((x) => {
          if (x.b.t === 'img') {
            if (narrow && x === narrow) return;
            flush();
            parts.push({ big: { src: x.b.src, alt: x.b.alt || '', caption: x.b.caption }, key: `${x.si}-${x.bi}` });
            return;
          }
          run.push(x);
          const extra = manifest.filter((m) => m.big && m.at === `${x.si}-${x.bi}`);
          if (extra.length) {
            flush();
            extra.forEach((m, j) => parts.push({ big: m, key: `m-${x.si}-${x.bi}-${j}` }));
          }
        });
        flush();
        manifest
          .filter((m) => m.big && m.scene && s.title && m.scene.toLowerCase() === s.title.toLowerCase())
          .forEach((m, j) => parts.push({ big: m, key: `ms-${i}-${j}` }));

        let firstText = true;
        return (
          <Fragment key={s.key}>
            <section className={`scene ${side}`} data-n={i} data-universe={u || 'intro'} style={u ? themeVars(u) : undefined} ref={(el) => register(i + 1, el)}>
              {showSwitch && (
                <p className="scene-switch">
                  <span>Meanwhile, in</span> <UniversePill id={u} />
                </p>
              )}
              {s.title && (
                <h2 className="scene-h">
                  <span className="scene-no">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </h2>
              )}
              {parts.map((p, pi) => {
                if (p.big)
                  return (
                    <figure className="scene-big" key={p.key} onClick={() => onOpen({ src: p.big.src, alt: p.big.alt || '' })}>
                      <img src={p.big.src} alt={p.big.alt || ''} loading="lazy" />
                      {p.big.caption && <figcaption>{p.big.caption}</figcaption>}
                    </figure>
                  );
                const withOrb = firstText;
                firstText = false;
                const runs = talkRuns(p.text.map((x) => x.b));
                return (
                  <div className={`scene-row ${withOrb ? 'has-orb' : ''}`} key={'t' + pi}>
                    <div className="scene-card">
                      {runs.map((r) =>
                        r.say ? (
                          <div className="talk" key={'talk-' + r.idx[0]}>
                            {r.idx.map((k) => blockEl(p.text[k].si, p.text[k].bi))}
                          </div>
                        ) : (
                          r.idx.map((k) => blockEl(p.text[k].si, p.text[k].bi))
                        )
                      )}
                    </div>
                    {withOrb && (
                      <button
                        className={`scene-orb ${orb ? '' : 'medal'}`}
                        onClick={() => (orb ? onOpen(orb) : jump(Math.min(scenes.length - 1, i + 1)))}
                        aria-label={orb ? 'Open the picture' : 'Next scene'}
                        title={orb ? '' : 'Next scene'}
                      >
                        {orb ? <img src={orb.src} alt={orb.alt} loading="lazy" /> : <Medallion n={i + 1} title={s.title} />}
                      </button>
                    )}
                  </div>
                );
              })}
            </section>
          </Fragment>
        );
      })}
    </div>
  );
}
