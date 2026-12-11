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
import { loadAhead, warmPages } from './ahead';

const root = document.documentElement;
root.classList.add('js');
if (!env.reduced) root.classList.add('motion');
if (env.fine && !env.reduced) root.classList.add('has-cursor');
if (new URLSearchParams(location.search).has('keys')) root.classList.add('show-keys');

// theme: saved choice wins over the system
const saved = localStorage.getItem('rincon74-theme');
if (saved) root.dataset.theme = saved;

document.getElementById('app')!.innerHTML = page();
loadAhead(document.getElementById('app')!);
warmPages();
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
  root.dataset.theme = next;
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

/* ---------------- Cursor ---------------- */
if (env.fine && !env.reduced) {
  const cur = document.getElementById('cursor')!;
  const label = cur.querySelector('.disc span')!;
  const cx = gsap.quickTo(cur, 'x', { duration: 0.22, ease: 'power3.out' });
  const cy = gsap.quickTo(cur, 'y', { duration: 0.22, ease: 'power3.out' });
  let ang = 0;
  let angQ = false;
  addEventListener('pointermove', (e) => {
    cx(e.clientX); cy(e.clientY); ang += 4;
    if (!angQ) { angQ = true; requestAnimationFrame(() => { angQ = false; cur.style.setProperty('--ang', `${ang}deg`); }); }
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target as HTMLElement;
    const big = t.closest<HTMLElement>('[data-cursor]');
    cur.classList.toggle('big', !!big);
    if (big) label.textContent = big.dataset.cursor!;
    cur.classList.toggle('link', !big && !!t.closest('a, button, [role="button"]'));
  });
  document.addEventListener('pointerleave', () => cur.classList.remove('big'));
}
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
  // records floating around the rest of the page load once the page is idle
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 600));
  // and only once the intro has finished, so their GPU warm-up never lands on the curtain lift
  const floaters = () => idle(() => import('./float3d').then((m) => m.mountFloaters(main)).catch((err) => console.warn('Floating records unavailable', err)));
  introDone.then(() => { if (document.readyState === 'complete') floaters(); else addEventListener('load', floaters, { once: true }); });
}

let introEnd: () => void;
const introDone = new Promise<void>((r) => (introEnd = r));

async function intro() {
  const loader = document.getElementById('loader')!;
  let seen: string | null = null;
  try { seen = sessionStorage.getItem('rincon74-intro'); sessionStorage.setItem('rincon74-intro', '1'); } catch { /* storage blocked */ }
  const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  // the curtain lifts when fonts, the hero photo and the 3D records are ready, never later than 2.6 s
  const heroImg = document.querySelector<HTMLImageElement>('#hero-bg img');
  const heroPhoto = heroImg ? heroImg.decode().catch(() => {}) : Promise.resolve();
  const ready = Promise.race([Promise.all([fonts, heroPhoto, home.startHeroGL()]), new Promise((r) => setTimeout(r, 2600))]);
  if (env.reduced || seen || location.hash.startsWith('#/')) {
    loader.remove();
    await fonts;
    mountHome();
    home.heroIntro();
    ScrollTrigger.refresh();
    introEnd();
    return;
  }
  lockScroll();
  const t = document.getElementById('loader-t')!;
  const prog = { v: 0 };
  const count = gsap.to(prog, { v: 1, duration: 1.3, ease: 'quiet', onUpdate: () => { t.textContent = `Track ${String(Math.max(1, Math.round(prog.v * 12))).padStart(2, '0')}`; gsap.set('#loader-bar', { scaleX: prog.v }); } });
  await Promise.all([ready, count]);
  mountHome();
  gsap.timeline({ onComplete: () => { loader.remove(); unlockScroll(); ScrollTrigger.refresh(); introEnd(); } })
    .to('.loader-in', { y: -40, opacity: 0, duration: 0.5, ease: 'quiet' })
    .to(loader, { yPercent: -118, duration: 1.15, ease: 'architect' }, 0.25)
    .add(home.heroIntro(), 0.6);
}

intro();
addEventListener('load', () => ScrollTrigger.refresh());
