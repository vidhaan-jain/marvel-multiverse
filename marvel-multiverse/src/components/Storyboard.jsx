import { useMemo, useState } from 'react';
import { SCENES_BY_TIME, SCENE_PAGES, sceneHref } from '../lib/sceneIndex.js';
import { uColour } from './ChapterWeb.jsx';
import { THEMES } from '../lib/themes.js';

// The Storyboard: the whole book as its pictures, in the order things happen.
// One shelf per era; every card is a scene with its universe's colour round the edge.
// Pick universes to see just their story. Click a card to read that scene.

const worldOf = (u) => (u === 'what-if' ? 'what-if' : u || 'outside');
const nameOf = (u) => (u === 'what-if' ? 'What If…?' : THEMES[u]?.name || u);
const col = (u) => (u === 'outside' ? '#6d6a78' : uColour(u));

export default function Storyboard({ query = '' }) {
  const [pick, setPick] = useState(() => new Set());
  const q = query.trim().toLowerCase();
  const worlds = useMemo(() => {
    const n = {};
    SCENES_BY_TIME.forEach((s) => (n[worldOf(s.universe)] = (n[worldOf(s.universe)] || 0) + 1));
    return Object.entries(n).sort((a, b) => b[1] - a[1]);
  }, []);
  const shown = SCENES_BY_TIME.filter(
    (s) => (!pick.size || pick.has(worldOf(s.universe))) && (!q || s.title.toLowerCase().includes(q) || s.story.toLowerCase().includes(q))
  );
  const shelves = SCENE_PAGES.map((p) => ({ name: p, list: shown.filter((s) => s.page === p) })).filter((x) => x.list.length);
  const toggle = (u) => {
    const n = new Set(pick);
    n.has(u) ? n.delete(u) : n.add(u);
    setPick(n);
  };
  return (
    <div className="storyboard">
      <div className="sb-bar">
        <div className="sb-eras">
          {shelves.map((s) => (
            <button key={s.name} onClick={() => document.getElementById('sb-' + s.name.replace(/\W+/g, '-'))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              {s.name}
            </button>
          ))}
        </div>
        <div className="sb-worlds">
          {worlds.map(([u, n]) => (
            <button key={u} className={pick.has(u) ? 'on' : ''} style={{ '--c': col(u) }} onClick={() => toggle(u)}>
              <i />
              {nameOf(u)} <small>{n}</small>
            </button>
          ))}
          {pick.size > 0 && (
            <button className="link" onClick={() => setPick(new Set())}>
              Show every world
            </button>
          )}
        </div>
      </div>
      <p className="sb-count dim">
        {shown.length === SCENES_BY_TIME.length ? `All ${shown.length.toLocaleString()} scenes, in the order they happen.` : `${shown.length} of ${SCENES_BY_TIME.length.toLocaleString()} scenes.`}
      </p>
      {shelves.map((sh) => (
        <section key={sh.name} className="sb-shelf" id={'sb-' + sh.name.replace(/\W+/g, '-')}>
          <h3>
            {sh.name} <small>{sh.list.length} scenes</small>
          </h3>
          <div className="sb-grid">
            {sh.list.map((s) => (
              <a key={s.id} className="sb-card" href={sceneHref(s)} style={{ '--c': col(worldOf(s.universe)) }} title={`${s.title} · ${s.story}`}>
                <span className="sb-pic">{s.src && <img src={s.src} alt={s.alt} loading="lazy" />}</span>
                <b>{s.title}</b>
                <small>
                  {s.type === 'chapter' ? `Ch. ${s.number} · ${nameOf(worldOf(s.universe))}` : s.story}
                </small>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
