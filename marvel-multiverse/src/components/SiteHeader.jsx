import { href } from '../lib/router.js';

const LINKS = [
  ['home', 'Home', href()],
  ['read', 'Read', href('read')],
  ['glossary', 'Glossary', href('glossary')],
  ['universes', 'Universes', href('universes')],
  ['yggdrasil', 'Yggdrasil', href('yggdrasil')],
  ['timeline', 'Timeline', href('timeline')],
  ['threads', 'Loose ends', href('threads')],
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
          <a key={key} href={url} className={active === key ? 'on' : ''}>
            {text}
          </a>
        ))}
      </nav>
      <div className="header-extra">
        {children}
      </div>
    </header>
  );
}
