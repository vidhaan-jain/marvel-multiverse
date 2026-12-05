// How a picture sits on the page. Stored in the chapter file after the picture's address:
//
//   ![caption](images/book/a18-3.webp "w=40 right wrap")
//
//   w=NN        width as a percentage of the text column (5–100). With "bleed", up to 130.
//   left / center / right   where it sits
//   wrap        let the text flow around it (only for left / right)
//   bleed       break out of the card edges, edge to edge
//   crop=square | wide | tall | portrait    crop to a shape (default: the picture's own shape)
//   pos=NN      which part stays in view when cropped (0 = top/left … 100 = bottom/right)
//
// The older words still work: "wide", "side" and "plate".

export const CROPS = { square: '1 / 1', wide: '16 / 9', tall: '3 / 4', portrait: '2 / 3' };

export function parseLayout(raw) {
  const s = (raw || 'wide').trim();
  if (s === 'wide') return { w: 100, align: 'center', wrap: false, bleed: false, crop: null, pos: 50 };
  if (s === 'side') return { w: 44, align: 'right', wrap: true, bleed: false, crop: null, pos: 50 };
  if (s === 'plate') return { w: 100, align: 'center', wrap: false, bleed: true, crop: null, pos: 50 };
  const out = { w: 100, align: 'center', wrap: false, bleed: false, crop: null, pos: 50 };
  for (const t of s.split(/\s+/)) {
    const [k, v] = t.split('=');
    if (k === 'w') out.w = Math.max(5, Math.min(130, Number(v) || 100));
    else if (k === 'left' || k === 'right' || k === 'center') out.align = k;
    else if (k === 'wrap') out.wrap = true;
    else if (k === 'bleed') out.bleed = true;
    else if (k === 'crop' && CROPS[v]) out.crop = v;
    else if (k === 'pos') out.pos = Math.max(0, Math.min(100, Number(v) || 50));
  }
  if (!out.bleed) out.w = Math.min(out.w, 100);
  return out;
}

export function toLayout(l) {
  const parts = [`w=${Math.round(l.w)}`, l.align];
  if (l.wrap && l.align !== 'center') parts.push('wrap');
  if (l.bleed) parts.push('bleed');
  if (l.crop) parts.push(`crop=${l.crop}`);
  if (l.crop && l.pos !== 50) parts.push(`pos=${Math.round(l.pos)}`);
  return parts.join(' ');
}

// Inline styles for a picture with this layout
export function figureStyle(l) {
  const float = l.wrap && l.align !== 'center' ? l.align : 'none';
  const style = { width: `${l.w}%`, '--w': `${Math.min(l.w, 100)}%` };
  if (float !== 'none') {
    style.float = float;
    style.margin = float === 'right' ? '0.3em -0px 1em 1.4em' : '0.3em 1.4em 1em 0';
  } else {
    style.clear = 'both';
    style.marginLeft = l.align === 'left' ? 0 : 'auto';
    style.marginRight = l.align === 'right' ? 0 : 'auto';
  }
  return style;
}
