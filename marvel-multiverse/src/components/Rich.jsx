import { linkify } from '../lib/glossary.js';

// Renders *italic* and **bold** inside a paragraph, and (if `terms` is given)
// turns first mentions of glossary entries into links.
// terms = { universe, seen: Set, onTerm(id, element) }
export default function Rich({ text, terms }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  const link = (s, k) =>
    terms
      ? linkify(s, terms.universe, terms.seen).map((p, i) =>
          typeof p === 'string' ? (
            p
          ) : (
            <a
              key={k + '-' + i}
              className="term"
              href={'#/glossary/' + p.id}
              onMouseEnter={(e) => terms.onTerm(p.id, e.currentTarget)}
              onMouseLeave={() => terms.onTerm(null)}
              onClick={(e) => {
                if (window.matchMedia('(hover: none)').matches && terms.active !== p.id) {
                  e.preventDefault();
                  terms.onTerm(p.id, e.currentTarget, true);
                }
              }}
            >
              {p.text}
            </a>
          )
        )
      : s;
  return parts.map((p, i) =>
    p.startsWith('**') ? (
      <strong key={i}>{link(p.slice(2, -2), i)}</strong>
    ) : p.startsWith('*') && p.length > 2 ? (
      <em key={i}>{link(p.slice(1, -1), i)}</em>
    ) : (
      <span key={i}>{link(p, i)}</span>
    )
  );
}
