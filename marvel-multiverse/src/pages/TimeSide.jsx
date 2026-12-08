import SiteHeader, { StoneTabs } from '../components/SiteHeader.jsx';
import RiftTimeline from '../components/RiftTimeline.jsx';
import { xmen97, rivals } from '../lib/book.js';
import { href } from '../lib/router.js';
import xmen97Timeline from '../data/xmen97-timeline.json';
import rivalsTimeline from '../data/rivals-timeline.json';

// Time → the X-Men '97 and Marvel Rivals timelines, full size
const SIDES = {
  xmen97: {
    title: 'X-Men ’97 timeline',
    blurb: 'Every episode of X-Men: The Animated Series and X-Men ’97 laid out in time, from 3000 BC to the year 3960. Click any event to read that part of the story.',
    data: xmen97Timeline,
    stories: xmen97,
    page: 'xmen97',
  },
  rivals: {
    title: 'Marvel Rivals timeline',
    blurb: 'The Marvel Rivals story laid out by realm instead of by year. Click any event to read that part of the story.',
    data: rivalsTimeline,
    stories: rivals,
    page: 'rivals',
  },
};

export default function TimeSide({ which }) {
  const side = SIDES[which] || SIDES.xmen97;
  const key = SIDES[which] ? which : 'xmen97';
  return (
    <div className="page time-side">
      <SiteHeader active={'time-' + key} noTabs className="time-head">
        <StoneTabs page={'time-' + key} inline />
      </SiteHeader>
      <main className="wide-xl">
        <header className="page-head slim">
          <h1>{side.title}</h1>
          <p>
            {side.blurb} <a href={href(side.page)}>All the episodes →</a>
          </p>
        </header>
        <div className="side-timeline tall">
          <RiftTimeline data={side.data} stories={side.stories} side={key} />
        </div>
      </main>
    </div>
  );
}
