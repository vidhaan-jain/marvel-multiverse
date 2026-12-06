import songs from '../../content/songs.json';

// The song that goes with a chapter, with links to play it.
export default function ChapterSong({ slug }) {
  const s = songs[slug];
  if (!s) return null;
  const q = encodeURIComponent(`${s.song} ${s.artist}`);
  return (
    <aside className="csong" aria-label="Song for this chapter">
      <span className="csong-head">♪ Song for this chapter</span>
      <b className="csong-title">{s.song}</b>
      <span className="csong-artist">{s.artist}</span>
      {s.why && <span className="csong-why">{s.why}</span>}
      <span className="csong-links">
        <a href={`https://www.youtube.com/results?search_query=${q}`} target="_blank" rel="noopener noreferrer">
          ▶ YouTube
        </a>
        <a href={`https://open.spotify.com/search/${q}`} target="_blank" rel="noopener noreferrer">
          Spotify
        </a>
      </span>
    </aside>
  );
}
