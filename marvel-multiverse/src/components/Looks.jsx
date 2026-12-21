import { useEffect, useRef, useState } from 'react';

// The desktop widget (Rainmeter) can't always show .webp or .avif, so those are saved as .jpg
async function widgetFriendly(f) {
  if (!/image\/(webp|avif|heic)/.test(f.type)) return { body: f, name: f.name };
  try {
    const bmp = await createImageBitmap(f);
    const c = document.createElement('canvas');
    c.width = bmp.width;
    c.height = bmp.height;
    c.getContext('2d').drawImage(bmp, 0, 0);
    const body = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92));
    return { body, name: f.name.replace(/\.\w+$/, '') + '.jpg' };
  } catch {
    return { body: f, name: f.name };
  }
}

// A character's pictures: the ones from the book plus your own in public/images/looks/<id>/.
// While the site runs on your computer (npm run dev) you can drop new pictures straight
// onto this box: they are saved into that folder, and the desktop widget shows them too.
export default function Looks({ entry, onZoom, onFirst, hint = true }) {
  const [live, setLive] = useState(null); // files in the folder right now (only during npm run dev)
  const [busy, setBusy] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const folder = `public\\images\\looks\\${entry.id}`;

  const load = () =>
    fetch(`/__editor/looks?id=${entry.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setLive(j?.files || null))
      .catch(() => setLive(null));
  useEffect(() => {
    load();
  }, [entry.id]);

  const own = live ? live.map((f) => ({ src: `images/looks/${entry.id}/${f}`, label: f })) : entry.gallery.filter((g) => !g.slug);
  const book = entry.gallery.filter((g) => g.slug);
  const pics = [...own, ...book];
  useEffect(() => {
    onFirst?.(pics[0]?.src || null);
  }, [pics[0]?.src]);

  const upload = async (files) => {
    const list = [...files].filter((f) => /^image\//.test(f.type));
    for (const [i, f] of list.entries()) {
      setBusy(`Saving ${i + 1} of ${list.length}…`);
      const { body, name } = await widgetFriendly(f);
      const r = await fetch(`/__editor/look?id=${entry.id}&name=${encodeURIComponent(name)}`, { method: 'POST', body }).catch(() => null);
      if (!r?.ok) {
        setBusy(`Couldn’t save ${f.name}. Is the site running with npm run dev?`);
        return;
      }
    }
    setBusy(list.length ? `Saved ${list.length} ${list.length === 1 ? 'picture' : 'pictures'}.` : 'Those weren’t pictures.');
    load();
  };

  const canAdd = live !== null;
  return (
    <section className="appears look-box">
      <h2>
        Pictures <span className="count">{pics.length}</span>
      </h2>
      {pics.length > 0 && (
        <div className="look-grid">
          {pics.map((g) => (
            <button key={g.src} className="look" onClick={() => onZoom?.(g.src)} title={g.label || ''}>
              <img src={g.src} alt={g.label || entry.name} loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {canAdd && (
        <div
          className={`look-drop ${over ? 'over' : ''}`}
          onDragOver={(ev) => {
            ev.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(ev) => {
            ev.preventDefault();
            setOver(false);
            upload(ev.dataTransfer.files);
          }}
          onClick={() => input.current?.click()}
        >
          <b>Drop pictures of {entry.name.replace(/\s*\(.*\)$/, '')} here</b>
          <span>or click to choose them. They are saved in {folder}</span>
          {busy && <em>{busy}</em>}
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(ev) => upload(ev.target.files)} />
        </div>
      )}
      {!canAdd && hint && pics.length === 0 && (
        <p className="look-hint">
          No pictures yet. Put them in <code>{folder}</code>.
        </p>
      )}
    </section>
  );
}
