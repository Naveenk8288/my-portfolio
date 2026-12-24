import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Keeps GitHub Pages (serving main branch root `/`) and Vercel (`dist/`)
 * both working seamlessly from one `npm run build` without breaking `npm run dev`.
 */
function githubPagesRootSyncPlugin(): Plugin {
  return {
    name: 'github-pages-root-sync',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/app.html';
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const distAppHtml = path.join(distDir, 'app.html');
      const distHtml = path.join(distDir, 'index.html');
      const distAssetsDir = path.join(distDir, 'assets');

      // Ensure dist/index.html exists for Vercel & static previews
      if (fs.existsSync(distAppHtml)) {
        fs.renameSync(distAppHtml, distHtml);
      }

      // Skip mutating repo root inside remote CI environments like Vercel
      if (process.env.VERCEL === '1') return;

      const rootAssetsDir = path.resolve(__dirname, 'assets');
      if (!fs.existsSync(distHtml) || !fs.existsSync(distAssetsDir)) return;

      fs.copyFileSync(distHtml, path.resolve(__dirname, 'index.html'));
      fs.rmSync(rootAssetsDir, { recursive: true, force: true });
      fs.mkdirSync(rootAssetsDir, { recursive: true });

      const unusedLegacy = new Set([
        'README.md',
        'asteroid-boulder.png',
        'earth-texture.jpg',
        'lunar-horizon.jpg',
        'profile-placeholder.svg',
      ]);

      for (const name of fs.readdirSync(distAssetsDir)) {
        if (unusedLegacy.has(name)) continue;
        fs.copyFileSync(
          path.join(distAssetsDir, name),
          path.join(rootAssetsDir, name),
        );
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), githubPagesRootSyncPlugin()],
  build: {
    rollupOptions: {
      input: path.resolve(__dirname, 'app.html'),
    },
  },
});
