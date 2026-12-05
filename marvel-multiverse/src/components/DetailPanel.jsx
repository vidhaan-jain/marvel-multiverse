import { useEffect } from 'react';
import { colorFor, syncNoteFor } from '../lib/universes.js';

const join = (...parts) => parts.filter((v) => v && v !== '?').join(' ') || 'Unknown';

export default function DetailPanel({ event: e, events, notes, onSelect, onClose, link, book }) {
  useEffect(() => {
    const onKey = (k) => k.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const related = events.filter((x) => x.series === e.series && x.id !== e.id);
  const sameReality = events.filter((x) => x.designation === e.designation).length;
  const syncNote = syncNoteFor(e, notes);
  const prev = events.find((x) => x.timelineOrder === e.timelineOrder - 1);
  const next = events.find((x) => x.timelineOrder === e.timelineOrder + 1);

  return (
    <aside className="detail" style={{ '--c': colorFor(e.universe) }} aria-label="Event details">
      <div className="detail-bar">
        <button className="link" disabled={!prev} onClick={() => onSelect(prev.id)}>
          ← Previous
        </button>
        <button className="link" disabled={!next} onClick={() => onSelect(next.id)}>
          Next →
        </button>
        <button className="close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <p className="eyebrow">
        {e.universe} · {e.type}
      </p>
      <h2>{e.title}</h2>
      {e.notes && <p className="detail-notes">{e.notes}</p>}
      {link && book && (() => {
        const s = book.stories.find((x) => x.slug === link.slug);
        if (!s) return null;
        const passage = link.p && (() => {
          const [si, bi] = link.p.split('-').map(Number);
          return s.sections[si]?.blocks[bi]?.text;
        })();
        return (
          <a className="read-link" href={`#/read/${s.slug}${link.p ? '?p=' + link.p : ''}`}>
            <span>📖 Read in the book</span>
            <b>{s.type === 'chapter' ? `Chapter ${s.number}: ` : ''}{s.title}</b>
            {passage && <em>“{passage.slice(0, 150)}{passage.length > 150 ? '…' : ''}”</em>}
          </a>
        );
      })()}

      <dl className="facts">
        <dt>Happens</dt>
        <dd>{join(e.timelineMonth, e.timelineYear)}</dd>
        <dt>Released</dt>
        <dd>{join(e.releaseMonth, e.releaseYear)}</dd>
        <dt>Reality</dt>
        <dd>
          {e.designation} <span className="dim">· {sameReality} events here</span>
        </dd>
        <dt>Story position</dt>
        <dd>
          #{e.timelineOrder} of {events.length}
        </dd>
        <dt>Release position</dt>
        <dd>
          #{e.releaseOrder} of {events.length}
        </dd>
      </dl>

      {syncNote && <p className="sync">⏱ {syncNote}</p>}

      {related.length > 0 && (
        <>
          <h3>More from {e.series}</h3>
          <ul className="related">
            {related.map((r) => (
              <li key={r.id}>
                <button className="link" onClick={() => onSelect(r.id)}>
                  <span className="dim">#{r.timelineOrder}</span> {join(r.timelineMonth, r.timelineYear)}
                  {r.notes ? ` — ${r.notes}` : ` — ${r.title}`}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </aside>
  );
}
