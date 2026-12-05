import { entries } from '../lib/glossary.js';
import { href } from '../lib/router.js';
import Emblem from './Emblem.jsx';

// "In this chapter": emblem cards for the characters who appear most in a story.
// Book chapters take them from the glossary; Rivals episodes list theirs in the header as  cast: A, B, C
// a word or two that picks each Rivals hero's symbol (see Emblem.jsx) — symbols only, never a likeness
const HINT = {
  Galacta: 'cosmic planet', 'Doom 2099': 'ruler king', Loki: 'magic', Thor: 'thunder', Hela: 'queen', Hulk: 'scientist',
  Venom: 'alien', 'Star-Lord': 'space', 'Rocket Raccoon': 'engineer', 'Iron Fist': 'fighter', Knull: 'god king',
  Magneto: 'mutant', 'Scarlet Witch': 'witch', Storm: 'storm', Psylocke: 'ninja', Namor: 'king', Mantis: 'alien',
  'Jeff the Land Shark': 'ocean', Wolverine: 'mutant', Hawkeye: 'hunter', 'Captain America': 'soldier', 'Winter Soldier': 'soldier',
  Dracula: 'vampire', Blade: 'hunter', Cloak: 'night', Dagger: 'lightning', 'Doctor Strange': 'sorcerer', 'Spider-Man': 'web',
  'Squirrel Girl': 'warrior', 'Iron Man': 'inventor', Ultron: 'robot', Magik: 'sorcerer', Groot: 'planet',
  Phoenix: 'phoenix', Angela: 'warrior', Mephisto: 'demon', Rogue: 'mutant', Gambit: 'mutant', 'Moon Knight': 'moon',
  'Human Torch': 'fire', Deadpool: 'mercenary', 'Jean Grey': 'phoenix', Daredevil: 'demon',
};
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function castOf(story, max = 10) {
  if (story.cast?.length) {
    // side stories (Marvel Rivals, X-Men '97) list their heroes in the header; find each one's glossary entry in that story's universe
    const uni = story.universes?.[0] || 'rivals';
    return story.cast.map((name) => {
      const hit = entries.find((e) => e.universes.includes(uni) && e.cat === 'characters' && (e.name.replace(/\s*\(.*\)$/, '') === name || e.aliases.includes(name)));
      const entry =
        uni === 'rivals' || !hit
          ? { id: hit ? hit.id : 'rv-' + slugify(name), name, cat: 'characters', universes: [uni], description: [HINT[name] || name] }
          : { ...hit, name };
      return { entry, universe: uni, link: !!hit };
    });
  }
  return entries
    .filter((e) => e.cat === 'characters')
    .map((e) => ({ e, a: e.appearances?.find((a) => a.slug === story.slug) }))
    .filter((x) => x.a)
    .sort((x, y) => y.a.count - x.a.count)
    .slice(0, max)
    .map(({ e }) => ({ entry: e, universe: e.universes.find((u) => story.universes.includes(u)) || e.universes[0], link: true }));
}

export default function Cast({ story }) {
  const cast = castOf(story);
  if (!cast.length) return null;
  return (
    <div className="cast">
      <p className="cast-label">{story.type === 'rivals' || story.type === 'xmen97' ? 'Heroes in this episode' : 'In this story'}</p>
      <div className="cast-row">
        {cast.map(({ entry, universe, link }) =>
          link ? (
            <a key={entry.id} className="cast-item" href={href('glossary', entry.id)}>
              <Emblem entry={entry} universe={universe} size="sm" />
              <span>{entry.name.replace(/\s*\(.*\)$/, '')}</span>
            </a>
          ) : (
            <span key={entry.id} className="cast-item">
              <Emblem entry={entry} universe={universe} size="sm" />
              <span>{entry.name}</span>
            </span>
          )
        )}
      </div>
    </div>
  );
}
