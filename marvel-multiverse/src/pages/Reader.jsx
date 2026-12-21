import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import Rich from '../components/Rich.jsx';
import TermCard from '../components/TermCard.jsx';
import UniversePill from '../components/UniversePill.jsx';
import { isDoom, setDoom, DOOM_SLUG } from '../lib/doomsday.js';
import { markRead, unlock } from '../lib/fun.js';
import WhatIfBox from '../components/WhatIfBox.jsx';
import { stories as bookStories } from '../lib/book.js';
import { bySlug, neighbours, neighboursIn, inUniverse, partByNumber, sagaOfPart, label, saveProgress, isSide, SIDE } from '../lib/book.js';
import { THEMES, themeOf, themeVars, UNIVERSE_ORDER } from '../lib/themes.js';
import { href } from '../lib/router.js';
import Figure from '../components/Figure.jsx';
import LayoutPanel from '../components/LayoutPanel.jsx';
import ChapterTimeline from '../components/ChapterTimeline.jsx';
import ChapterSong from '../components/ChapterSong.jsx';
import { parseLayout, toLayout } from '../lib/figure.js';
import { useArtMode, showPicture } from '../lib/artMode.js';
import { storyPic } from '../lib/book.js';
import Cast from '../components/Cast.jsx';
import subheadings from '../../content/subheadings.json';
import { platesFor, Plate } from '../components/Plates.jsx';
import SceneView from '../components/SceneView.jsx';

// "Edit layout" only exists while running the site on your own computer (npm run dev)
const CAN_EDIT = !!(import.meta.env && import.meta.env.DEV);

const SIZES = [16, 18, 20, 22];

function UniverseKey() {
  return (
    <div className="ukey">
      {UNIVERSE_ORDER.map((id) => (
        <a key={id} href={href('universes') + '?u=' + id} className="ukey-item">
          <UniversePill id={id} />
          <span>{THEMES[id].nickname}</span>
        </a>
      ))}
    </div>
  );
}


function Lightbox({ image, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-label="Picture">
      <img src={image.src} alt={image.alt || ''} />
    </div>
  );
}

// Groups a section's blocks into runs, so that lines of dialogue that follow each other
// (a conversation) can share one box.
function talkRuns(blocks) {
  const runs = [];
  blocks.forEach((b, i) => {
    const say = b.t === 'say';
    const last = runs[runs.length - 1];
    if (last && last.say === say) last.idx.push(i);
    else runs.push({ say, idx: [i] });
  });
  return runs;
}

function Block({ b, id, highlight, onOpen, terms, edit, mode }) {
  const cls = highlight ? 'hl' : undefined;
  // the picture switch hides one set of pictures (never while editing, so you can still arrange your own)
  if (b.t === 'img' && !edit && mode !== 'all' && !showPicture(b.src, mode)) return null;
  if (b.t === 'img')
    return (
      <Figure
        b={b}
        onOpen={onOpen}
        editing={!!edit}
        selected={edit?.selected}
        onSelect={edit?.onSelect}
        onResize={(w) => edit?.onChange({ ...b, layout: toLayout({ ...parseLayout(b.layout), w }) })}
      />
    );
  if (b.t === 'h') return <h2 id={id} className={`in-h ${cls || ''}`}>{b.text}</h2>;
  if (b.t === 'li')
    return (
      <p id={id} className={`in-li ${cls || ''}`}>
        <Rich text={b.text} terms={terms} />
      </p>
    );
  if (b.t === 'key') return <UniverseKey />;
  if (b.t === 'say')
    return (
      <p id={id} className={`say ${b.who === 'Galacta' ? 'host' : ''} ${cls || ''}`}>
        <b>{b.who}</b>
        <span>
          <Rich text={b.text} terms={terms} />
        </span>
      </p>
    );
  return (
    <p id={id} className={cls}>
      <Rich text={b.text} terms={terms} />
    </p>
  );
}

export default function Reader({ slug, query }) {
  const story = bySlug[slug];
  const [size, setSize] = useState(() => {
    try {
      return Number(localStorage.getItem('mcu-text-size')) || 18;
    } catch {
      return 18;
    }
  });
  const [current, setCurrent] = useState(story?.sections[0]?.universe || 'earth-616');
  const [progress, setProgress] = useState(0);
  const sectionRefs = useRef([]);
  const [zoom, setZoom] = useState(null);

  // ---------- layout editing ----------
  const [artMode] = useArtMode();
  const plates = useMemo(() => (story && artMode === 'art' ? platesFor(story) : {}), [slug, artMode]);
  const [editing, setEditing] = useState(() => CAN_EDIT && sessionStorage.getItem('edit-layout') === slug);
  const [draft, setDraft] = useState(null); // a copy of the chapter's sections being edited
  const [picked, setPicked] = useState(null); // { si, bi } of the selected picture
  const [status, setStatus] = useState('');
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (editing && story) setDraft(JSON.parse(JSON.stringify(story.sections)));
    if (!editing) {
      setDraft(null);
      setPicked(null);
    }
  }, [editing, story]);
  useEffect(() => {
    // after saving, the page reloads: go back to where you were
    const y = sessionStorage.getItem('edit-scroll');
    if (y) {
      sessionStorage.removeItem('edit-scroll');
      setTimeout(() => window.scrollTo(0, Number(y)), 80);
    }
  }, []);
  const changeBlock = (si, bi, nb) => {
    setDraft((d) => d.map((sec, i) => (i !== si ? sec : { ...sec, blocks: sec.blocks.map((x, j) => (j === bi ? nb : x)) })));
    setDirty(true);
  };
  const moveBlock = (dir) => {
    if (!picked) return;
    const { si, bi } = picked;
    const d = JSON.parse(JSON.stringify(draft));
    const [blk] = d[si].blocks.splice(bi, 1);
    let ns = si;
    let nb = bi + dir;
    if (nb < 0 && si > 0) {
      ns = si - 1;
      nb = d[ns].blocks.length;
    } else if (nb > d[si].blocks.length && si < d.length - 1) {
      ns = si + 1;
      nb = 0;
    }
    nb = Math.max(0, Math.min(nb, d[ns].blocks.length));
    d[ns].blocks.splice(nb, 0, blk);
    setDraft(d);
    setPicked({ si: ns, bi: nb });
    setDirty(true);
    setTimeout(() => document.querySelector('.fig.selected')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30);
  };
  const deleteBlock = () => {
    if (!picked || !window.confirm('Delete this picture from the chapter? (The file itself is kept.)')) return;
    setDraft((d) => d.map((sec, i) => (i !== picked.si ? sec : { ...sec, blocks: sec.blocks.filter((_, j) => j !== picked.bi) })));
    setPicked(null);
    setDirty(true);
  };
  const save = async () => {
    setStatus('Saving…');
    try {
      const r = await fetch('/__editor/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, sections: draft }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Save failed');
      setDirty(false);
      setStatus('Saved ✓ — reloading…');
      sessionStorage.setItem('edit-layout', slug);
      sessionStorage.setItem('edit-scroll', String(window.scrollY));
      setTimeout(() => window.location.reload(), 600);
    } catch (e) {
      setStatus('⚠ ' + e.message + ' (is the site running with npm run dev?)');
    }
  };
  const stopEditing = () => {
    if (dirty && !window.confirm('You have unsaved changes. Throw them away?')) return;
    sessionStorage.removeItem('edit-layout');
    setEditing(false);
    setDirty(false);
    setStatus('');
  };
  const [term, setTerm] = useState(null); // { id, anchor }
  const hideTimer = useRef(0);
  const onTerm = (id, anchor) => {
    clearTimeout(hideTimer.current);
    if (id) setTerm({ id, anchor });
    else hideTimer.current = setTimeout(() => setTerm(null), 250);
  };
  useEffect(() => {
    const close = () => setTerm(null);
    window.addEventListener('scroll', close, { passive: true });
    return () => window.removeEventListener('scroll', close);
  }, []);

  useEffect(() => {
    if (!story) return;
    saveProgress(slug);
    markRead(slug);
    // reaching Doomsday (or anything after it) collapses the multiverse
    const at = bookStories.findIndex((x) => x.slug === slug);
    const doomAt = bookStories.findIndex((x) => x.slug === DOOM_SLUG);
    if (doomAt >= 0 && at >= doomAt && !isDoom()) setDoom(true);
    if (slug === DOOM_SLUG) unlock('doomsday');
    setCurrent(story.sections[0]?.universe || (story.type === 'intro' ? 'intro' : 'earth-616'));
    // jump to a paragraph from search results, otherwise start at the top
    const target = query.p && document.getElementById('b-' + query.p);
    if (target) setTimeout(() => target.scrollIntoView({ block: 'center' }), 50);
    else window.scrollTo(0, 0);
  }, [slug, query.p, story]);

  useEffect(() => {
    try {
      localStorage.setItem('mcu-text-size', size);
    } catch {}
  }, [size]);

  // optional headings between the scenes of a chapter (off unless the reader turns them on)
  const [heads, setHeads] = useState(() => {
    try {
      return localStorage.getItem('mcu-subheadings') === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('mcu-subheadings', heads ? '1' : '0');
    } catch {}
  }, [heads]);

  // "web" (a map of the chapter, read the scenes in any order), "scenes" (cards and round pictures)
  // or "book" (one long page)
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem('mcu-view-2') || 'web';
    } catch {
      return 'web';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('mcu-view-2', view);
    } catch {}
    sectionRefs.current = [];
  }, [view]);

  // The page colour follows the universe you are reading, like the book's coloured pages
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setProgress(Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)));
      const mid = window.innerHeight * 0.4;
      let active = null;
      sectionRefs.current.forEach((el) => {
        if (el && el.getBoundingClientRect().top < mid) active = el.dataset.universe;
      });
      if (active) setCurrent(active);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug, view]);

  if (!story) {
    return (
      <div className="page">
        <SiteHeader active="read" noTabs />
        <main className="narrow">
          <h1>Story not found</h1>
          <a href={href('read')}>Back to contents</a>
        </main>
      </div>
    );
  }

  const part = story.part ? partByNumber[story.part] : null;
  const saga = story.part ? sagaOfPart(story.part) : null;
  // ?only=earth-10005 shows just the parts of the book set in one universe
  const only = query.only && THEMES[query.only] ? query.only : null;
  const { prev, next } = only ? neighboursIn(slug, only) : neighbours(slug);
  const keep = (sec) => !only || inUniverse(sec.universe, only);
  const firstShown = Math.max(0, story.sections.findIndex(keep));
  const linkTo = (s) => href('read', s.slug) + (only ? '?only=' + only : '');
  const isWhatIf = story.type === 'what-if';
  const isRivals = isSide(story);
  const side = isRivals ? SIDE[story.type] : null;
  const banner = editing ? story.banner : storyPic(story, artMode);
  const frame = current === 'intro' ? '#292927' : themeOf(current).frame;
  let lastUniverse = null;
  const seen = new Set(); // each glossary entry is linked on its first mention only
  const sections = editing && draft ? draft : story.sections;
  const headAt = Object.fromEntries((subheadings[slug] || []).map((x) => [x.p, x.h]));
  const pickedBlock = picked && draft ? draft[picked.si]?.blocks[picked.bi] : null;
  const storyHead = (
                <header className="story-head">
                  {story.sources?.length > 0 && (
                    <aside className="based-on" aria-label="Where this story takes place">
                      <span>{story.type === 'rivals' ? 'From the game' : story.type === 'what-if' ? 'Based on the episode' : 'Based on'}</span>
                      {story.sources.map((x) => (
                        <b key={x}>{x}</b>
                      ))}
                    </aside>
                  )}
                  {banner && isRivals && (
                    <img className="rivals-banner" src={banner} alt="" onClick={() => setZoom({ src: banner, alt: story.title })} />
                  )}
                  {banner && !isRivals && (
                    <img className={artMode === 'art' && !editing ? 'art-banner' : 'poster'} src={banner} alt="" onClick={() => setZoom({ src: banner, alt: story.title })} />
                  )}
                  {isWhatIf ? (
                    <>
                      <p className="watcher">A story from the Watcher</p>
                      <h1 className="whatif-title">{story.title.replace(/^What If\.\.\.\s*/i, 'What If… ')}</h1>
                    </>
                  ) : (
                    <>
                      {(story.type === 'chapter' || isRivals) && <p className="kicker">{label(story)}</p>}
                      <h1 className="chapter-title">{story.title}</h1>
                      {isRivals && story.tagline && <p className="rivals-tagline">{story.tagline}</p>}
                    </>
                  )}
                  {(story.time || story.universeLabel) && (
                    <dl className="meta">
                      {story.time && (
                        <>
                          <dt>Time period</dt>
                          <dd>{story.time}</dd>
                        </>
                      )}
                      {story.universes.length > 0 && (
                        <>
                          <dt>Universe</dt>
                          <dd className="meta-pills">
                            {story.universes.map((x) => (
                              <UniversePill key={x} id={x} small />
                            ))}
                          </dd>
                        </>
                      )}
                    </dl>
                  )}
                  {story.type !== 'intro' && <p className="mins">{story.minutes} min read</p>}
                  {(artMode === 'art' || isRivals) && <Cast story={story} />}
                </header>
  );
  const sceneMode = (view === 'scenes' || view === 'web') && !editing;
  // one paragraph, picture or line of dialogue, used by both views
  const blockEl = (si, bi, withSub) => {
    const sec = sections[si];
    const b = sec.blocks[bi];
    const u = sec.universe;
    const sub = withSub && heads && !editing ? headAt[`${si}-${bi}`] : null;
    return (
      <Fragment key={`${si}-${bi}`}>
        {sub && <h2 className="sub-head">{sub}</h2>}
        <Block
          b={b}
          mode={editing ? 'all' : artMode}
          id={`b-${si}-${bi}`}
          highlight={query.p === `${si}-${bi}`}
          onOpen={setZoom}
          terms={{ universe: u, seen, onTerm, active: term?.id }}
          edit={
            editing && b.t === 'img'
              ? {
                  selected: picked?.si === si && picked?.bi === bi,
                  onSelect: () => setPicked({ si, bi }),
                  onChange: (nb) => changeBlock(si, bi, nb),
                }
              : null
          }
        />
        {!editing && plates[`${si}-${bi}`] && <Plate {...plates[`${si}-${bi}`]} universe={u} onOpen={setZoom} />}
      </Fragment>
    );
  };

  return (
    <div className={`page reader ${view === 'web' && !editing ? 'web-view' : ''} ${editing ? 'editing' : ''} ${isRivals ? 'rivals-reader ' + story.type + '-reader' : ''}`} style={{ '--page': frame, '--size': size + 'px' }} onClick={() => editing && setPicked(null)}>
      <div className="read-progress" style={{ transform: `scaleX(${progress})` }} />
      <SiteHeader active={isRivals ? 'rivals' : 'read'} noTabs>
        {CAN_EDIT && !editing && (
          <button className="edit-btn" onClick={() => setEditing(true)}>
            ✏️ Edit layout
          </button>
        )}
        {!editing && (
          <div className="view-switch" role="group" aria-label="How to read">
            {[
              ['web', '🕸', 'Web', 'A map of the chapter: read the scenes in any order'],
              ['scenes', '◐', 'Scenes', 'Scene cards with round pictures, in order'],
              ['book', '☰', 'Book', 'The classic book page'],
            ].map(([v, icon, name, tip]) => (
              <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)} aria-pressed={view === v} title={tip}>
                <span aria-hidden="true">{icon}</span> {name}
              </button>
            ))}
          </div>
        )}
        {!editing && view === 'book' && subheadings[slug]?.length > 0 && (
          <button className={`heads-btn ${heads ? 'on' : ''}`} onClick={() => setHeads((h) => !h)} aria-pressed={heads} title="Show headings between scenes">
            <span aria-hidden="true">¶</span> Headings
          </button>
        )}
        <div className="size-ctl" aria-label="Text size">
          <button onClick={() => setSize(SIZES[Math.max(0, SIZES.indexOf(size) - 1)])} aria-label="Smaller text">
            A−
          </button>
          <button onClick={() => setSize(SIZES[Math.min(SIZES.length - 1, SIZES.indexOf(size) + 1)])} aria-label="Larger text">
            A+
          </button>
        </div>
      </SiteHeader>

      {editing && (
        <div className="edit-bar" onClick={(e) => e.stopPropagation()}>
          <b>Editing the layout</b>
          <span className="dim">Click a picture to change it · drag its corner to resize · "+ picture" adds a new one</span>
          <span className="edit-status">{status || (dirty ? 'Unsaved changes' : 'No changes yet')}</span>
          <button className="primary" disabled={!dirty} onClick={save}>
            Save
          </button>
          <button onClick={stopEditing}>Close</button>
        </div>
      )}

      <main className={`read-main ${sceneMode ? 'scene-main' : ''} ${view === 'web' && !editing ? 'web-main' : ''}`}>
        {!editing && <ChapterSong slug={slug} />}
        <nav className="crumbs">
          {isRivals ? <a href={href(side.page)}>{side.name}</a> : <a href={href('read')}>Contents</a>}
          {saga && <span>{saga.title}</span>}
          {part && (
            <a href={href('read') + '?part=' + part.number}>
              Part {part.number}: {part.title}
            </a>
          )}
        </nav>

        {only && (
          <div className="only-bar" style={themeVars(only)}>
            <span>
              Reading only <UniversePill id={only} small />
            </span>
            <a href={href('read', slug)}>Show the whole {story.type === 'chapter' ? 'chapter' : 'story'}</a>
            <a href={href('universes') + '?u=' + only}>About this universe</a>
          </div>
        )}

        {sceneMode && (
          <SceneView
            story={story}
            sections={sections}
            headAt={headAt}
            keep={keep}
            keepKey={only || ''}
            blockEl={(si, bi) => blockEl(si, bi, false)}
            talkRuns={talkRuns}
            register={(i, el) => (sectionRefs.current[i] = el)}
            onOpen={setZoom}
            head={storyHead}
            web={view === 'web'}
          />
        )}
        {!sceneMode && sections.map((sec, si) => {
          if (!keep(sec)) return null;
          const u = sec.universe;
          const showPill = u && u !== lastUniverse && !(isWhatIf && si > 0);
          lastUniverse = u;
          const renderBlock = (bi) => blockEl(si, bi, true);
          return (
            <section
              key={si}
              ref={(el) => (sectionRefs.current[si] = el)}
              data-universe={u || 'intro'}
              className={`ucard ${u ? '' : 'plain'} ${isWhatIf ? 'whatif' : ''}`}
              style={u ? themeVars(u) : undefined}
            >
              {si === firstShown && storyHead}
              {showPill && si > firstShown && (
                <p className="switch">
                  <span>Meanwhile, in</span> <UniversePill id={u} />
                </p>
              )}
              {talkRuns(sec.blocks).map((run) =>
                run.say && !editing ? (
                  <div className="talk" key={'talk-' + run.idx[0]}>
                    {run.idx.map(renderBlock)}
                  </div>
                ) : (
                  run.idx.map(renderBlock)
                )
              )}
            </section>
          );
        })}

        <WhatIfBox slug={slug} />

        <nav className="pager">
          {prev ? (
            <a className="pager-card" href={linkTo(prev)} style={themeVars(prev.universes[0] || 'outside')}>
              <span>← Previous · {label(prev)}</span>
              <b>{prev.title}</b>
            </a>
          ) : (
            <span />
          )}
          {next ? (
            <a className="pager-card next" href={linkTo(next)} style={themeVars(next.universes[0] || 'outside')}>
              <span>Next · {label(next)} →</span>
              <b>{next.title}</b>
            </a>
          ) : (
            <div className="pager-card soon">
              <span>To be continued</span>
              <b>{only ? `That's all of ${THEMES[only].name} so far` : isRivals ? 'More episodes to come' : 'The next chapters are being written'}</b>
            </div>
          )}
        </nav>
      </main>
      {!editing && <ChapterTimeline slug={slug} />}
      {zoom && !editing && <Lightbox image={zoom} onClose={() => setZoom(null)} />}
      {editing && pickedBlock && (
        <LayoutPanel
          block={pickedBlock}
          onChange={(nb) => changeBlock(picked.si, picked.bi, nb)}
          onMove={moveBlock}
          onDelete={deleteBlock}
          onClose={() => setPicked(null)}
        />
      )}
      {term && <TermCard id={term.id} anchor={term.anchor} onEnter={() => clearTimeout(hideTimer.current)} onLeave={() => onTerm(null)} />}
    </div>
  );
}
