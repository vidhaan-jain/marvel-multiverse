// The book's colour system, one entry per universe.
// Colours are sampled from the pages of the book:
//   frame  = the coloured margin around each page
//   border = the outline of the rounded card
//   card   = the card's background (often a gradient)
//   ink    = body text colour, title = chapter-title colour
// Change a value here and every chapter, badge and card on the site follows.

const xmen = 'linear-gradient(135deg, #060619 0%, #1a1965 55%, #312fbe 100%)';

export const THEMES = {
  'earth-616': {
    name: 'Earth-616',
    nickname: 'The Sacred Timeline',
    frame: '#ad1d1d',
    border: '#a68e45',
    card: 'linear-gradient(160deg, #cd7760 0%, #914f41 45%, #5c2b26 100%)',
  },
  'earth-616-shield': {
    name: 'Earth-616 S',
    nickname: 'The S.H.I.E.L.D. branch, split from Earth-616 in 2015',
    frame: '#13284a',
    border: '#9fb3cc',
    card: 'linear-gradient(160deg, #3c5f8c 0%, #23395e 50%, #101d33 100%)',
  },
  'earth-10005': {
    name: 'Earth-10005',
    nickname: 'The mutant world',
    frame: '#8c52ff',
    border: '#a6a6a6',
    card: xmen,
  },
  'earth-10005-a': {
    name: 'Earth-10005 A',
    nickname: 'Mutant world: the original timeline',
    frame: '#00343d',
    border: '#00bf63',
    card: xmen,
  },
  'earth-10005-b': {
    name: 'Earth-10005 B',
    nickname: 'Mutant world: the revised timeline after 1973',
    frame: '#2d192e',
    border: '#8c52ff',
    card: xmen,
  },
  'earth-10005-b1': {
    name: 'Earth-10005 B.1',
    nickname: 'The branch Deadpool saves: the happy school, Logan, and Deadpool & Wolverine',
    frame: '#1f2a4d',
    border: '#ffcf5a',
    card: xmen,
  },
  'earth-10005-b2': {
    name: 'Earth-10005 B.2',
    nickname: 'The branch that falls: Firefist and Cable\'s dark future',
    frame: '#2b0c12',
    border: '#ff4d5e',
    card: xmen,
  },
  'earth-828': {
    name: 'Earth-828',
    nickname: 'The retro-future world of the Fantastic Four',
    frame: '#5ce1e6',
    border: '#1800ad',
    card: 'linear-gradient(135deg, #0f9fa7 0%, #3eb785 55%, #74d45e 100%)',
  },
  'earth-26320': {
    name: 'Earth-26320',
    nickname: 'The world of the vampire hunter',
    frame: '#292927',
    border: '#ffffff',
    card: '#141412',
  },
  'earth-96283': {
    name: 'Earth-96283',
    nickname: 'The first Spider-Man world',
    frame: '#004aad',
    border: '#ffffff',
    card: '#ff3131',
  },
  'earth-120703': {
    name: 'Earth-120703',
    nickname: 'The second Spider-Man world',
    frame: '#173f6f',
    border: '#000000',
    card: '#c3130c',
  },
  'earth-701306': {
    name: 'Earth-701306',
    nickname: 'The world of the assassin Elektra',
    frame: '#5f0503',
    border: '#ffffff',
    card: '#790606',
  },
  'earth-121698': {
    name: 'Earth-121698',
    nickname: 'The first Fantastic Four world',
    frame: '#0097b2',
    border: '#000000',
    card: '#173f6f',
  },
  'earth-121347': {
    name: 'Earth-121347',
    nickname: 'The world of the Ghost Rider',
    frame: '#ff3131',
    border: '#ff751f',
    card: '#000000',
  },
  'earth-688': {
    name: 'Earth-688',
    nickname: 'Sony’s Spider-Man world: Venom, Morbius, Madame Web and Kraven',
    frame: '#3a0d12',
    border: '#c9c9c9',
    card: 'linear-gradient(160deg, #2a0a0e 0%, #140507 100%)',
  },
  'earth-838': {
    name: 'Earth-838',
    nickname: 'A world watched over by the Illuminati',
    frame: '#0e1a2a',
    border: '#d9b45a',
    card: 'linear-gradient(160deg, #13223a 0%, #070c16 100%)',
  },
  'earth-1127': {
    name: 'Earth-1127',
    nickname: 'A world on a collision course with Earth-10005 B.1',
    frame: '#1a1206',
    border: '#d98a2b',
    card: 'linear-gradient(160deg, #2a1a08 0%, #0e0904 100%)',
  },
  'spider-verse': {
    name: 'The Spider-Verse',
    nickname: 'The web of Spider-People worlds: Miles, Gwen and the worlds they visit',
    frame: '#160a1a',
    border: '#e0306a',
    card: 'linear-gradient(160deg, #20101f 0%, #0a0610 100%)',
  },
  'earth-1610': {
    name: 'Earth-1610',
    nickname: 'Miles Morales’s world: Into the Spider-Verse',
    frame: '#1a0a14',
    border: '#ff2d55',
    card: 'linear-gradient(160deg, #24101c 0%, #0b0610 100%)',
  },
  'earth-65': {
    name: 'Earth-65',
    nickname: 'Gwen Stacy’s world: Spider-Woman',
    frame: '#14141f',
    border: '#f2a7d0',
    card: 'linear-gradient(160deg, #1d1a2e 0%, #0a0912 100%)',
  },
  'earth-trn1832': {
    name: 'Earth-TRN1832',
    nickname: 'The black-and-white New York of Spider-Noir',
    frame: '#2b2b2b',
    border: '#e8e8e8',
    card: 'linear-gradient(160deg, #3a3a3a 0%, #121212 100%)',
  },
  'earth-92131': {
    name: 'Earth-92131',
    nickname: 'The X-Men animated world: the 1992 series and X-Men ’97',
    frame: '#1b2a7a',
    border: '#ffc928',
    card: 'linear-gradient(150deg, #2a3fb8 0%, #18236a 55%, #0b1033 100%)',
  },
  rivals: {
    name: 'The Chronoverse',
    nickname: 'Marvel Rivals: every timeline tangled into one',
    frame: '#14081f',
    border: '#3ff2c6',
    card: 'linear-gradient(160deg, #241040 0%, #120724 55%, #070312 100%)',
  },
  'what-if': {
    name: 'What If…?',
    nickname: 'Branches that could have happened differently',
    frame: '#8f1eae',
    border: '#000000',
    card: '#bc3fde',
  },
  outside: {
    name: 'Outside space-time',
    nickname: 'Before time, beyond reality',
    frame: '#000000',
    border: '#545454',
    card: 'linear-gradient(160deg, #1d1d1d 0%, #0b0b0b 100%)',
  },
};

const DEFAULTS = { ink: '#ffffff', title: '#f6e8c0' };

export const themeOf = (id) => ({ ...DEFAULTS, ...(THEMES[id] || THEMES['earth-616']) });

// CSS variables for an element styled in a universe's colours
export const themeVars = (id) => {
  const t = themeOf(id);
  return { '--frame': t.frame, '--border': t.border, '--card': t.card, '--ink': t.ink, '--title': t.title };
};

export const UNIVERSE_ORDER = Object.keys(THEMES);
