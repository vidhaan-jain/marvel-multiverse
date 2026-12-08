// SOUL: Who They Became. Each arc follows one character from who they were to who they became,
// in the order the book tells it. A stop is [what changed, chapter, a word from that paragraph].
const ARCS = [
  {
    id: 'tony-stark',
    from: 'A weapons dealer who never looked at who his weapons hurt',
    to: 'The man who gave his life so everyone else could come home',
    stops: [
      ['In a cave in Afghanistan, he sees his own bombs in the wrong hands', 'chapter-30-man-in-a-cave', 'Afghanistan'],
      ['He tells the whole world: I am Iron Man', 'chapter-30-man-in-a-cave', 'I am Iron Man'],
      ['He flies a nuclear missile into the sky over New York', 'chapter-33-earth-s-mightiest-heroes', 'missile coming in hot'],
      ['He cannot sleep, and builds suit after suit', 'chapter-34-the-mandarin', 'suit after suit'],
      ['He builds Ultron to protect the world, and almost ends it', 'chapter-39-age-of-ultron', 'Ultron'],
      ['He signs the Accords, and loses his friends', 'chapter-42-civil-war', 'Accords'],
      ['He snaps his fingers: I am Iron Man', 'chapter-52-endgame', 'I am Iron Man'],
    ],
  },
  {
    id: 'steve-rogers',
    from: 'A skinny kid from Brooklyn who would not back down from a fight',
    to: 'An old man on a bench who finally got his dance',
    stops: [
      ['A small, sick boy in Brooklyn with a best friend called Bucky', 'chapter-08-brooklyn-brothers', 'Brooklyn'],
      ['He promises Peggy a dance', 'chapter-09-shadows-of-hydra', 'dance'],
      ['He flies the Valkyrie into the ice', 'chapter-10-the-final-flight', 'Arctic'],
      ['He learns S.H.I.E.L.D. is Hydra', 'chapter-36-project-insight', 'S.H.I.E.L.D. was Hydra'],
      ['He fights Tony in Siberia for Bucky, and leaves the shield behind', 'chapter-42-civil-war', 'edge of his shield'],
      ['He gets the shield back, and a team', 'chapter-52-endgame', 'shield'],
      ['He goes back to Peggy, and grows old with her', 'chapter-52-endgame', 'old man sitting on a bench'],
    ],
  },
  {
    id: 'loki',
    from: 'A prince who wanted a throne that was never his',
    to: 'The god who holds all of time together, alone',
    stops: [
      ['A Frost Giant baby, taken from Jotunheim by Odin', 'chapter-03-gods-kings-and-hidden-wars', 'son of Laufey'],
      ['Thor is banished, and Loki takes his chance', 'chapter-32-a-test-for-the-worthy', 'Loki'],
      ['He brings an army to New York', 'chapter-33-earth-s-mightiest-heroes', 'Loki'],
      ['His mother dies, and he grieves in a cell', 'chapter-35-the-convergence', 'Frigga'],
      ['Another Loki escapes with the Tesseract and is caught by the TVA', 'chapter-59-god-of-time', 'TVA'],
      ['He had become the god of stories', 'chapter-59-god-of-time', 'god of stories'],
      ['He takes the throne at the end of time, holding the branches together', 'chapter-59-god-of-time', 'Loki sat on his throne'],
    ],
  },
  {
    id: 'thor',
    from: 'An arrogant prince who started a war for fun',
    to: 'A father, raising a little girl called Love',
    stops: [
      ['His arrogance starts a war, and Odin throws him out of Asgard', 'chapter-32-a-test-for-the-worthy', 'Frost Giants'],
      ['Asgard is destroyed, and he becomes king of the survivors', 'chapter-47-ragnarok', 'Ragnarok came'],
      ['He forges a new weapon in a dying star', 'chapter-49-infinity-war', 'Stormbreaker'],
      ['He finds the strength to fight again', 'chapter-52-endgame', 'Stormbreaker'],
      ['Gorr’s daughter Love becomes his', 'chapter-56-the-god-butcher', 'Love'],
    ],
  },
  {
    id: 'natasha-romanoff',
    from: 'A girl taken by the Red Room and made into a weapon',
    to: 'An Avenger who gave her life on Vormir',
    stops: [
      ['A pretend family, and then the Red Room', 'chapter-23-the-blind-and-the-widow', 'Red Room'],
      ['A spy trying to wipe out the red in her ledger', 'chapter-33-earth-s-mightiest-heroes', 'ledger'],
      ['She goes home, and faces Budapest', 'chapter-43-after-the-war', 'Budapest'],
      ['She lets go on Vormir so the world can come back', 'chapter-52-endgame', 'Natasha fell'],
    ],
  },
  {
    id: 'wanda-maximoff',
    from: 'A girl in a Sokovian apartment who lost her parents to a Stark bomb',
    to: 'The Scarlet Witch, who brought the mountain down on herself',
    stops: [
      ['Two ten-year-old twins in Sokovia', 'chapter-25-broken-childhood', 'Pietro'],
      ['Hydra’s experiment wakes something in her', 'chapter-39-age-of-ultron', 'Pietro'],
      ['She has to destroy the Mind Stone in Vision’s head', 'chapter-49-infinity-war', 'poured her power into the Mind Stone'],
      ['She makes a whole town into a television show', 'chapter-53-west-view', 'Westview'],
      ['She finds the Darkhold, and the Darkhold finds her', 'chapter-53-west-view', 'Darkhold'],
      ['The Scarlet Witch', 'chapter-64-incursions', 'Darkhold'],
    ],
  },
  {
    id: 'bucky-barnes',
    from: 'Steve’s best friend from Brooklyn',
    to: 'A free man, making amends one name at a time',
    stops: [
      ['Two boys from Brooklyn', 'chapter-08-brooklyn-brothers', 'Bucky'],
      ['He falls from a train in the Alps', 'chapter-09-shadows-of-hydra', 'Bucky was thrown'],
      ['Hydra makes him the Winter Soldier', 'chapter-21-blood-on-the-road', 'Barnes'],
      ['He hides in Bucharest and writes down what he remembers', 'chapter-42-civil-war', 'Bucharest'],
      ['He tries to set things right', 'chapter-54-soldiers', 'Bucky'],
    ],
  },
  {
    id: 'peter-quill',
    from: 'A boy taken from Earth on the night his mother died',
    to: 'A grandson who finally went home',
    stops: [
      ['His mother dies in a hospital in Missouri', 'chapter-19-into-the-unknown', 'Meredith Quill'],
      ['He steals the Orb on Morag', 'chapter-37-guardians-of-the-galaxy', 'Morag'],
      ['He meets the father who planted him on Earth', 'chapter-37-guardians-of-the-galaxy', 'Meredith Quill'],
      ['His Gamora is gone, and the new one does not know him', 'chapter-63-the-guardians', 'Vormir'],
      ['He knocks on his grandfather’s door', 'chapter-63-the-guardians', 'grandfather'],
    ],
  },
  {
    id: 'nebula',
    from: 'Thanos’s broken daughter, rebuilt piece by piece',
    to: 'A Guardian with a family of her own',
    stops: [
      ['Taken by Thanos and made to fight her sister', 'chapter-37-guardians-of-the-galaxy', 'adopted daughters'],
      ['She tries to kill Thanos and fails', 'chapter-49-infinity-war', 'Nebula'],
      ['Five years keeping order in space with Rocket', 'chapter-52-endgame', 'Nebula and Rocket'],
      ['She stops the Nebula she used to be', 'chapter-52-endgame', 'The other Nebula'],
      ['She stays on Knowhere to build a home for people with nowhere to go', 'chapter-63-the-guardians', 'Drax and Nebula stayed on Knowhere'],
    ],
  },
  {
    id: 'carol-danvers',
    from: 'A pilot who could not remember who she was',
    to: 'Captain Marvel, with a family of Marvels',
    stops: [
      ['Vers, a soldier of the Kree with no past', 'chapter-24-a-star-falls-to-earth', 'Vers'],
      ['She learns she is Carol Danvers, a human pilot', 'chapter-24-a-star-falls-to-earth', 'Carol Danvers, a human pilot'],
      ['Hala burns after she destroys the Supreme Intelligence', 'chapter-62-marvels', 'Hala'],
      ['She meets the girl with a notebook of drawings of her', 'chapter-62-marvels', 'notebook'],
    ],
  },
  {
    id: 'sam-wilson',
    from: 'A soldier who came home and helped other veterans',
    to: 'Captain America',
    stops: [
      ['A veteran who helps Steve when no one else will', 'chapter-36-project-insight', 'on your left'],
      ['On your left', 'chapter-52-endgame', 'Sam'],
      ['An old man on a bench gives him the shield', 'chapter-52-endgame', 'held out his shield to Sam'],
      ['He gives the shield away, then takes it back', 'chapter-54-soldiers', 'gave away the shield'],
      ['Captain America', 'chapter-54-soldiers', 'He was Captain America now'],
    ],
  },
  {
    id: 'stephen-strange',
    from: 'A brilliant surgeon who only cared about himself',
    to: 'A sorcerer who gave up everything to save the universe',
    stops: [
      ['No operation can mend his hands', 'chapter-45-the-sorcerer-supreme', 'mend his hands'],
      ['He finds Kamar-Taj', 'chapter-45-the-sorcerer-supreme', 'Kamar-Taj'],
      ['He bargains with Dormammu, dying over and over', 'chapter-45-the-sorcerer-supreme', 'Dormammu destroyed him'],
      ['He looks at fourteen million futures', 'chapter-49-infinity-war', 'fourteen million'],
      ['He holds up one finger', 'chapter-52-endgame', 'fourteen million'],
    ],
  },
  {
    id: 'peter-parker',
    from: 'A kid from Queens with a homemade suit',
    to: 'Spider-Man, whom nobody remembers',
    stops: [
      ['Tony Stark finds him in Queens', 'chapter-42-civil-war', 'Queens'],
      ['He tries to prove himself', 'chapter-44-the-little-guys', 'Queens'],
      ['He fades away on Titan', 'chapter-49-infinity-war', 'Peter Parker stumbled'],
      ['He asks Strange for a spell', 'chapter-61-spider-men', 'Strange'],
      ['A brand new day', 'chapter-70-brand-new-day', 'Peter'],
    ],
  },
  {
    id: 'logan',
    from: 'A soldier who could not die',
    to: 'A father, at the end',
    stops: [
      ['He survives the bomb at Nagasaki', 'chapter-10-the-final-flight', 'Nagasaki'],
      ['Weapon X puts metal in his bones', 'chapter-16-weapon-x', 'adamantium'],
      ['The X-Men give him a home', 'chapter-26-the-x-men-rise', 'Charles explained it to Logan'],
      ['A girl made from his own blood', 'chapter-69-new-york', 'Laura'],
      ['He dies holding her hand', 'chapter-69-new-york', 'Laura held his hand'],
    ],
  },
];

export async function build({ links, glossary }) {
  const byId = Object.fromEntries(glossary.entries.map((e) => [e.id, e]));
  return ARCS.map((a) => ({ ...a, name: byId[a.id]?.name || a.id, universe: byId[a.id]?.universes[0], stops: links(a.stops, 'soul/' + a.id) }));
}
