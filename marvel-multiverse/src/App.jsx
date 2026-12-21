import { useEffect } from 'react';
import { useRoute } from './lib/router.js';
import Home from './pages/Home.jsx';
import Contents from './pages/Contents.jsx';
import Reader from './pages/Reader.jsx';
import Universes from './pages/Universes.jsx';
import Explorer from './pages/Explorer.jsx';
import Glossary from './pages/Glossary.jsx';
import Entry from './pages/Entry.jsx';
import Rivals from './pages/Rivals.jsx';
import XMen97 from './pages/XMen97.jsx';
import Follow from './pages/Follow.jsx';
import DoomReset from './components/DoomReset.jsx';
import Threads from './pages/Threads.jsx';
import Stats from './pages/Stats.jsx';
import Play from './pages/Play.jsx';
import Trophies from './pages/Trophies.jsx';
import Collection from './pages/Collection.jsx';
import Feedback from './pages/Feedback.jsx';
import EasterEggs from './components/EasterEggs.jsx';
import Toasts from './components/Toasts.jsx';
import SiteTour from './components/SiteTour.jsx';
import PrintTimeline from './pages/PrintTimeline.jsx';
import SecretBox from './components/SecretBox.jsx';
import TimeSide from './pages/TimeSide.jsx';
import Space from './pages/Space.jsx';
import Headquarters from './pages/Headquarters.jsx';
import Reality from './pages/Reality.jsx';
import Power from './pages/Power.jsx';
import Mind from './pages/Mind.jsx';
import Soul from './pages/Soul.jsx';
import Today from './pages/Today.jsx';
import { useAnalytics } from './lib/analytics.js';

// Pages of the site:
//   #/                     Home
//   #/read                 Contents (+ search)
//   #/read/<story>         Reading a chapter or What If…? story
//   #/glossary[/<entry>]   Glossary of characters, places, objects, groups
//   #/universes            Universe guide
//   #/yggdrasil            The Yggdrasil timeline tree
//   #/timeline             The timeline as a list
//   #/follow/<entry>?src=main|whatif|rivals   Read the story following one character
//   #/stats               Visitor counts (not in the menu)
//   #/threads             Loose ends: threads the book has left hanging
//   #/rivals              The Marvel Rivals story, told separately from the book
//   #/xmen97              X-Men: The Animated Series and X-Men '97, another side story
//   #/read/<story>?only=earth-10005   read only the parts of the book set in one universe
// The six Infinity Stones (the main menu):
//   #/yggdrasil, #/timeline, #/time/xmen97, #/time/rivals    TIME
//   #/space, #/space/cosmos                                  SPACE
//   #/reality, #/reality/whatifs, #/universes                REALITY
//   #/power[?p=bolt]                                         POWER
//   #/mind[?c=tony-stark]                                    MIND
//   #/soul[?c=loki]                                          SOUL
export default function App() {
  useAnalytics();
  return (
    <>
      <Page />
      <DoomReset />
      <EasterEggs />
      <Toasts />
      <SecretBox />
      <SiteTour />
    </>
  );
}

function Page() {
  const { path, query } = useRoute();
  const [page, arg] = path;

  useEffect(() => {
    if (page !== 'read' || !arg) window.scrollTo(0, 0);
  }, [page, arg]);

  if (page === 'read' && arg) return <Reader slug={arg} query={query} />;
  if (page === 'read') return <Contents query={query} />;
  if (page === 'threads') return <Threads />;
  if (page === 'print-timeline') return <PrintTimeline which={arg} />;
  if (page === 'stats') return <Stats />;
  if (page === 'play') return <Play game={path[1]} />;
  if (page === 'trophies') return <Trophies />;
  if (page === 'collection') return <Collection />;
  if (page === 'feedback') return <Feedback />;
  if (page === 'time' && arg) return <TimeSide which={arg} key={arg} />;
  if (page === 'time') return <Explorer view="tree" />;
  if (page === 'space' && arg === 'hq') return <Headquarters query={query} />;
  if (page === 'space') return <Space view={arg} key={arg || 'earth'} />;
  if (page === 'reality') return <Reality view={arg} key={arg || 'dims'} />;
  if (page === 'power') return <Power query={query} />;
  if (page === 'mind') return <Mind query={query} />;
  if (page === 'soul') return <Soul query={query} />;
  if (page === 'rivals') return <Rivals />;
  if (page === 'xmen97') return <XMen97 />;
  if (page === 'follow' && arg) return <Follow id={arg} query={query} key={arg + (query.src || '')} />;
  if (page === 'today') return <Today query={query} key={query.d || 'today'} />;
  if (page === 'glossary' && arg) return <Entry id={arg} />;
  if (page === 'glossary') return <Glossary query={query} />;
  if (page === 'universes') return <Universes query={query} />;
  if (page === 'yggdrasil') return <Explorer view="tree" />;
  if (page === 'timeline') return <Explorer view="list" focus={query.e || null} key={query.e || 'tl'} />;
  return <Home />;
}
