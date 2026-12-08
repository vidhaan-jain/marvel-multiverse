import { useMemo, useState } from 'react';
import { Symbol, SYMBOL_INFO, emblemSymbol } from './Emblem.jsx';
import { THEMES } from '../lib/themes.js';
import { POWERS } from '../lib/powers.js';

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
  const order = [...POWERS.map(([k]) => k), 'peak', 'gem', 'hex', 'orbit'];
  return (
    <section className={`card-key ${open ? 'open' : ''}`}>
      <button className="ck-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>Card key: what the symbols and colours mean</span>
        <b>{open ? '−' : '+'}</b>
      </button>
      {open && (
        <div className="ck-body">
          <p className="ck-intro">
            The cards never show what a character looks like. Instead, the <b>symbol</b> shows a character’s power (lightning for Thor, a crown for Odin, a star for a trained fighter like Yelena), and the <b>colour</b> says which universe they come from. The Power page has every character sorted by symbol. Click a symbol to show only the entries that use it.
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
