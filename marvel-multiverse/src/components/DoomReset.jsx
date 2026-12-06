import { useEffect, useState } from 'react';
import { useDoom, setDoom } from '../lib/doomsday.js';
import { stories } from '../lib/book.js';
import { href } from '../lib/router.js';
import { unlock } from '../lib/fun.js';

// After Doomsday: a button on every page that puts the multiverse back the way it was,
// and a flash of green the moment it falls apart.
export default function DoomReset() {
  const doom = useDoom();
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    const f = () => {
      if (document.documentElement.classList.contains('doomsday')) {
        setFlash(true);
        setTimeout(() => setFlash(false), 4200);
      }
    };
    window.addEventListener('doomsday', f);
    return () => window.removeEventListener('doomsday', f);
  }, []);

  const reset = () => {
    setDoom(false);
    unlock('reset');
    try {
      localStorage.removeItem('mcu-last-read');
    } catch {}
    window.location.hash = href('read', stories[0].slug).replace(/^#/, '');
    window.scrollTo(0, 0);
  };

  return (
    <>
      {flash && (
        <div className="doom-flash" aria-hidden="true">
          <span>The multiverse is collapsing</span>
        </div>
      )}
      {doom && (
        <button className="doom-reset" onClick={reset} title="Undo Doomsday: every timeline comes back, and you start again from the beginning">
          ↺ Reset to the beginning
        </button>
      )}
    </>
  );
}
