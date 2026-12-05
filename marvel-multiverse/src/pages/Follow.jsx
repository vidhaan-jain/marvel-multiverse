import { Fragment, useMemo } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import Emblem from '../components/Emblem.jsx';
import { byId, entries, allowed, regexFor, SOURCES, sourceOfSlug } from '../lib/glossary.js';
import { stories, rivals, xmen97, bySlug, label, storyPic } from '../lib/book.js';
import { themeVars } from '../lib/themes.js';
import { href } from '../lib/router.js';
import { useArtMode } from '../lib/artMode.js';

// "Their story": every passage where a character (or place, object…) appears, in reading order,
// so you can read the whole book following just them. Switch between the main story,
// the What If…? stories and Marvel Rivals.

// Longer names of *other* entries that contain one of this entry's names ("Howard Stark" contains "Stark"):
// those are blanked out first, so a mention of Howard doesn't count as a mention of Tony.
const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function maskFor(e) {
  const mine = new Set(e.aliases);
  const longer = new Set();
  for (const o of entries) {
    if (o.id === e.id) continue;
    for (const a of o.aliases)
      if (!mine.has(a) && e.aliases.some((m) => m.length > 2 && a.length > m.length && new RegExp(`(?<![\\w-])${escRe(m)}(?![\\w-])`).test(a))) longer.add(a);
  }
  if (!longer.size) return null;
  return new RegExp(`(?<![\\w-])(?:${[...longer].sort((a, b) => b.length - a.length).map(escRe).join('|')})(?![\\w-])`, 'g');
}
const masked = (text, mask) => (mask ? text.replace(mask, (m) => '\u0000'.repeat(m.length)) : text);

// every passage that mentions the entry, grouped by story, with runs of nearby paragraphs kept together
export function passagesFor(e, src) {
  const re = regexFor(e);
  const mask = maskFor(e);
  const names = new Set(e.aliases);
  const list = src === 'rivals' ? rivals : src === 'xmen97' ? xmen97 : stories.filter((s) => sourceOfSlug(s.slug, bySlug) === src);
  const out = [];
  for (const s of list) {
    const hits = [];
    s.sections.forEach((sec, si) => {
      if (!allowed(e, sec.universe)) return;
      sec.blocks.forEach((b, bi) => {
        if (!b.text) return;
        re.lastIndex = 0;
        const speaks = b.t === 'say' && names.has(b.who);
        if (speaks || re.test(masked(b.text, mask))) hits.push({ si, bi, b, universe: sec.universe, heading: null });
      });
    });
    if (!hits.length) continue;
    // remember the heading each passage sits under, so the page reads like a story
    for (const h of hits) {
      const blocks = s.sections[h.si].blocks;
      for (let i = h.bi; i >= 0; i--) if (blocks[i].t === 'h') { h.heading = blocks[i].text; break; }
    }
    out.push({ story: s, hits });
  }
  return out;
}

function Highlight({ text, re, mask }) {
  const parts = [];
  let last = 0;
  re.lastIndex = 0;
  for (const m of masked(text, mask).matchAll(re)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<mark key={m.index}>{m[0]}</mark>);
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  // keep *italics* from the story files readable
  return parts.map((p, i) => (typeof p === 'string' ? <Fragment key={'t' + i}>{p.replace(/\*\*?([^*]+)\*\*?/g, '$1')}</Fragment> : p));
}

export default function Follow({ id, query }) {
  const e = byId[id];
  const [mode] = useArtMode();
  const available = useMemo(() => (e ? SOURCES.filter(([k]) => passagesFor(e, k).length) : []), [id]);
  const src = available.some(([k]) => k === query.src) ? query.src : available[0]?.[0];
  const groups = useMemo(() => (e && src ? passagesFor(e, src) : []), [id, src]);
  const mask = useMemo(() => (e ? maskFor(e) : null), [id]);
  if (!e)
    return (
      <div className="page">
        <SiteHeader active="glossary" />
        <main className="narrow">
          <h1>Not in the glossary</h1>
        </main>
      </div>
    );
  const re = regexFor(e);
  const u = e.universes.find((x) => x !== 'outside') || e.universes[0] || 'earth-616';
  const total = groups.reduce((n, g) => n + g.hits.length, 0);
  const short = e.name.replace(/\s*\(.*\)$/, '');

  return (
    <div className="page follow">
      <SiteHeader active="glossary" />
      <main className="read-main">
        <nav className="crumbs">
          <a href={href('glossary') + (src === 'rivals' || src === 'xmen97' ? '?src=' + src : '')}>Glossary</a>
          <a href={href('glossary', e.id)}>{short}</a>
          <span>Their story</span>
        </nav>
        <header className="follow-head" style={themeVars(u)}>
          <Emblem entry={e} universe={u} size="md" />
          <div>
            <p className="kicker" style={{ textAlign: 'left' }}>
              Following
            </p>
            <h1>{short}’s story</h1>
            <p className="dim">
              Every passage {short} appears in, in reading order: {total} passages across {groups.length} {groups.length === 1 ? 'story' : 'stories'}.
            </p>
          </div>
        </header>

        {available.length > 1 && (
          <nav className="gl-source">
            {available.map(([k, v]) => (
              <a key={k} className={`${src === k ? 'on' : ''} src-${k}`} href={href('follow', e.id) + '?src=' + k}>
                {v}
              </a>
            ))}
          </nav>
        )}

        {groups.map(({ story, hits }) => {
          const pic = storyPic(story, mode);
          let lastHeading = null;
          return (
            <section key={story.slug} className="ucard follow-story" style={themeVars(hits[0].universe || 'outside')}>
              <a className="follow-story-head" href={href('read', story.slug)}>
                {pic && <img src={pic} alt="" loading="lazy" />}
                <span>
                  <small>{label(story)}</small>
                  <b>{story.title}</b>
                </span>
              </a>
              {hits.map((h, i) => {
                const prev = hits[i - 1];
                const gap = prev && !(prev.si === h.si && h.bi - prev.bi <= 2);
                const showHeading = h.heading && h.heading !== lastHeading;
                lastHeading = h.heading || lastHeading;
                return (
                  <Fragment key={`${h.si}-${h.bi}`}>
                    {gap && !showHeading && <p className="follow-gap">· · ·</p>}
                    {showHeading && <h3 className="follow-h">{h.heading}</h3>}
                    <a className={`follow-p ${h.b.t === 'say' ? 'say' : ''}`} href={href('read', story.slug) + `?p=${h.si}-${h.bi}`} title="Read this part in the chapter">
                      {h.b.t === 'say' && <b>{h.b.who}: </b>}
                      <Highlight text={h.b.text} re={re} mask={mask} />
                    </a>
                  </Fragment>
                );
              })}
            </section>
          );
        })}
        {!groups.length && <p className="dim">Not mentioned in any story yet.</p>}
      </main>
    </div>
  );
}
