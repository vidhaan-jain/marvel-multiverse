import { useEffect, useMemo, useRef, useState } from 'react';
import bookTimeline from '../data/book-timeline.json';
import links from '../data/links.json';
import events from '../data/events.json';
import { styleOf } from '../lib/riftLayout.js';
import { href } from '../lib/router.js';

// A small version of the book's timeline that sits beside a chapter.
// It shows the events this chapter covers (plus the one just before and just after, faded),
// highlights the one you are reading, and jumps to it when clicked.

const laneById = Object.fromEntries(bookTimeline.lanes.map((l) => [l.id, l]));
const sheetById = Object.fromEntries(events.map((e) => [e.id, e]));
const gradient = (style) => {
  const s = styleOf(style).stops;
  return `linear-gradient(180deg, ${s.join(', ')})`;
};

function itemsFor(slug) {
  const ids = bookTimeline.byStory[slug] || [];
  const all = bookTimeline.events;
  if (ids.length) {
    const first = all.findIndex((e) => e.id === ids[0]);
    const last = all.findIndex((e) => e.id === ids[ids.length - 1]);
    const mine = ids.map((id) => all.find((e) => e.id === id));
    const wrap = (e, faded) => ({ id: e.id, title: e.title, date: e.date, style: laneById[e.lane]?.style || 'earth-616', lane: laneById[e.lane]?.name, link: e.link, faded, book: true });
    return [...(first > 0 ? [wrap(all[first - 1], true)] : []), ...mine.map((e) => wrap(e, false)), ...(last < all.length - 1 ? [wrap(all[last + 1], true)] : [])];
  }
  // chapters the book's timeline pages don't cover yet: use the spreadsheet's events
  return (links.stories[slug] || [])
    .map((id) => sheetById[id])
    .filter(Boolean)
    .slice(0, 14)
    .map((e) => ({
      id: e.id,
      title: e.notes || e.title,
      date: [e.timelineMonth, e.timelineYear].filter(Boolean).join(' '),
      style: /10005/.test(e.designation || '') ? 'earth-10005' : 'earth-616',
      lane: e.title,
      link: links.events[e.id],
      faded: false,
      book: false,
    }));
}

export default function ChapterTimeline({ slug }) {
  const items = useMemo(() => itemsFor(slug), [slug]);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(null);
  const listRef = useRef(null);

  // keep the highlighted event in view inside the little list (without moving the page)
  useEffect(() => {
    const list = listRef.current;
    const li = list?.querySelector('li.on');
    if (!li) return;
    const top = li.offsetTop - list.clientHeight / 2 + li.offsetHeight / 2;
    list.scrollTo({ top, behavior: 'smooth' });
  }, [current]);

  // which event is the reader on? the last one whose paragraph has scrolled past 45% of the screen
  useEffect(() => {
    const here = items.filter((it) => !it.faded && it.link?.slug === slug && it.link.p);
    if (!here.length) return;
    const onScroll = () => {
      let on = here[0].id;
      for (const it of here) {
        const el = document.getElementById('b-' + it.link.p);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) on = it.id;
      }
      setCurrent(on);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [items, slug]);

  if (!items.length) return null;

  const go = (it, ev) => {
    if (it.link?.slug === slug && it.link.p) {
      ev.preventDefault();
      document.getElementById('b-' + it.link.p)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setOpen(false);
    }
  };
  const target = (it) => (it.link ? href('read', it.link.slug) + (it.link.p ? '?p=' + it.link.p : '') : undefined);
  const firstBook = items.find((it) => it.book && !it.faded);

  return (
    <>
      <button className="ctl-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        ⏳ Timeline
      </button>
      <aside className={`ctl ${open ? 'open' : ''}`} aria-label="Where this chapter sits on the timeline">
        <div className="ctl-head">
          <b>On the timeline</b>
          <button className="ctl-close" onClick={() => setOpen(false)} aria-label="Close">
            ×
          </button>
        </div>
        <ol className="ctl-list" ref={listRef}>
          {items.map((it, i) => {
            const prevStyle = items[i - 1]?.style;
            return (
              <li key={it.id} className={`${it.faded ? 'faded' : ''} ${current === it.id ? 'on' : ''}`}>
                <span className="ctl-rift" style={{ background: gradient(it.style), '--halo': styleOf(it.style).halo || 'transparent' }} />
                {it.lane && it.style !== prevStyle && !it.faded && <span className="ctl-lane">{it.lane}</span>}
                <a href={target(it)} onClick={(ev) => go(it, ev)} title={it.faded ? 'Another chapter' : 'Jump to this part'}>
                  <span className="ctl-dot" />
                  <span className="ctl-title">{it.title}</span>
                  {it.date && <span className="ctl-date">{it.date}</span>}
                </a>
              </li>
            );
          })}
        </ol>
        <a className="ctl-full" href={firstBook ? href('timeline') + '?e=' + (items.find((x) => x.id === current) || firstBook).id : href('timeline')}>
          Open the full timeline →
        </a>
      </aside>
    </>
  );
}
