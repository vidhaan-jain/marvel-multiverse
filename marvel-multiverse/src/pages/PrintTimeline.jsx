import RiftTimeline from '../components/RiftTimeline.jsx';
import bookTimeline from '../data/book-timeline.json';
import xmenTimeline from '../data/xmen97-timeline.json';
import rivalsTimeline from '../data/rivals-timeline.json';
import book from '../data/book.json';

// Not in the menu: one saga's slice of the timeline, laid out flat (no scrolling, no toolbars),
// so it can be photographed for the printed books.  #/print-timeline/<1|2|3|xmen97|rivals>

function sliceForSaga(n) {
  const saga = book.sagas.find((s) => s.number === n);
  const slugs = new Set(book.stories.filter((s) => saga.parts.includes(s.part)).map((s) => s.slug));
  const keep = new Set();
  let current = null; // an event with no chapter belongs with the one before it
  for (const e of bookTimeline.events) {
    if (e.link?.slug) current = slugs.has(e.link.slug);
    if (current) keep.add(e.id);
  }
  // lanes used, plus the lanes they grow from
  const byId = Object.fromEntries(bookTimeline.lanes.map((l) => [l.id, l]));
  const lanesUsed = new Set();
  for (const e of bookTimeline.events) if (keep.has(e.id)) for (let l = byId[e.lane]; l; l = byId[l.from]) lanesUsed.add(l.id);
  const index = new Map();
  const events = bookTimeline.events.filter((e) => keep.has(e.id));
  events.forEach((e, i) => index.set(e.id, i));
  // re-number pages and links against the shorter list
  const firstKept = (at) => {
    for (let i = at; i < bookTimeline.events.length; i++) if (keep.has(bookTimeline.events[i].id)) return index.get(bookTimeline.events[i].id);
    return events.length;
  };
  const pages = bookTimeline.pages.map((p) => ({ ...p, first: firstKept(p.first) })).filter((p, i, all) => p.first < events.length && (i === all.length - 1 || all[i + 1].first !== p.first));
  const links = bookTimeline.links.filter((l) => lanesUsed.has(l.from) && lanesUsed.has(l.to)).map((l) => ({ ...l, at: firstKept(l.at) })).filter((l) => l.at < events.length);
  // a lane whose parent has nothing in this saga grows from the nearest ancestor that does
  // (or from its group / the trunk), so every lane still has somewhere to branch from
  const trunk = bookTimeline.lanes.find((l) => !l.from);
  const hasEvents = new Set(events.map((e) => e.lane));
  const lanes = bookTimeline.lanes
    .filter((l) => lanesUsed.has(l.id) && (hasEvents.has(l.id) || l === trunk || l.from === trunk.id))
    .map((l) => {
      let p = l.from;
      while (p && p !== trunk.id && !hasEvents.has(p) && byId[p].from && byId[p].from !== trunk.id) p = byId[p].from;
      return { ...l, from: p };
    });
  return { lanes, events, links, pages, byStory: bookTimeline.byStory };
}

export default function PrintTimeline({ which }) {
  const side = which === 'xmen97' ? 'xmen97' : which === 'rivals' ? 'rivals' : null;
  const data = which === 'xmen97' ? xmenTimeline : which === 'rivals' ? rivalsTimeline : sliceForSaga(Number(which) || 1);
  const stories = which === 'xmen97' ? book.xmen97 : which === 'rivals' ? book.rivals : book.stories;
  return (
    <div className="print-tl">
      <RiftTimeline data={data} stories={stories} side={side || `print${which}`} print />
    </div>
  );
}
