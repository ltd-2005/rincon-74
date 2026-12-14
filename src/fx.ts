/* Print and motion effects woven through the page:
   - halftone: photos print in as a dot screen, halftone "moons" behind sections,
     the footer strip as a newspaper halftone of the shop
   - cursor parallax: the collections scatter and the street map pan by depth
   - scroll parallax: the halftone moons and the team portraits move at their own speeds
   - kinetic type: hero letters stretch as they sink, headings lean with scroll speed,
     the footer wordmark swells in width and weight where the hand (or the scroll) is */
import { gsap, ScrollTrigger, env, rectOf, sc } from './core';

const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];

/* ---------------- Halftone dot texture, baked once ---------------- */
let moonURL = '';
function moonTexture() {
  if (moonURL) return moonURL;
  const S = 512, cell = 13, c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d')!;
  x.fillStyle = '#000';
  const a = (30 * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  // a screen rotated 30 degrees, dots shrink from the middle outwards
  for (let i = -S; i < S * 2; i += cell) for (let j = -S; j < S * 2; j += cell) {
    const px = S / 2 + (i - S / 2) * cos - (j - S / 2) * sin;
    const py = S / 2 + (i - S / 2) * sin + (j - S / 2) * cos;
    const d = Math.hypot(px - S / 2, py - S / 2) / (S / 2);
    if (d >= 1) continue;
    const t = 1 - d;
    const r = (cell / 2) * 1.05 * Math.pow(t, 0.9);
    if (r < 0.6) continue;
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }
  moonURL = c.toDataURL();
  return moonURL;
}

/** Halftone moons: soft dot gradients behind sections that scroll slower than the content. */
export function moons(root: ParentNode) {
  const els = $$('.ht-moon', root);
  if (!els.length) return;
  const url = moonTexture();
  els.forEach((el) => {
    el.style.setProperty('--moon', `url(${url})`);
    if (env.reduced) return;
    const d = parseFloat(el.dataset.depth || '0.5');
    // background layer: travels with the scroll, so it lags behind the content
    gsap.fromTo(el, { y: () => -innerHeight * 0.35 * d }, { y: () => innerHeight * 0.35 * d, ease: 'none', scrollTrigger: { trigger: el.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
}

/** Photos print in: a dot screen grows until the dots join into the full photo. */
export function halftoneIn(root: ParentNode) {
  const els = $$('[data-ht]', root);
  if (env.reduced || !els.length) return;
  els.forEach((el) => {
    const cell = Math.round(gsap.utils.clamp(7, 12, el.offsetWidth / 54)) || 9;
    el.style.setProperty('--cell', `${cell}px`);
    el.classList.add('ht');
  });
  const ready = (el: HTMLElement) => new Promise<void>((res) => {
    // resolves once the photo is loaded AND decoded (it gets .on then), so the print never screens an empty
    // frame or a blurred preview that swaps for the sharp file halfway through
    const img = el.querySelector('img');
    if (!img || img.classList.contains('on')) return res();
    const mo = new MutationObserver(() => { if (img.classList.contains('on')) { mo.disconnect(); res(); } });
    mo.observe(img, { attributes: true, attributeFilter: ['class'] });
    setTimeout(() => { mo.disconnect(); res(); }, 4000);
  });
  ScrollTrigger.batch(els, {
    start: 'top 88%', once: true,
    onEnter: (batch) => {
      // every photo that scrolls in together is printed together: wait (at most 700 ms) for the slowest, then
      // print them all in the same frame; a late straggler prints alone when it is ready
      const group = batch as HTMLElement[];
      const jobs = group.map((el) => ready(el).then(() => el));
      const done = new Set<HTMLElement>();
      const go = (list: HTMLElement[]) => requestAnimationFrame(() => list.filter((e) => !done.has(e)).forEach((e) => { done.add(e); print(e); }));
      Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 700))]).then(() => {
        go(group.filter((e) => { const i = e.querySelector('img'); return !i || i.classList.contains('on'); }));
        jobs.forEach((j) => j.then((e) => go([e])));
      });
    },
  });
  function print(el: HTMLElement) {
    // one uniform reveal for the whole batch: CSS opacity animations only (see .ht in styles.css)
    el.classList.add('run');
    setTimeout(() => el.classList.remove('ht', 'run'), 1600);
  }
}

/** The footer strip, printed as a halftone of the shop in the footer's ink. */
export function footHalftone() {
  const strip = document.querySelector<HTMLElement>('.foot-strip');
  const img = strip?.querySelector('img');
  if (!strip || !img) return;
  const cv = document.createElement('canvas');
  cv.className = 'ht-canvas';
  cv.setAttribute('aria-hidden', 'true');
  strip.querySelector('.ph')!.appendChild(cv);
  const draw = () => {
    if (!img.complete || !img.naturalWidth) return;
    const box = cv.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.round(box.width * dpr), H = Math.round(box.height * dpr);
    cv.width = W; cv.height = H;
    const cell = Math.max(5, Math.round((box.width < 700 ? 5 : 6.5) * dpr));
    // sample the photo once per dot, cropped like object-fit: cover at 50% 62%
    const cols = Math.ceil(W / cell) + 2, rows = Math.ceil(H / cell) + 2;
    const s = document.createElement('canvas'); s.width = cols; s.height = rows;
    const sx = s.getContext('2d', { willReadFrequently: true })!;
    const k = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
    const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    sx.drawImage(img, (cols - dw) * 0.5, (rows - dh) * 0.62, dw, dh);
    const px = sx.getImageData(0, 0, cols, rows).data;
    // stretch the tones so the dim shop prints with a full range of dots
    const lums: number[] = [];
    for (let o = 0; o < px.length; o += 4) lums.push((0.2126 * px[o] + 0.7152 * px[o + 1] + 0.0722 * px[o + 2]) / 255);
    const sorted = [...lums].sort((a, b) => a - b);
    const lo = sorted[Math.floor(sorted.length * 0.04)], hi = sorted[Math.floor(sorted.length * 0.985)];
    const x = cv.getContext('2d')!;
    x.clearRect(0, 0, W, H);
    const ink = getComputedStyle(strip).getPropertyValue('--ht-ink').trim() || '#ece5dc';
    const warm = getComputedStyle(strip).getPropertyValue('--ht-warm').trim() || '#dd6a35';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const o = (r * cols + c) * 4;
      const R = px[o], G = px[o + 1], B = px[o + 2];
      const lum = lums[r * cols + c];
      const v = Math.pow(gsap.utils.clamp(0, 1, (lum - lo) / Math.max(0.05, hi - lo)), 0.75);
      const rad = (cell / 2) * 1.08 * v;
      if (rad < 0.5) continue;
      // offset every other row: a classic staggered screen
      const cx = c * cell + (r % 2 ? cell / 2 : 0) - cell / 2, cy = r * cell - cell / 2;
      x.fillStyle = R - B > 90 && v > 0.7 ? warm : ink; // the warm lamps print in the accent
      x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); x.fill();
    }
    strip.classList.add('ht-on');
  };
  if (img.complete) draw(); else img.addEventListener('load', draw, { once: true });
  img.addEventListener('load', draw); // a wider source picked after a resize
  let t = 0;
  new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(draw, 150); }).observe(strip);
}

/* ---------------- Cursor parallax ---------------- */
export function cursorDepth() {
  if (!env.fine || env.reduced) return;

  // collections: the five rooms sit at different depths and pan against the hand
  const field = document.getElementById('colecciones');
  gsap.matchMedia().add('(min-width: 1100px)', () => {
    if (!field) return;
    const items = $$('.ci', field).map((it) => {
      const d = parseFloat(it.dataset.speed || '0');
      return { d, x: gsap.quickTo(it, 'x', { duration: 1.4, ease: 'power3.out' }), r: gsap.quickTo(it, 'rotation', { duration: 1.6, ease: 'power3.out' }) };
    });
    const move = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5;
      items.forEach((it) => { it.x(-nx * 56 * it.d); it.r(nx * 1.2 * it.d); });
    };
    const leave = () => items.forEach((it) => { it.x(0); it.r(0); });
    field.addEventListener('pointermove', move, { passive: true });
    field.addEventListener('pointerleave', leave);
    return () => { field.removeEventListener('pointermove', move); field.removeEventListener('pointerleave', leave); leave(); };
  });

  // the street map pans under the hand, the pin and the walker float a layer above it
  const map = document.querySelector<HTMLElement>('.visit-map');
  const svg = map?.querySelector('svg');
  if (map && svg) {
    gsap.set(svg, { scale: 1.07 });
    const top = $$('#shop-pin, #walker, .metro', svg);
    const mx = gsap.quickTo(svg, 'x', { duration: 1.2, ease: 'power3.out' });
    const my = gsap.quickTo(svg, 'y', { duration: 1.2, ease: 'power3.out' });
    const tx = top.map((el) => gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }));
    const ty = top.map((el) => gsap.quickTo(el, 'y', { duration: 1, ease: 'power3.out' }));
    const rect = rectOf(map);
    map.addEventListener('pointermove', (e) => {
      const r = rect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      mx(-nx * r.width * 0.06); my(-ny * r.height * 0.06);
      tx.forEach((f) => f(-nx * 14)); ty.forEach((f) => f(-ny * 10));
    }, { passive: true });
    map.addEventListener('pointerleave', () => { mx(0); my(0); tx.forEach((f) => f(0)); ty.forEach((f) => f(0)); });
  }
}

/* ---------------- Scroll parallax: the team portraits ---------------- */
export function peopleDepth() {
  if (env.reduced) return;
  gsap.matchMedia().add('(min-width: 1024px)', () => {
    $$('.person').forEach((f, i) => {
      const d = [0.5, -0.4, 0.8, -0.6, 0.3][i % 5];
      // yPercent, so it never fights the y of the reveal
      gsap.fromTo(f, { yPercent: 7 * d }, { yPercent: -7 * d, ease: 'none', scrollTrigger: { trigger: f.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
}

/* ---------------- Kinetic type ---------------- */

/** Hero letters stretch downwards, from the outside in, as the word sinks on scroll. */
export function heroStretch() {
  if (env.reduced) return;
  const chars = $$('.hero-word h1 .ch');
  const hero = document.querySelector('.hero');
  if (!chars.length || !hero) return;
  gsap.to(chars, {
    scaleY: 1.4, ease: 'none', transformOrigin: '50% 0%',
    stagger: { each: 0.06, from: 'edges' },
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.8 },
  });
}

/** Section headings lean into the scroll and straighten up when it stops. */
export function headingLean() {
  if (env.reduced) return;
  const heads = $$('h2.display');
  const seen = new Set<HTMLElement>();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? seen.add(e.target as HTMLElement) : seen.delete(e.target as HTMLElement))));
  heads.forEach((h) => { h.style.transformOrigin = '0 100%'; io.observe(h); });
  const lean = { v: 0 };
  let lastY = sc.y, cur = 0;
  gsap.ticker.add((_t, dt) => {
    const y = sc.y;
    const speed = (y - lastY) / Math.max(dt, 1); // px per ms, works for wheel and touch
    lastY = y;
    lean.v = gsap.utils.clamp(-5, 5, -speed * 1.6);
    // soft ease-out toward the target, so it never snaps
    const next = cur + (lean.v - cur) * Math.min(1, dt / 140);
    if (Math.abs(next - cur) < 0.005 && Math.abs(next) < 0.01) { if (cur !== 0) { cur = 0; seen.forEach((h) => (h.style.transform = '')); } return; }
    cur = next;
    const tf = `skewX(${cur.toFixed(2)}deg)`;
    seen.forEach((h) => (h.style.transform = tf));
  });
}

/** Footer wordmark: letters swell in width and weight around the pointer,
    or around a point that sweeps across as the footer is revealed on touch screens. */
export function footWave(refit: () => void) {
  const fill = document.getElementById('foot-fill');
  const foot = document.getElementById('foot');
  if (!fill || !foot) return;
  const text = fill.textContent || '';
  fill.innerHTML = [...text].map((c) => (c === ' ' ? ' ' : `<span class="ch">${c}</span>`)).join('');
  refit();
  if (env.reduced) return;
  const chars = $$('.ch', fill);
  const cur = chars.map(() => ({ w: 140, g: 800 }));
  let centers: number[] = [];
  let maxY = 0, footH = 1;
  const measure = () => {
    centers = chars.map((c) => { const r = c.getBoundingClientRect(); return r.left + r.width / 2; });
    maxY = document.documentElement.scrollHeight - innerHeight; footH = foot.offsetHeight;
  };
  let focus = -1; // viewport x of the swell, -1 for none
  let visible = false, settled = true;
  ScrollTrigger.create({ trigger: foot, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; if (visible) measure(); }, onRefresh: measure });
  addEventListener('resize', () => visible && measure());

  if (env.fine) {
    foot.addEventListener('pointermove', (e) => { focus = e.clientX; settled = false; }, { passive: true });
    foot.addEventListener('pointerleave', () => { focus = -1; settled = false; });
  }
  // touch screens: the swell sweeps left to right while the footer slides into view
  let lastY = -1;
  const sweep = () => {
    if (env.fine || sc.y === lastY) return;
    lastY = sc.y;
    const p = 1 - (maxY - sc.y) / Math.max(1, footH);
    focus = p > 0.05 && p < 0.97 ? -innerWidth * 0.15 + (p / 0.97) * innerWidth * 1.3 : -1;
    settled = false;
  };

  gsap.ticker.add((_t, dt) => {
    if (!visible) return;
    sweep();
    if (settled) return;
    const k = Math.min(1, dt / 110);
    let moving = false;
    chars.forEach((ch, i) => {
      let tw = 140, tg = 800;
      if (focus >= 0 && centers[i] !== undefined) {
        const f = Math.max(0, 1 - Math.abs(focus - centers[i]) / (innerWidth * 0.16));
        const e = f * f * (3 - 2 * f);
        // the letter under the hand stretches wide and heavy, its neighbours give way
        tw = 128 + e * 22; tg = 720 + e * 180;
      }
      const c = cur[i];
      c.w += (tw - c.w) * k; c.g += (tg - c.g) * k;
      if (Math.abs(tw - c.w) > 0.2 || Math.abs(tg - c.g) > 1) moving = true;
      ch.style.fontVariationSettings = `'wdth' ${c.w.toFixed(1)}, 'wght' ${c.g.toFixed(0)}`;
    });
    if (!moving) settled = true;
  });
}
