import { parseLayout, toLayout } from '../lib/figure.js';

const SIZES = [
  ['XS', 18],
  ['S', 30],
  ['M', 45],
  ['L', 65],
  ['XL', 85],
  ['Full', 100],
];

// The settings bar for the selected picture while editing a chapter's layout
export default function LayoutPanel({ block, onChange, onMove, onReplace, onDelete, onClose }) {
  const l = parseLayout(block.layout);
  const set = (patch) => onChange({ ...block, layout: toLayout({ ...l, ...patch }) });

  return (
    <div className="lp" onClick={(e) => e.stopPropagation()}>
      <div className="lp-row">
        <span className="lp-label">Size</span>
        {SIZES.map(([name, w]) => (
          <button key={name} className={Math.round(l.w) === w ? 'on' : ''} onClick={() => set({ w })}>
            {name}
          </button>
        ))}
        <input type="range" min={5} max={l.bleed ? 130 : 100} value={l.w} onChange={(e) => set({ w: Number(e.target.value) })} />
        <span className="lp-val">{Math.round(l.w)}%</span>
      </div>

      <div className="lp-row">
        <span className="lp-label">Place</span>
        {['left', 'center', 'right'].map((a) => (
          <button key={a} className={l.align === a ? 'on' : ''} onClick={() => set({ align: a, wrap: a === 'center' ? false : l.wrap })}>
            {a === 'left' ? '⇤ Left' : a === 'center' ? 'Centre' : 'Right ⇥'}
          </button>
        ))}
        <label className={`lp-check ${l.align === 'center' ? 'off' : ''}`}>
          <input type="checkbox" checked={l.wrap && l.align !== 'center'} disabled={l.align === 'center'} onChange={(e) => set({ wrap: e.target.checked })} />
          Text wraps around
        </label>
        <label className="lp-check">
          <input type="checkbox" checked={l.bleed} onChange={(e) => set({ bleed: e.target.checked, w: e.target.checked ? Math.max(l.w, 100) : Math.min(l.w, 100) })} />
          Edge to edge
        </label>
      </div>

      <div className="lp-row">
        <span className="lp-label">Crop</span>
        {[
          [null, 'Original'],
          ['square', 'Square'],
          ['wide', 'Wide'],
          ['tall', 'Tall'],
          ['portrait', 'Portrait'],
        ].map(([c, name]) => (
          <button key={name} className={l.crop === c ? 'on' : ''} onClick={() => set({ crop: c })}>
            {name}
          </button>
        ))}
        {l.crop && (
          <>
            <span className="lp-label small">Focus</span>
            <input type="range" min={0} max={100} value={l.pos} onChange={(e) => set({ pos: Number(e.target.value) })} />
          </>
        )}
      </div>

      <div className="lp-row">
        <span className="lp-label">Picture</span>
        <button onClick={() => onMove(-1)}>↑ Move up</button>
        <button onClick={() => onMove(1)}>↓ Move down</button>
        {onReplace && (
          <label className="lp-file">
            Replace…
            <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && onReplace(e.target.files[0])} />
          </label>
        )}
        <button className="danger" onClick={onDelete}>
          Delete
        </button>
        <button className="lp-done" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}
