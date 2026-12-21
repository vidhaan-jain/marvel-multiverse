import book from '../data/book.json';
import bookTimeline from '../data/book-timeline.json';
import subheadings from '../../content/subheadings.json';
import sceneImages from '../../content/scene-images.json';
import { buildScenes } from '../components/SceneView.jsx';

// Every scene of the book in one list, for the Time pages (Yggdrasil, the book timeline, the web and the storyboard).
// A scene is exactly what the reader shows in its Scenes and Web views, so `i` is the same number the
// reader uses in #/read/<chapter>?scene=<i>.
//
// When does a scene happen? The book timeline (content/book-timeline.md) gives dates to paragraphs.
// A scene takes the era and date of the first timeline entry inside it; a scene with none takes the
// era of the scene before it in the same chapter (or the chapter's first entry, or the chapter before).

const PAGES = bookTimeline.pages.map((p) => p.name);
const keyNum = (p) => {
  const [a, b] = String(p).split('-').map(Number);
  return a * 10000 + b;
};
const nice = (src) => {
  const m = /\/ch?\d*[a-z]*-?\d+-(.+)\.\w+$/i.exec(src || '') || /\/[^/]*?-\d+-(.+)\.\w+$/.exec(src || '');
  if (!m) return null;
  const t = m[1].replace(/-/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

// what-if chapters have their own lane on the book timeline
const laneOfStory = {};
bookTimeline.events.forEach((e) => {
  if (e.link?.slug && !laneOfStory[e.link.slug] && e.lane.startsWith('wi-')) laneOfStory[e.link.slug] = e.lane;
});

function build() {
  // timeline entries per chapter, in paragraph order
  const evBySlug = {};
  bookTimeline.events.forEach((e, idx) => {
    if (!e.link?.slug) return;
    (evBySlug[e.link.slug] ||= []).push({ e, idx, k: e.link.p ? keyNum(e.link.p) : null });
  });

  const out = [];
  let lastPos = 0; // where the previous chapter sat on the book timeline
  let lastPage = PAGES[0];
  let order = 0;
  for (const story of book.stories) {
    if (!story.sections?.length || story.type === 'intro') continue;
    const slug = story.slug;
    const headAt = Object.fromEntries((subheadings[slug] || []).map((x) => [x.p, x.h]));
    const scenes = buildScenes(story, story.sections, headAt, () => true);
    const manifest = sceneImages[slug] || [];
    const evs = (evBySlug[slug] || []).slice();
    const firstEv = evs.slice().sort((a, b) => a.idx - b.idx)[0];
    let pos = firstEv ? firstEv.idx - 0.5 : lastPos + 0.01;
    let page = firstEv ? firstEv.e.page : lastPage;
    let date = '';
    const lane0 = laneOfStory[slug];
    scenes.forEach((s, i) => {
      const k0 = keyNum(s.key);
      const k1 = i + 1 < scenes.length ? keyNum(scenes[i + 1].key) : Infinity;
      const inside = evs.filter((x) => x.k != null && x.k >= k0 && x.k < k1).sort((a, b) => a.idx - b.idx);
      if (inside.length) {
        pos = inside[0].idx;
        page = inside[0].e.page;
        date = inside[0].e.date || '';
      } else pos += 0.001;
      const fromList = manifest.find((m) => !m.big && ((m.start && m.start === s.key) || (m.scene && s.title && m.scene.toLowerCase() === s.title.toLowerCase())));
      const narrow = s.items.find((x) => x.b.t === 'img');
      const src = fromList?.src || narrow?.b.src || null;
      const u = s.universe || 'outside';
      const text = s.items.map((x) => x.b.text || '').join(' ');
      out.push({
        id: `${slug}~${i}`,
        slug,
        i,
        key: s.key,
        n: scenes.length,
        story: story.title,
        number: story.number,
        type: story.type,
        title: s.title || (nice(src) && !/^\d[\d ]*$/.test(nice(src)) ? nice(src) : null) || (fromList?.alt && fromList.alt.length < 70 ? fromList.alt : null) || `Scene ${i + 1}`,
        universe: u,
        lane: lane0 && u === 'what-if' ? lane0 : u,
        src,
        alt: fromList?.alt || narrow?.b.alt || '',
        page,
        date,
        pos,
        order: order++,
        events: inside.map((x) => x.e.title),
        text,
      });
    });
    lastPos = pos;
    lastPage = page;
  }
  return out;
}

export const SCENES = build();
export const SCENE_PAGES = PAGES;
export const sceneHref = (s) => `#/read/${s.slug}?scene=${s.i}`;
// the same scenes in the order they happen (the book timeline's order), not the order they are told
export const SCENES_BY_TIME = [...SCENES].sort((a, b) => a.pos - b.pos || a.order - b.order);
