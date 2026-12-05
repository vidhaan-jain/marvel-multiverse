import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createEditorMiddleware } from './scripts/editor-server.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

// "Edit layout" saving — only available while running `npm run dev` on your computer
const layoutEditor = () => ({
  name: 'layout-editor',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(createEditorMiddleware(root));
  },
});

export default defineConfig({
  // './' makes the built site work from any address or subfolder (GitHub Pages, Netlify, a college server…)
  base: './',
  plugins: [react(), layoutEditor()],
});
