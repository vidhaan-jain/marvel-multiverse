import { byId, wikiFor } from '../lib/glossary.js';
import UniversePill from './UniversePill.jsx';
import Emblem from './Emblem.jsx';
import { useArtMode } from '../lib/artMode.js';

// Small floating card shown when hovering/tapping a linked name in a chapter
export default function TermCard({ id, anchor, onEnter, onLeave }) {
  const e = byId[id];
  const [mode] = useArtMode();
  if (!e || !anchor) return null;
  const r = anchor.getBoundingClientRect();
  const below = r.top < 260;
  const left = Math.min(Math.max(12, r.left + r.width / 2 - 160), window.innerWidth - 332);
  const style = below ? { top: r.bottom + 10, left } : { top: r.top - 10, left, transform: 'translateY(-100%)' };
  const universe = e.universes.find((u) => u !== 'outside') || e.universes[0];
  return (
    <div className="term-card" style={style} onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {mode === 'art' || !e.image ? <Emblem entry={e} size="md" /> : <img src={e.image} alt="" />}
      <div>
        <p className="tc-cat">{e.catName.replace(/s$/, '').replace('Groups & specie', 'Group')}</p>
        <b>{e.name}</b>
        {universe && <UniversePill id={universe} small />}
        <p>{e.description[0]?.split(/(?<=\.)\s/)[0]}</p>
        <a href={'#/glossary/' + e.id}>Open in glossary →</a>
        <a href={wikiFor(e).url} target="_blank" rel="noreferrer" className="tc-wiki">
          Marvel wiki ↗
        </a>
      </div>
    </div>
  );
}
