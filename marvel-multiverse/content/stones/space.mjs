// SPACE: where things happened.
// Each event is [what happened, chapter slug, a word or phrase from the paragraph where it happens].
// scripts/build-stones.mjs finds the paragraph, so every event opens the book at the right place.
// Earth places use [longitude, latitude]; cosmos places use [x, y] on a 1000 × 620 map.

export const earth = [
  { id: 'babylon', name: 'Babylon', at: [44.4, 32.5], ev: [['The Eternals arrive on Earth, about 5000 BC', 'chapter-02-the-first-heroes-of-earth', 'Babylon|Mesopotamia']] },
  { id: 'egypt', name: 'Egypt', at: [31.2, 29.5], ev: [
    ['En Sabah Nur rules as a god, and is buried alive', 'chapter-18-apocalypse', 'Egypt'],
    ['Marc Spector and Khonshu, the god of the moon', 'chapter-54-soldiers', 'Egypt'],
  ] },
  { id: 'tenochtitlan', name: 'Tenochtitlan (Mexico City)', at: [-99.1, 19.4], ev: [['The Eternals watch the Aztec Empire fall, 1521', 'chapter-04-farewell-beginning-and-revenge', 'Aztec']] },
  { id: 'talokan', name: 'Talokan', at: [-88, 22.5], ev: [
    ['K’uk’ulkan’s people go beneath the sea', 'chapter-04-farewell-beginning-and-revenge', 'Talokan|Yucat'],
    ['Namor’s Talokan rises against Wakanda', 'chapter-55-vibranium-war', 'Talokan'],
  ] },
  { id: 'tonsberg', name: 'Tønsberg, Norway', at: [10.4, 59.3], ev: [
    ['The Frost Giants bring winter to Norway, 1408', 'chapter-03-gods-kings-and-hidden-wars', 'Norway'],
    ['The Red Skull takes the Tesseract', 'chapter-09-shadows-of-hydra', 'Tønsberg'],
    ['Odin says goodbye on a cliff in Norway', 'chapter-47-ragnarok', 'Norway'],
    ['New Asgard, the Asgardians’ fishing-town home', 'chapter-52-endgame', 'Tønsberg'],
  ] },
  { id: 'arctic', name: 'The Arctic', at: [-42, 76], ev: [
    ['Steve Rogers brings the Valkyrie down into the ice', 'chapter-10-the-final-flight', 'Arctic'],
    ['Howard Stark searches the ice for Steve', 'chapter-11-desperate-times', 'Arctic'],
    ['Bruce Banner walks into the Arctic wastes', 'chapter-31-the-monster', 'Arctic'],
  ] },
  { id: 'partition', name: 'India and Pakistan', at: [73.5, 30.5], ev: [['The Partition of 1947: Aisha, Hassan and baby Sana flee', 'chapter-11-desperate-times', 'Partition']] },
  { id: 'japan', name: 'Japan', at: [137, 35.5], ev: [
    ['Logan survives the bomb at Nagasaki, 1945', 'chapter-10-the-final-flight', 'Nagasaki'],
    ['Logan returns to Tokyo', 'chapter-35-the-convergence', 'Tokyo'],
  ] },
  { id: 'cuba', name: 'Cuba', at: [-79, 21.7], ev: [['The X-Men stop a war off the coast of Cuba, 1962', 'chapter-12-the-mutant-divide', 'Cuba']] },
  { id: 'paris', name: 'Paris', at: [2.35, 48.85], ev: [['Mystique at the Paris Peace Accords, 1973', 'chapter-15-the-1973-fracture', 'Paris']] },
  { id: 'alkali', name: 'Alkali Lake, Canada', at: [-117, 52], ev: [
    ['Stryker’s secret base under the lake', 'chapter-26-the-x-men-rise', 'Alkali'],
    ['Jean Grey holds back the flood', 'chapter-29-redemptions', 'Alkali'],
  ] },
  { id: 'westchester', name: 'Westchester, New York', at: [-72.5, 42.6], ev: [
    ['Xavier’s school for gifted youngsters', 'chapter-18-apocalypse', 'Westchester'],
    ['The X-Men grow up at the school', 'chapter-26-the-x-men-rise', 'Westchester'],
  ] },
  { id: 'new-york', name: 'New York City', at: [-74, 40.7], ev: [
    ['Steve and Bucky grow up in Brooklyn', 'chapter-08-brooklyn-brothers', 'Brooklyn'],
    ['The Battle of New York against the Chitauri', 'chapter-33-earth-s-mightiest-heroes', 'Chitauri'],
    ['Matt Murdock guards Hell’s Kitchen', 'chapter-38-vigilantes', 'Hell.s Kitchen'],
    ['Luke Cage becomes Harlem’s hero', 'chapter-41-the-defenders', 'Harlem'],
    ['Peter Parker swings through Queens', 'chapter-44-the-little-guys', 'Queens'],
    ['Stephen Strange guards the New York Sanctum', 'chapter-45-the-sorcerer-supreme', 'Sanctum'],
    ['Thanos’s Children land in Greenwich Village', 'chapter-49-infinity-war', 'Greenwich'],
    ['A chapter named after the city', 'chapter-69-new-york', 'New York'],
  ] },
  { id: 'new-jersey', name: 'New Jersey', at: [-75.5, 39.6], ev: [
    ['Camp Lehigh, where Steve trained, hides a secret', 'chapter-36-project-insight', 'Camp Lehigh'],
    ['Steve and Tony jump back to Camp Lehigh in 1970', 'chapter-52-endgame', 'Camp Lehigh'],
    ['Westview vanishes from the map', 'chapter-53-west-view', 'Westview'],
    ['Kamala Khan’s home in Jersey City', 'chapter-62-marvels', 'Jersey City'],
  ] },
  { id: 'upstate-new-york', name: 'Upstate New York', at: [-74.5, 43.6], ev: [
    ['The Avengers open a new base upstate', 'chapter-39-age-of-ultron', 'new Avengers facility upstate'],
    ['Thanos’s warship flattens the Compound', 'chapter-52-endgame', 'opened fire on the building'],
  ] },
  { id: 'washington', name: 'Washington, D.C.', at: [-77, 38.9], ev: [
    ['The fall of S.H.I.E.L.D. and Project Insight', 'chapter-36-project-insight', 'Insight'],
    ['Washington, and a red giant in the streets', 'chapter-68-the-avengers', 'Washington'],
  ] },
  { id: 'chicago', name: 'Chicago', at: [-87.6, 41.9], ev: [['Riri Williams builds her armour', 'chapter-55-vibranium-war', 'Chicago']] },
  { id: 'tennessee', name: 'Rose Hill, Tennessee', at: [-86.5, 35.8], ev: [['Tony crash-lands in the snow and meets Harley', 'chapter-34-the-mandarin', 'Tennessee|Rose Hill']] },
  { id: 'oklahoma', name: 'Oklahoma', at: [-97.5, 35.5], ev: [
    ['Maya Lopez comes home', 'chapter-58-streets', 'Oklahoma'],
    ['Victor Timely in Broxton', 'chapter-59-god-of-time', 'Oklahoma'],
  ] },
  { id: 'louisiana', name: 'Louisiana', at: [-91, 30.3], ev: [['Sam Wilson and his family’s boat', 'chapter-54-soldiers', 'Louisiana']] },
  { id: 'new-mexico', name: 'New Mexico', at: [-106.5, 34], ev: [
    ['A strange energy in the desert', 'chapter-31-the-monster', 'New Mexico'],
    ['Thor falls to Earth without his powers', 'chapter-32-a-test-for-the-worthy', 'New Mexico'],
  ] },
  { id: 'las-vegas', name: 'Las Vegas', at: [-115.1, 36.2], ev: [['A wild night in Las Vegas', 'chapter-61-spider-men', 'Las Vegas']] },
  { id: 'los-angeles', name: 'Los Angeles and Malibu', at: [-118.4, 34], ev: [
    ['Carol Danvers crashes into a video shop, 1995', 'chapter-24-a-star-falls-to-earth', 'Los Angeles'],
    ['Tony Stark comes home to Malibu a changed man', 'chapter-30-man-in-a-cave', 'Malibu'],
    ['The Mandarin destroys Tony’s house', 'chapter-34-the-mandarin', 'Malibu'],
  ] },
  { id: 'san-francisco', name: 'San Francisco', at: [-122.4, 37.8], ev: [
    ['Scott Lang and the Pym Particle', 'chapter-40-size-doesn-t-matter', 'San Francisco'],
    ['Drake’s symbiotes', 'chapter-48-trouble-before-a-storm', 'San Francisco'],
    ['A rat walks across a van, and Scott comes back', 'chapter-52-endgame', 'San Francisco'],
  ] },
  { id: 'rio', name: 'Rio de Janeiro', at: [-43.2, -22.9], ev: [['Bruce Banner hides in the favelas', 'chapter-31-the-monster', 'Rio de Janeiro']] },
  { id: 'raft', name: 'The Raft', at: [-30, 33], ev: [['The prison in the middle of the ocean', 'chapter-42-civil-war', 'Raft']] },
  { id: 'london', name: 'London', at: [-0.1, 51.5], ev: [
    ['The Convergence hits Greenwich', 'chapter-35-the-convergence', 'Greenwich'],
    ['The London Sanctum falls', 'chapter-45-the-sorcerer-supreme', 'London'],
  ] },
  { id: 'edinburgh', name: 'Edinburgh', at: [-3.2, 55.95], ev: [
    ['Wanda and Vision are attacked in the night', 'chapter-49-infinity-war', 'Edinburgh'],
    ['A quiet man behind a bar', 'chapter-71-the-ghost-of-ultron', 'Edinburgh'],
  ] },
  { id: 'leipzig', name: 'Leipzig', at: [12.4, 51.3], ev: [['The fight at the airport', 'chapter-42-civil-war', 'Leipzig']] },
  { id: 'vienna', name: 'Vienna', at: [16.4, 48.2], ev: [
    ['A bomb at the signing of the Accords', 'chapter-42-civil-war', 'Vienna'],
    ['T’Challa tells the world about Wakanda', 'chapter-47-ragnarok', 'Vienna'],
  ] },
  { id: 'sokovia', name: 'Sokovia', at: [22, 45.6], ev: [
    ['Ultron lifts a whole city into the sky', 'chapter-39-age-of-ultron', 'Sokovia'],
    ['The Sokovia Accords', 'chapter-42-civil-war', 'Sokovia'],
  ] },
  { id: 'bucharest', name: 'Bucharest', at: [26.1, 44.2], ev: [['Bucky hides and fills his notebooks', 'chapter-42-civil-war', 'Bucharest']] },
  { id: 'budapest', name: 'Budapest', at: [19, 47.7], ev: [['Natasha’s mission in Budapest', 'chapter-43-after-the-war', 'Budapest']] },
  { id: 'moscow', name: 'Russia', at: [37.6, 55.75], ev: [
    ['The Red Room trains its Widows', 'chapter-25-broken-childhood', 'Red Room|Moscow'],
    ['The Skrulls’ war comes to Moscow', 'chapter-67-secret-invasion', 'Moscow'],
  ] },
  { id: 'siberia', name: 'Siberia', at: [95, 62], ev: [
    ['The Hydra bunker where the Winter Soldiers slept', 'chapter-42-civil-war', 'Siberia'],
    ['Steve gets his shield back', 'chapter-52-endgame', 'Siberia'],
  ] },
  { id: 'lagos', name: 'Lagos', at: [3.4, 6.5], ev: [['A mission goes wrong in a market', 'chapter-42-civil-war', 'Lagos']] },
  { id: 'wakanda', name: 'Wakanda', at: [32, 1.5], ev: [
    ['The vibranium meteor falls', 'chapter-02-the-first-heroes-of-earth', 'Wakanda'],
    ['T’Challa becomes king', 'chapter-47-ragnarok', 'Wakanda'],
    ['The battle against Thanos’s army', 'chapter-49-infinity-war', 'Wakanda'],
    ['Talokan attacks', 'chapter-55-vibranium-war', 'Wakanda'],
  ] },
  { id: 'afghanistan', name: 'Afghanistan', at: [69.5, 34.9], ev: [['Tony Stark builds a suit in a cave', 'chapter-30-man-in-a-cave', 'Afghanistan']] },
  { id: 'mumbai', name: 'Mumbai', at: [72.8, 19], ev: [['The Eternals meet again in Mumbai', 'chapter-57-the-emergence', 'Mumbai|Bombay']] },
  { id: 'kamar-taj', name: 'Kamar-Taj, Nepal', at: [85.3, 27.7], ev: [
    ['Stephen Strange arrives at Kamar-Taj', 'chapter-45-the-sorcerer-supreme', 'Kamar-Taj'],
  ] },
  { id: 'kun-lun', name: 'K’un-Lun', at: [86, 33.5], ev: [['The hidden city that makes the Iron Fist', 'chapter-41-the-defenders', 'K.un-Lun']] },
  { id: 'ta-lo', name: 'Ta Lo', at: [106, 28.5], ev: [['Shang-Chi’s mother’s hidden village', 'chapter-54-soldiers', 'Ta Lo']] },
  { id: 'hong-kong', name: 'Hong Kong and Macau', at: [114.2, 22.3], ev: [
    ['The Hong Kong Sanctum', 'chapter-45-the-sorcerer-supreme', 'Hong Kong'],
    ['Xialing’s fight club in Macau', 'chapter-54-soldiers', 'Macau'],
  ] },
  { id: 'seoul', name: 'Seoul', at: [127, 37.5], ev: [['Helen Cho’s cradle and Ultron’s new body', 'chapter-39-age-of-ultron', 'Seoul']] },
  { id: 'madripoor', name: 'Madripoor', at: [104, 1.3], ev: [['Sam, Bucky and Zemo in the city of thieves', 'chapter-54-soldiers', 'Madripoor']] },
  { id: 'tiamut', name: 'Tiamut', at: [80, -12], ev: [['A Celestial rises out of the Indian Ocean', 'chapter-57-the-emergence', 'Tiamut|Indian Ocean']] },
];

export const cosmos = [
  { id: 'earth', name: 'Earth', at: [500, 330], earth: true, ev: [] },
  { id: 'attilan', name: 'Attilan, on the Moon', at: [540, 362], ev: [['The Inhumans’ city', 'chapter-46-a-second-earth', 'Attilan']] },
  { id: 'saber', name: 'S.A.B.E.R.', at: [455, 300], ev: [['Nick Fury’s station above the Earth', 'chapter-62-marvels', 'S\\.A\\.B\\.E\\.R']] },
  { id: 'asgard', name: 'Asgard', at: [520, 120], ev: [
    ['Odin’s golden realm', 'chapter-03-gods-kings-and-hidden-wars', 'Asgard'],
    ['Thor is banished from Asgard', 'chapter-32-a-test-for-the-worthy', 'Asgard'],
    ['The Dark Elves attack Asgard', 'chapter-35-the-convergence', 'Asgard'],
    ['Ragnarok: Asgard is destroyed', 'chapter-47-ragnarok', 'Ragnarok'],
  ] },
  { id: 'jotunheim', name: 'Jotunheim', at: [410, 70], ev: [['Thor’s raid on the Frost Giants', 'chapter-32-a-test-for-the-worthy', 'Jotunheim']] },
  { id: 'svartalfheim', name: 'Svartalfheim', at: [630, 70], ev: [['Thor faces Malekith', 'chapter-35-the-convergence', 'Svartalfheim']] },
  { id: 'vanaheim', name: 'Vanaheim', at: [640, 160], ev: [['One of the Nine Realms, home of the Vanir', 'chapter-01-before-time', 'Vanaheim']] },
  { id: 'muspelheim', name: 'Muspelheim', at: [400, 165], ev: [['Thor takes Surtur’s crown', 'chapter-47-ragnarok', 'Muspelheim|Surtur']] },
  { id: 'nidavellir', name: 'Nidavellir', at: [760, 110], ev: [['Thor forges Stormbreaker in a dying star', 'chapter-49-infinity-war', 'Nidavellir']] },
  { id: 'omnipotence-city', name: 'Omnipotence City', at: [300, 95], ev: [['The gods of every world meet', 'chapter-56-the-god-butcher', 'Omnipotence City']] },
  { id: 'sakaar', name: 'Sakaar', at: [180, 210], ev: [['Thor and the Hulk in the Grandmaster’s arena', 'chapter-47-ragnarok', 'Sakaar']] },
  { id: 'hala', name: 'Hala', at: [270, 330], ev: [
    ['Carol Danvers among the Kree', 'chapter-24-a-star-falls-to-earth', 'Hala'],
    ['Hala, after the Supreme Intelligence', 'chapter-62-marvels', 'Hala'],
  ] },
  { id: 'tarnax', name: 'Tarnax', at: [215, 410], ev: [['The Skrulls lose their air', 'chapter-62-marvels', 'Tarnax']] },
  { id: 'aladna', name: 'Aladna', at: [330, 430], ev: [['The planet that sings', 'chapter-62-marvels', 'Aladna']] },
  { id: 'xandar', name: 'Xandar', at: [690, 300], ev: [
    ['The Guardians defend Xandar from Ronan', 'chapter-37-guardians-of-the-galaxy', 'Xandar'],
    ['Thanos takes the Power Stone', 'chapter-49-infinity-war', 'Xandar'],
  ] },
  { id: 'morag', name: 'Morag', at: [790, 230], ev: [
    ['Peter Quill steals the Orb', 'chapter-37-guardians-of-the-galaxy', 'Morag'],
    ['Rhodey and Nebula go back for the Power Stone', 'chapter-52-endgame', 'Morag'],
  ] },
  { id: 'knowhere', name: 'Knowhere', at: [860, 360], ev: [
    ['A city in the head of a Celestial', 'chapter-37-guardians-of-the-galaxy', 'Knowhere'],
    ['Thanos takes the Reality Stone', 'chapter-49-infinity-war', 'Knowhere'],
    ['The Guardians’ home base', 'chapter-63-the-guardians', 'Knowhere'],
  ] },
  { id: 'ego', name: 'Ego, the living planet', at: [900, 160], ev: [
    ['The living planet comes to Earth', 'chapter-17-the-living-planet', 'Ego'],
    ['Peter Quill meets his father', 'chapter-37-guardians-of-the-galaxy', 'Ego'],
  ] },
  { id: 'counter-earth', name: 'Counter-Earth', at: [760, 470], ev: [['The High Evolutionary’s copy of Earth', 'chapter-63-the-guardians', 'Counter-Earth']] },
  { id: 'titan', name: 'Titan', at: [620, 510], ev: [['Thanos’s home world, where he is stopped for a moment', 'chapter-49-infinity-war', 'Titan']] },
  { id: 'vormir', name: 'Vormir', at: [440, 540], ev: [
    ['Gamora is taken to the cliff', 'chapter-49-infinity-war', 'Vormir'],
    ['Natasha and Clint on Vormir', 'chapter-52-endgame', 'Vormir'],
  ] },
  { id: 'garden', name: 'The Garden', at: [300, 530], ev: [['Thanos rests, and Thor ends it', 'chapter-52-endgame', 'Garden|garden']] },
  { id: 'maveth', name: 'Maveth', at: [110, 450], ev: [['A dark planet that sees daylight every twenty years', 'chapter-41-the-defenders', 'Maveth']] },
  { id: 'tva', name: 'The TVA (outside of time)', at: [920, 560], ev: [['Loki is arrested by the TVA', 'chapter-59-god-of-time', 'headquarters of the Time Variance Authority']] },
  { id: 'klyntar', name: 'Klyntar', at: [80, 300], ev: [['Knull, the god of the symbiotes', 'chapter-61-spider-men', 'Knull|Klyntar']] },
];
