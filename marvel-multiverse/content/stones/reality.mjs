// REALITY: the other dimensions and the What If realities, apart from the universes and the timeline.
// Dimensions: places that are not anywhere in space. Each event is [what happened, chapter, a word from that paragraph].

const DIMENSIONS = [
  {
    id: 'quantum-realm',
    name: 'The Quantum Realm',
    kind: 'Beneath everything',
    colour: '#ff6ad5',
    text: 'A whole world below the smallest things, where time and space bend. People who shrink far enough fall into it, and a few have lived there for years.',
    ev: [
      ['Janet van Dyne shrinks between the atoms and is lost', 'chapter-19-into-the-unknown', 'Quantum Realm'],
      ['Scott Lang falls in, and finds the way back', 'chapter-40-size-doesn-t-matter', 'Quantum Realm'],
      ['Five years pass outside while Scott is gone five hours', 'chapter-52-endgame', 'Quantum Realm'],
      ['The Langs and the van Dynes are pulled into Kang’s empire', 'chapter-66-the-quantum-realm', 'Quantum Realm'],
    ],
  },
  {
    id: 'dark-dimension',
    name: 'The Dark Dimension',
    kind: 'A realm without time',
    colour: '#c08bff',
    text: 'A realm of shifting colour and no time at all, ruled by Dormammu. Sorcerers who draw on it can live for ever, at a price.',
    ev: [
      ['Dormammu reaches out of the dark', 'chapter-03-gods-kings-and-hidden-wars', 'Dark Dimension'],
      ['Strange bargains with Dormammu, over and over', 'chapter-45-the-sorcerer-supreme', 'Dark Dimension'],
    ],
  },
  {
    id: 'mirror-dimension',
    name: 'The Mirror Dimension',
    kind: 'A reflection of our world',
    colour: '#7fd4ff',
    text: 'A copy of the real world that sorcerers can fold and bend like paper without harming anything outside.',
    ev: [
      ['Strange’s first fight in a folding city', 'chapter-45-the-sorcerer-supreme', 'Mirror Dimension'],
      ['Peter is trapped in a world that bends', 'chapter-61-spider-men', 'Mirror Dimension'],
    ],
  },
  {
    id: 'soul-world',
    name: 'The Soul World',
    kind: 'Inside a Stone',
    colour: '#ff8a3d',
    text: 'A quiet place of orange light inside the Soul Stone, where Thanos met the daughter he had given up.',
    ev: [['Thanos meets Gamora as a child', 'chapter-49-infinity-war', 'place of orange light']],
  },
  {
    id: 'ancestral-plane',
    name: 'The Ancestral Plane',
    kind: 'Where the kings wait',
    colour: '#b9a4ff',
    text: 'A purple sky over the savannah where the kings of Wakanda go after death, and where a new king can speak with them.',
    ev: [
      ['T’Challa meets his father among the ancestors', 'chapter-47-ragnarok', 'ncestral'],
      ['Shuri goes looking for her family', 'chapter-55-vibranium-war', 'ncestral'],
    ],
  },
  {
    id: 'valhalla',
    name: 'Valhalla and Eternity',
    kind: 'After death',
    colour: '#ffd23d',
    text: 'Valhalla, the hall of warriors who die well, and Eternity, the being at the centre of everything who grants a single wish.',
    ev: [
      ['A Valkyrie’s promise', 'chapter-48-trouble-before-a-storm', 'Valhalla'],
      ['Gorr reaches Eternity, and Jane goes to Valhalla', 'chapter-56-the-god-butcher', 'Eternity'],
    ],
  },
  {
    id: 'duat',
    name: 'The Duat',
    kind: 'The Egyptian afterlife',
    colour: '#5ff2ff',
    text: 'The boat across the sands of the dead, where Taweret weighs a heart before the Field of Reeds.',
    ev: [['Marc and Steven wake on a boat in the afterlife', 'chapter-54-soldiers', 'Duat|Field of Reeds']],
  },
  {
    id: 'noor',
    name: 'The Noor Dimension',
    kind: 'Home of the djinn',
    colour: '#3ff2c6',
    text: 'The world of light the Clandestines were banished from. Kamala’s bangle opens a door to it.',
    ev: [['Kamala’s bangle and the veil', 'chapter-62-marvels', 'Noor']],
  },
  {
    id: 'hex',
    name: 'The Westview Hex',
    kind: 'A reality made by grief',
    colour: '#ff3b47',
    text: 'A town Wanda rewrote into a television show, with a family she made from her own magic.',
    ev: [['Westview vanishes behind a wall of static', 'chapter-53-west-view', 'Hex']],
  },
  {
    id: 'witches-road',
    name: 'The Witches’ Road',
    kind: 'A path of trials',
    colour: '#9fe28a',
    text: 'A road from an old witches’ song, with a trial at every turn. It only became real because Billy believed in it.',
    ev: [['Agatha’s coven walks the Road', 'chapter-64-incursions', 'Witches. Road']],
  },
  {
    id: 'mindspace',
    name: 'Mindspace',
    kind: 'A world of code',
    colour: '#ffe066',
    text: 'The world inside Vision’s mind, where his AIs lived and Ultron was locked in the attic.',
    ev: [['Vision’s mind, and what was hiding in it', 'chapter-71-the-ghost-of-ultron', 'Mindspace|mind.space']],
  },
  {
    id: 'end-of-time',
    name: 'The End of Time',
    kind: 'Outside of time',
    colour: '#3ddc84',
    text: 'The Citadel of He Who Remains, the TVA built around it, and the Void below, where pruned things are thrown away.',
    ev: [
      ['Loki is taken to the TVA', 'chapter-59-god-of-time', 'end of time|End of Time'],
      ['The Void, where pruned things go', 'chapter-60-the-time-variance-authority', 'the Void'],
      ['The Temporal Loom', 'chapter-59-god-of-time', 'Temporal Loom'],
    ],
  },
  {
    id: 'sanctum-infinitum',
    name: 'Sanctum Infinitum',
    kind: 'A bubble out of the multiverse',
    colour: '#c08bff',
    text: 'Strange Supreme’s palace in the bubble of his lost universe, full of cells for the most powerful beings he could find.',
    ev: [['Strange Supreme’s prison', 'what-if-strange-supreme-intervened', 'Sanctum Infinitum']],
  },
  {
    id: 'observational-plane',
    name: 'The Observational Plane',
    kind: 'Above every reality',
    colour: '#e6e0ff',
    text: 'The fifth-dimensional home of the Watchers, who look down on every reality and are sworn never to step in.',
    ev: [
      ['The Watcher breaks his oath', 'what-if-the-watcher-broke-his-oath', 'Watcher'],
      ['The Watchers’ trials', 'what-if-what-if', 'ifth [Dd]imension|Watcher'],
    ],
  },
];

export async function build({ links, book, problems }) {
  const whatifs = (await import('../whatifs.json', { with: { type: 'json' } })).default;
  const chapters = book.stories.filter((s) => s.type === 'chapter');
  // which chapter each What If branches off, and the question it asks
  const from = {};
  for (const [slug, qs] of Object.entries(whatifs)) for (const q of qs) if (q.link && !from[q.link]) from[q.link] = { slug, q: q.q };
  let lastChapter = null;
  const realities = [];
  for (const s of book.stories) {
    if (s.type === 'chapter') lastChapter = s.slug;
    if (s.type !== 'what-if') continue;
    const f = from[s.slug];
    const first = s.sections[0]?.blocks.find((b) => b.t === 'p')?.text || '';
    realities.push({
      slug: s.slug,
      title: s.title,
      q: f?.q || null,
      from: f?.slug || null,
      after: lastChapter,
      watcher: !f, // the Watcher's own stories, which happen outside every reality
      opening: first.split(/(?<=[.!?])\s/)[0],
    });
  }
  for (const r of realities) if (!chapters.find((c) => c.slug === (r.from || r.after))) problems.push('reality: no chapter for ' + r.slug);
  return {
    dimensions: DIMENSIONS.map((d) => ({ ...d, ev: links(d.ev, 'reality/' + d.id) })),
    realities,
  };
}
