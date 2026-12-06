import { useEffect, useRef, useState } from 'react';
import { href } from '../lib/router.js';

// The way into the Easter eggs: type a famous line, press Enter, and see what happens.
const MISSES = ['Nothing happened. Try another line.', 'Hmm. The multiverse did not react. Another one?', 'Not that one. Think of a famous line from the films.', 'Close? Maybe not. Try again.'];

export function SecretInput({ autoFocus = false, onFound }) {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);
  const say = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    let hit = null;
    window.dispatchEvent(new CustomEvent('try-egg', { detail: { text, reply: (id) => (hit = id) } }));
    if (hit) {
      setMsg({ ok: true, t: '✨ You found one!' });
      setText('');
      onFound?.(hit);
    } else setMsg({ ok: false, t: MISSES[Math.floor(Math.random() * MISSES.length)] });
  };
  return (
    <form className="secret-form" onSubmit={say}>
      <input ref={ref} value={text} onChange={(e) => (setText(e.target.value), setMsg(null))} placeholder="Type a famous Marvel line…" aria-label="Type a secret line" />
      <button type="submit">Say it</button>
      {msg && <p className={`secret-msg ${msg.ok ? 'ok' : ''}`}>{msg.t}</p>}
    </form>
  );
}

export default function SecretBox() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className={`secret ${open ? 'open' : ''}`}>
      {open && (
        <div className="secret-panel" role="dialog" aria-label="Secret lines">
          <button className="secret-x" onClick={() => setOpen(false)} aria-label="Close">
            ✕
          </button>
          <b>🔮 Secret lines</b>
          <p>This site has hidden surprises. Type a famous word or line from the films and press Enter.</p>
          <SecretInput autoFocus onFound={() => setTimeout(() => setOpen(false), 900)} />
          <a href={href('trophies')} onClick={() => setOpen(false)}>
            Stuck? See the clues →
          </a>
        </div>
      )}
      <button className="secret-btn" data-tour="secret" onClick={() => setOpen((o) => !o)} title="Secret lines" aria-label="Secret lines">
        🔮
      </button>
    </div>
  );
}
