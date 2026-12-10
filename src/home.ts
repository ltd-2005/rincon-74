import { gsap, ScrollTrigger, SplitText, Flip, env, lenis } from './core';
import { shop } from './data';
import images from 'virtual:images';
import { bestUrl } from './ahead';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];

/* ---------------- Pointer state shared by the page ---------------- */
export const pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, moved: false };
addEventListener('pointermove', (e) => {
  pointer.x = e.clientX; pointer.y = e.clientY;
  pointer.nx = e.clientX / innerWidth - 0.5; pointer.ny = e.clientY / innerHeight - 0.5;
  pointer.moved = true;
}, { passive: true });

/* ---------------- Self-fitting wordmarks ---------------- */
export function fitWord(el: HTMLElement, box: HTMLElement, share = 1) {
  const run = () => {
    el.style.fontSize = '';
    const fs = parseFloat(getComputedStyle(el).fontSize);
    const w = el.scrollWidth;
    const target = box.clientWidth * share;
    if (w > 0) el.style.fontSize = `${Math.min(fs * (target * 0.99) / w, 520)}px`;
  };
  run();
  new ResizeObserver(() => { run(); ScrollTrigger.refresh(); }).observe(box);
  document.fonts?.ready.then(run);
}

/* ---------------- Hero ---------------- */
// The floating records are drawn by three.js (hero3d.ts), loaded after first paint.
const heroShared = { introAt: -1 };

/**
 * Loads the 3D records and gets their shaders and textures onto the GPU.
 * Started at boot, while the loader counts, so the intro plays on a warm GPU.
 * Resolves when ready, or failed: the page never waits on it for long.
 */
let heroGL: Promise<void> | null = null;
export function startHeroGL() {
  heroGL ??= import('./hero3d')
    .then((m) => m.mountHeroGL($('.hero'), $('#hero-stage'), heroShared))
    .catch((err) => console.warn('Hero 3D unavailable', err));
  return heroGL;
}

export function heroIntro() {
  const chars = $$('.hero-word h1 .ch');
  const tl = gsap.timeline();
  if (env.reduced) { gsap.set(['.hero-word', '.hero-foot'], { opacity: 1 }); heroShared.introAt = 0; return tl; }
  tl.from('#hero-bg', { scale: 1.18, duration: 2.2, ease: 'settle' }, 0)
    .from(chars, { yPercent: 115, rotate: 8, transformOrigin: '0 100%', duration: 1.3, ease: 'settle', stagger: 0.055 }, 0.1)
    .call(() => { heroShared.introAt = performance.now() / 1000; }, [], 0.25)
    .from('.hero-foot > *', { y: 30, opacity: 0, duration: 1.1, ease: 'settle', stagger: 0.1 }, 0.7);
  return tl;
}

export function hero() {
  const hero = $('.hero');
  const word = $('#hero-word');
  const chars = $$('.hero-word h1 .ch');

  fitWord(word.querySelector('h1')!, word, innerWidth < 768 ? 1 : 0.94);

  // live open status
  $$('[data-status]').forEach((el) => (el.textContent = openStatus().label));

  startHeroGL();

  if (env.reduced) return;

  // scroll: word sinks, photo grows (the records drift away in hero3d.ts)
  const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
  gsap.to(word, { yPercent: 40, scale: 0.9, opacity: 0.25, ease: 'none', scrollTrigger: st });
  gsap.to('#hero-bg', { yPercent: 12, scale: 1.12, ease: 'none', scrollTrigger: st });
  gsap.to('.hero-foot', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '40% top' } });

  if (!env.fine) return;

  // pointer: warm light follows, photo drifts against, letters duck away from the hand
  const bx = gsap.quickTo('#hero-bg', 'x', { duration: 1.6, ease: 'power3.out' });
  const by = gsap.quickTo('#hero-bg', 'y', { duration: 1.6, ease: 'power3.out' });
  const lx = gsap.quickTo('#hero-light', 'x', { duration: 0.9, ease: 'power3.out' });
  const ly = gsap.quickTo('#hero-light', 'y', { duration: 0.9, ease: 'power3.out' });
  const charQ = chars.map((ch) => ({ el: ch, y: gsap.quickTo(ch, 'y', { duration: 0.7, ease: 'power3.out' }), r: gsap.quickTo(ch, 'rotate', { duration: 0.9, ease: 'power3.out' }), cx: 0, cy: 0 }));
  const measure = () => charQ.forEach((c) => { const r = c.el.getBoundingClientRect(); c.cx = r.left + r.width / 2; c.cy = r.top + r.height / 2 + scrollY; });
  measure();
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  ScrollTrigger.addEventListener('refresh', measure);

  let inHero = true;
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onToggle: (s) => (inHero = s.isActive) });

  hero.addEventListener('pointermove', (e) => {
    if (!inHero) return;
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    bx(-nx * 36); by(-ny * 24);
    lx(e.clientX); ly(e.clientY);
    charQ.forEach((c) => {
      const dx = e.clientX - c.cx, dy = e.clientY + scrollY - c.cy;
      const f = Math.max(0, 1 - Math.hypot(dx, dy) / 380);
      c.y(f * 46 * Math.sign(dy || 1)); c.r(-f * 7 * Math.sign(dx || 1));
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', () => charQ.forEach((c) => { c.y(0); c.r(0); }));
}

/* ---------------- Manifesto: words light up with scroll ---------------- */
export function manifesto() {
  const p = $('[data-scrub]');
  if (!p || env.reduced) return;
  const split = SplitText.create(p, { type: 'words', wordsClass: 'w', aria: 'auto', ignore: '.pill' });
  const pills = $$('[data-pill]', p);
  gsap.set(pills, { scale: 0.2, opacity: 0.3 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 42%', scrub: 0.5 } });
  tl.to(split.words, { opacity: 1, stagger: 0.1, ease: 'none', duration: 0.4 }, 0);
  // each pill grows as the light reaches it
  pills.forEach((pill) => {
    const words = split.words as HTMLElement[];
    const idx = Math.max(0, words.findIndex((w) => pill.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_FOLLOWING));
    const at = Math.max(0, (idx - 1) * 0.1);
    tl.to(pill, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' }, at);
  });
}

/* ---------------- Collections: pinned horizontal track ---------------- */
export function collections() {
  const items = $$('.ci');
  if (env.reduced) return;
  // each block drifts at its own speed, so the scatter shifts gently as you scroll
  gsap.matchMedia().add('(min-width: 1100px)', () => {
    items.forEach((it) => {
      const s = parseFloat(it.dataset.speed || '0');
      gsap.fromTo(it, { y: 60 * s }, { y: -60 * s, ease: 'none', scrollTrigger: { trigger: it, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  if (!env.fine) return;
  // very soft 3D tilt with a glare that follows the pointer
  items.forEach((it) => {
    const f = it.querySelector<HTMLElement>('.frame')!;
    gsap.set(f, { transformPerspective: 1100 });
    const rx = gsap.quickTo(f, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const ry = gsap.quickTo(f, 'rotationY', { duration: 0.9, ease: 'power3.out' });
    f.addEventListener('pointermove', (e) => {
      const r = f.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      rx((0.5 - ny) * 7); ry((nx - 0.5) * 9);
      f.style.setProperty('--gx', `${nx * 100}%`); f.style.setProperty('--gy', `${ny * 100}%`);
    });
    f.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

/* ---------------- Marquee driven by scroll velocity ---------------- */
export function marquee() {
  const m = $('#marquee');
  if (!m || env.reduced) return;
  let x = 0, dir = 1, slow = 1, visible = false, w = 0;
  const measure = () => (w = (m.firstElementChild as HTMLElement).offsetWidth);
  measure(); addEventListener('resize', measure); document.fonts?.ready.then(measure);
  const set = gsap.quickSetter(m, 'x', 'px');
  const skew = gsap.quickTo(m, 'skewX', { duration: 0.5, ease: 'power3.out' });
  ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top', onToggle: (s) => (visible = s.isActive) });
  m.parentElement!.addEventListener('pointerenter', () => gsap.to({ v: slow }, { v: 0.2, duration: 0.6, onUpdate() { slow = this.targets()[0].v; } }));
  m.parentElement!.addEventListener('pointerleave', () => gsap.to({ v: slow }, { v: 1, duration: 0.8, onUpdate() { slow = this.targets()[0].v; } }));
  gsap.ticker.add((_t, dt) => {
    if (!visible || !w) return;
    const v = lenis ? lenis.velocity : 0;
    if (Math.abs(v) > 0.5) dir = v > 0 ? 1 : -1;
    x -= (0.06 * dt * dir + v * 0.6) * slow;
    x = ((x % w) - w) % w;
    set(x);
    skew(gsap.utils.clamp(-8, 8, -v * 0.4));
  });
}

/* ---------------- The house: sticky image swaps with the active item ---------------- */
export function house() {
  const items = $$('.house-item');
  const shots = $$('.house-media .shot');
  let active = 0, z = 2;
  const show = (i: number) => {
    if (i === active) return;
    const dirUp = i > active;
    items.forEach((it, k) => it.classList.toggle('on', k === i));
    const s = shots[i];
    if (!s) { active = i; return; }
    z++;
    gsap.set(s, { zIndex: z });
    if (env.reduced) { shots.forEach((x, k) => x.classList.toggle('on', k === i)); gsap.set(s, { clipPath: 'inset(0% 0% 0% 0%)' }); active = i; return; }
    gsap.fromTo(s, { clipPath: dirUp ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'architect' });
    gsap.fromTo(s.querySelector('.ph-in'), { scale: 1.25, yPercent: dirUp ? 6 : -6 }, { scale: 1, yPercent: 0, duration: 1.5, ease: 'settle' });
    active = i;
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    items.forEach((it, i) => ScrollTrigger.create({ trigger: it, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && show(i) }));
  });
  mm.add('(max-width: 1023px)', () => { items.forEach((it) => it.classList.add('on')); });
}

/* ---------------- Shop: filter with Flip, cases tilt toward the pointer ---------------- */
export function shopGrid(root: ParentNode = document) {
  const grid = $('#shop-grid', root);
  if (grid) {
    const chips = $$('[data-filter]');
    chips.forEach((ch) => ch.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === ch)));
      const f = ch.dataset.filter!;
      const cards = $$('.album-card', grid);
      const state = Flip.getState(cards, { props: 'opacity' });
      cards.forEach((c) => (c.style.display = f === 'all' || c.dataset.coll === f ? '' : 'none'));
      Flip.from(state, {
        duration: env.reduced ? 0 : 0.9, ease: 'settle', absolute: true, scale: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.8, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: 'settle' }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.8, duration: 0.4, ease: 'quiet' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    }));
    if (!env.reduced) {
      gsap.from($$('.album-card', grid), { y: 80, opacity: 0, rotate: () => gsap.utils.random(-6, 6), duration: 1.2, ease: 'settle', stagger: { each: 0.07, grid: 'auto', from: 'start' }, scrollTrigger: { trigger: grid, start: 'top 85%', once: true } });
    }
  }
  tiltCases(root);
}

export function tiltCases(root: ParentNode) {
  if (!env.fine || env.reduced) return;
  $$('.album-card', root).forEach((card) => {
    const body = card.querySelector<HTMLElement>('.case-body')!;
    const glare = card.querySelector<HTMLElement>('.glare');
    const rx = gsap.quickTo(body, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(body, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      rx(-ny * 18); ry(nx * 22);
      glare?.style.setProperty('--gx', `${50 + nx * 90}%`);
      body.querySelector<HTMLElement>('.disc')?.style.setProperty('--dang', `${nx * 180}deg`);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

/* ---------------- Sessions: inverted block, plain programme list ---------------- */
export function sessions() {
  const sec = $('#sesiones');
  ScrollTrigger.create({
    trigger: sec, start: 'top 55%', end: 'bottom 45%',
    onToggle: (s) => document.body.classList.toggle('inverted', s.isActive),
  });
}

/* ---------------- Visit: route draws, walker follows, live hours ---------------- */
export function openStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now);
  const wd = parts.find((p) => p.type === 'weekday')!.value;
  const hh = +parts.find((p) => p.type === 'hour')!.value, mm = +parts.find((p) => p.type === 'minute')!.value;
  const day = shop.hours.find((h) => h.short === wd)!;
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
  const mins = hh * 60 + mm;
  const toM = (s: string) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
  if (day.open && mins >= toM(day.open) && mins < toM(day.close!)) return { open: true, dow, label: `Open now, until ${day.close}` };
  if (day.open && mins < toM(day.open)) return { open: false, dow, label: `Closed, opens at ${day.open} today` };
  // next opening
  for (let k = 1; k <= 7; k++) {
    const nd = shop.hours[((shop.hours.indexOf(day) + k) % 7)];
    if (nd.open) return { open: false, dow, label: `Closed, opens ${k === 1 ? 'tomorrow' : nd.d} at ${nd.open}` };
  }
  return { open: false, dow, label: 'Closed' };
}

export function visit() {
  const st = openStatus();
  const el = $('#status');
  el.classList.toggle('open', st.open);
  el.querySelector('span')!.textContent = st.label;
  $(`#hours [data-dow="${st.dow}"]`)?.classList.add('today');

  const route = $<SVGPathElement>('#route');
  const walker = $<SVGCircleElement>('#walker');
  const len = route.getTotalLength();
  if (env.reduced) { const p = route.getPointAtLength(len); walker.setAttribute('cx', String(p.x)); walker.setAttribute('cy', String(p.y)); return; }
  route.style.strokeDasharray = `${len}`;
  route.style.strokeDashoffset = `${len}`;
  const o = { t: 0 };
  gsap.to(o, {
    t: 1, ease: 'none',
    scrollTrigger: { trigger: '.visit-map', start: 'top 75%', end: 'bottom 45%', scrub: 0.8 },
    onUpdate: () => {
      route.style.strokeDashoffset = String(len * (1 - o.t));
      const p = route.getPointAtLength(len * o.t);
      walker.setAttribute('cx', String(p.x)); walker.setAttribute('cy', String(p.y));
    },
  });
  gsap.from('.visit-map .blocks path, .visit-map .plaza, .visit-map .tree', { scale: 0.6, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: { each: 0.008, from: 'random' }, scrollTrigger: { trigger: '.visit-map', start: 'top 80%', once: true } });
  gsap.from('#shop-pin', { scale: 0, transformOrigin: '222px 248px', duration: 0.9, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.visit-map', start: 'center 55%', once: true } });

  const form = $<HTMLFormElement>('#news');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $<HTMLInputElement>('#news-email');
    const err = $('#news-err');
    const v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      input.setAttribute('aria-invalid', 'true');
      err.textContent = v ? 'Check the address: it needs an @ and a domain, like name@mail.com.' : 'Enter your email address to sign up.';
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    err.textContent = '';
    form.innerHTML = `<p class="h3">You are on the list.</p><p class="ok">The first letter arrives on Thursday at 9:00. Every one has a link to stop them.</p>`;
    gsap.from(form.children, { y: 20, opacity: 0, duration: 0.8, ease: 'settle', stagger: 0.08 });
  });
}

/* ---------------- Header, progress, footer ---------------- */
export function chrome() {
  const head = $('#head');
  const prog = $('#progress');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => {
      gsap.set(prog, { scaleX: s.progress });
      const y = s.scroll();
      head.classList.toggle('solid', y > innerHeight * 0.8);
      const fast = Math.abs(s.getVelocity()) > 600;
      if (y > innerHeight && y > lastY && fast) head.classList.add('hide');
      else if (y < lastY) head.classList.remove('hide');
      lastY = y;
    },
  });
  // nav scroll spy
  const links = $$('.nav-links a');
  links.forEach((a) => {
    const sec = document.getElementById(a.dataset.jump!);
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') });
  });

  // footer: the wordmark is filled with the hero photo when it exists
  const fill = $('#foot-fill');
  fitWord(fill, $('#foot-word'));
  if (images['shop-interior-at-dusk']) bestUrl('shop-interior-at-dusk', 1600).then((u) => { fill.style.backgroundImage = `url(${u})`; });
  else fill.style.setProperty('--fw', 'var(--accent)');
  if (!env.reduced) {
    gsap.from(fill, { yPercent: 100, duration: 1.4, ease: 'settle', scrollTrigger: { trigger: '#foot', start: 'top 60%', toggleActions: 'play none none reverse' } });
    gsap.from('.foot-grid > *', { y: 40, opacity: 0, duration: 1, ease: 'settle', stagger: 0.08, scrollTrigger: { trigger: '#foot', start: 'top 85%', once: true } });
    if (env.fine) {
      const fx = gsap.quickTo(fill, '--px', { duration: 1.2, ease: 'power3.out' });
      $('#foot').addEventListener('pointermove', (e) => fx(30 + (e.clientX / innerWidth) * 40));
    }
  }
}
