import { useEffect, useMemo, useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import UniversePill from '../components/UniversePill.jsx';
import book, { stories, storiesInPart, partByNumber, label, searchBook, bySlug, storyPic, partPic, firstIn, inUniverse } from '../lib/book.js';
import { useArtMode } from '../lib/artMode.js';
import { THEMES, themeVars, UNIVERSE_ORDER } from '../lib/themes.js';
import { href } from '../lib/router.js';
import checklist from '../data/checklist.json';

// only on your own computer (npm run dev): the checklist events each coming chapter must include
const DEV = !!(import.meta.env && import.meta.env.DEV);

const teaserOf = (s) => {
  const ps = s.sections.flatMap((x) => x.blocks).filter((b) => b.t === 'p' && b.text.length > 60);
  const p = ps.find((b) => !/^Hello,? watcher/i.test(b.text)) || ps[0];
  if (!p) return '';
  return p.text.length > 190 ? p.text.slice(0, 190).replace(/\s+\S*$/, '') + '…' : p.text;
};

// A What If…? story: grows on hover and brings its poster into focus
function WhatIfRow({ s }) {
  const [mode] = useArtMode();
  const pic = storyPic(s, mode);
  return (
    <a className="wi-row" href={href('read', s.slug)}>
      {pic && <img className="wi-poster" src={pic} alt="" loading="lazy" />}
      <span className="wi-body">
        <span className="wi-kicker">What If…? · a story from the Watcher</span>
        <span className="wi-title">{s.title.replace(/^What If\.\.\.\s*/i, 'What If… ')}</span>
        <span className="wi-teaser">{teaserOf(s)}</span>
        <span className="wi-meta">{s.minutes} min read · Read it →</span>
      </span>
    </a>
  );
}

// The cover page of a Part, like the full-page part covers in the book
function PartCover({ saga, part, list }) {
  const [open, setOpen] = useState(false);
  const [mode] = useArtMode();
  const image = partPic(part, mode);
  const chapters = list.filter((s) => s.type === 'chapter').length;
  const whatIfs = list.filter((s) => s.type === 'what-if').length;
  const minutes = list.reduce((n, s) => n + s.minutes, 0);
  const label = `Part ${part.number}: ${part.title}`;
  if (!image)
    return (
      <h3 className="part-title">
        <span>{label}</span>
      </h3>
    );
  return (
    <div className={`part-cover ${open ? 'open' : ''}`} tabIndex={0} onClick={() => setOpen((o) => !o)} onKeyDown={(e) => e.key === 'Enter' && setOpen((o) => !o)}>
      <div className="pc-bg" style={{ backgroundImage: `url(${image})` }} />
      <h3 className="pc-strip-title">{label}</h3>
      <div className="pc-page">
        <img src={image} alt="" loading="lazy" />
        <span className="pc-page-title">
          Part {part.number}:<br />
          {part.title}
        </span>
      </div>
      <div className="pc-info">
        <p className="pc-kicker">
          {saga.title} · Part {part.number}
        </p>
        <h3>{part.title}</h3>
        <p>
          {chapters} chapters{whatIfs ? ` · ${whatIfs} What If…? ${whatIfs === 1 ? 'story' : 'stories'}` : ''} · about {Math.round(minutes / 6) * 6 || minutes} minutes
        </p>
        {list[0] && (
          <a className="btn primary" href={href('read', list[0].slug)} onClick={(e) => e.stopPropagation()}>
            Start Part {part.number} →
          </a>
        )}
      </div>
    </div>
  );
}

function StoryRow({ s }) {
  const [mode] = useArtMode();
  const pic = storyPic(s, mode);
  if (s.type === 'what-if') return <WhatIfRow s={s} />;
  const main = s.universes[0] || 'outside';
  return (
    <a className={`story-row ${s.type} ${pic ? 'has-thumb' : ''}`} href={href('read', s.slug)} style={themeVars(main)}>
      {pic && <img className="sr-thumb" src={pic} alt="" loading="lazy" />}
      <span className="sr-label">{label(s)}</span>
      <span className="sr-title">{s.title}</span>
      <span className="sr-meta">
        {s.time && <span className="sr-time">{s.time}</span>}
        <span className="sr-pills">
          {s.universes.filter((u) => u !== 'what-if').map((u) => (
            <i key={u} className="dot" style={{ background: THEMES[u]?.frame, borderColor: THEMES[u]?.border }} title={THEMES[u]?.name} />
          ))}
        </span>
        <span className="sr-min">{s.minutes} min</span>
      </span>
    </a>
  );
}

export default function Contents({ query }) {
  const [filter, setFilter] = useState(query.u || '');
  const [q, setQ] = useState(query.q || '');
  const results = useMemo(() => searchBook(q), [q]);

  useEffect(() => {
    if (query.part) document.getElementById('part-' + query.part)?.scrollIntoView({ block: 'start' });
  }, [query.part]);

  const visible = (s) => !filter || s.universes.some((u) => inUniverse(u, filter));
  const intro = bySlug.introduction;
  const totalWords = stories.reduce((n, s) => n + s.words, 0);

  return (
    <div className="page contents">
      <SiteHeader active="read" />
      <main className="wide">
        <header className="page-head">
          <h1>Contents</h1>
          <p>
            {stories.filter((s) => s.type === 'chapter').length} chapters · {stories.filter((s) => s.type === 'what-if').length} What
            If…? stories · {totalWords.toLocaleString()} words
          </p>
          <input
            className="search big"
            type="search"
            placeholder="Search the whole story: Thanos, vibranium, Ego…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </header>

        {q.trim().length >= 3 ? (
          <section className="results">
            <h2>
              {results.length === 60 ? '60+' : results.length} passages mention “{q.trim()}”
            </h2>
            {results.map((r, i) => (
              <a key={i} className="result" href={href('read', r.story.slug) + '?p=' + r.anchor} style={themeVars(r.universe || 'outside')}>
                <span className="res-where">
                  {label(r.story)} · {r.story.title}
                </span>
                <span className="res-text">
                  {r.before}
                  <mark>{r.match}</mark>
                  {r.after}
                </span>
              </a>
            ))}
            {results.length === 0 && <p className="dim">Nothing found. Try a different spelling.</p>}
          </section>
        ) : (
          <>
            <div className="filter-row">
              <span className="dim">Show chapters set in:</span>
              <button className={`chip plain ${!filter ? 'on' : ''}`} onClick={() => setFilter('')}>
                Every universe
              </button>
              {UNIVERSE_ORDER.filter((u) => stories.some((s) => s.universes.includes(u))).map((u) => (
                <UniversePill key={u} id={u} small as="button" className={`upill small ${filter === u ? 'picked' : filter ? 'faded' : ''}`} onClick={() => setFilter(filter === u ? '' : u)} />
              ))}
            </div>

            {filter && firstIn(filter) && (
              <a className="intro-row" href={href('read', firstIn(filter).slug) + '?only=' + filter}>
                Read only <b>{THEMES[filter]?.name}</b>, start to finish, skipping every other universe →
              </a>
            )}

            {intro && !filter && (
              <a className="intro-row" href={href('read', 'introduction')}>
                Start here: <b>Introduction &amp; how to read the colours</b> →
              </a>
            )}

            {book.sagas.map((saga) => (
              <section key={saga.number} className="saga">
                <h2 className="saga-title">{saga.title}</h2>
                <p className="saga-tag">{saga.tagline}</p>
                {saga.parts.length === 0 && <p className="soon-box">This saga hasn't been written yet. Coming soon.</p>}
                {saga.parts.map((n) => {
                  const part = partByNumber[n];
                  const list = storiesInPart(n).filter(visible);
                  if (filter && list.length === 0) return null;
                  return (
                    <div key={n} className="part" id={'part-' + n}>
                      <PartCover saga={saga} part={part || { number: n, title: '' }} list={storiesInPart(n)} />
                      {list.map((s) => <StoryRow key={s.slug} s={s} />)}
                      {!filter && (part?.upcoming || []).map((u, i) => (
                        <div key={'up' + i} className={`story-row soon ${u.type}`}>
                          <span className="sr-label">{u.type === 'what-if' ? 'What If…?' : u.number ? `Chapter ${u.number}` : 'Finale'}</span>
                          <span className="sr-title">{u.title}</span>
                          <span className="sr-soon">
                            <em>Coming soon</em>
                            {u.sources?.length > 0 && <small>{u.sources.join(' · ')}</small>}
                          </span>
                          {DEV && u.number && checklist.some((c) => c.chapter === u.number && c.status !== 'done') && (
                            <details className="sr-todo">
                              <summary>{checklist.filter((c) => c.chapter === u.number && c.status !== 'done').length} events to include (only you see this)</summary>
                              <ul>
                                {checklist.filter((c) => c.chapter === u.number && c.status !== 'done').map((c, k) => <li key={k}>{c.text}</li>)}
                              </ul>
                            </details>
                          )}
                        </div>
                      ))}
                      {!list.length && !(part?.upcoming || []).length && <p className="soon-box">Being written. Coming soon.</p>}
                    </div>
                  );
                })}
              </section>
            ))}
          </>
        )}
      </main>
    </div>
  );
}
