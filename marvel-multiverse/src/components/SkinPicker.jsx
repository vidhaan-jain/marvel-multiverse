import { useState } from 'react';
import { THEMES_FUN, getSkin, setSkin, useFun } from '../lib/fun.js';

// Reskin the whole site in one universe's look
export default function SkinPicker() {
  useFun();
  const [open, setOpen] = useState(false);
  const cur = getSkin();
  return (
    <div className="skin-picker">
      <button className="skin-btn" onClick={() => setOpen(!open)} title="Universe theme">
        🎨<span>{THEMES_FUN.find((t) => t.id === cur)?.name || 'Classic'}</span>
      </button>
      {open && (
        <div className="skin-menu" onMouseLeave={() => setOpen(false)}>
          {THEMES_FUN.map((t) => (
            <button
              key={t.id || 'classic'}
              className={`skin-opt skin-swatch-${t.id || 'classic'} ${cur === t.id ? 'on' : ''}`}
              onClick={() => {
                setSkin(t.id);
                setOpen(false);
              }}
            >
              <i />
              {t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
