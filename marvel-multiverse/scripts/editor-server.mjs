// Lets the "Edit layout" mode save your changes. It only runs during `npm run dev`
// (vite.config.js plugs it in), so the published website can never change your files.
//
//   POST /__editor/save    { slug, sections }      → rewrites content/stories/<number>-<slug>.md
//   GET  /__editor/looks?id=<entry>                 → the pictures in public/images/looks/<entry>/
//   POST /__editor/look?id=<entry>&name=<file>      → saves one picture into that folder

import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const readBody = (req, limit = 30 * 1024 * 1024) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) reject(new Error('File too large (max 30 MB)'));
      else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });

const blockToText = (b) => {
  if (b.t === 'img') return `![${(b.alt || '').replace(/[[\]]/g, '')}](${b.src} "${b.layout || 'wide'}")`;
  if (b.t === 'h') return `## ${b.text}`;
  if (b.t === 'li') return `- ${b.text}`;
  if (b.t === 'key') return '<!-- universe-key -->';
  if (b.t === 'say') return `${b.who}: ${b.text}`;
  return b.text;
};

export function storyToMarkdown(header, sections) {
  let out = header.trimEnd() + '\n';
  for (const sec of sections) {
    const body = sec.blocks.map(blockToText).join('\n\n');
    out += sec.universe ? `\n::: ${sec.universe}\n\n${body}\n\n:::\n` : `\n${body}\n`;
  }
  return out;
}

const safeName = (n) =>
  (n || 'picture')
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, (ext) => ext)
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'picture';

export function createEditorMiddleware(root, { rebuild = true } = {}) {
  const storyDir = path.join(root, 'content', 'stories');

  const runBook = () =>
    new Promise((resolve) => {
      if (!rebuild) return resolve();
      const scripts = ['build-book.mjs', 'build-glossary.mjs', 'link-events.mjs', 'build-timeline.mjs'];
      const next = (i) => (i >= scripts.length ? resolve() : execFile(process.execPath, [path.join(root, 'scripts', scripts[i])], { cwd: root }, () => next(i + 1)));
      next(0);
    });

  const send = (res, code, obj) => {
    res.statusCode = code;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(obj));
  };

  return async (req, res, next) => {
    const url = new URL(req.url, 'http://local');
    if (!url.pathname.startsWith('/__editor/')) return next();
    try {
      if (req.method === 'POST' && url.pathname === '/__editor/save') {
        const { slug, sections } = JSON.parse((await readBody(req)).toString('utf8'));
        if (!slug || !Array.isArray(sections)) return send(res, 400, { error: 'Missing story' });
        const dirs = [storyDir, path.join(root, 'content', 'rivals')].filter((d) => fs.existsSync(d));
        let full = null;
        for (const d of dirs) {
          const f = fs.readdirSync(d).find((x) => x.replace(/^\d+-/, '').replace(/\.md$/, '') === slug);
          if (f) {
            full = path.join(d, f);
            break;
          }
        }
        if (!full) return send(res, 404, { error: `No story file for ${slug}` });
        const file = path.basename(full);
        const src = fs.readFileSync(full, 'utf8');
        const m = src.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
        if (!m) return send(res, 500, { error: 'Story header missing' });
        // keep one backup of the previous version next to the stories
        const backupDir = path.join(root, 'content', '.backups');
        fs.mkdirSync(backupDir, { recursive: true });
        fs.writeFileSync(path.join(backupDir, file), src);
        fs.writeFileSync(full, storyToMarkdown(m[0], sections));
        await runBook();
        return send(res, 200, { ok: true, file });
      }
      if (url.pathname === '/__editor/looks' || url.pathname === '/__editor/look') {
        const id = url.searchParams.get('id') || '';
        if (!/^[a-z0-9-]+$/.test(id)) return send(res, 400, { error: 'Bad character id' });
        const dir = path.join(root, 'public', 'images', 'looks', id);
        const isPic = (f) => /\.(webp|jpe?g|png|gif)$/i.test(f);
        if (req.method === 'GET') {
          const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(isPic).sort() : [];
          return send(res, 200, { files });
        }
        if (req.method === 'POST') {
          let name = safeName(url.searchParams.get('name'));
          if (!isPic(name)) name += '.jpg';
          fs.mkdirSync(dir, { recursive: true });
          // never overwrite: add -2, -3… if the name is taken
          const [, base, ext] = name.match(/^(.*?)(\.[a-z0-9]+)$/i);
          for (let n = 2; fs.existsSync(path.join(dir, name)); n++) name = `${base}-${n}${ext}`;
          fs.writeFileSync(path.join(dir, name), await readBody(req));
          return send(res, 200, { ok: true, file: name });
        }
      }
      return send(res, 404, { error: 'Unknown editor action' });
    } catch (err) {
      return send(res, 500, { error: String(err.message || err) });
    }
  };
}
