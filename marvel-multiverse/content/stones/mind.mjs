// MIND: the Web of Minds. Who is connected to whom, and how.
// [a, b, kind, how]. The chapters they share are worked out from the glossary.
const LINKS = [
  // the Starks and Iron Man
  ['tony-stark', 'howard-stark', 'family', 'father and son'],
  ['tony-stark', 'pepper-potts', 'love', 'assistant, then partner, then wife'],
  ['tony-stark', 'james-rhodes', 'friends', 'best friends'],
  ['tony-stark', 'happy-hogan', 'friends', 'bodyguard and friend'],
  ['tony-stark', 'obadiah-stane', 'enemies', 'his father’s partner, who betrayed him'],
  ['tony-stark', 'ho-yinsen', 'mentor', 'saved his life in the cave'],
  ['tony-stark', 'peter-parker', 'mentor', 'his mentor'],
  ['tony-stark', 'steve-rogers', 'rivals', 'teammates who split over the Accords'],
  ['tony-stark', 'bruce-banner', 'friends', 'science bros'],
  ['tony-stark', 'ultron', 'family', 'built him'],
  ['tony-stark', 'vision', 'family', 'helped make him'],
  ['tony-stark', 'nebula', 'friends', 'stranded in space together'],
  ['tony-stark', 'thanos', 'enemies', 'the snap against the snap'],
  ['tony-stark', 'stephen-strange', 'team', 'fought together on Titan'],
  ['howard-stark', 'peggy-carter', 'friends', 'founded S.H.I.E.L.D. together'],
  ['howard-stark', 'steve-rogers', 'friends', 'built his gear in the war'],
  ['peter-parker', 'may-parker', 'family', 'his aunt'],
  ['peter-parker', 'ned-leeds', 'friends', 'best friends'],
  ['peter-parker', 'stephen-strange', 'team', 'the spell that went wrong'],
  // Captain America
  ['steve-rogers', 'bucky-barnes', 'friends', 'brothers since Brooklyn'],
  ['steve-rogers', 'peggy-carter', 'love', 'the dance he owed her'],
  ['steve-rogers', 'sam-wilson', 'mentor', 'gave him the shield'],
  ['steve-rogers', 'red-skull', 'enemies', 'super-soldier against super-soldier'],
  ['steve-rogers', 'natasha-romanoff', 'friends', 'partners on the run'],
  ['steve-rogers', 'sharon-carter', 'love', 'a kiss in Leipzig'],
  ['steve-rogers', 'nick-fury', 'team', 'woke him up in a new century'],
  ['peggy-carter', 'sharon-carter', 'family', 'great-aunt'],
  ['bucky-barnes', 'sam-wilson', 'friends', 'arguing partners'],
  ['bucky-barnes', 'helmut-zemo', 'enemies', 'used his trigger words'],
  ['bucky-barnes', 't-challa', 'friends', 'healed in Wakanda'],
  ['sam-wilson', 'john-walker', 'rivals', 'two Captains'],
  ['sam-wilson', 'isaiah-bradley', 'friends', 'the forgotten super-soldier'],
  // the Widows
  ['natasha-romanoff', 'yelena-belova', 'family', 'sisters'],
  ['natasha-romanoff', 'alexei-shostakov', 'family', 'her pretend father'],
  ['natasha-romanoff', 'melina-vostokoff', 'family', 'her pretend mother'],
  ['natasha-romanoff', 'dreykov', 'enemies', 'ran the Red Room'],
  ['natasha-romanoff', 'clint-barton', 'friends', 'Budapest, and Vormir'],
  ['natasha-romanoff', 'bruce-banner', 'love', 'almost'],
  ['yelena-belova', 'alexei-shostakov', 'family', 'her pretend father'],
  ['yelena-belova', 'kate-bishop', 'rivals', 'enemies who liked each other'],
  ['clint-barton', 'kate-bishop', 'mentor', 'his apprentice'],
  // S.H.I.E.L.D. and the Marvels
  ['nick-fury', 'phil-coulson', 'team', 'his most trusted agent'],
  ['nick-fury', 'maria-hill', 'team', 'his right hand'],
  ['nick-fury', 'carol-danvers', 'friends', 'friends since 1995'],
  ['nick-fury', 'talos', 'friends', 'old allies'],
  ['carol-danvers', 'maria-rambeau', 'friends', 'best friends and wingmen'],
  ['carol-danvers', 'monica-rambeau', 'family', 'like her niece'],
  ['carol-danvers', 'kamala-khan', 'mentor', 'her hero, then her teammate'],
  ['maria-rambeau', 'monica-rambeau', 'family', 'mother and daughter'],
  ['monica-rambeau', 'kamala-khan', 'team', 'the Marvels'],
  ['monica-rambeau', 'wanda-maximoff', 'friends', 'inside the Hex'],
  // the Hulks
  ['bruce-banner', 'betty-ross', 'love', 'the one he left'],
  ['bruce-banner', 'general-ross', 'enemies', 'hunted him'],
  ['bruce-banner', 'abomination', 'enemies', 'the fight in Harlem'],
  ['bruce-banner', 'jennifer-walters', 'family', 'cousins'],
  ['bruce-banner', 'thor', 'friends', 'arena friends'],
  ['betty-ross', 'general-ross', 'family', 'daughter and father'],
  // Asgard
  ['thor', 'loki', 'family', 'brothers'],
  ['thor', 'odin', 'family', 'father and son'],
  ['thor', 'frigga', 'family', 'mother and son'],
  ['loki', 'frigga', 'family', 'she taught him magic'],
  ['loki', 'odin', 'family', 'the son he took from Jotunheim'],
  ['thor', 'hela', 'family', 'the sister he never knew'],
  ['odin', 'hela', 'family', 'father and daughter'],
  ['odin', 'frigga', 'love', 'king and queen'],
  ['thor', 'jane-foster', 'love', 'the scientist in New Mexico'],
  ['thor', 'valkyrie', 'team', 'king and queen of New Asgard'],
  ['thor', 'heimdall', 'friends', 'the watchman'],
  ['thor', 'thanos', 'enemies', 'should have gone for the head'],
  ['thor', 'peter-quill', 'rivals', 'two captains on one ship'],
  ['thor', 'rocket', 'friends', 'rabbit and captain'],
  ['loki', 'thanos', 'enemies', 'sent him to New York'],
  ['loki', 'sylvie', 'love', 'two Lokis'],
  ['loki', 'mobius', 'friends', 'his friend at the TVA'],
  ['loki', 'kang', 'enemies', 'the one who remains'],
  // the cosmos
  ['thanos', 'gamora', 'family', 'his daughter, and his sacrifice'],
  ['thanos', 'nebula', 'family', 'his other daughter'],
  ['gamora', 'nebula', 'family', 'sisters'],
  ['gamora', 'peter-quill', 'love', 'a dance on Morag'],
  ['peter-quill', 'ego', 'family', 'his real father'],
  ['peter-quill', 'yondu', 'family', 'the father who raised him'],
  ['peter-quill', 'drax-the-destroyer', 'team', 'Guardians'],
  ['peter-quill', 'rocket', 'team', 'Guardians'],
  ['rocket', 'groot', 'friends', 'best friends'],
  ['rocket', 'nebula', 'team', 'waited five years together'],
  ['drax-the-destroyer', 'thanos', 'enemies', 'killed his family'],
  // Wanda and Vision
  ['wanda-maximoff', 'vision', 'love', 'husband and wife'],
  ['wanda-maximoff', 'pietro-maximoff', 'family', 'twins'],
  ['wanda-maximoff', 'billy-maximoff', 'family', 'her son'],
  ['wanda-maximoff', 'tommy-maximoff', 'family', 'her son'],
  ['billy-maximoff', 'tommy-maximoff', 'family', 'twins'],
  ['wanda-maximoff', 'agatha-harkness', 'enemies', 'the witch next door'],
  ['agatha-harkness', 'billy-maximoff', 'mentor', 'an unlikely teacher'],
  ['agatha-harkness', 'rio-vidal', 'love', 'Death herself'],
  ['wanda-maximoff', 'ultron', 'enemies', 'allies, then enemies'],
  ['wanda-maximoff', 'stephen-strange', 'enemies', 'the hunt for America'],
  ['vision', 'ultron', 'enemies', 'made from the same mind'],
  // the mystic arts
  ['stephen-strange', 'wong', 'friends', 'the librarian'],
  ['stephen-strange', 'ancient-one', 'mentor', 'his teacher'],
  ['stephen-strange', 'karl-mordo', 'rivals', 'friends who split'],
  ['stephen-strange', 'christine-palmer', 'love', 'the one he lost'],
  ['stephen-strange', 'america-chavez', 'friends', 'saved her across universes'],
  ['ancient-one', 'karl-mordo', 'mentor', 'his teacher'],
  // Wakanda
  ['t-challa', 'shuri', 'family', 'brother and sister'],
  ['t-challa', 't-chaka', 'family', 'son and father'],
  ['t-challa', 'ramonda', 'family', 'son and mother'],
  ['shuri', 'ramonda', 'family', 'daughter and mother'],
  ['t-challa', 'killmonger', 'family', 'cousins, and rivals for the throne'],
  ['t-challa', 'okoye', 'team', 'general of the Dora Milaje'],
  ['t-challa', 'nakia', 'love', 'the spy he loved'],
  ['t-challa', 'helmut-zemo', 'enemies', 'killed his father'],
  ['shuri', 'namor-earth-616', 'rivals', 'two nations at war'],
  // the Quantum family
  ['scott-lang', 'hope-van-dyne', 'love', 'partners'],
  ['scott-lang', 'cassie-lang', 'family', 'father and daughter'],
  ['scott-lang', 'hank-pym', 'mentor', 'gave him the suit'],
  ['hope-van-dyne', 'hank-pym', 'family', 'daughter and father'],
  ['hope-van-dyne', 'janet-van-dyne', 'family', 'daughter and mother'],
  ['hank-pym', 'janet-van-dyne', 'love', 'husband and wife'],
  ['janet-van-dyne', 'kang', 'enemies', 'helped him, then trapped him'],
  ['scott-lang', 'kang', 'enemies', 'fought him in the Quantum Realm'],
  // the Ten Rings
  ['shang-chi', 'wenwu', 'family', 'son and father'],
  ['shang-chi', 'xialing', 'family', 'brother and sister'],
  ['shang-chi', 'katy', 'friends', 'best friends'],
  ['wenwu', 'ying-li', 'love', 'husband and wife'],
  ['shang-chi', 'ying-li', 'family', 'son and mother'],
  // the streets
  ['matt-murdock', 'wilson-fisk', 'enemies', 'the devil and the Kingpin'],
  ['matt-murdock', 'karen-page', 'friends', 'friends, and more'],
  ['matt-murdock', 'foggy-nelson', 'friends', 'partners at the firm'],
  ['matt-murdock', 'frank-castle', 'rivals', 'two ideas of justice'],
  ['matt-murdock', 'elektra-natchios', 'love', 'old flame'],
  ['matt-murdock', 'jessica-jones', 'team', 'Defenders'],
  ['jessica-jones', 'luke-cage', 'love', 'love'],
  ['luke-cage', 'danny-rand', 'friends', 'Heroes for Hire'],
  ['danny-rand', 'colleen-wing', 'love', 'partners'],
  ['wilson-fisk', 'maya-lopez', 'family', 'her uncle, and her father’s killer'],
  // Moon Knight
  ['marc-spector', 'steven-grant', 'family', 'two minds in one body'],
  ['marc-spector', 'layla-el-faouly', 'love', 'husband and wife'],
  // the X-Men
  ['charles-xavier', 'magneto', 'rivals', 'old friends on opposite sides'],
  ['charles-xavier', 'mystique', 'family', 'grew up as brother and sister'],
  ['magneto', 'mystique', 'team', 'the Brotherhood'],
  ['charles-xavier', 'jean-grey', 'mentor', 'his student'],
  ['charles-xavier', 'logan', 'mentor', 'gave him a home'],
  ['logan', 'jean-grey', 'love', 'loved her from afar'],
  ['scott-summers', 'jean-grey', 'love', 'love'],
  ['logan', 'scott-summers', 'rivals', 'rivals for Jean'],
  ['logan', 'victor-creed', 'family', 'brothers'],
  ['logan', 'laura-x-23', 'family', 'father and daughter'],
  ['logan', 'deadpool', 'rivals', 'the worst team-up'],
];

const KINDS = {
  family: ['Family', '#ff8a3d'],
  love: ['Love', '#ff5c8a'],
  friends: ['Friends', '#3ddc84'],
  mentor: ['Mentor', '#ffd23d'],
  team: ['Teammates', '#3d8bff'],
  rivals: ['Rivals', '#b05cff'],
  enemies: ['Enemies', '#ff3b47'],
};

export async function build({ glossary, bySlug, book, problems }) {
  const order = Object.fromEntries(book.stories.map((s, i) => [s.slug, i]));
  const byId = Object.fromEntries(glossary.entries.map((e) => [e.id, e]));
  const ids = [...new Set(LINKS.flatMap(([a, b]) => [a, b]))];
  for (const id of ids) if (!byId[id]) problems.push('mind: no glossary entry ' + id);
  const ok = ids.filter((id) => byId[id]);
  const slugsOf = (id) => new Set(byId[id].appearances.map((a) => a.slug).filter((s) => bySlug[s] && ['chapter', 'what-if'].includes(bySlug[s].type)));
  const edges = LINKS.filter(([a, b]) => byId[a] && byId[b]).map(([a, b, kind, how]) => {
    const A = slugsOf(a);
    const shared = [...slugsOf(b)].filter((s) => A.has(s)).sort((x, y) => order[x] - order[y]);
    return { a, b, kind, how, shared };
  });

  // lay the web out with a small force simulation (always the same result)
  const W = 1200;
  const H = 820;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pos = Object.fromEntries(ok.map((id) => [id, [W / 2 + (rnd() - 0.5) * 600, H / 2 + (rnd() - 0.5) * 400]]));
  const deg = Object.fromEntries(ok.map((id) => [id, edges.filter((e) => e.a === id || e.b === id).length]));
  // Fruchterman-Reingold: everyone pushes everyone away, links pull together, a little gravity keeps it round
  const K = Math.sqrt((W * H) / ok.length) * 0.62;
  for (let it = 0; it < 1200; it++) {
    const temp = 60 * (1 - it / 1200) + 0.4;
    const f = Object.fromEntries(ok.map((id) => [id, [0, 0]]));
    for (let i = 0; i < ok.length; i++)
      for (let j = i + 1; j < ok.length; j++) {
        const p = pos[ok[i]];
        const q = pos[ok[j]];
        const dx = p[0] - q[0];
        const dy = p[1] - q[1];
        const d = Math.max(Math.hypot(dx, dy), 1);
        const r = (K * K) / d;
        f[ok[i]][0] += (dx / d) * r;
        f[ok[i]][1] += (dy / d) * r;
        f[ok[j]][0] -= (dx / d) * r;
        f[ok[j]][1] -= (dy / d) * r;
      }
    for (const e of edges) {
      const p = pos[e.a];
      const q = pos[e.b];
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const d = Math.max(Math.hypot(dx, dy), 1);
      const a = (d * d) / K;
      f[e.a][0] += (dx / d) * a;
      f[e.a][1] += (dy / d) * a;
      f[e.b][0] -= (dx / d) * a;
      f[e.b][1] -= (dy / d) * a;
    }
    for (const id of ok) {
      const gx = W / 2 - pos[id][0];
      const gy = (H / 2 - pos[id][1]) * 1.5;
      f[id][0] += gx * 0.9;
      f[id][1] += gy * 0.9;
      const m = Math.hypot(...f[id]) || 1;
      pos[id][0] += (f[id][0] / m) * Math.min(m, temp);
      pos[id][1] += (f[id][1] / m) * Math.min(m, temp);
    }
  }
  // fit into the frame
  const xs = ok.map((id) => pos[id][0]);
  const ys = ok.map((id) => pos[id][1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  for (const id of ok) pos[id] = [60 + ((pos[id][0] - x0) / (x1 - x0 || 1)) * (W - 160), 40 + ((pos[id][1] - y0) / (y1 - y0 || 1)) * (H - 80)];
  // nudge apart anyone sitting on top of someone else
  for (let it = 0; it < 200; it++)
    for (let i = 0; i < ok.length; i++)
      for (let j = i + 1; j < ok.length; j++) {
        const p = pos[ok[i]];
        const q = pos[ok[j]];
        const dx = q[0] - p[0];
        const dy = (q[1] - p[1]) * 2.2; // names are wide, so keep rows further apart
        const d = Math.hypot(dx, dy) || 1;
        if (d < 64) {
          const m = (64 - d) / 2 / d;
          p[0] -= dx * m;
          p[1] -= (dy / 2.2) * m;
          q[0] += dx * m;
          q[1] += (dy / 2.2) * m;
        }
      }
  for (const id of ok) pos[id] = [Math.min(W - 70, Math.max(50, pos[id][0])), Math.min(H - 25, Math.max(25, pos[id][1]))];
  const nodes = ok.map((id) => ({ id, name: byId[id].name, at: pos[id].map((v) => Math.round(v)), deg: deg[id], universe: byId[id].universes[0] }));
  return { kinds: KINDS, nodes, edges, size: [W, H] };
}

