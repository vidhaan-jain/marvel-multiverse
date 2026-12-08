import { useState } from 'react';
import SiteHeader, { Gem } from '../components/SiteHeader.jsx';
import stones from '../data/stones.json';
import { bySlug, label } from '../lib/book.js';
import { href } from '../lib/router.js';
import { unlock } from '../lib/fun.js';

// REALITY: the dimensions that are not anywhere in space, and the What If realities that split off the main story.
const { dimensions, realities } = stones.reality;
// the question under a What If, unless it only repeats the title; then its first line
const words = (t) => new Set(t.toLowerCase().match(/[a-z]+/g) || []);
const subline = (r) => {
  if (!r.q) return r.opening;
  const a = words(r.q);
  const b = words(r.title);
  const same = [...a].filter((w) => b.has(w)).length / a.size;
  return same > 0.7 ? r.opening : r.q;
};

function Portal({ d, open, onOpen }) {
  return (
    <article className={`rl-dim ${open ? 'open' : ''}`} style={{ '--c': d.colour }}>
      <button className="rl-portal" onClick={onOpen} aria-expanded={open} aria-label={`Step into ${d.name}`}>
        <span className="rl-ring r1" />
        <span className="rl-ring r2" />
        <span className="rl-ring r3" />
        <span className="rl-core" />
      </button>
      <div className="rl-body">
        <p className="rl-kind">{d.kind}</p>
        <h2>{d.name}</h2>
        <p>{d.text}</p>
        {open ? (
          <ol className="rl-events">
            {d.ev.map((e, i) => {
              const s = bySlug[e.slug];
              return (
                <li key={i}>
                  <a href={`#/read/${e.slug}${e.p ? '?p=' + e.p : ''}`}>
                    <b>{e.t}</b>
                    <span>{s ? `${label(s)} · ${s.title}` : ''}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        ) : (
          <button className="rl-step" onClick={onOpen}>
            Step in · {d.ev.length} {d.ev.length === 1 ? 'moment' : 'moments'}
          </button>
        )}
      </div>
    </article>
  );
}

function Dimensions() {
  const [open, setOpen] = useState(null);
  return (
    <div className="rl-dims">
      {dimensions.map((d) => (
        <Portal
          key={d.id}
          d={d}
          open={open === d.id}
          onOpen={() => {
            setOpen(open === d.id ? null : d.id);
            unlock('reality');
          }}
        />
      ))}
    </div>
  );
}

function WhatIfs() {
  const branching = realities.filter((r) => !r.watcher);
  const beyond = realities.filter((r) => r.watcher);
  // group by the chapter they split from
  const groups = [];
  for (const r of branching) {
    const ch = r.from || r.after;
    const g = groups.find((x) => x.ch === ch);
    g ? g.list.push(r) : groups.push({ ch, list: [r] });
  }
  groups.sort((a, b) => (bySlug[a.ch]?.number || 0) - (bySlug[b.ch]?.number || 0));
  return (
    <div className="rl-wi">
      <p className="rl-wi-intro">
        The red line is the main story. Every time a What If asks “what if this went the other way?”, a new reality cracks off it at that moment and goes its own way. {branching.length} realities split off here.
      </p>
      <div className="rl-spine">
        {groups.map(({ ch, list }) => {
          const c = bySlug[ch];
          return (
            <div key={ch} className="rl-branch">
              <a className="rl-node" href={href('read', ch)}>
                <span className="rl-dot" />
                <span className="rl-ch">
                  {c ? label(c) : ''}
                  <b>{c?.title}</b>
                </span>
              </a>
              <div className="rl-cracks">
                {list.map((r) => (
                  <a key={r.slug} className="rl-reality" href={href('read', r.slug)} onClick={() => unlock('reality')}>
                    <svg className="rl-crack" viewBox="0 0 80 20" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M0 10 L14 6 L22 13 L34 4 L44 12 L56 7 L66 12 L80 9" />
                    </svg>
                    <span className="rl-card">
                      <b>{r.title.replace(/^What If(\.\.\.|…)\s*/, 'What if ')}</b>
                      <em>{subline(r)}</em>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {beyond.length > 0 && (
        <section className="rl-beyond">
          <h2>Beyond every reality</h2>
          <p className="dim">The Watcher’s own stories, which happen outside all of the realities above.</p>
          <div className="rl-beyond-list">
            {beyond.map((r) => (
              <a key={r.slug} className="rl-card wide" href={href('read', r.slug)} onClick={() => unlock('reality')}>
                <b>{r.title.replace(/^What If(\.\.\.|…)\s*/, 'What if ')}</b>
                <em>{r.opening}</em>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function Reality({ view }) {
  const wi = view === 'whatifs';
  return (
    <div className="page reality-page">
      <SiteHeader active={wi ? 'reality-whatifs' : 'reality-dims'} />
      <main className="wide">
        <header className="page-head stone-head" style={{ '--stone': '#ff3b47' }}>
          <p className="stone-kicker">
            <Gem c="#ff3b47" size={16} /> The Reality Stone
          </p>
          <h1>{wi ? 'What If realities' : 'Dimensions'}</h1>
          <p>
            {wi
              ? 'Every What If story is its own reality, split off from the main story at one moment. Here is where each one breaks away.'
              : 'Places that are not anywhere in space: realms beneath the atoms, outside of time, inside a Stone or inside a mind. Step into one to see what happened there.'}
          </p>
        </header>
        {wi ? <WhatIfs /> : <Dimensions />}
      </main>
    </div>
  );
}
