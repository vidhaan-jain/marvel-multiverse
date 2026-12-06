import { unlock } from '../lib/fun.js';
import { entries as glEntries, byId as glById } from '../lib/glossary.js';
import bookForJourney from '../data/book.json';
import { useEffect, useMemo, useState } from 'react';
import events from '../data/events.json';
import meta from '../data/meta.json';
import Filters from '../components/Filters.jsx';
import Timeline from '../components/Timeline.jsx';
import DetailPanel from '../components/DetailPanel.jsx';
import YggdrasilTree from '../components/YggdrasilTree.jsx';
import HorizontalTimeline from '../components/HorizontalTimeline.jsx';
import RiftTimeline from '../components/RiftTimeline.jsx';
import { slug } from '../components/Filters.jsx';
import SiteHeader from '../components/SiteHeader.jsx';
import { href } from '../lib/router.js';
import { buildTree } from '../lib/treeLayout.js';
import yggConfig from '../../content/yggdrasil.json';
import bookData from '../data/book.json';
import links from '../data/links.json';
import { colorFor } from '../lib/universes.js';

const byId = Object.fromEntries(events.map((e) => [e.id, e]));
const tree = buildTree(events, yggConfig, bookData, links); // the tree's shape never changes, so work it out once

export default function Explorer({ view, focus = null }) {
  const [order, setOrder] = useState('timeline'); // 'timeline' | 'release'
  useEffect(() => unlock(view === 'tree' ? 'ygg' : 'timeline'), [view]);
  // ---------- journeys: a character's (or object's) whole life as a glowing path across the tree
  const [journeyId, setJourneyId] = useState(null);
  const [journeyQ, setJourneyQ] = useState('');
  const storyEvents = useMemo(() => storyEventMap(events), []); // eslint-disable-line react-hooks/exhaustive-deps
  const journeyPool = useMemo(() => glEntries.filter((e) => (e.cat === 'characters' || e.cat === 'objects') && e.appearances?.length >= 2), []);
  const stopsFor = useMemo(() => {
    const cache = {};
    return (e) => (cache[e.id] ??= journeyStops(e, storyEvents));
  }, [storyEvents]);
  const journeyOptions = useMemo(() => {
    const q = journeyQ.trim().toLowerCase();
    if (q.length < 2) return [];
    return journeyPool
      .filter((e) => [e.name, ...e.aliases].some((n) => n.toLowerCase().includes(q)))
      .slice(0, 30)
      .map((e) => ({ e, ids: stopsFor(e) }))
      .filter((o) => o.ids.length >= 2)
      .sort((a, b) => b.ids.length - a.ids.length)
      .slice(0, 10);
  }, [journeyQ, journeyPool, stopsFor]);
  const journey = useMemo(() => {
    const e = glById[journeyId];
    if (!e) return null;
    const set = new Set(stopsFor(e));
    const points = tree.dots.filter((d) => set.has(d.id)).sort((a, b) => a.order - b.order);
    return { entry: e, ids: set, points };
  }, [journeyId, stopsFor]);
  useEffect(() => {
    if (!journey) return;
    setTreeFocus({ type: 'journey', ids: journey.ids, n: Math.random() });
    unlock(journey.entry.cat === 'objects' ? 'object-journey' : 'journey');
  }, [journey]);
  const [treeFocus, setTreeFocus] = useState(null);
  const [colourMode, setColourMode] = useState('book'); // 'book' | 'franchise'
  const [listMode, setListModeState] = useState(() => {
    try {
      if (focus) return 'book';
      return localStorage.getItem('timeline-mode') || 'book';
    } catch {
      return 'book';
    }
  });
  const setListMode = (m) => {
    setListModeState(m);
    try {
      localStorage.setItem('timeline-mode', m);
    } catch {}
  };
  const [query, setQuery] = useState('');
  const [universes, setUniverses] = useState(new Set()); // empty = all
  const [types, setTypes] = useState(new Set());
  const [designation, setDesignation] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);



  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = events.filter(
      (e) =>
        (universes.size === 0 || universes.has(e.universe)) &&
        (types.size === 0 || types.has(e.type)) &&
        (!designation || e.designation === designation) &&
        (!q ||
          e.title.toLowerCase().includes(q) ||
          (e.notes || '').toLowerCase().includes(q) ||
          (e.designation || '').toLowerCase().includes(q))
    );
    return order === 'release'
      ? [...list].sort((a, b) => a.releaseOrder - b.releaseOrder)
      : list;
  }, [order, query, universes, types, designation]);

  // Split the list into sections with a heading each.
  const sections = useMemo(() => {
    const out = [];
    for (const e of visible) {
      const label = order === 'release' ? `Released ${e.releaseYear ?? '?'}` : e.storyEra;
      const last = out[out.length - 1];
      if (last && last.label === label) last.events.push(e);
      else out.push({ label, events: [e] });
    }
    return out;
  }, [visible, order]);

  const filtering = query.trim() || universes.size || types.size || designation;
  const matchSet = useMemo(() => (filtering ? new Set(visible.map((e) => e.id)) : null), [filtering, visible]);

  const focusTree = (f) => setTreeFocus({ ...f, n: Date.now() }); // n makes repeat clicks fly again

  const jumpItems =
    view === 'tree'
      ? [
          { key: 'all', label: 'Whole tree', count: '', onClick: () => focusTree({ type: 'all' }) },
          ...tree.ticks
            .filter((t) => !/^\d{4}$/.test(t.label) || +t.label % 5 === 0)
            .map((t) => ({
              key: 'tick-' + t.label,
              label: `Time ring · ${t.label}`,
              count: '',
              className: 'sub',
              onClick: () => focusTree({ type: 'y', y: t.y }),
            })),
          ...[...tree.branches]
            .filter((b) => !matchSet || visible.some((e) => e.designation === b.id))
            .sort((a, b) => b.count - a.count)
            .map((b) => ({
              key: b.id,
              label: b.label,
              count: b.count,
              dot: colorFor(b.universe),
              onClick: () => focusTree({ type: 'branch', id: b.id }),
            })),
        ]
      : sections.map((s) => ({
          key: s.label,
          label: s.label,
          count: s.events.length,
          onClick: () => document.getElementById(`sec-${slug(s.label)}`)?.scrollIntoView({ behavior: 'smooth' }),
        }));

  const resetFilters = () => {
    setQuery('');
    setUniverses(new Set());
    setTypes(new Set());
    setDesignation('');
  };

  const selected = selectedId ? byId[selectedId] : null;

  return (
    <div className={`app explorer view-${view} ${view === 'list' && listMode !== 'cards' ? 'view-wide' : ''} ${view === 'list' && listMode === 'book' ? 'view-book' : ''} ${selected ? 'has-detail' : ''}`}>
      <SiteHeader active={view === 'tree' ? 'yggdrasil' : 'timeline'}>
        <div className="order-toggle" role="tablist" aria-label="View">
          <a role="tab" aria-selected={view === 'tree'} className={view === 'tree' ? 'on' : ''} href={href('yggdrasil')}>
            Tree
          </a>
          <a role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'on' : ''} href={href('timeline')}>
            List
          </a>
        </div>

        {view === 'list' && (
          <select className="colour-mode show" value={listMode} onChange={(e) => setListMode(e.target.value)} aria-label="Timeline view">
            <option value="book">View: Book timeline</option>
            <option value="cards">View: Cards</option>
            <option value="lanes">View: Universe lanes</option>
            <option value="axis">View: Zoomable axis</option>
          </select>
        )}
        {view === 'list' && listMode === 'cards' && (
        <div className="order-toggle" role="tablist" aria-label="Sort order">
          <button
            role="tab"
            aria-selected={order === 'timeline'}
            className={order === 'timeline' ? 'on' : ''}
            onClick={() => setOrder('timeline')}
          >
            Story order
          </button>
          <button
            role="tab"
            aria-selected={order === 'release'}
            className={order === 'release' ? 'on' : ''}
            onClick={() => setOrder('release')}
          >
            Release order
          </button>
        </div>
        )}

        {view === 'tree' && (
          <select className="colour-mode" value={colourMode} onChange={(e) => setColourMode(e.target.value)} aria-label="Colour by">
            <option value="book">Book colours</option>
            <option value="franchise">Franchise colours</option>
          </select>
        )}
        <input
          className="search"
          type="search"
          placeholder={view === 'list' && listMode === 'book' ? 'Search the book timeline…' : 'Search titles, notes, Earth-…'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && view === 'tree' && visible[0]) setSelectedId(visible[0].id);
          }}
        />
        {!(view === 'list' && listMode === 'book') && <button className="filters-btn" onClick={() => setFiltersOpen((o) => !o)}>
          Filters
        </button>}
      </SiteHeader>

      <Filters
        open={filtersOpen}
        meta={meta}
        universes={universes}
        setUniverses={setUniverses}
        types={types}
        setTypes={setTypes}
        designation={designation}
        setDesignation={setDesignation}
        jumpTitle={view === 'tree' ? 'Explore' : listMode === 'cards' ? 'Jump to' : 'Showing'}
        jumpItems={view === 'list' && listMode !== 'cards' ? [] : jumpItems}
        onReset={resetFilters}
        shown={visible.length}
      />

      <main className="main">
        {view === 'tree' && (
          <div className="journey-pick">
            {journey ? (
              <div className="journey-on">
                <span>
                  🧭 <b>{journey.entry.name}</b> · {journey.points.length} stops
                </span>
                <a href={'#/glossary/' + journey.entry.id}>About</a>
                <button onClick={() => setJourneyId(null)}>✕</button>
              </div>
            ) : (
              <>
                <input placeholder="🧭 Follow a character or object…" value={journeyQ} onChange={(e) => setJourneyQ(e.target.value)} />
                {journeyQ.trim().length > 1 && (
                  <div className="journey-list">
                    {journeyOptions.length === 0 && <span className="dim">Nobody by that name has a journey yet.</span>}
                    {journeyOptions.map((o) => (
                        <button
                          key={o.e.id}
                          onClick={() => {
                            setJourneyId(o.e.id);
                            setJourneyQ('');
                          }}
                        >
                          <b>{o.e.name}</b>
                          <span>
                            {o.e.cat === 'objects' ? 'Object' : 'Character'} · {o.ids.length} stops
                          </span>
                        </button>
                      ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
        {view === 'tree' && query.trim().length > 1 && (
          <div className="tree-results">
            <p className="dim">
              {visible.length} {visible.length === 1 ? 'match' : 'matches'}
              {visible.length > 12 ? ' · showing the first 12' : ''}
            </p>
            {visible.slice(0, 12).map((e) => (
              <button key={e.id} className={selectedId === e.id ? 'on' : ''} onClick={() => setSelectedId(e.id)}>
                <b>{e.title}</b>
                <span>
                  {e.storyEra} · {e.designation}
                </span>
              </button>
            ))}
          </div>
        )}
        {view === 'tree' ? (
          <YggdrasilTree
            layout={tree}
            matchSet={matchSet}
            selectedId={selectedId}
            onSelect={setSelectedId}
            focus={treeFocus}
            colourMode={colourMode}
            journey={journey}
          />
        ) : (
          listMode === 'book' ? (
            <RiftTimeline query={query} focusId={focus} />
          ) : listMode === 'cards' ? (
            <Timeline sections={sections} order={order} selectedId={selectedId} onSelect={setSelectedId} links={links} book={bookData} />
          ) : (
            <HorizontalTimeline
              events={events}
              mode={listMode}
              selectedId={selectedId}
              onSelect={setSelectedId}
              matchSet={matchSet}
              links={links}
              colourMode={colourMode}
            />
          )
        )}
      </main>

      {selected && (
        <DetailPanel
          event={selected}
          events={events}
          notes={meta.notes}
          link={links.events[selected.id]}
          book={bookData}
          onSelect={setSelectedId}
          onClose={() => setSelectedId(null)}
        />
      )}

      {view === 'list' && listMode === 'cards' && (
      <footer className="footer">
        Fan project for learning purposes. Not affiliated with Marvel or Disney.
      </footer>
      )}
    </div>
  );
}


// which Yggdrasil events each story of the book retells (from the story's list of sources)
function storyEventMap(events) {
  const norm = (t) => t.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const out = {};
  for (const st of bookForJourney.stories) {
    const ids = [];
    for (const src of st.sources || []) {
      const p = norm(src);
      const season = (p.match(/ season (\d+)/) || [])[1];
      for (const e of events) {
        const t = norm(e.title);
        const se = norm(e.series);
        const es = (t.match(/(?:^| )(?:s|season )(\d+)(?: |$)/) || [])[1];
        if (t === p || (!season && se === p) || (season && p.startsWith(se + ' season') && (!es || es === season))) ids.push(e.id);
      }
    }
    if (ids.length) out[st.slug] = ids;
  }
  return out;
}

// the stops of a journey: Yggdrasil events whose linked paragraph (or nearby ones) mention the character or object,
// plus every event of a story that retells only one film or show and has them in it
const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function journeyStops(e, storyEvents) {
  const names = [e.name.replace(/\s*\(.*\)$/, ''), ...e.aliases].filter((n) => n.length > 2);
  const re = new RegExp(`(?<![\\w-])(${names.map(escRe).join('|')})(?![\\w-])`);
  const ids = new Set();
  const stories = Object.fromEntries(bookForJourney.stories.map((s) => [s.slug, s]));
  for (const [id, l] of Object.entries(links.events || {})) {
    if (!l.p) continue;
    const st = stories[l.slug];
    if (!st) continue;
    const [si, bi] = l.p.split('-').map(Number);
    const blocks = st.sections[si]?.blocks || [];
    for (let k = Math.max(0, bi - 2); k <= Math.min(blocks.length - 1, bi + 2); k++)
      if (blocks[k].text && re.test(blocks[k].text)) {
        ids.add(id);
        break;
      }
  }
  for (const a of e.appearances) {
    const st = stories[a.slug];
    if (st && (st.sources || []).length === 1) for (const id of storyEvents[a.slug] || []) ids.add(id);
  }
  return [...ids];
}
