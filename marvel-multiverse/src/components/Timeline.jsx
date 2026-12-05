import { useEffect } from 'react';
import { colorFor } from '../lib/universes.js';
import { slug } from './Filters.jsx';

const when = (e) => [e.timelineMonth, e.timelineYear].filter((v) => v && v !== '?').join(' ') || 'Date unknown';

export default function Timeline({ sections, order, selectedId, onSelect, links, book }) {
  const storyBySlug = book ? Object.fromEntries(book.stories.map((s) => [s.slug, s])) : {};
  // Bring the selected card into view (e.g. after clicking Next in the side panel)
  useEffect(() => {
    if (selectedId) document.getElementById(`ev-${selectedId}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  if (sections.length === 0) {
    return <p className="empty">No events match these filters.</p>;
  }

  return (
    <div className="timeline">
      {sections.map((s) => (
        <section key={s.label} id={`sec-${slug(s.label)}`} className="section">
          <h2 className="section-title">
            {s.label}
            <span className="n">{s.events.length}</span>
          </h2>
          <ol className="events">
            {s.events.map((e) => (
              <li key={e.id} id={`ev-${e.id}`}>
                <button
                  className={`card ${selectedId === e.id ? 'selected' : ''}`}
                  style={{ '--c': colorFor(e.universe) }}
                  onClick={() => onSelect(e.id)}
                >
                  <span className="node" />
                  <span className="card-top">
                    <span className="when">
                      {when(e)}
                      {order === 'timeline' && e.offStory && (
                        <span className="jump-tag" title="Happens at a different time from the main story at this point">
                          time jump
                        </span>
                      )}
                    </span>
                    <span className="type">{e.type}</span>
                  </span>
                  <span className="title">{e.title}</span>
                  {e.notes && <span className="notes">{e.notes}</span>}
                  <span className="tags">
                    <span className="tag" style={{ color: colorFor(e.universe) }}>
                      {e.universe}
                    </span>
                    <span className="tag">{e.designation}</span>
                    {links?.events[e.id] && storyBySlug[links.events[e.id].slug] && (() => {
                      const l = links.events[e.id];
                      const st = storyBySlug[l.slug];
                      return (
                        <span
                          className="book-badge"
                          role="link"
                          tabIndex={0}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            window.location.hash = `#/read/${st.slug}${l.p ? '?p=' + l.p : ''}`;
                          }}
                        >
                          📖 {st.type === 'chapter' ? `Chapter ${st.number}` : 'What If…?'}: {st.title}
                        </span>
                      );
                    })()}
                    <span className="tag dim">
                      #{order === 'release' ? e.releaseOrder : e.timelineOrder}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
