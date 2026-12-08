import { themeOf } from '../lib/themes.js';
import { powerOf, POWER_INFO } from '../lib/powers.js';

// An illustrated emblem card for a character, place, object or group: colours from its universe,
// a symbol chosen from what it is, and its initials. Never a likeness of the character.

const TINT = { flame: '#ff9a3c', bolt: '#7fd4ff', moon: '#c8d2ff', web: '#ff6b6b', rune: '#c08bff', crown: '#ffd23d', helix: '#ffe14d', atom: '#5ff2ff', planet: '#8a9bff', star: '#ffffff', peak: '#9fe28a', gem: '#ff7ad9', hex: '#7affc9', orbit: '#b9a4ff', crystal: '#e6e0ff', mind: '#ffe066', hourglass: '#7dffb0', quantum: '#ff6ad5', fist: '#9dff6a', shield: '#6aa8ff', armor: '#ff7a5c' };
const BY_CAT = { locations: 'peak', objects: 'gem', groups: 'hex', concepts: 'orbit' };

const hex = (c) => {
  c = (c || '#ffffff').trim();
  if (c.length === 4) c = '#' + [...c.slice(1)].map((x) => x + x).join('');
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) || 0);
};
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

const hashN = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) / 997;

// What each card symbol stands for (shown in the glossary's "Card key" and on the Power page)
export const SYMBOL_INFO = {
  ...POWER_INFO,
  peak: ['Mountain', 'Places: cities, realms, planets and dimensions.'],
  gem: ['Gem', 'Objects: weapons, Stones, devices and other things.'],
  hex: ['Hexagon', 'Groups and species: teams, organisations, armies and peoples.'],
  orbit: ['Orbit', 'Ideas about the multiverse: how time, universes and branches work.'],
};

export function emblemSymbol(e) {
  if (BY_CAT[e.cat]) return BY_CAT[e.cat];
  return powerOf(e);
}

const initials = (name) =>
  name
    .replace(/\(.*?\)/g, '')
    .split(/[\s-]+/)
    .filter((w) => /^[A-Z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('') || name[0];

export function Symbol({ kind, c }) {
  const s = { fill: 'none', stroke: c, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (kind) {
    case 'flame':
      return <path {...s} fill={c} fillOpacity=".25" d="M50 18c10 14 22 22 18 40c-2 12-10 20-18 22c-8-2-16-10-18-22c-2-10 4-16 8-22c2 8 6 10 8 10c-4-10 0-20 2-28z" />;
    case 'bolt':
      return <path {...s} fill={c} fillOpacity=".25" d="M56 14L30 54h18l-6 32l28-44H52z" />;
    case 'moon':
      return <path {...s} fill={c} fillOpacity=".25" d="M62 20a30 30 0 1 0 0 60a24 24 0 1 1 0-60z" />;
    case 'web':
      return (
        <g {...s} strokeWidth="2.2">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <line key={i} x1="50" y1="50" x2={50 + 36 * Math.cos((i * Math.PI) / 4)} y2={50 + 36 * Math.sin((i * Math.PI) / 4)} />
          ))}
          {[12, 22, 32].map((r) => (
            <polygon key={r} points={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `${50 + r * Math.cos((i * Math.PI) / 4)},${50 + r * Math.sin((i * Math.PI) / 4)}`).join(' ')} />
          ))}
        </g>
      );
    case 'rune':
      return (
        <g {...s}>
          <circle cx="50" cy="50" r="32" />
          <circle cx="50" cy="50" r="22" strokeDasharray="4 5" />
          <path d="M50 22v56M26 64l48-28M26 36l48 28" strokeWidth="2" />
        </g>
      );
    case 'crown':
      return <path {...s} fill={c} fillOpacity=".25" d="M22 68l-4-34l18 16l14-22l14 22l18-16l-4 34z" />;
    case 'helix':
      return (
        <g {...s}>
          <path d="M34 16c0 22 32 22 32 34s-32 12-32 34" />
          <path d="M66 16c0 22-32 22-32 34s32 12 32 34" />
          <path d="M40 30h20M40 70h20M44 50h12" strokeWidth="2" />
        </g>
      );
    case 'atom':
      return (
        <g {...s} strokeWidth="2.6">
          <ellipse cx="50" cy="50" rx="34" ry="12" />
          <ellipse cx="50" cy="50" rx="34" ry="12" transform="rotate(60 50 50)" />
          <ellipse cx="50" cy="50" rx="34" ry="12" transform="rotate(120 50 50)" />
          <circle cx="50" cy="50" r="5" fill={c} />
        </g>
      );
    case 'planet':
      return (
        <g {...s}>
          <circle cx="50" cy="50" r="20" fill={c} fillOpacity=".25" />
          <ellipse cx="50" cy="50" rx="38" ry="11" transform="rotate(-18 50 50)" />
        </g>
      );
    case 'star':
      return <polygon {...s} fill={c} fillOpacity=".25" points="50,16 59,40 84,40 64,55 72,80 50,65 28,80 36,55 16,40 41,40" />;
    case 'peak':
      return <path {...s} fill={c} fillOpacity=".2" d="M14 76l24-38l12 16l10-22l26 44z" />;
    case 'gem':
      return <path {...s} fill={c} fillOpacity=".25" d="M30 30h40l12 14l-32 38l-32-38zM18 44h64M42 30l-6 14l14 38l14-38l-6-14" />;
    case 'hex':
      return (
        <g {...s}>
          <polygon points="50,16 80,33 80,67 50,84 20,67 20,33" fill={c} fillOpacity=".18" />
          <polygon points="50,30 66,40 66,60 50,70 34,60 34,40" />
        </g>
      );
    case 'orbit':
      return (
        <g {...s}>
          <circle cx="50" cy="50" r="10" fill={c} fillOpacity=".4" />
          <circle cx="50" cy="50" r="24" strokeDasharray="6 6" />
          <circle cx="50" cy="50" r="36" />
        </g>
      );
    case 'mind':
      return (
        <g {...s}>
          <path d="M14 50c10-16 22-24 36-24s26 8 36 24c-10 16-22 24-36 24s-26-8-36-24z" fill={c} fillOpacity=".18" />
          <circle cx="50" cy="50" r="11" fill={c} fillOpacity=".45" />
          <path d="M50 12v8M50 80v8M24 20l5 6M76 20l-5 6M24 80l5-6M76 80l-5-6" strokeWidth="2.2" />
        </g>
      );
    case 'hourglass':
      return (
        <g {...s}>
          <path d="M28 16h44M28 84h44M32 16c0 22 36 22 36 34s-36 12-36 34M68 16c0 22-36 22-36 34s36 12 36 34" />
          <path d="M40 74c4-6 16-6 20 0z" fill={c} fillOpacity=".5" stroke="none" />
          <path d="M50 52v14" strokeWidth="1.6" strokeDasharray="2 3" />
        </g>
      );
    case 'quantum':
      return (
        <g {...s}>
          <rect x="18" y="18" width="64" height="64" rx="4" fill={c} fillOpacity=".12" />
          <rect x="32" y="32" width="36" height="36" rx="3" />
          <rect x="43" y="43" width="14" height="14" rx="2" fill={c} fillOpacity=".5" />
          <path d="M18 18l14 14M82 18L68 32M18 82l14-14M82 82L68 68" strokeWidth="2" />
        </g>
      );
    case 'fist':
      return (
        <g {...s}>
          <path d="M30 44c0-6 4-9 8-9h28c5 0 8 4 8 9v14c0 12-8 22-22 22h-6c-10 0-16-8-16-18z" fill={c} fillOpacity=".22" />
          <path d="M38 35v-6c0-4 3-6 6-6s6 2 6 6v6M50 35v-8c0-4 3-6 6-6s6 2 6 6v8M62 35v-4c0-4 3-6 6-6s6 2 6 6v14" />
          <path d="M30 52h18c4 0 6 3 6 6s-2 6-6 6h-8" />
          <path d="M18 30l6 4M14 46h8M20 62l6-3" strokeWidth="2" />
        </g>
      );
    case 'shield':
      return (
        <g {...s}>
          <path d="M50 14l30 10v22c0 20-14 34-30 40c-16-6-30-20-30-40V24z" fill={c} fillOpacity=".22" />
          <path d="M50 26l18 6v14c0 12-8 21-18 26c-10-5-18-14-18-26V32z" />
          <path d="M50 38v22M40 49h20" strokeWidth="2.6" />
        </g>
      );
    case 'armor':
      return (
        <g {...s}>
          <path d="M26 30c0-10 10-16 24-16s24 6 24 16v24c0 14-10 26-24 30c-14-4-24-16-24-30z" fill={c} fillOpacity=".22" />
          <path d="M34 42h12l2 6M66 42H54l-2 6" strokeWidth="3.4" />
          <path d="M40 66h20M44 72h12M50 14v12" strokeWidth="2" />
        </g>
      );
    default:
      return (
        <g {...s}>
          <circle cx="50" cy="32" r="12" fill={c} fillOpacity=".25" />
          <path d="M26 82c0-16 10-28 24-28s24 12 24 28" fill={c} fillOpacity=".18" />
        </g>
      );
  }
}

export default function Emblem({ entry, universe, size = 'md', showName = false }) {
  // places and objects have a full illustration of their own
  if (entry.art)
    return (
      <span className={`emblem emblem-${size} emblem-art`} title={entry.name}>
        <img src={entry.art} alt="" loading="lazy" />
        {showName && <span className="emblem-name">{entry.name}</span>}
      </span>
    );
  const u = universe || entry.universes?.[0] || 'earth-616';
  const t = themeOf(u);
  const kind = emblemSymbol(entry);
  const base = /^#(000|fff)/i.test(t.border || '') ? '#e9e2ff' : t.border;
  const accent = mix(base, TINT[kind] || '#ffffff', 0.38);
  return (
    <span className={`emblem emblem-${size}`} style={{ '--em-bg': t.frame, '--em-acc': accent }} title={entry.name}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <radialGradient id={`eg-${entry.id}`} cx="50%" cy="38%">
            <stop offset="0" stopColor={accent} stopOpacity=".55" />
            <stop offset="1" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="46" r="44" fill={`url(#eg-${entry.id})`} />
        <g opacity=".22" stroke={accent} strokeWidth="1">
          {Array.from({ length: 16 }, (_, k) => (
            <line key={k} x1="50" y1="46" x2={50 + 60 * Math.cos((k * Math.PI) / 8)} y2={46 + 60 * Math.sin((k * Math.PI) / 8)} />
          ))}
        </g>
        <circle cx="50" cy="46" r="40" fill="none" stroke={accent} strokeOpacity=".45" strokeWidth="1" />
        <circle cx="50" cy="46" r="36" fill="none" stroke={accent} strokeOpacity=".3" strokeWidth=".8" strokeDasharray="1.5 3" />
        {Array.from({ length: 9 }, (_, k) => {
          const h = (entry.id.charCodeAt(k % entry.id.length) * (k + 3)) % 97;
          return <circle key={'s' + k} cx={6 + ((h * 7) % 88)} cy={4 + ((h * 13) % 84)} r={0.6 + (h % 3) * 0.4} fill="#fff" opacity=".7" />;
        })}
        <Symbol kind={kind} c={accent} />
      </svg>
      <span className="emblem-ini">{initials(entry.name)}</span>
      {showName && <span className="emblem-name">{entry.name}</span>}
    </span>
  );
}
