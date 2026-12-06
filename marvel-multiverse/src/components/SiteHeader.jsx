import { href } from '../lib/router.js';

const LINKS = [
  ['home', 'Home', href()],
  ['read', 'Read', href('read')],
  ['glossary', 'Glossary', href('glossary')],
  ['universes', 'Universes', href('universes')],
  ['yggdrasil', 'Yggdrasil', href('yggdrasil')],
  ['timeline', 'Timeline', href('timeline')],
  ['threads', 'Loose ends', href('threads')],
  ['play', 'Play', href('play')],
];

export default function SiteHeader({ active, children, className = '' }) {
  return (
    <header className={`topbar site-header ${className}`}>
      <a className="brand" href={href()}>
        <span className="brand-mark">MCU</span>
        <span className="brand-text">A Retelling</span>
      </a>
      <nav className="site-nav">
        {LINKS.map(([key, text, url]) => (
          <a key={key} href={url} data-tour={key} className={active === key ? 'on' : ''}>
            {text}
          </a>
        ))}
      </nav>
      <div className="header-extra">
        {children}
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
  );
}
