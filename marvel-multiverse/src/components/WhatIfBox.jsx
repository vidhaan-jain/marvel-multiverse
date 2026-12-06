import { useState } from 'react';
import whatifs from '../../content/whatifs.json';
import { bySlug } from '../lib/book.js';
import { href } from '../lib/router.js';
import { unlock } from '../lib/fun.js';

// At the end of a chapter: "What if…?" questions. Open one to see what might have happened,
// and, when the multiverse has an answer, a link to that What If…? story.
export default function WhatIfBox({ slug }) {
  const list = whatifs[slug];
  const [open, setOpen] = useState(null);
  if (!list?.length) return null;
  return (
    <section className="whatif-box">
      <h3>What if…?</h3>
      {list.map((w, i) => (
        <div key={i} className={`whatif-q ${open === i ? 'open' : ''}`}>
          <button
            onClick={() => {
              setOpen(open === i ? null : i);
              unlock('whatif-btn');
            }}
          >
            <span>❓</span>
            {w.q}
          </button>
          {open === i && (
            <div className="whatif-a">
              <p>{w.a}</p>
              {w.link && bySlug[w.link] && (
                <a href={href('read', w.link)}>
                  Read “{bySlug[w.link].title}” →
                </a>
              )}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
