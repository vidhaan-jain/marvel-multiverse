import { colorFor } from '../lib/universes.js';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function toggle(set, value) {
  const next = new Set(set);
  next.has(value) ? next.delete(value) : next.add(value);
  return next;
}

export default function Filters({
  open,
  meta,
  universes,
  setUniverses,
  types,
  setTypes,
  designation,
  setDesignation,
  jumpTitle,
  jumpItems,
  onReset,
  shown,
}) {
  const active = universes.size + types.size + (designation ? 1 : 0);

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="side-block">
        <div className="side-head">
          <h2>Franchise</h2>
          {active > 0 && (
            <button className="link" onClick={onReset}>
              Clear all
            </button>
          )}
        </div>
        <div className="chips">
          {Object.entries(meta.universes).map(([u, n]) => (
            <button
              key={u}
              className={`chip ${universes.has(u) ? 'on' : ''}`}
              style={{ '--c': colorFor(u) }}
              onClick={() => setUniverses(toggle(universes, u))}
            >
              <i className="dot" />
              {u} <span className="n">{n}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="side-block">
        <h2>Type</h2>
        <div className="chips">
          {Object.entries(meta.types).map(([t, n]) => (
            <button
              key={t}
              className={`chip plain ${types.has(t) ? 'on' : ''}`}
              onClick={() => setTypes(toggle(types, t))}
            >
              {t} <span className="n">{n}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="side-block">
        <h2>Reality</h2>
        <select value={designation} onChange={(e) => setDesignation(e.target.value)}>
          <option value="">All realities</option>
          {Object.entries(meta.designations).map(([d, n]) => (
            <option key={d} value={d}>
              {d} ({n})
            </option>
          ))}
        </select>
      </div>

      <div className="side-block">
        <h2>
          {jumpTitle} <span className="n">{shown} shown</span>
        </h2>
        <nav className="jump">
          {jumpItems.map((it) => (
            <a
              key={it.key}
              href="#"
              className={it.className || ''}
              onClick={(e) => {
                e.preventDefault();
                it.onClick();
              }}
            >
              <span>
                {it.dot && <i className="dot" style={{ background: it.dot }} />}
                {it.label}
              </span>
              <span className="n">{it.count}</span>
            </a>
          ))}
        </nav>
      </div>
    </aside>
  );
}

export { slug };
