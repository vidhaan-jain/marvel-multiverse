import { useEffect } from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import cfg from '../../content/feedback.json';
import { unlock } from '../lib/fun.js';
import { lastRead, bySlug, label } from '../lib/book.js';

// #/feedback: an anonymous form for readers (a Google Form, shown inside the page)
const embed = (u) => {
  if (!u) return null;
  const base = u.split('?')[0].replace(/\/(viewform|edit)$/, '/viewform');
  return base.includes('/viewform') ? base + '?embedded=true' : u;
};

export default function Feedback() {
  useEffect(() => unlock('feedback'), []);
  const url = embed((cfg.formUrl || '').trim());
  const last = bySlug[lastRead()];
  return (
    <div className="page feedback-page">
      <SiteHeader active="feedback" />
      <main className="wide">
        <header className="page-head">
          <h1>Tell me what you think</h1>
          <p>
            Four quick questions. The form is anonymous: it does not ask for your name or email, and nobody can see who sent what.
            {last && last.slug !== 'introduction' && (
              <>
                {' '}
                You were last reading <b>{label(last)}</b>.
              </>
            )}
          </p>
        </header>
        {url ? (
          <iframe className="feedback-frame" src={url} title="Feedback form" loading="lazy">
            Loading…
          </iframe>
        ) : (
          <div className="stats-setup">
            <h2>The form is coming soon</h2>
            <p>These are the questions it will ask:</p>
            <ol>
              <li>Did you like the writing style?</li>
              <li>Did you like the layout of the website?</li>
              <li>Up to which chapter have you read?</li>
              <li>Any suggestions?</li>
            </ol>
          </div>
        )}
      </main>
    </div>
  );
}
