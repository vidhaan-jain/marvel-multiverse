import { useEffect } from 'react';
import { href } from '../lib/router.js';
import { visitStone } from '../lib/fun.js';
import { STONES, stoneOf } from '../lib/stones.js';
import { useColourMode } from '../lib/colourMode.js';

// A small faceted gem, coloured like its Infinity Stone
export function Gem({ c, size = 12 }) {
  return (
    <svg className="stone-gem" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 1l7 6-7 12L3 7z" fill={c} />
      <path d="M10 1l7 6H3z" fill="#fff" opacity=".35" />
      <path d="M10 19L3 7h4z" fill="#000" opacity=".2" />
    </svg>
  );
}

// The tabs of one stone (e.g. Time: Yggdrasil · Book timeline · …)
export function StoneTabs({ page, inline = false }) {
  const stone = stoneOf(page);
  if (!stone || stone.tabs.length < 2) return null;
  return (
    <nav className={`stone-tabs ${inline ? 'inline' : ''}`} style={{ '--stone': stone.colour }} aria-label={stone.name}>
      {!inline && stone.gem && (
        <span className="st-name">
          <Gem c={stone.colour} /> {stone.name}
        </span>
      )}
      {stone.tabs.map(([key, text, url, shortText]) => (
        <a key={key} href={url} className={key === page ? 'on' : ''} title={text}>
          {inline && shortText ? shortText : text}
        </a>
      ))}
    </nav>
  );
}

// Light / dark switch: a sun on paper, a moon by candlelight
function ModeSwitch() {
  const [mode, setMode] = useColourMode();
  const dark = mode === 'dark';
  return (
    <button
      className="trophy-link mode-switch"
      onClick={() => setMode(dark ? 'light' : 'dark')}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? '☀' : '☾'}
    </button>
  );
}

export default function SiteHeader({ active, children, className = '', noTabs = false }) {
  const stone = stoneOf(active);
  useEffect(() => {
    if (stone?.gem) visitStone(stone.id);
  }, [stone?.id]);
  return (
    <>
      <header className={`topbar site-header ${className}`}>
        <a className="brand" href={href()}>
          <span className="brand-mark">MCU</span>
          <span className="brand-text">A Retelling</span>
        </a>
        <nav className="site-nav">
          <a href={href()} data-tour="home" className={active === 'home' ? 'on' : ''}>
            Home
          </a>
          {STONES.map((s) => (
            <a key={s.id} href={s.tabs[0][2]} data-tour={s.id} className={stone?.id === s.id ? 'on' : ''} style={{ '--stone': s.colour }} title={s.blurb}>
              {s.gem && <Gem c={s.colour} />}
              {s.name}
            </a>
          ))}
        </nav>
        <div className="header-extra">
          {children}
          <ModeSwitch />
          <a data-tour="play" className={`trophy-link ${active === 'play' ? 'on' : ''}`} href={href('play')} title="Games">
            🎮
          </a>
          <button className="trophy-link help-btn" data-tour="help" onClick={() => window.dispatchEvent(new Event('open-tour'))} title="How to use this site" aria-label="How to use this site">
            ?
          </button>
          <a data-tour="trophies" className={`trophy-link ${active === 'trophies' || active === 'collection' ? 'on' : ''}`} href={href('trophies')} title="Achievements and your card collection">
            🏆
          </a>
          <a data-tour="feedback" className={`trophy-link ${active === 'feedback' ? 'on' : ''}`} href={href('feedback')} title="Send feedback (anonymous)">
            ✉️
          </a>
        </div>
      </header>
      {!noTabs && <StoneTabs page={active} />}
    </>
  );
}
