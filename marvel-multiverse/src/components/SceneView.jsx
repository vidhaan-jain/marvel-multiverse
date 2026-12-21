import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import UniversePill from './UniversePill.jsx';
import ChapterWeb, { uColour } from './ChapterWeb.jsx';
import { THEMES } from '../lib/themes.js';
import { themeVars } from '../lib/themes.js';
import { parseLayout } from '../lib/figure.js';
import sceneImages from '../../content/scene-images.json';
// scenes.css is loaded with the light/dark theme in src/lib/colourMode.js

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

export default function SceneView({ story, sections, headAt, keep, keepKey, blockEl, talkRuns, register, onOpen, head, web = false }) {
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

  // the round picture of a scene: from the manifest, else a narrow picture in the scene
  const orbOf = (s) => {
    const fromList = manifest.find((m) => !m.big && ((m.start && m.start === s.key) || (m.scene && s.title && m.scene.toLowerCase() === s.title.toLowerCase())));
    const narrow = s.items.find((x) => x.b.t === 'img' && !isBig(x.b));
    return fromList ? { src: fromList.src, alt: fromList.alt || s.title } : narrow ? { src: narrow.b.src, alt: narrow.b.alt || '' } : null;
  };
  const orbs = useMemo(() => scenes.map(orbOf), // eslint-disable-next-line
    [scenes]);

  function renderScene(s, i, showSwitch, side) {
        const u = s.universe;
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
  }

  if (web) return <WebReader scenes={scenes} orbs={orbs} slug={slug} head={head} renderScene={renderScene} register={register} />;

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
        return renderScene(s, i, showSwitch, side);
      })}
    </div>
  );
}

// ---------- the "Web" way of reading: a map of the chapter, one scene at a time, and doors ----------
const trailKey = (slug) => 'mcu-web-trail:' + slug;
const uName = (u) => THEMES[u]?.name || 'Outside the multiverse';

function WebReader({ scenes, orbs, slug, head, renderScene, register }) {
  const [cur, setCur] = useState(() => {
    const n = Number(new URLSearchParams(window.location.hash.split('?')[1] || '').get('scene'));
    return n > 0 && n <= scenes.length ? n - 1 : 0;
  });
  const [visited, setVisited] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(trailKey(slug)) || '[]'));
    } catch {
      return new Set();
    }
  });
  const panelRef = useRef(null);
  useEffect(() => {
    setVisited((v) => {
      if (v.has(cur)) return v;
      const n = new Set(v).add(cur);
      try {
        localStorage.setItem(trailKey(slug), JSON.stringify([...n]));
      } catch {}
      return n;
    });
  }, [cur, slug]);

  const go = (i) => {
    setCur(i);
    const el = panelRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const s = scenes[cur];
  const u = s.universe;
  // the doors at the end of a scene
  const doors = [];
  const add = (i, label, note) => {
    if (i == null || i < 0 || i >= scenes.length || i === cur || doors.some((d) => d.i === i)) return;
    doors.push({ i, label, note });
  };
  const nextSame = scenes.findIndex((x, i) => i > cur && x.universe === u);
  add(nextSame, 'Stay in ' + uName(u), 'Carry on here');
  if (cur + 1 < scenes.length && scenes[cur + 1].universe !== u) add(cur + 1, 'Meanwhile, in ' + uName(scenes[cur + 1].universe), 'Where the book goes next');
  const others = [...new Set(scenes.map((x) => x.universe))].filter((x) => x !== u);
  others.forEach((o) => {
    const unread = scenes.findIndex((x, i) => x.universe === o && !visited.has(i));
    const first = unread >= 0 ? unread : scenes.findIndex((x) => x.universe === o);
    add(first, 'Cross to ' + uName(o), unread >= 0 ? 'A scene you have not read yet' : 'Read it again');
  });
  if (!doors.length && cur + 1 < scenes.length) add(cur + 1, 'Next scene', '');
  const left = scenes.length - visited.size;

  return (
    <div className="web-read">
      <section className="scene-top ucard" style={themeVars(scenes[0]?.universe || 'outside')} data-universe={scenes[0]?.universe || 'intro'} ref={(el) => register(0, el)}>
        {head}
      </section>
      <div className="web-grid">
        <aside className="web-map">
          <p className="web-hint">
            {others.length ? `${others.length + 1} worlds, ${scenes.length} scenes. Start anywhere: click a scene.` : `${scenes.length} scenes. Start anywhere: click a scene.`}
          </p>
          <ChapterWeb scenes={scenes} orbs={orbs} cur={cur} visited={visited} onPick={go} />
          <p className="web-trail">
            {left > 0 ? `You have read ${visited.size} of ${scenes.length} scenes. ${left} to go, in any order.` : 'You have read every scene in this chapter.'}
            {visited.size > 1 && (
              <button
                className="link"
                onClick={() => {
                  const n = new Set([cur]);
                  setVisited(n);
                  try {
                    localStorage.setItem(trailKey(slug), JSON.stringify([...n]));
                  } catch {}
                }}
              >
                Clear my trail
              </button>
            )}
          </p>
        </aside>
        <div className="web-panel" ref={panelRef}>
          <p className="web-where" style={{ '--u': uColour(u) }}>
            <span>{uName(u)}</span> · scene {cur + 1} of {scenes.length}
          </p>
          {renderScene(s, cur, false, 'right')}
          <div className="web-doors">
            <p className="web-doors-h">Where next?</p>
            <div className="web-door-row">
              {doors.slice(0, 3).map((d) => {
                const x = scenes[d.i];
                return (
                  <button key={d.i} className="web-door" style={{ '--u': uColour(x.universe) }} onClick={() => go(d.i)}>
                    {orbs[d.i] && <img src={orbs[d.i].src} alt="" loading="lazy" />}
                    <small>{uName(x.universe)}</small>
                    <b>{d.label} →</b>
                    <span>{x.title || `Scene ${d.i + 1}`}{d.note ? ' · ' + d.note : ''}</span>
                  </button>
                );
              })}
            </div>
            <p className="web-order">
              {cur > 0 && (
                <button className="link" onClick={() => go(cur - 1)}>
                  ← Previous in the book's order
                </button>
              )}
              {cur + 1 < scenes.length && (
                <button className="link" onClick={() => go(cur + 1)}>
                  Next in the book's order →
                </button>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
