import { defineConfig, type Plugin } from 'vite';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HERO_SIZES } from './src/sizes';

/**
 * Photos live in public/img. scripts/make-images.py writes them as AVIF and
 * WebP at several widths plus a JPG fallback, and lists them in
 * src/images.gen.json (slot key -> widths, ratio, tiny preview). Any other
 * file dropped in public/img ("3-low-light-on-the-racks.jpg") still works as a
 * plain image; the number is ignored, so the slot key is the slug after it.
 * The virtual module maps slot key -> entry.
 */
type Entry = { src: string; base?: string; w?: number[]; ratio?: string; lq?: string };
function imageMap() {
  const dir = resolve(__dirname, 'public/img');
  const gen = resolve(__dirname, 'src/images.gen.json');
  const map: Record<string, Entry> = {};
  if (existsSync(dir)) {
    for (const f of readdirSync(dir)) {
      if (/-\d+\.(avif|webp)$/i.test(f)) continue; // responsive sizes, listed in the manifest
      const m = f.match(/^(?:\d+-)?(.+)\.(jpe?g|png|webp|avif)$/i);
      if (m) map[m[1].toLowerCase()] = { src: 'img/' + f };
    }
  }
  if (existsSync(gen)) {
    const g = JSON.parse(readFileSync(gen, 'utf8')) as Record<string, { base: string; jpg: string; w: number[]; ratio: string; lq?: string }>;
    for (const [k, v] of Object.entries(g)) map[k] = v.w.length ? { src: v.jpg, base: v.base, w: v.w, ratio: v.ratio, lq: v.lq } : { src: v.jpg };
  }
  return map;
}

function images(): Plugin {
  const id = 'virtual:images';
  const dir = resolve(__dirname, 'public/img');
  return {
    name: 'rincon-images',
    resolveId: (s) => (s === id ? '\0' + id : null),
    load(s) {
      if (s !== '\0' + id) return null;
      return `export default ${JSON.stringify(imageMap())};`;
    },
    // the hero photo starts downloading with the HTML, in the size the page will pick;
    // browsers without AVIF skip this hint and load the WebP from the <picture>
    transformIndexHtml() {
      const e = imageMap()['shop-interior-at-dusk'];
      if (!e?.base || !e.w) return [];
      const set = e.w.map((w) => `./${e.base}-${w}.avif ${w}w`).join(', ');
      return [{ tag: 'link', injectTo: 'head', attrs: { rel: 'preload', as: 'image', type: 'image/avif', imagesrcset: set, imagesizes: HERO_SIZES, fetchpriority: 'high' } }];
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

/**
 * Starts the critical downloads with the HTML instead of one hop later:
 * the two Latin font files (the intro waits on them) and the 3D records
 * (fetched at boot so the intro can play on a warm GPU).
 */
function earlyFetch(): Plugin {
  return {
    name: 'rincon-early-fetch',
    apply: 'build',
    transformIndexHtml(_html, ctx) {
      if (!ctx.bundle) return [];
      const out = Object.values(ctx.bundle);
      const fonts = out.filter((f) => f.type === 'asset' && /\/(anybody-latin-standard|hanken-grotesk-latin-wght)-normal-[^/]*\.woff2$/.test('/' + f.fileName));
      const hero = out.find((f) => f.type === 'chunk' && f.facadeModuleId?.endsWith('/src/hero3d.ts'));
      const chunks = hero && hero.type === 'chunk' ? [hero.fileName, ...hero.imports.filter((i) => !(ctx.bundle![i] as { isEntry?: boolean }).isEntry)] : [];
      return [
        ...fonts.map((f) => ({ tag: 'link', injectTo: 'head' as const, attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `./${f.fileName}`, crossorigin: '' } })),
        ...chunks.map((c) => ({ tag: 'link', injectTo: 'head' as const, attrs: { rel: 'modulepreload', href: `./${c}`, fetchpriority: 'low' } })),
      ];
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [images(), earlyFetch()],
  build: { target: 'es2020', assetsInlineLimit: 0 },
});
