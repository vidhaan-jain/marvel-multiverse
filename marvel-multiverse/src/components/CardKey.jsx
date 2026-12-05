import { useMemo, useState } from 'react';
import { Symbol, SYMBOL_INFO, emblemSymbol } from './Emblem.jsx';
import { THEMES } from '../lib/themes.js';

// The "Card key": what each symbol on the character cards means, how many entries use it,
// and what the card colours mean. Clicking a symbol filters the glossary to it.
export default function CardKey({ pool, picked, onPick }) {
  const [open, setOpen] = useState(false);
  const counts = useMemo(() => {
    const out = {};
    for (const e of pool) {
      const k = emblemSymbol(e);
      (out[k] ||= []).push(e.name.replace(/\s*\(.*\)$/, ''));
    }
    return out;
  }, [pool]);
  const order = ['crown', 'bolt', 'flame', 'moon', 'web', 'rune', 'helix', 'atom', 'planet', 'star', 'crystal', 'peak', 'gem', 'hex', 'orbit'];
  return (
    <section className={`card-key ${open ? 'open' : ''}`}>
      <button className="ck-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>Card key: what the symbols and colours mean</span>
        <b>{open ? '−' : '+'}</b>
      </button>
      {open && (
        <div className="ck-body">
          <p className="ck-intro">
            The cards never show what a character looks like. Instead, the <b>symbol</b> says what kind of character they are, and the <b>colour</b> says which universe they come from. Characters who share a symbol are the same kind (Odin and Loki both get the crown because both are gods who have ruled Asgard), not the same person. Click a symbol to show only the entries that use it.
          </p>
          <div className="ck-grid">
            {order.map((k) => {
              const list = counts[k] || [];
              const [name, meaning] = SYMBOL_INFO[k];
              return (
                <button key={k} className={`ck-item ${picked === k ? 'on' : ''} ${list.length ? '' : 'empty'}`} onClick={() => onPick(picked === k ? '' : k)} disabled={!list.length}>
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <Symbol kind={k} c="#e9dcff" />
                  </svg>
                  <span className="ck-text">
                    <b>
                      {name} <small>{list.length}</small>
                    </b>
                    <span>{meaning}</span>
                    {list.length > 0 && <em>e.g. {list.slice(0, 4).join(', ')}</em>}
                  </span>
                </button>
              );
            })}
          </div>
          <h3 className="ck-h">Card colours: the universes</h3>
          <div className="ck-colours">
            {Object.entries(THEMES).map(([id, t]) => (
              <span key={id} className="ck-colour">
                <i style={{ background: t.frame, borderColor: t.border }} />
                {t.nickname || t.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
