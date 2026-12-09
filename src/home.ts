import { gsap, ScrollTrigger, SplitText, Flip, env, lenis } from './core';
import { shop } from './data';
import images from 'virtual:images';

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
export function heroIntro() {
  const chars = $$('.hero-word h1 .ch');
  const cases = $$('.hc');
  const tl = gsap.timeline();
  if (env.reduced) { gsap.set(['.hero-word', '.hero-foot', ...cases], { opacity: 1 }); return tl; }
  tl.from('#hero-bg', { scale: 1.18, duration: 2.2, ease: 'settle' }, 0)
    .from(chars, { yPercent: 115, rotate: 8, transformOrigin: '0 100%', duration: 1.3, ease: 'settle', stagger: 0.055 }, 0.1)
    .from('.hero-word .sub', { y: 20, opacity: 0, duration: 1, ease: 'settle' }, 0.4)
    .from(cases, {
      y: () => innerHeight * 0.9, rotate: () => gsap.utils.random(-40, 40), opacity: 0,
      duration: 1.6, ease: 'back.out(1.1)', stagger: { each: 0.08, from: 'random' },
    }, 0.25)
    .from('.hero-foot > *', { y: 30, opacity: 0, duration: 1.1, ease: 'settle', stagger: 0.1 }, 0.7);
  return tl;
}

export function hero() {
  const hero = $('.hero');
  const word = $('#hero-word');
  const cases = $$('.hc');
  const chars = $$('.hero-word h1 .ch');

  fitWord(word.querySelector('h1')!, word, innerWidth < 768 ? 1 : 0.94);

  // live open status
  $$('[data-status]').forEach((el) => (el.textContent = openStatus().label));

  if (env.reduced) return;

  // idle float on each case
  cases.forEach((c, i) => {
    const inner = c.querySelector('.case')!;
    gsap.to(inner, { y: gsap.utils.random(-14, 14), rotate: gsap.utils.random(-3, 3), duration: gsap.utils.random(3.2, 5), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.3 });
  });

  // scroll: cases scatter upward at their own depth, word sinks, photo grows
  const mm = gsap.matchMedia();
  mm.add('(min-width: 0px)', () => {
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
    cases.forEach((c) => {
      const d = parseFloat(c.dataset.depth!);
      const front = c.dataset.front === 'true';
      gsap.to(c, { yPercent: -(front ? 220 : 120) * d, xPercent: (parseFloat(c.style.getPropertyValue('--x')) - 45) * d * 0.9, rotate: parseFloat(c.dataset.rz!) * 3.2, ease: 'none', scrollTrigger: st });
    });
    gsap.to(word, { yPercent: 40, scale: 0.9, opacity: 0.25, ease: 'none', scrollTrigger: st });
    gsap.to('#hero-bg', { yPercent: 12, scale: 1.12, ease: 'none', scrollTrigger: st });
    gsap.to('.hero-foot', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '40% top' } });
  });

  if (!env.fine) return;

  // pointer: cases lean and drift by depth, light follows, photo drifts against
  const qs = cases.map((c) => {
    const b = c.querySelector('button')!;
    return {
      d: parseFloat(c.dataset.depth!), el: c,
      x: gsap.quickTo(b, 'x', { duration: 1.1, ease: 'power3.out' }),
      y: gsap.quickTo(b, 'y', { duration: 1.1, ease: 'power3.out' }),
      rx: gsap.quickTo(b, 'rotationX', { duration: 1.2, ease: 'power3.out' }),
      ry: gsap.quickTo(b, 'rotationY', { duration: 1.2, ease: 'power3.out' }),
      glare: c.querySelector<HTMLElement>('.glare')!,
    };
  });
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
    qs.forEach((q) => {
      q.x(nx * 90 * q.d); q.y(ny * 60 * q.d);
      q.ry(nx * 34); q.rx(-ny * 26);
      q.glare.style.setProperty('--gx', `${50 + nx * 80}%`);
    });
    bx(-nx * 36); by(-ny * 24);
    lx(e.clientX); ly(e.clientY);
    // letters duck away from the hand
    charQ.forEach((c) => {
      const dx = e.clientX - c.cx, dy = e.clientY + scrollY - c.cy;
      const dist = Math.hypot(dx, dy);
      const f = Math.max(0, 1 - dist / 380);
      c.y(-f * 46 * Math.sign(dy || 1) * -1); c.r(f * 7 * Math.sign(dx || 1) * -1);
    });
  });
  hero.addEventListener('pointerleave', () => { qs.forEach((q) => { q.x(0); q.y(0); q.rx(0); q.ry(0); }); charQ.forEach((c) => { c.y(0); c.r(0); }); });

  // hovering a case lifts it and turns it to face you
  cases.forEach((c) => {
    const b = c.querySelector('button')!;
    b.addEventListener('pointerenter', () => gsap.to(c.querySelector('.case'), { scale: 1.08, duration: 0.6, ease: 'settle', overwrite: 'auto' }));
    b.addEventListener('pointerleave', () => gsap.to(c.querySelector('.case'), { scale: 1, duration: 0.8, ease: 'settle', overwrite: 'auto' }));
  });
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
  const pin = $('#coll-pin');
  const track = $('#coll-track');
  const cards = $$('.coll-card', track);
  const rail = $('#coll-rail');
  const odo = $('#coll-odo');
  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    let centres: number[] = [];
    const measure = () => { centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); };
    measure();
    let last = -1;
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const qs = cards.map((c) => ({ s: gsap.quickSetter(c, 'scale'), o: gsap.quickSetter(c, 'opacity'), r: gsap.quickSetter(c, 'rotationY', 'deg'), img: gsap.quickSetter(c.querySelector('.ph-in')!, 'xPercent') }));
    const update = (x: number) => {
      const mid = innerWidth / 2 - x;
      let best = 0, bd = Infinity;
      centres.forEach((cx, i) => {
        const d = (cx - mid) / innerWidth;
        const a = Math.min(1, Math.abs(d) * 1.3);
        qs[i].s(1 - a * 0.1); qs[i].o(1 - a * 0.45); qs[i].r(-d * 10); qs[i].img(-d * 10);
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      });
      if (best !== last) {
        last = best;
        const s = document.createElement('span');
        s.textContent = String(best + 1).padStart(2, '0');
        odo.appendChild(s);
        const old = odo.firstElementChild as HTMLElement;
        if (old !== s) gsap.fromTo([old, s], { yPercent: 0 }, { yPercent: -100, duration: 0.6, ease: 'settle', onComplete: () => { if (old.parentNode && odo.children.length > 1) old.remove(); gsap.set(s, { yPercent: 0 }); } });
      }
    };
    gsap.set(track, { x: 0 });
    const tw = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: pin, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true,
        onRefresh: measure,
        onUpdate: (s) => { gsap.set(rail, { scaleX: s.progress }); update(gsap.getProperty(track, 'x') as number); },
      },
    });
    update(0);
    // cards come in from the right as the section arrives
    gsap.from(cards, { x: () => innerWidth * 0.3, opacity: 0, rotate: 4, duration: 1.3, ease: 'settle', stagger: 0.08, scrollTrigger: { trigger: pin, start: 'top 75%', once: true } });
    return () => { tw.scrollTrigger?.kill(); };
  });
  mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => { gsap.set(cards, { clearProps: 'all' }); });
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

/* ---------------- Sessions: inverted block and sticky stack ---------------- */
export function sessions() {
  const sec = $('#sesiones');
  ScrollTrigger.create({
    trigger: sec, start: 'top 55%', end: 'bottom 45%',
    onToggle: (s) => document.body.classList.toggle('inverted', s.isActive),
  });
  const cards = $$('.stack-card', sec);
  if (env.reduced) return;
  cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(c, { scale: 0.9, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top+=120', scrub: true } });
    gsap.to(c.querySelector('.veil'), { opacity: 0.55, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top+=120', scrub: true } });
  });
  cards.forEach((c) => {
    gsap.from(c.querySelector('.date'), { yPercent: 40, opacity: 0, duration: 1.1, ease: 'settle', scrollTrigger: { trigger: c, start: 'top 70%', once: true } });
    gsap.fromTo(c.querySelector('.ph-in'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true } });
  });
}

/* ---------------- Magazine: floating preview follows the pointer ---------------- */
export function magazine() {
  const list = $('#mag-list');
  const float = $('#mag-float');
  if (!list || !env.fine || env.reduced) return;
  const slots = $$('.slot', float);
  const x = gsap.quickTo(float, 'x', { duration: 0.7, ease: 'power3.out' });
  const y = gsap.quickTo(float, 'y', { duration: 0.7, ease: 'power3.out' });
  const r = gsap.quickTo(float, 'rotation', { duration: 0.9, ease: 'power3.out' });
  let lastX = 0;
  list.addEventListener('pointerenter', () => gsap.to(float, { opacity: 1, scale: 1, duration: 0.5, ease: 'settle' }));
  list.addEventListener('pointerleave', () => gsap.to(float, { opacity: 0, scale: 0.7, duration: 0.4, ease: 'quiet' }));
  list.addEventListener('pointermove', (e) => {
    x(e.clientX + 40); y(e.clientY - 180);
    r(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6)); lastX = e.clientX;
  });
  $$('.mag-row', list).forEach((row) => row.addEventListener('pointerenter', () => {
    slots.forEach((s) => s.classList.toggle('on', s.dataset.slot === row.dataset.prev));
  }));
}

/* ---------------- People: accordion ---------------- */
export function people() {
  const ps = $$('.person');
  const set = (i: number) => ps.forEach((p, k) => {
    const on = k === i;
    p.classList.toggle('on', on);
    p.setAttribute('aria-expanded', String(on));
    p.querySelector('.pick')?.setAttribute('tabindex', on ? '0' : '-1');
  });
  ps.forEach((p, i) => {
    if (env.fine) p.addEventListener('pointerenter', () => set(i));
    p.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('.pick')) set(i); });
    p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(i); } });
  });
  if (!env.reduced) gsap.from(ps, { yPercent: 18, opacity: 0, duration: 1.2, ease: 'settle', stagger: 0.08, scrollTrigger: { trigger: '#people', start: 'top 85%', once: true } });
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
  const src = images['shop-interior-at-dusk'];
  if (src) fill.style.backgroundImage = `url(${src})`;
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
