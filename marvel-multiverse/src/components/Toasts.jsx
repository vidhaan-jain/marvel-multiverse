import { useEffect, useState } from 'react';
import { ACHIEVEMENTS } from '../lib/fun.js';
import { byId } from '../lib/glossary.js';
import { href } from '../lib/router.js';

// Little pop-ups: an achievement unlocked, or new cards for the collection
export default function Toasts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const add = (t) => {
      const id = Math.random().toString(36).slice(2);
      setList((l) => [...l.slice(-3), { ...t, id }]);
      setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 5200);
    };
    const onAch = (e) => {
      const a = ACHIEVEMENTS.find((x) => x.id === e.detail);
      if (a) add({ kind: 'ach', icon: a.icon, title: 'Achievement unlocked', text: a.name, link: href('trophies') });
    };
    const onCards = (e) => {
      const names = e.detail.map((id) => byId[id]?.name.replace(/\s*\(.*\)$/, '')).filter(Boolean);
      add({ kind: 'cards', icon: '🃏', title: `${names.length} new ${names.length === 1 ? 'card' : 'cards'}`, text: names.slice(0, 3).join(', ') + (names.length > 3 ? ` and ${names.length - 3} more` : ''), link: href('collection') });
    };
    window.addEventListener('achievement', onAch);
    window.addEventListener('cards', onCards);
    return () => {
      window.removeEventListener('achievement', onAch);
      window.removeEventListener('cards', onCards);
    };
  }, []);
  return (
    <div className="fun-toasts">
      {list.map((t) => (
        <a key={t.id} className={`fun-toast ${t.kind}`} href={t.link}>
          <span className="fun-toast-icon">{t.icon}</span>
          <span>
            <b>{t.title}</b>
            <small>{t.text}</small>
          </span>
        </a>
      ))}
    </div>
  );
}
