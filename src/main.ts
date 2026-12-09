import './styles.css';
import { gsap, ScrollTrigger, env, startLenis, lenis, scrollToTarget, splitHeads, reveals, parallax, toast } from './core';
import { page } from './render';
import * as home from './home';
import { initSheet, trap } from './sheet';
import { albumBy } from './data';
import { ph, icon, euro, coverKey, esc } from './ui';

const root = document.documentElement;
root.classList.add('js');
if (!env.reduced) root.classList.add('motion');
if (env.fine && !env.reduced) root.classList.add('has-cursor');
if (new URLSearchParams(location.search).has('keys')) root.classList.add('show-keys');

// theme: saved choice wins over the system
const saved = localStorage.getItem('rincon74-theme');
if (saved) root.dataset.theme = saved;

document.getElementById('app')!.innerHTML = page();
startLenis();

/* ---------------- Grain, baked once ---------------- */
(() => {
  const c = document.createElement('canvas');
  c.width = c.height = 180;
  const x = c.getContext('2d')!;
  const d = x.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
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
  menuOpen = on;
  menuBtn.setAttribute('aria-expanded', String(on));
  menuBtn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  menuBtn.innerHTML = on ? icon.x : icon.list;
  const r = menuBtn.getBoundingClientRect();
  menu.style.setProperty('--mx', `${r.left + r.width / 2}px`);
  menu.style.setProperty('--my', `${r.top + r.height / 2}px`);
  const head = document.getElementById('head')!;
  if (on) {
    lenis?.stop();
    gsap.set(menu, { visibility: 'visible' });
    head.style.color = 'var(--on-plum)';
    head.style.zIndex = '71';
    gsap.fromTo(menu, { clipPath: `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)` }, { clipPath: `circle(150% at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`, duration: env.reduced ? 0 : 0.9, ease: 'architect' });
    gsap.from(menu.querySelectorAll('.line-mask > span'), { yPercent: 110, duration: env.reduced ? 0 : 0.9, ease: 'settle', stagger: 0.06, delay: 0.25 });
    (menu.querySelector('a') as HTMLElement).focus();
  } else {
    gsap.to(menu, { clipPath: `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`, duration: env.reduced ? 0 : 0.7, ease: 'architect', onComplete: () => { gsap.set(menu, { visibility: 'hidden' }); head.style.color = ''; head.style.zIndex = ''; } });
    lenis?.start();
    menuBtn.focus();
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
    return `<div class="it">${ph(coverKey(a), a.tone, '1/1')}<div><b>${esc(a.title)}</b><small>${esc(a.artist)}, ${euro(a.price)}</small></div>
      <div class="qty"><button data-q="-1" data-k="${k}" aria-label="One fewer ${esc(a.title)}">${icon.minus}</button><span>${q}</span><button data-q="1" data-k="${k}" aria-label="One more ${esc(a.title)}">${icon.plus}</button></div></div>`;
  }).join('') : `<p class="empty">Your bag is empty. Add a disc from the new arrivals or any collection.</p>`;
}
function openBag(on: boolean) {
  drawer.classList.toggle('on', on);
  scrim.classList.toggle('on', on);
  drawer.setAttribute('aria-hidden', String(!on));
  if (on) { bagReturn = document.activeElement as HTMLElement; lenis?.stop(); (document.getElementById('bag-close') as HTMLElement).focus(); }
  else { if (!document.getElementById('sheet')!.classList.contains('on')) lenis?.start(); bagReturn?.focus(); }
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

/* ---------------- Cursor, magnetic buttons, fill from the entry point ---------------- */
if (env.fine && !env.reduced) {
  const cur = document.getElementById('cursor')!;
  const label = cur.querySelector('.disc span')!;
  const cx = gsap.quickTo(cur, 'x', { duration: 0.22, ease: 'power3.out' });
  const cy = gsap.quickTo(cur, 'y', { duration: 0.22, ease: 'power3.out' });
  let ang = 0;
  addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); ang += 4; cur.style.setProperty('--ang', `${ang}deg`); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target as HTMLElement;
    const big = t.closest<HTMLElement>('[data-cursor]');
    cur.classList.toggle('big', !!big);
    if (big) label.textContent = big.dataset.cursor!;
    cur.classList.toggle('link', !big && !!t.closest('a, button, [role="button"]'));
  });
  document.addEventListener('pointerleave', () => cur.classList.remove('big'));
}
document.addEventListener('pointerover', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.btn');
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--x', `${(e as PointerEvent).clientX - r.left}px`);
  b.style.setProperty('--y', `${(e as PointerEvent).clientY - r.top}px`);
});
function magnetic(scope: ParentNode) {
  if (!env.fine || env.reduced) return;
  scope.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.4); });
    el.addEventListener('pointerleave', () => { gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' }); });
  });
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
  home.sessions();
  home.magazine();
  home.people();
  home.visit();
  home.chrome();
  magnetic(document);
  initSheet((id) => goto(id));
  new MutationObserver(() => magnetic(document.getElementById('sheet-content')!)).observe(document.getElementById('sheet-content')!, { childList: true });
}

async function intro() {
  const loader = document.getElementById('loader')!;
  const seen = sessionStorage.getItem('rincon74-intro');
  const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  if (env.reduced || seen || location.hash.startsWith('#/')) {
    loader.remove();
    await fonts;
    mountHome();
    home.heroIntro();
    ScrollTrigger.refresh();
    return;
  }
  sessionStorage.setItem('rincon74-intro', '1');
  lenis?.stop();
  const t = document.getElementById('loader-t')!;
  const prog = { v: 0 };
  const count = gsap.to(prog, { v: 1, duration: 1.3, ease: 'quiet', onUpdate: () => { t.textContent = `Track ${String(Math.max(1, Math.round(prog.v * 12))).padStart(2, '0')}`; gsap.set('#loader-bar', { scaleX: prog.v }); } });
  await Promise.all([fonts, count]);
  mountHome();
  gsap.timeline({ onComplete: () => { loader.remove(); lenis?.start(); ScrollTrigger.refresh(); } })
    .to('.loader-in', { y: -40, opacity: 0, duration: 0.5, ease: 'quiet' })
    .to(loader, { yPercent: -118, duration: 1.15, ease: 'architect' }, 0.25)
    .add(home.heroIntro(), 0.6);
}

intro();
addEventListener('load', () => ScrollTrigger.refresh());
