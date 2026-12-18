/*
 * Photos arrive before the scroll does.
 *
 * 1. sizeSlots(): every photo whose width is not fixed up front gets `sizes`
 *    set to its measured box, so a 250 px tile never fetches a 2400 px file.
 * 2. loadAhead(): anything within two screens loads and decodes now; after
 *    the page has loaded, everything else follows, nearest first, three at a
 *    time. Save-Data and 2G only get the near part.
 * 3. warmPages(): photos of the detail pages, which are not in the page yet,
 *    are fetched last in the exact file the page will pick, so opening a
 *    collection, house page or story shows its photos at once.
 */
import images, { type ImgEntry } from 'virtual:images';
import { collections, services, articles } from './data';
import { SHEET_SIZES, SPLIT_SIZES, FIGURE_SIZES, STORY_SIZES, DENSITY, capSizes } from './sizes';
import { srcset } from './ui';

const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
export const slowNet = !!conn?.saveData || /2g/.test(conn?.effectiveType ?? '');

export const avifOK: Promise<boolean> = new Promise((res) => {
  const t = new Image();
  t.onload = () => res(t.width > 0);
  t.onerror = () => res(false);
  t.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKW1kYXQSAAoIGAAGiAhoNCAyExlHh4Yhh5555oAAAJBAyRxhQr4=';
});

/** Best single file for a texture or background: AVIF or WebP at the first width >= want. */
export async function bestUrl(key: string, want: number) {
  const e = images[key];
  if (!e) return null;
  if (!e.w) return e.src;
  const w = e.w.find((x) => x >= want) ?? e.w[e.w.length - 1];
  return `${e.base}-${w}.${(await avifOK) ? 'avif' : 'webp'}`;
}

/** Resolves once the image has loaded and decoded, so it paints in one go. */
const settle = (img: HTMLImageElement) => new Promise<void>((res) => {
  const done = () => (img.naturalWidth && img.decode ? img.decode().then(() => res(), () => res()) : res());
  if (img.complete) done();
  else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => res(), { once: true }); }
});
const started = new WeakMap<HTMLImageElement, Promise<void>>();
const fetchNow = (img: HTMLImageElement) => {
  let p = started.get(img);
  if (!p) { img.loading = 'eager'; p = settle(img); started.set(img, p); }
  return p;
};

export function sizeSlots(root: ParentNode) {
  const pics = [...root.querySelectorAll<HTMLElement>('picture:not([data-sized])')];
  const widths = pics.map((p) => (p.parentElement as HTMLElement).getBoundingClientRect().width); // read all, then write
  pics.forEach((p, i) => {
    const w = widths[i];
    if (w < 1) return; // hidden on this screen size; it will not load
    p.querySelectorAll('source').forEach((s) => s.setAttribute('sizes', `${Math.ceil(w * DENSITY)}px`));
    p.dataset.sized = '';
  });
}

const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 50));
const afterLoad = (f: () => void) => (document.readyState === 'complete' ? idle(f) : addEventListener('load', () => idle(f), { once: true }));

let near: IntersectionObserver | null = null;
let queueDone: Promise<void> = Promise.resolve();

/** Near-screen photos now, the rest after load. Call again for content added later. */
export function loadAhead(root: ParentNode) {
  sizeSlots(root);
  const lazy = [...root.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')];
  near ??= new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { near!.unobserve(e.target); fetchNow(e.target as HTMLImageElement); }
  }), { rootMargin: '200% 200% 200% 200%' });
  lazy.forEach((img) => near!.observe(img));
  if (slowNet) return;
  queueDone = new Promise((done) => afterLoad(() => {
    const mid = innerHeight / 2;
    const q = lazy
      .map((img) => { const r = img.getBoundingClientRect(); return { img, hidden: !r.width, d: Math.abs(r.top + r.height / 2 - mid) }; })
      .filter((j) => !j.hidden)
      .sort((a, b) => a.d - b.d);
    let running = 0;
    const next = () => {
      const j = q.shift();
      if (!j) { if (!running) done(); return; }
      running++;
      fetchNow(j.img).then(() => { running--; next(); });
    };
    if (!q.length) done();
    for (let k = 0; k < 3; k++) next();
  }));
}

/* ---------------- Detail pages, warmed last ---------------- */
const warmed = new Set<string>();
function warm(key: string, sizes: string, avif: boolean) {
  const e: ImgEntry | undefined = images[key];
  if (!e?.w || warmed.has(key + sizes)) return Promise.resolve();
  warmed.add(key + sizes);
  // a detached <img> with the same srcset and sizes picks the same file the page will
  const i = new Image();
  i.sizes = capSizes(sizes);
  i.srcset = srcset(e, avif ? 'avif' : 'webp');
  return settle(i);
}

/**
 * Every photo that is on the page, loaded and decoded, for the welcome screen to wait on.
 * Returns the number of photos and a promise that resolves when all of them are in;
 * onTick fires once per photo. Hidden slots (other breakpoint) are left alone.
 */
export function preloadImages(root: ParentNode, onTick: () => void) {
  sizeSlots(root);
  const imgs = [...root.querySelectorAll<HTMLImageElement>('img')].filter((i) => i.closest('picture')?.parentElement?.getBoundingClientRect().width);
  // the nearest-first order matters little behind a curtain, but the first screen should still arrive first
  const mid = innerHeight / 2;
  const order = imgs.map((img) => ({ img, d: Math.abs(img.getBoundingClientRect().top - mid) })).sort((a, b) => a.d - b.d);
  let next = 0, running = 0, left = order.length;
  return {
    total: order.length,
    done: new Promise<void>((res) => {
      if (!left) return res();
      const pump = () => {
        while (running < 6 && next < order.length) {
          const { img } = order[next++];
          running++;
          fetchNow(img).then(() => { running--; left--; onTick(); left ? pump() : res(); });
        }
      };
      pump();
    }),
  };
}

export function warmPages(onTick?: () => void): { total: number; done: Promise<void> } {
  if (slowNet) return { total: 0, done: Promise.resolve() };
  const jobs: [string, string][] = [];
  collections.forEach((c) => jobs.push([c.img, SHEET_SIZES]));
  services.forEach((s) => { jobs.push([s.img, SHEET_SIZES]); jobs.push([s.img2, SPLIT_SIZES]); });
  articles.forEach((a) => {
    jobs.push([a.img, STORY_SIZES]);
    a.body.forEach((b) => { if (typeof b === 'object' && 'img' in b) jobs.push([b.img, FIGURE_SIZES]); });
  });
  const total = jobs.length;
  const done = avifOK.then((avif) => new Promise<void>((res) => {
    let left = total;
    if (!left) return res();
    const next = () => {
      const j = jobs.shift();
      if (!j) return;
      warm(j[0], j[1], avif).then(() => { onTick?.(); --left ? next() : res(); });
    };
    for (let k = 0; k < 4; k++) next();
  }));
  return { total, done };
}
