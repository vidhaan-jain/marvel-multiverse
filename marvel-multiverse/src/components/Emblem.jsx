import { themeOf } from '../lib/themes.js';

// An illustrated emblem card for a character, place, object or group: colours from its universe,
// a symbol chosen from what it is, and its initials. Never a likeness of the character.

const RULES = [
  [/\b(phoenix|fire|flames?|burn\w*)\b/i, 'flame'],
  [/\b(thunder|lightning|storms?)\b/i, 'bolt'],
  [/\b(vampires?|moon|night|dracula)\b/i, 'moon'],
  [/\b(spider|webs?)\b/i, 'web'],
  [/\b(witch\w*|sorcer\w*|magic\w*|mystic\w*|spells?|demons?|hell)\b/i, 'rune'],
  [/\b(kings?|queens?|princes?|princess|ruler|emperor|throne|gods?|goddess)\b/i, 'crown'],
  [/\b(mutants?|x-men|krakoa)\b/i, 'helix'],
  [/\b(scien\w*|genius|inventor|engineer|doctor|android|robots?|ai|machines?)\b/i, 'atom'],
  [/\b(aliens?|planets?|space|cosmic|celestials?|galaxy|kree|skrulls?)\b/i, 'planet'],
  [/\b(soldiers?|agents?|spy|assassins?|marines?|mercenar\w*|warriors?|fighters?|hunters?|ninjas?)\b/i, 'star'],
];
// each symbol nudges the universe colour a little, so a row of cards isn't all one shade
const TINT = { flame: '#ff9a3c', bolt: '#7fd4ff', moon: '#c8d2ff', web: '#ff6b6b', rune: '#c08bff', crown: '#ffd23d', helix: '#ffe14d', atom: '#5ff2ff', planet: '#8a9bff', star: '#ffffff', peak: '#9fe28a', gem: '#ff7ad9', hex: '#7affc9', orbit: '#b9a4ff', crystal: '#e6e0ff' };
const BY_CAT = { locations: 'peak', objects: 'gem', groups: 'hex', concepts: 'orbit' };

const hex = (c) => {
  c = (c || '#ffffff').trim();
  if (c.length === 4) c = '#' + [...c.slice(1)].map((x) => x + x).join('');
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) || 0);
};
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

const hashN = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) / 997;

// What each card symbol stands for (shown in the glossary's "Card key")
export const SYMBOL_INFO = {
  crown: ['Crown', 'Rulers and gods: kings, queens, princes, emperors and the gods of Asgard, Olympus and the rest. Odin and Loki share it because both have sat on Asgard’s throne. (Thor gets the lightning bolt instead.)'],
  bolt: ['Lightning', 'Masters of storms, thunder and lightning.'],
  flame: ['Flame', 'Fire and the Phoenix: anyone who burns, controls fire or carries the Phoenix Force.'],
  moon: ['Moon', 'Creatures of the night: vampires, Dracula and the servants of the moon god.'],
  web: ['Web', 'Spider-people of every universe.'],
  rune: ['Rune circle', 'Magic: sorcerers, witches, demons and anyone tied to Hell or the mystic arts.'],
  helix: ['Helix', 'Mutants and Inhumans: anyone born with the X-gene or changed by Terrigen, and the X-Men.'],
  atom: ['Atom', 'Science and machines: scientists, inventors, engineers, doctors, androids and AIs.'],
  planet: ['Planet', 'The cosmos: aliens, Kree, Skrulls, Celestials and anyone from out in space.'],
  star: ['Star', 'Fighters: soldiers, agents, spies, assassins, mercenaries, hunters and warriors.'],
  crystal: ['Crystal', 'Everyone else: people whose description doesn’t point to one of the other symbols.'],
  peak: ['Mountain', 'Places: cities, realms, planets and dimensions.'],
  gem: ['Gem', 'Objects: weapons, Stones, devices and other things.'],
  hex: ['Hexagon', 'Groups and species: teams, organisations, armies and peoples.'],
  orbit: ['Orbit', 'Ideas about the multiverse: how time, universes and branches work.'],
};

// Hand-picked symbols for the main characters, where the automatic choice would be misleading
const OVERRIDE = {
  crown: 'odin loki hela t-challa t-chaka thanos knull doom-2099 wilson-fisk hela-rivals frigga laufey namor',
  bolt: 'thor storm thor-rivals',
  flame: 'jean-grey phoenix-rivals johnny-blaze robbie-reyes surtur',
  moon: 'blade dracula-rivals blade-rivals moon-knight-rivals khonshu-rivals',
  web: 'peter-parker-earth-96283 peter-parker-earth-120703 spider-man-rivals peni-parker spider-zero',
  rune: 'stephen-strange agatha-harkness mephistopheles kaecilius wanda-maximoff aisha the-hood ancient-one wong dizang doctor-strange-rivals scarlet-witch-rivals magik-rivals',
  helix: 'logan magneto charles-xavier victor-creed apocalypse apocalypse-rivals sebastian-shaw daisy-johnson hive mystique',
  atom: 'tony-stark bruce-banner howard-stark hank-pym ultron leo-fitz jemma-simmons holden-radcliffe eli-morrow aida arnim-zola bill-foster curt-connors victor-timely kang rocket jane-foster william-stryker ultron-rivals rocket-raccoon-rivals iron-man-rivals',
  planet: 'peter-quill ego yondu ronan-the-accuser mar-vell carol-danvers groot galactus-earth-828 collector grandmaster kingo collector-rivals grandmaster-rivals star-lord-rivals',
  star: 'steve-rogers bucky-barnes phil-coulson natasha-romanoff nick-fury clint-barton peggy-carter elektra-natchios frank-castle billy-russo general-ross deadpool alexei-shostakov melinda-may dreykov sam-wilson william-rawlins gamora nebula red-skull helmut-zemo killmonger abomination iron-fist-rivals stick basha luke-cage jessica-jones matt-murdock wenwu deadpool-rivals captain-america-rivals',
};
const OVERRIDE_BY_ID = Object.fromEntries(Object.entries(OVERRIDE).flatMap(([k, ids]) => ids.split(' ').map((id) => [id, k])));

export function emblemSymbol(e) {
  if (OVERRIDE_BY_ID[e.id]) return OVERRIDE_BY_ID[e.id];
  if (BY_CAT[e.cat]) return BY_CAT[e.cat];
  // only the opening of the description, so a passing mention doesn't decide the symbol
  const text = `${e.name} ${(e.description || []).join(' ').split(/(?<=\.)\s/).slice(0, 2).join(' ')}`;
  for (const [re, s] of RULES) if (re.test(text)) return s;
  return 'crystal';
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
    default:
      return <path {...s} fill={c} fillOpacity=".25" d="M50 14l16 24l-6 44h-20l-6-44z M34 38h32" />;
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
