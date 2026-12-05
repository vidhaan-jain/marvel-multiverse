import { byId } from '../lib/glossary.js';
import { href } from '../lib/router.js';
import Emblem from './Emblem.jsx';
import { getArtMode } from '../lib/artMode.js';

function Person({ m, current }) {
  const e = m.id ? byId[m.id] : null;
  const inner = (
    <>
      <span className="ft-img">{e && (getArtMode() === 'art' || !e.image) ? <Emblem entry={e} size="sm" /> : e?.image ? <img src={e.image} alt="" loading="lazy" /> : <span>{m.name[0]}</span>}</span>
      <span className="ft-name">{m.name}</span>
      {m.note && <span className="ft-note">{m.note}</span>}
    </>
  );
  const cls = `ft-person ${m.id === current ? 'me' : ''} ${e ? '' : 'plain'}`;
  return e ? (
    <a className={cls} href={href('glossary', e.id)}>
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  );
}

function Node({ node, current }) {
  return (
    <li>
      <div className="ft-node">
        {node.members.map((m, i) => (
          <span key={i} className="ft-pair">
            {i > 0 && <span className="ft-plus">+</span>}
            <Person m={m} current={current} />
          </span>
        ))}
      </div>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((c, i) => (
            <Node key={i} node={c} current={current} />
          ))}
        </ul>
      )}
    </li>
  );
}

// Draws a family as a tree, highlighting the person whose profile you are on
export default function FamilyTree({ family, current }) {
  return (
    <figure className="family">
      <figcaption>{family.name}</figcaption>
      <div className="ft-scroll">
        <ul className="ft">
          {family.roots.map((n, i) => (
            <Node key={i} node={n} current={current} />
          ))}
        </ul>
      </div>
    </figure>
  );
}
