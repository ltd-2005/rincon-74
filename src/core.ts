import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase);
gsap.config({ force3D: 'auto' });
ScrollTrigger.config({ ignoreMobileResize: true });

CustomEase.create('architect', '.76,0,.24,1');
CustomEase.create('settle', '.16,1,.3,1');
CustomEase.create('quiet', '.45,0,.55,1');

const mq = (q: string) => window.matchMedia(q).matches;
const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

export const env = {
  reduced: mq('(prefers-reduced-motion: reduce)'),
  fine: mq('(hover: hover) and (pointer: fine) and (min-width: 1024px)'),
  lowPower: (navigator.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4 || !!nav.connection?.saveData,
  get desktop() { return mq('(min-width: 768px)'); },
};

export { gsap, ScrollTrigger, SplitText, Flip };

export let lenis: Lenis | null = null;

/** Cached scroll position. Reading scrollY inside a ticker, after styles were written, forces a layout flush;
    the scroll event fires before the frame's work, so it is read once there and shared. */
export const sc = { y: scrollY };
addEventListener('scroll', () => { sc.y = scrollY; }, { passive: true });

export function startLenis() {
  if (env.reduced) return null;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000), false, true); // prioritised: Lenis moves the page first, before any tween has dirtied styles, so its scroll write and ScrollTrigger's read find layout clean
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/* Scroll lock that never hides the scrollbar: the page keeps its scrollbar, wheel and touch
   on the page are ignored, and any other scroll (keys, dragging the bar) is put back. */
let locks = 0, lockY = 0;
/** The welcome screen scrolls the whole page once, out of sight, to warm it: the hold steps aside for that. */
export const warmPass = { on: false };
const holdScroll = () => { if (locks && !warmPass.on && Math.abs(scrollY - lockY) > 0.5) scrollTo(0, lockY); };
const blockScroll = (e: Event) => {
  if (!locks) return;
  const t = e.target as HTMLElement | null;
  if (t?.closest?.('.sheet-scroll, .drawer .items')) return;
  e.preventDefault();
};
export function lockScroll() {
  if (locks++ > 0) return;
  lockY = scrollY;
  lenis?.stop();
  addEventListener('scroll', holdScroll);
  addEventListener('wheel', blockScroll, { passive: false });
  addEventListener('touchmove', blockScroll, { passive: false });
}
export function unlockScroll() {
  if (locks === 0 || --locks > 0) return;
  removeEventListener('scroll', holdScroll);
  removeEventListener('wheel', blockScroll);
  removeEventListener('touchmove', blockScroll);
  lenis?.start();
}

export function scrollToTarget(target: string | HTMLElement | number, offset = 0) {
  const el = typeof target === 'string' ? document.getElementById(target) : target;
  if (el === null) return;
  if (lenis) lenis.scrollTo(el as HTMLElement | number, { offset, duration: 2.0, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  else if (typeof el === 'number') window.scrollTo({ top: el });
  else el.scrollIntoView({ behavior: env.reduced ? 'auto' : 'smooth' });
}

/** Masked line reveal for headings marked data-split. */
export function splitHeads(root: ParentNode, scroller?: Element) {
  root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    if (env.reduced) return;
    const s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'auto' });
    gsap.set(el, { visibility: 'visible' });
    gsap.from(s.lines, {
      yPercent: 115, rotate: 3, transformOrigin: '0 100%', duration: 1.15, ease: 'settle', // every line (and so every accent word) moves as one: no stagger
      scrollTrigger: { trigger: el, start: 'top 88%', once: true, scroller },
    });
  });
}

/** Declarative reveals: data-r="up | clipUp | left | right | grow". */
export function reveals(root: ParentNode, scroller?: Element) {
  const els = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-r]'));
  if (env.reduced) { gsap.set(els, { visibility: 'visible' }); return; }
  ScrollTrigger.batch(els, {
    start: 'top 90%', once: true, scroller,
    onEnter: (batch) => {
      (batch as HTMLElement[]).forEach((el, i) => {
        const kind = el.dataset.r;
        const hasImg = !!el.querySelector('img');
        // photos reveal together (no per-item stagger) and never under a blur filter, which re-rasterizes them every frame
        const d = hasImg ? 0 : Math.min(i, 4) * 0.07;
        gsap.set(el, { visibility: 'visible' });
        if (kind === 'clipUp') {
          gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'architect', delay: d, clearProps: 'clipPath' });
        } else if (kind === 'left' || kind === 'right') {
          gsap.from(el, { x: kind === 'left' ? -60 : 60, opacity: 0, duration: 1.1, ease: 'settle', delay: d });
        } else if (kind === 'fade') {
          // opacity only: the element is already moved by scroll drift and tilt, so no y tween may fight them
          gsap.from(el, { opacity: 0, duration: 0.9, ease: 'power2.out', delay: d });
        } else if (kind === 'grow') {
          gsap.from(el, { scale: 0.86, opacity: 0, duration: 1.1, ease: 'settle', delay: d });
        } else {
          gsap.from(el, { y: 44, opacity: 0, filter: env.lowPower || hasImg ? 'none' : 'blur(6px)', duration: 1.05, ease: 'settle', delay: d, clearProps: 'filter' });
        }
      });
    },
  });
}

/** Photos drift inside their frames while scrolling. */
export function parallax(root: ParentNode, scroller?: Element) {
  if (env.reduced) return;
  root.querySelectorAll<HTMLElement>('.ph-in.over').forEach((el) => {
    if (el.closest('.hero-bg, .house-media, .mag-float, .stack-card, .ci')) return;
    gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true, scroller } });
  });
}

let toastT = 0;
export function toast(msg: string) {
  const t = document.getElementById('toast')!;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => t.classList.remove('on'), 3800);
}

export function announce(msg: string) {
  const a = document.getElementById('announce');
  if (a) a.textContent = msg;
}

/** A element's box, measured at most once per scroll or resize: pointer handlers call it
    every move without forcing layout, and it re-reads only after the page has moved. */
let rectStamp = 0;
addEventListener('scroll', () => rectStamp++, { passive: true });
addEventListener('resize', () => rectStamp++, { passive: true });
export function rectOf(el: Element) {
  let r: DOMRect | null = null, at = -1;
  return () => (r && at === rectStamp ? r : ((at = rectStamp), (r = el.getBoundingClientRect())));
}
