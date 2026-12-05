import { useRef } from 'react';
import { parseLayout, figureStyle, CROPS } from '../lib/figure.js';

// A picture in a chapter. In edit mode it can be selected and resized by dragging its corner.
export default function Figure({ b, onOpen, editing, selected, onSelect, onResize }) {
  const ref = useRef(null);
  const l = parseLayout(b.layout);
  const style = figureStyle(l);
  if (l.bleed) {
    style.width = `calc(${l.w}% + 2 * var(--pad))`;
    style.marginLeft = `calc((100% - ${l.w}%) / 2 - var(--pad))`;
    style.marginRight = `calc((100% - ${l.w}%) / 2 - var(--pad))`;
  }
  const imgStyle = l.crop ? { aspectRatio: CROPS[l.crop], objectFit: 'cover', objectPosition: `50% ${l.pos}%` } : undefined;

  // drag the corner handle to resize (width as % of the text column)
  const startResize = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const fig = ref.current;
    const col = fig.parentElement;
    const cs = getComputedStyle(col);
    const colW = col.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const rect = fig.getBoundingClientRect();
    const anchorRight = l.align === 'right';
    const move = (ev) => {
      let px;
      if (l.align === 'center') px = Math.abs(ev.clientX - (rect.left + rect.width / 2)) * 2;
      else px = anchorRight ? rect.right - ev.clientX : ev.clientX - rect.left;
      const pct = Math.round((px / colW) * 100);
      onResize(Math.max(5, Math.min(l.bleed ? 130 : 100, pct)));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      // letting go of the mouse also fires a click; don't let it deselect the picture
      const swallow = (ev) => ev.stopPropagation();
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 80);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <figure
      ref={ref}
      className={`fig flex ${l.bleed ? 'bleed' : ''} ${editing ? 'editable' : ''} ${selected ? 'selected' : ''}`}
      style={style}
      onClick={(e) => {
        if (editing) {
          e.stopPropagation();
          onSelect();
        } else onOpen(b);
      }}
    >
      <img src={b.src} alt={b.alt || ''} loading="lazy" style={imgStyle} draggable={false} />
      {editing && selected && (
        <>
          <span className="fig-size">{Math.round(l.w)}%</span>
          <span className={`fig-handle ${l.align === 'right' ? 'left' : 'right'}`} onPointerDown={startResize} title="Drag to resize" />
        </>
      )}
    </figure>
  );
}
