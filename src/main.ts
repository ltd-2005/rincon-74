import { customScrollbar } from './scrollbar';
import { numbers } from './charts';
import './styles.css';
import { gsap, ScrollTrigger, env, startLenis, lenis, lockScroll, unlockScroll, scrollToTarget, splitHeads, reveals, parallax, toast } from './core';
import { page } from './render';
import * as home from './home';
import * as fx from './fx';
import { initSheet, trap } from './sheet';
import { albumBy } from './data';
import { ph, icon, euro, coverKey, esc } from './ui';
import { loadAhead, warmPages, preloadImages } from './ahead';
import { progress, warmScroll, frames } from './preload';
import { initSound, warmSound } from './sound';

const root = document.documentElement;
root.classList.add('js');
if (!env.reduced) root.classList.add('motion');
if (new URLSearchParams(location.search).has('keys')) root.classList.add('show-keys');

// theme: saved choice wins over the system
const saved = localStorage.getItem('rincon74-theme');
if (saved) root.dataset.theme = saved;

document.getElementById('app')!.innerHTML = page();
loadAhead(document.getElementById('app')!);
startLenis();
customScrollbar();

/* ---------------- Grain, baked once ---------------- */
(() => {
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const x = c.getContext('2d')!;
  const d = x.createImageData(180, 180);
  // dark and light specks with their own alpha, so the layer needs no blend mode
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); const c = v < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = c; d.data[i + 3] = Math.round(Math.abs(v - 0.5) * 2 * 26); }
  x.putImageData(d, 0, 0);
  document.getElementById('grain')!.style.backgroundImage = `url(${c.toDataURL()})`;
})();

/* ---------------- Theme toggle ---------------- */
const themeBtn = document.getElementById('theme')!;
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const paintThemeBtn = () => { themeBtn.innerHTML = isDark() ? icon.sun : icon.moon; themeBtn.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme'); };
paintThemeBtn();
themeBtn.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  root.classList.add('theme-swap');
  root.dataset.theme = next;
  void root.offsetWidth; // flush the instant restyle while transitions are off
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-swap')));
  localStorage.setItem('rincon74-theme', next);
  paintThemeBtn();
  if (!env.reduced) gsap.fromTo(themeBtn.firstElementChild, { rotate: -90, scale: 0.5 }, { rotate: 0, scale: 1, duration: 0.6, ease: 'back.out(2)' });
});

/* ---------------- Jump links ---------------- */
let menuOpen = false;
const goto = (id: string) => scrollToTarget(id, -10);
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-jump]');
  if (!a) return;
  e.preventDefault();
  if (menuOpen) toggleMenu(false);
  const id = a.dataset.jump!;
  if (id === 'top') { lenis ? lenis.scrollTo(0, { duration: 2 }) : scrollTo({ top: 0 }); return; }
  goto(id);
});

/* ---------------- Mobile menu ---------------- */
const menu = document.getElementById('menu')!;
const menuBtn = document.getElementById('menu-btn')!;
function toggleMenu(on: boolean) {
  if (on === menuOpen) return;
  menuOpen = on;
  menuBtn.setAttribute('aria-expanded', String(on));
  menuBtn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  menuBtn.innerHTML = on ? icon.x : icon.list;
  const r = menuBtn.getBoundingClientRect();
  menu.style.setProperty('--mx', `${r.left + r.width / 2}px`);
  menu.style.setProperty('--my', `${r.top + r.height / 2}px`);
  const head = document.getElementById('head')!;
  if (on) {
    lockScroll();
    gsap.set(menu, { visibility: 'visible' });
    head.style.color = 'var(--on-plum)';
    head.style.zIndex = '71';
    gsap.fromTo(menu, { clipPath: `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)` }, { clipPath: `circle(150% at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`, duration: env.reduced ? 0 : 0.9, ease: 'architect' });
    gsap.from(menu.querySelectorAll('.line-mask > span'), { yPercent: 110, duration: env.reduced ? 0 : 0.9, ease: 'settle', stagger: 0.06, delay: 0.25 });
    (menu.querySelector('a') as HTMLElement).focus({ preventScroll: true });
  } else {
    gsap.to(menu, { clipPath: `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`, duration: env.reduced ? 0 : 0.7, ease: 'architect', onComplete: () => { gsap.set(menu, { visibility: 'hidden' }); head.style.color = ''; head.style.zIndex = ''; } });
    unlockScroll();
    menuBtn.focus({ preventScroll: true });
  }
}
menuBtn.addEventListener('click', () => toggleMenu(!menuOpen));
document.addEventListener('keydown', (e) => {
  if (!menuOpen) return;
  if (e.key === 'Escape') toggleMenu(false);
  if (e.key === 'Tab') trap(e, menu);
});

/* ---------------- Bag (looks real, does not take payment) ---------------- */
const bag = new Map<string, number>();
const drawer = document.getElementById('drawer')!;
const scrim = document.getElementById('scrim')!;
const bagBtn = document.getElementById('bag-btn')!;
let bagReturn: HTMLElement | null = null;
function renderBag() {
  const items = document.getElementById('bag-items')!;
  const count = [...bag.values()].reduce((a, b) => a + b, 0);
  const total = [...bag.entries()].reduce((s, [k, q]) => s + albumBy(k).price * q, 0);
  const cEl = document.getElementById('bag-count')!;
  cEl.textContent = String(count);
  cEl.classList.toggle('on', count > 0);
  bagBtn.setAttribute('aria-label', `Open bag, ${count} item${count === 1 ? '' : 's'}`);
  document.getElementById('bag-total')!.textContent = euro(total);
  items.innerHTML = count ? [...bag.entries()].map(([k, q]) => {
    const a = albumBy(k);
    return `<div class="it">${ph(coverKey(a), a.tone, '1/1', { sizes: '64px' })}<div><b>${esc(a.title)}</b><small>${esc(a.artist)}, ${euro(a.price)}</small></div>
      <div class="qty"><button data-q="-1" data-k="${k}" aria-label="One fewer ${esc(a.title)}">${icon.minus}</button><span>${q}</span><button data-q="1" data-k="${k}" aria-label="One more ${esc(a.title)}">${icon.plus}</button></div></div>`;
  }).join('') : `<p class="empty">Your bag is empty. Add a disc from the new arrivals or any collection.</p>`;
}
let bagOpen = false;
function openBag(on: boolean) {
  if (on === bagOpen) return;
  bagOpen = on;
  drawer.classList.toggle('on', on);
  scrim.classList.toggle('on', on);
  drawer.setAttribute('aria-hidden', String(!on));
  if (on) { bagReturn = document.activeElement as HTMLElement; lockScroll(); (document.getElementById('bag-close') as HTMLElement).focus({ preventScroll: true }); }
  else { unlockScroll(); bagReturn?.focus({ preventScroll: true }); }
}
renderBag();
bagBtn.addEventListener('click', () => openBag(true));
scrim.addEventListener('click', () => openBag(false));
document.getElementById('bag-close')!.addEventListener('click', () => openBag(false));
document.getElementById('checkout')!.addEventListener('click', () => toast('Online checkout is not open. Reserve these at the counter or call +34 934 41 72 08.'));
document.addEventListener('keydown', (e) => {
  if (!drawer.classList.contains('on')) return;
  if (e.key === 'Escape') openBag(false);
  if (e.key === 'Tab') trap(e, drawer);
});
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const q = t.closest<HTMLElement>('[data-q]');
  if (q) { const k = q.dataset.k!; const n = (bag.get(k) || 0) + Number(q.dataset.q); n > 0 ? bag.set(k, n) : bag.delete(k); renderBag(); return; }
  const add = t.closest<HTMLElement>('[data-add]');
  if (!add) return;
  e.preventDefault();
  const k = add.dataset.add!;
  bag.set(k, (bag.get(k) || 0) + 1);
  renderBag();
  const a = albumBy(k);
  toast(`${a.title} is in your bag.`);
  if (add.classList.contains('add')) { add.classList.add('done'); add.textContent = 'In bag'; setTimeout(() => { add.classList.remove('done'); add.textContent = 'Add to bag'; }, 1800); }
  if (!env.reduced) {
    // a small disc flies to the bag
    const r = add.getBoundingClientRect(), b = bagBtn.getBoundingClientRect();
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;z-index:95;left:${r.left + r.width / 2 - 14}px;top:${r.top + r.height / 2 - 14}px;width:28px;height:28px;border-radius:50%;pointer-events:none;background:conic-gradient(#f1c7b0,#c6d8c0,#b9c9e6,#e6c3dc,#f2dfb0,#f1c7b0);box-shadow:0 0 0 5px rgb(0 0 0 / .08) inset`;
    document.body.appendChild(d);
    gsap.to(d, { x: b.left + b.width / 2 - (r.left + r.width / 2), duration: 0.8, ease: 'power1.inOut' });
    gsap.to(d, { y: b.top + b.height / 2 - (r.top + r.height / 2), duration: 0.8, ease: 'back.in(1.6)', onComplete: () => { d.remove(); gsap.fromTo(bagBtn, { scale: 1.25 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' }); } });
    gsap.to(d, { rotate: 540, duration: 0.8, ease: 'none' });
  }
});

/* ---------------- Boot ---------------- */
function mountHome() {
  const main = document.getElementById('main')!;
  splitHeads(main);
  reveals(main);
  parallax(main);
  home.hero();
  home.manifesto();
  home.collections();
  home.marquee();
  home.house();
  home.shopGrid();
  numbers();
  home.sessions();
  home.visit();
  home.chrome();
  fx.moons(main);
  fx.halftoneIn(main);
  fx.cursorDepth();
  fx.peopleDepth();
  fx.heroStretch();
  fx.headingLean();
  fx.footHalftone();
  initSheet((id) => goto(id));
  initSound();
}

/** Floating records around the page: mounted behind the welcome screen, shaders compiled and textures uploaded. */
const mountFloaters = () => import('./float3d').then((m) => m.mountFloaters(document.getElementById('main')!)).catch((err) => console.warn('Floating records unavailable', err));

/** Longest the welcome screen ever stalls, so a dead connection cannot hold the site shut. */
const STALL_CAP = 30000;

async function intro() {
  const loader = document.getElementById('loader')!;
  let seen: string | null = null;
  try { seen = sessionStorage.getItem('rincon74-intro'); sessionStorage.setItem('rincon74-intro', '1'); } catch { /* storage blocked */ }
  const deep = location.hash.startsWith('#/');
  lockScroll();

  const t = document.getElementById('loader-t')!;
  const bar = document.getElementById('loader-bar')!;
  const shown = { v: 0 };
  let real = 0, finished = false, mounted = false;
  const paint = () => {
    t.textContent = `Track ${String(Math.max(1, Math.min(12, Math.ceil(shown.v * 12)))).padStart(2, '0')} · ${Math.round(shown.v * 100)}%`;
    bar.style.transform = `scaleX(${shown.v})`;
  };
  // the bar glides toward the real progress and only reaches 100% when everything is done
  const glide = () => {
    const target = finished ? 1 : Math.min(real, 0.995);
    shown.v += (target - shown.v) * 0.12;
    if (Math.abs(target - shown.v) < 0.0015) shown.v = target;
    paint();
  };
  gsap.ticker.add(glide);
  const pr = progress((p) => (real = p));
  const photoTicks = { n: 0, total: 1 }, pageTicks = { n: 0, total: 1 };
  const t0 = performance.now();

  const work = (async () => {
    // fonts the page and the 3D covers use, all weights, before anything is measured
    const fontsOK = Promise.race([
      Promise.all([document.fonts.load('800 1em "Anybody Variable"'), document.fonts.load('400 1em "Anybody Variable"'), document.fonts.load('400 1em "Hanken Grotesk Variable"'), document.fonts.load('600 1em "Hanken Grotesk Variable"'), document.fonts.ready]),
      new Promise((r) => setTimeout(r, 6000)),
    ]).then(() => pr.done('fonts'));
    const sound = warmSound().then(() => pr.done('sound'));
    const hero = home.startHeroGL().then(() => pr.done('hero'));
    const photos = preloadImages(document.getElementById('app')!, () => pr.set('photos', ++photoTicks.n / photoTicks.total));
    photoTicks.total = photos.total || 1;
    const pages = warmPages(() => pr.set('pages', ++pageTicks.n / pageTicks.total));
    pageTicks.total = pages.total || 1;
    await Promise.all([fontsOK, sound, hero, photos.done.then(() => pr.done('photos')), pages.done.then(() => pr.done('pages'))]);

    // layout is final: build every scroll effect, then the floating records, then walk the page once
    if (!mounted) { mounted = true; mountHome(); }
    await mountFloaters();
    pr.done('floaters');
    if (!deep) await warmScroll((f) => pr.set('pass', f));
    pr.done('pass');
  })();

  const capped = await Promise.race([work.then(() => false), new Promise<boolean>((r) => setTimeout(() => r(true), STALL_CAP))]);
  if (capped) { // something never arrived: show what there is
    console.warn('Welcome screen gave up waiting after', STALL_CAP, 'ms');
    if (!mounted) { mounted = true; mountHome(); }
  }
  if (!seen && !env.reduced && !deep) await new Promise((r) => setTimeout(r, Math.max(0, 1300 - (performance.now() - t0)))); // never a flash
  finished = true;
  await new Promise<void>((r) => { const w = () => (shown.v >= 0.999 ? r() : requestAnimationFrame(w)); w(); });
  gsap.ticker.remove(glide);
  await frames(2);

  if (env.reduced) {
    loader.remove();
    home.heroIntro();
    unlockScroll();
    ScrollTrigger.refresh();
    return;
  }
  gsap.timeline({ onComplete: () => { loader.remove(); unlockScroll(); ScrollTrigger.refresh(); } })
    .to('.loader-in', { y: -40, opacity: 0, duration: 0.5, ease: 'quiet' })
    .to(loader, { yPercent: -118, duration: 1.15, ease: 'architect' }, 0.25)
    .add(home.heroIntro(), 0.6);
}

intro();
addEventListener('load', () => ScrollTrigger.refresh());
