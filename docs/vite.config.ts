import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { build, defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const src = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** After the normal build, writes every docs page as its own HTML file, plus sitemap.xml and robots.txt. */
function prerender(): Plugin {
  const dist = src('./dist');
  const serverDir = src('./.prerender');
  return {
    name: 'docs-prerender',
    apply: (_config, env) => env.command === 'build' && !env.isSsrBuild,
    closeBundle: {
      sequential: true,
      async handler() {
        await build({
          configFile: src('./vite.config.ts'),
          logLevel: 'warn',
          build: { ssr: src('./src/entry-server.tsx'), outDir: serverDir, copyPublicDir: false },
        });
        try {
          const { renderSite } = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);
          const site = renderSite();
          const template = await readFile(join(dist, 'index.html'), 'utf8');
          const fill = (head: string, body: string) => template.replace('<!--seo-->', () => head).replace('<!--app-->', () => body);
          for (const page of site.pages) {
            const file = join(dist, page.file);
            await mkdir(dirname(file), { recursive: true });
            await writeFile(file, fill(page.head, page.body));
          }
          // Unknown addresses: the host answers with this file and status 404.
          await writeFile(
            join(dist, '404.html'),
            fill('<title>Page not found - KVMB React Data Table</title>\n    <meta name="robots" content="noindex" />', ''),
          );
          await writeFile(join(dist, 'robots.txt'), site.robots);
          await writeFile(join(dist, 'sitemap.xml'), site.sitemap);
        } finally {
          await rm(serverDir, { recursive: true, force: true });
        }
      },
    },
  };
}

// The docs consume the library source directly so examples always match the code.
export default defineConfig({
  root: src('.'),
  base: process.env.DOCS_BASE ?? '/',
  plugins: [react(), prerender()],
  resolve: {
    alias: [
      { find: /^@kvmb\/react-data-grid\/export$/, replacement: src('../src/export/index.ts') },
      { find: /^@kvmb\/react-data-grid\/styles\.css$/, replacement: src('../src/styles/data-grid.css') },
      { find: /^@kvmb\/react-data-grid$/, replacement: src('../src/index.ts') },
    ],
  },
  server: { port: 3000, host: '0.0.0.0', allowedHosts: true },
  preview: { port: 3000, host: '0.0.0.0', allowedHosts: true },
  build: { outDir: src('./dist'), emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
