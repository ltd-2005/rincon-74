import { defineConfig, type Plugin } from 'vite';
import { readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Photos live in public/img. A file may start with its prompt number
 * ("3-low-light-on-the-racks.jpg"); the number is ignored, so the slot key is
 * the slug after it. The virtual module maps slot key -> URL.
 */
function images(): Plugin {
  const id = 'virtual:images';
  const dir = resolve(__dirname, 'public/img');
  return {
    name: 'carab-images',
    resolveId: (s) => (s === id ? '\0' + id : null),
    load(s) {
      if (s !== '\0' + id) return null;
      const map: Record<string, string> = {};
      if (existsSync(dir)) {
        for (const f of readdirSync(dir)) {
          const m = f.match(/^(?:\d+-)?(.+)\.(jpe?g|png|webp|avif)$/i);
          if (m) map[m[1].toLowerCase()] = 'img/' + f;
        }
      }
      return `export default ${JSON.stringify(map)};`;
    },
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('all', (_e, p) => {
        if (p.startsWith(dir)) {
          const m = server.moduleGraph.getModuleById('\0' + id);
          if (m) server.moduleGraph.invalidateModule(m);
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [images()],
  build: { target: 'es2020', assetsInlineLimit: 0 },
});
