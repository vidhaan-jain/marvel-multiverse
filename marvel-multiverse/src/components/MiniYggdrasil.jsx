import GlowTree from './GlowTree.jsx';
import { GLOW_TREE } from '../lib/glowLayout.js';
import { href } from '../lib/router.js';

// The glowing Yggdrasil from the Time page, drawn small and still on the home page.
// Same tree (src/lib/glowLayout.js), so it changes when the book does.
export default function MiniYggdrasil() {
  return (
    <a className="mini-ygg glow" href={href('yggdrasil')} aria-label="Open Yggdrasil">
      <div className="mini-glow">
        <GlowTree mini />
      </div>
      <span className="mini-cap">
        Yggdrasil · {GLOW_TREE.worlds.length - 2} worlds, {GLOW_TREE.blossoms.length.toLocaleString()} scenes
        <b>Open the tree →</b>
      </span>
    </a>
  );
}
