import { href } from './router.js';

// The site is arranged around the six Infinity Stones. Each stone is a main menu item,
// and the pages that belong to it are its tabs.
export const STONES = [
  {
    id: 'read',
    name: 'Read',
    colour: '#f6e8c0',
    tabs: [
      ['read', 'Chapters', href('read')],
      ['threads', 'Loose ends', href('threads')],
      ['xmen97', 'X-Men ’97', href('xmen97')],
      ['rivals', 'Marvel Rivals', href('rivals')],
    ],
  },
  { id: 'glossary', name: 'Glossary', colour: '#f6e8c0', tabs: [['glossary', 'Glossary', href('glossary')], ['today', 'Character of the day', href('today')]] },
  {
    id: 'time',
    name: 'Time',
    gem: true,
    colour: '#3ddc84',
    blurb: 'When everything happened',
    tabs: [
      ['yggdrasil', 'Yggdrasil', href('yggdrasil'), 'Tree'],
      ['timeline', 'Book timeline', href('timeline'), 'Book'],
      ['time-xmen97', 'X-Men ’97 timeline', href('time', 'xmen97'), 'X-Men ’97'],
      ['time-rivals', 'Rivals timeline', href('time', 'rivals'), 'Rivals'],
    ],
  },
  {
    id: 'space',
    name: 'Space',
    gem: true,
    colour: '#3d8bff',
    blurb: 'Where everything happened',
    tabs: [
      ['space-earth', 'Earth', href('space')],
      ['space-cosmos', 'The cosmos', href('space', 'cosmos')],
      ['space-hq', 'Headquarters', href('space', 'hq')],
    ],
  },
  {
    id: 'reality',
    name: 'Reality',
    gem: true,
    colour: '#ff3b47',
    blurb: 'The other dimensions and realities',
    tabs: [
      ['reality-dims', 'Dimensions', href('reality')],
      ['reality-whatifs', 'What If realities', href('reality', 'whatifs')],
      ['universes', 'Universes', href('universes')],
    ],
  },
  { id: 'power', name: 'Power', gem: true, colour: '#b05cff', blurb: 'What everyone can do', tabs: [['power', 'Power', href('power')]] },
  { id: 'mind', name: 'Mind', gem: true, colour: '#ffd23d', blurb: 'Who is connected to whom', tabs: [['mind', 'Mind', href('mind')]] },
  { id: 'soul', name: 'Soul', gem: true, colour: '#ff8a3d', blurb: 'Who they became', tabs: [['soul', 'Soul', href('soul')]] },
];

export const stoneOf = (page) => STONES.find((s) => s.tabs.some(([k]) => k === page)) || null;
