import { useEffect, useState } from 'react';
import SiteHeader, { Gem } from '../components/SiteHeader.jsx';
import { Prop, Person, Shell } from '../components/HQArt.jsx';
import stones from '../data/stones.json';
import { bySlug, label } from '../lib/book.js';
import { href, go } from '../lib/router.js';
import { unlock } from '../lib/fun.js';

// HEADQUARTERS: step inside the team buildings. Click a room to see what happened there; click a person and they talk.
export const HQS = stones.hq;

export function Building({ b, small = false, pick, setPick, talk, setTalk }) {
  return (
    <svg className={`hq-svg ${small ? 'small' : ''}`} viewBox="0 0 1200 800" role="img" aria-label={`Inside ${b.name}`}>
      <defs>
        <linearGradient id={`sky-${b.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b.sky[0]} />
          <stop offset="1" stopColor={b.sky[1]} />
        </linearGradient>
        <linearGradient id="hq-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".25" />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill={`url(#sky-${b.id})`} />
      <Shell b={b} />
      {b.rooms.map((r) => (
        <g key={r.id} className={`hq-room ${pick === r.id ? 'on' : ''} ${r.outdoor ? 'out' : ''}`}>
          {!r.outdoor && (
            <>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={r.wall} />
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#hq-light)" />
              <rect x={r.x} y={r.y + r.h - 8} width={r.w} height="8" fill="rgba(0,0,0,.35)" />
            </>
          )}
          {r.props.map(([type, fx, s], i) => (
            <Prop key={i} type={type} x={r.x + fx * r.w} y={r.y + r.h - 8} s={s || 1} w={r.w} />
          ))}
          {!small && (
            <text x={r.x + 10} y={r.y + 18} className="hq-label">
              {r.name}
            </text>
          )}
        </g>
      ))}
      {!small &&
        b.rooms.map((r) => (
          <rect
            key={'hit' + r.id}
            className={`hq-hit ${pick === r.id ? 'on' : ''}`}
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            onClick={() => {
              setPick(pick === r.id ? null : r.id);
              setTalk(null);
            }}
          />
        ))}
      {b.people.map((p, i) => {
        const r = b.rooms.find((x) => x.id === p.room);
        return (
          <Person
            key={p.id}
            p={p}
            x={r.x + p.fx * r.w}
            y={r.y + r.h - 8}
            delay={i * 0.37}
            on={talk === p.id}
            onClick={
              small
                ? undefined
                : (e) => {
                    e.stopPropagation();
                    setTalk(talk === p.id ? null : p.id);
                    unlock('space');
                  }
            }
          />
        );
      })}
    </svg>
  );
}

function Inside({ b }) {
  const [pick, setPick] = useState(null);
  const [talk, setTalk] = useState(null);
  useEffect(() => {
    setPick(null);
    setTalk(null);
  }, [b.id]);
  const room = b.rooms.find((r) => r.id === pick);
  const speaker = b.people.find((p) => p.id === talk);
  const spot = speaker && (() => {
    const r = b.rooms.find((x) => x.id === speaker.room);
    return [r.x + speaker.fx * r.w, r.y + r.h - 8 - 78];
  })();

  return (
    <div className="hq-layout">
      <div className="hq-stage">
        <Building b={b} pick={pick} setPick={setPick} talk={talk} setTalk={setTalk} />
        {speaker && (
          <div className={`hq-bubble ${spot[0] > 860 ? 'left' : ''}`} style={{ left: `${(spot[0] / 1200) * 100}%`, top: `${(spot[1] / 800) * 100}%` }}>
            <b>{speaker.name.replace(/\s*\(.*\)$/, '')}</b>
            <span>{speaker.line}</span>
            <a href={href('glossary', speaker.id)}>Who is this? →</a>
          </div>
        )}
        <p className="hq-hint">Click a room to look around. Click someone to say hello.</p>
      </div>
      <aside className="hq-panel">
        {room ? (
          <>
            <button className="sp-close" onClick={() => setPick(null)} aria-label="Close">
              ×
            </button>
            <p className="hq-kicker">{b.name}</p>
            <h2>{room.name}</h2>
            <p>{room.text}</p>
            {b.people.some((p) => p.room === room.id) && (
              <p className="hq-who">
                Here now:{' '}
                {b.people
                  .filter((p) => p.room === room.id)
                  .map((p, i, a) => (
                    <span key={p.id}>
                      <button onClick={() => setTalk(p.id)}>{p.name.replace(/\s*\(.*\)$/, '')}</button>
                      {i < a.length - 1 ? ', ' : ''}
                    </span>
                  ))}
              </p>
            )}
            {room.ev.length > 0 && (
              <ol className="sp-events">
                {room.ev.map((e, i) => {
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
            )}
          </>
        ) : (
          <>
            <p className="hq-kicker">{b.where}</p>
            <h2>{b.name}</h2>
            <p>{b.blurb}</p>
            <ul className="hq-rooms">
              {b.rooms.map((r) => (
                <li key={r.id}>
                  <button onClick={() => setPick(r.id)}>
                    {r.name} {r.ev.length > 0 && <small>{r.ev.length}</small>}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="hq-others">
          {HQS.filter((x) => x.id !== b.id).map((x) => (
            <a key={x.id} href={href('space', 'hq') + '?b=' + x.id}>
              {x.name}
            </a>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default function Headquarters({ query }) {
  const b = HQS.find((x) => x.id === query.b);
  return (
    <div className="page space-page hq-page">
      <SiteHeader active="space-hq" />
      <main className="wide-xl">
        <header className="page-head stone-head slim" style={{ '--stone': '#3d8bff' }}>
          <p className="stone-kicker">
            <Gem c="#3d8bff" size={16} /> The Space Stone
          </p>
          <h1>{b ? b.name : 'Headquarters'}</h1>
          {!b && <p>Step inside the buildings where the teams lived and worked. Every room shows what happened there in the book, and the people inside have something to say.</p>}
          {b && (
            <p>
              <a href={href('space', 'hq')}>← All headquarters</a>
            </p>
          )}
        </header>
        {b ? (
          <Inside b={b} />
        ) : (
          <div className="hq-grid">
            {HQS.map((x) => (
              <a key={x.id} className="hq-card" href={href('space', 'hq') + '?b=' + x.id} onClick={() => unlock('space')}>
                <Building b={x} small />
                <span className="hq-card-text">
                  <b>{x.name}</b>
                  <small>{x.where}</small>
                </span>
              </a>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

// "Step inside" buttons for a map place
export function StepInside({ place }) {
  const list = HQS.filter((b) => b.place === place);
  if (!list.length) return null;
  return (
    <div className="hq-step">
      {list.map((b) => (
        <button key={b.id} onClick={() => go(href('space', 'hq') + '?b=' + b.id)}>
          🏢 Step inside {b.name} →
        </button>
      ))}
    </div>
  );
}
