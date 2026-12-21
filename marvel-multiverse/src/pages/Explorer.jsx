import { unlock } from '../lib/fun.js';
import { useEffect, useMemo, useState } from 'react';
import events from '../data/events.json';
import meta from '../data/meta.json';
import Filters from '../components/Filters.jsx';
import Timeline from '../components/Timeline.jsx';
import DetailPanel from '../components/DetailPanel.jsx';
import GlowTree from '../components/GlowTree.jsx';
import YggdrasilTree from '../components/YggdrasilTree.jsx';
import TimeWeb from '../components/TimeWeb.jsx';
import Storyboard from '../components/Storyboard.jsx';
import RiftTimeline from '../components/RiftTimeline.jsx';
import { slug } from '../components/Filters.jsx';
import SiteHeader, { StoneTabs } from '../components/SiteHeader.jsx';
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
  const [treeFocus, setTreeFocus] = useState(null);
  const [colourMode, setColourMode] = useState('book'); // 'book' | 'franchise'
  const [listMode, setListModeState] = useState(() => {
    try {
      if (focus) return 'book';
      const m = localStorage.getItem('timeline-mode');
      return ['book', 'web', 'story', 'cards'].includes(m) ? m : 'book';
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

  // Yggdrasil: the glowing World Tree of every scene
  if (view === 'tree')
    return (
      <div className="app explorer view-tree glow-page">
        <SiteHeader active="yggdrasil" noTabs>
          <StoneTabs page="yggdrasil" inline />
          <input className="search" type="search" placeholder="Find a scene, chapter or event…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </SiteHeader>
        <main className="main">
          <GlowTree query={query} />
        </main>
      </div>
    );

  return (
    <div className={`app explorer view-${view} ${view === 'list' && listMode !== 'cards' ? 'view-wide' : ''} ${view === 'list' && listMode === 'book' ? 'view-book' : ''} ${view === 'list' ? 'tl-' + listMode : ''} ${selected ? 'has-detail' : ''}`}>
      <SiteHeader active={view === 'tree' ? 'yggdrasil' : 'timeline'} noTabs>
        <StoneTabs page={view === 'tree' ? 'yggdrasil' : 'timeline'} inline />

        {view === 'list' && (
          <select className="colour-mode show" value={listMode} onChange={(e) => setListMode(e.target.value)} aria-label="Timeline view">
            <option value="book">View: Book timeline</option>
            <option value="web">View: Web of time</option>
            <option value="story">View: Storyboard</option>
            <option value="cards">View: Cards</option>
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
          className={`search ${listMode === 'web' ? 'hide' : ''}`}
          type="search"
          placeholder={view === 'list' && listMode === 'book' ? 'Search the book timeline…' : listMode === 'story' ? 'Find a scene or chapter…' : 'Search titles, notes, Earth-…'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && view === 'tree' && visible[0]) setSelectedId(visible[0].id);
          }}
        />
        {listMode === 'cards' && <button className="filters-btn" onClick={() => setFiltersOpen((o) => !o)}>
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
          />
        ) : (
          listMode === 'book' ? (
            <RiftTimeline query={query} focusId={focus} />
          ) : listMode === 'web' ? (
            <TimeWeb />
          ) : listMode === 'story' ? (
            <Storyboard query={query} />
          ) : (
            <Timeline sections={sections} order={order} selectedId={selectedId} onSelect={setSelectedId} links={links} book={bookData} />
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


