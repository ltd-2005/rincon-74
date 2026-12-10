import { gsap, ScrollTrigger, env, lenis as pageLenis, splitHeads, reveals, parallax, announce } from './core';
import { collections, albums, albumBy, services, articles, personBy, type Album } from './data';
import { ph, jewel, icon, euro, roll, esc } from './ui';
import { loadAhead } from './ahead';
import { SHEET_SIZES, SPLIT_SIZES, FIGURE_SIZES, STORY_SIZES } from './sizes';
import { albumCard } from './render';
import { tiltCases } from './home';

const sheet = () => document.getElementById('sheet')!;
// detail pages scroll the window itself, so the site keeps one scrollbar everywhere
const scroller = (): Element | undefined => undefined;
const content = () => document.getElementById('sheet-content')!;

let open = false;
let lastOrigin: DOMRect | null = null;
let returnFocus: HTMLElement | null = null;
let ctx: gsap.Context | null = null;
let homeY = 0;
let homeTriggers: ScrollTrigger[] = [];

/* ---------------- Page templates ---------------- */
function bar(crumbs: [string, string?][]) {
  return `<div class="sheet-bar wrap">
    <nav class="crumbs mono" aria-label="Breadcrumb"><a href="#" data-close>Rincón 74</a>${crumbs.map(([t, h]) => `<span aria-hidden="true">/</span>${h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}`).join('')}</nav>
    <button class="close-btn" data-close aria-label="Close and return to the main page">Close <span class="x">${icon.x}</span></button>
  </div>`;
}

function collectionPage(slug: string) {
  const c = collections.find((x) => x.slug === slug);
  if (!c) return null;
  const list = albums.filter((a) => a.coll === c.slug);
  const cur = personBy(c.curator);
  const i = collections.indexOf(c);
  const next = collections[(i + 1) % collections.length];
  return {
    title: c.name,
    html: `${bar([['Collections', '#/'], [c.name]])}
    <header class="sheet-hero" data-hero>${ph(c.img, c.tone, '16/9', { over: true, sizes: SHEET_SIZES, alt: c.sub })}
      <div class="in"><h1>${esc(c.name)}</h1><p class="sub">${esc(c.sub)}. ${esc(c.lead)}</p></div>
    </header>
    <div class="sheet-body wrap"><div class="grid">
      <dl class="facts l" data-r="up">
        <div><dt>Curator</dt><dd>${esc(cur.name)}</dd></div>
        <div><dt>Titles</dt><dd>${c.titles.toLocaleString('en')}</dd></div>
        <div><dt>Where</dt><dd>${esc(c.rack)}</dd></div>
        <div><dt>New to it?</dt><dd>${esc(c.start.replace('Start with ', ''))}</dd></div>
      </dl>
      <div class="r">${c.body.map((p, k) => `<p class="${k === 0 ? 'lead' : ''}" data-r="up" style="${k === 0 ? 'color:var(--ink);max-width:40ch;margin-bottom:1.2em' : ''}">${esc(p)}</p>`).join('')}</div>
    </div></div>
    <section class="wrap" style="padding-bottom:clamp(64px,10vh,120px)">
      <h2 class="display h2" data-split style="margin-bottom:48px">From the <em>racks</em></h2>
      <div class="shop-grid">${list.map((a) => albumCard(a.slug)).join('')}</div>
    </section>
    <a class="next-story wrap" href="#/coleccion/${next.slug}" style="display:block;margin:0 var(--m) clamp(48px,8vh,96px)" data-hold>
      <p class="h3">Next room: ${esc(next.name)}, ${esc(next.sub.toLowerCase())}</p><span class="fillbar"></span>
    </a>`,
  };
}

function albumPage(slug: string) {
  const a = albums.find((x) => x.slug === slug);
  if (!a) return null;
  const c = collections.find((x) => x.slug === a.coll)!;
  const by = personBy(a.by);
  const more = albums.filter((x) => x.coll === a.coll && x.slug !== a.slug).slice(0, 3);
  const total = a.tracks.reduce((s, t) => { const [m, sec] = t[1].split(':').map(Number); return s + m * 60 + sec; }, 0);
  return {
    title: `${a.title}, ${a.artist}`,
    html: `${bar([[c.name, `#/coleccion/${c.slug}`], [a.title]])}
    <div class="album-page wrap"><div class="sheet-split">
      <div class="a"><div class="album-stage" data-stage>${jewel(a)}</div></div>
      <div class="b">
        <h1 data-split>${esc(a.title)}</h1>
        ${a.native ? `<p class="native" lang="ja">${esc(a.native)}</p>` : ''}<p class="by">${esc(a.artist)}, ${a.year}, <a class="link-u" href="#/coleccion/${c.slug}">${esc(c.name)}</a>${a.used ? '<span class="used">Used, play-tested</span>' : ''}</p>
        <div class="buy-row"><span class="pr">${euro(a.price)}</span><button class="btn" data-add="${a.slug}" data-magnetic>${roll('Add to bag')}</button><a class="btn ghost" href="#/casa/sala-descolta">${roll('Hear it in a booth')}</a></div>
        <ol class="tracklist" data-r="up">${a.tracks.map((t) => `<li><span>${esc(t[0])}</span><span class="d">${t[1]}</span></li>`).join('')}${a.hidden ? `<li class="hid"><span>${esc(a.hidden.split('~')[0])}</span><span class="d">${a.hidden.split('~')[1].trim()}</span></li>` : ''}</ol>
        <p class="mono muted" style="margin-top:14px">${a.tracks.length} tracks, ${Math.floor(total / 60)} min. ${esc(a.label)}. ${a.lang === 'Instrumental' ? 'Instrumental' : `Sung in ${esc(a.lang)}`}.</p>
        <div class="staff-note" data-r="up"><p>${esc(a.note)}</p><span class="mono">${esc(by.name)}, ${esc(by.role.split(',')[0].toLowerCase())}</span></div>
        <h2 class="h3" style="margin:56px 0 24px">More from ${esc(c.name)}</h2>
        <div class="shop-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${more.map((m) => albumCard(m.slug)).join('')}</div>
      </div>
    </div></div>`,
  };
}

function formFor(kind: string) {
  const f = (inner: string, btn: string) => `<form class="form-card" data-fake novalidate>${inner}<button class="btn" type="submit" style="justify-self:start">${roll(btn)}</button><p class="err" aria-live="polite"></p></form>`;
  const field = (id: string, label: string, type = 'text', extra = '') => `<label for="${id}">${label}<input class="input" id="${id}" name="${id}" type="${type}" ${extra} required></label>`;
  switch (kind) {
    case 'booth': return f(`<h3 class="h3">Book a booth for Saturday</h3><div class="row2">${field('b-name', 'Name', 'text', 'autocomplete="name"')}${field('b-phone', 'Phone', 'tel', 'autocomplete="tel"')}</div><div class="row2"><label for="b-time">Time<select class="input" id="b-time" required><option value="">Choose a time</option><option>10:30</option><option>12:30</option><option>14:30</option><option>16:30</option><option>18:30</option></select></label><label for="b-len">How long<select class="input" id="b-len" required><option value="">Choose</option><option>1 hour</option><option>2 hours</option></select></label></div>`, 'Request a booth');
    case 'repair': return f(`<h3 class="h3">Tell Laia what is wrong</h3><div class="row2">${field('r-name', 'Name')}${field('r-email', 'Email', 'email')}</div>${field('r-model', 'Player make and model')}<label for="r-what">What happens<textarea class="input" id="r-what" required></textarea></label>`, 'Send to the bench');
    case 'archive': return f(`<h3 class="h3">Get a quote for your collection</h3><div class="row2">${field('a-name', 'Name')}${field('a-email', 'Email', 'email')}</div>${field('a-count', 'Roughly how many discs', 'number', 'min="50"')}`, 'Ask for a quote');
    case 'trade': return f(`<h3 class="h3">Selling a large collection?</h3><div class="row2">${field('t-name', 'Name')}${field('t-phone', 'Phone', 'tel')}</div><label for="t-what">What is in it<textarea class="input" id="t-what" required></textarea></label>`, 'Arrange a visit');
    case 'box': return f(`<h3 class="h3">Start La Caja</h3><div class="row2">${field('x-name', 'Name')}${field('x-email', 'Email', 'email')}</div><label for="x-love">Five records you love<textarea class="input" id="x-love" required></textarea></label>`, 'Start my box');
    default: return '';
  }
}

function servicePage(slug: string) {
  const s = services.find((x) => x.slug === slug);
  if (!s) return null;
  const others = services.filter((x) => x.slug !== s.slug);
  return {
    title: s.name,
    html: `${bar([['The house', '#/'], [s.name]])}
    <header class="sheet-hero" data-hero>${ph(s.img, s.tone, '16/9', { over: true, sizes: SHEET_SIZES, alt: s.en })}
      <div class="in"><h1>${esc(s.name)}</h1><p class="sub">${esc(s.en)}. ${esc(s.price)}</p></div>
    </header>
    <div class="sheet-body wrap"><div class="grid">
      <dl class="facts l" data-r="up">${s.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div class="r"><p class="lead" data-r="up" style="color:var(--ink);max-width:44ch">${esc(s.lead)}</p></div>
    </div>
    <ol class="steps" data-r="up" style="margin-top:clamp(56px,9vh,100px)">${s.steps.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol>
    </div>
    <section class="wrap" style="padding-bottom:clamp(64px,10vh,120px)"><div class="sheet-split">
      <div class="a" data-r="clipUp">${ph(s.img2, s.tone, '4/5', { over: true, sizes: SPLIT_SIZES, alt: s.en })}</div>
      <div class="b">${s.form ? formFor(s.form) : `<div class="form-card"><h3 class="h3">Next sessions</h3><p>See the Thursday line-up on the main page and reserve at the counter or on ${'+34 934 41 72 08'}.</p><a class="btn" href="#" data-close data-goto="sesiones" style="justify-self:start">${roll('See the line-up')}</a></div>`}
        <h3 class="h3" style="margin:48px 0 16px">Also in the house</h3>
        <ul class="facts">${others.map((o) => `<div><a class="link-u" href="#/casa/${o.slug}">${esc(o.name)}</a><span class="muted">${esc(o.en)}</span></div>`).join('')}</ul>
      </div>
    </div></section>`,
  };
}

function articlePage(slug: string) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) return null;
  const i = articles.indexOf(a);
  const next = articles[(i + 1) % articles.length];
  let first = true;
  const body = a.body.map((b) => {
    if (typeof b === 'string') { const cls = first ? 'first' : ''; first = false; return `<p class="${cls}" data-r="up">${esc(b)}</p>`; }
    if ('quote' in b) return `<blockquote data-r="up"><p style="font:inherit;margin:0">“${esc(b.quote)}”</p><cite>${esc(b.who)}</cite></blockquote>`;
    return `<figure data-r="clipUp">${ph(b.img, b.tone, b.ratio, { over: true, sizes: FIGURE_SIZES, alt: b.cap })}<figcaption>${esc(b.cap)}</figcaption></figure>`;
  }).join('');
  return {
    title: a.title,
    html: `${bar([['Pista Oculta', '#/'], [a.kind]])}
    <article class="article wrap">
      <header class="article-head"><h1 data-split>${esc(a.title)}</h1><p class="dek" data-r="up">${esc(a.dek)}</p>
        <div class="meta mono" data-r="up"><span>Pista Oculta, ${esc(a.kind)}</span><span>By ${esc(a.by)}</span><span>${a.date}</span><span>${a.read} read</span></div></header>
      <div class="article-hero" data-r="clipUp">${ph(a.img, a.tone, '16/9', { over: true, sizes: STORY_SIZES, alt: a.title })}</div>
      <div class="article-body">${body}</div>
      <a class="next-story" href="#/revista/${next.slug}" data-hold><p class="h3">Next story: ${esc(next.title)}</p><span class="fillbar"></span></a>
    </article>`,
  };
}

/* ---------------- Router ---------------- */
function resolve(hash: string) {
  const m = hash.match(/^#\/(coleccion|disco|casa|revista)\/([\w-]+)/);
  if (!m) return null;
  const [, kind, slug] = m;
  if (kind === 'coleccion') return collectionPage(slug);
  if (kind === 'disco') return albumPage(slug);
  if (kind === 'casa') return servicePage(slug);
  return articlePage(slug);
}

export function rememberOrigin(el: HTMLElement) {
  const frame = el.querySelector('.ph, .case') || el;
  lastOrigin = frame.getBoundingClientRect();
  returnFocus = el;
}

function mountPage() {
  const root = content();
  loadAhead(root);
  ctx?.revert();
  ctx = gsap.context(() => {
    splitHeads(root, scroller());
    reveals(root, scroller());
    parallax(root, scroller());
    tiltCases(root);
    const hero = root.querySelector('[data-hero] .ph-in');
    if (hero && !env.reduced) gsap.fromTo(hero, { yPercent: 0 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: root.querySelector('[data-hero]'), scroller: scroller(), start: 'top top', end: 'bottom top', scrub: true } });
    const stage = root.querySelector<HTMLElement>('[data-stage] .case');
    if (stage) {
      if (env.reduced) stage.classList.add('open');
      else {
        gsap.from(stage, { y: 120, rotationX: 40, rotationZ: -8, opacity: 0, duration: 1.4, ease: 'settle', delay: 0.25 });
        gsap.delayedCall(1.1, () => stage.classList.add('open'));
      }
    }
    // hold-to-continue on next links
    root.querySelectorAll<HTMLAnchorElement>('[data-hold]').forEach((a) => {
      const bar = a.querySelector('.fillbar');
      let tw: gsap.core.Tween | null = null;
      a.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || env.reduced) return; tw = gsap.to(bar, { scaleX: 1, duration: 0.9, ease: 'quiet', onComplete: () => { location.hash = a.getAttribute('href')!; } }); });
      const cancel = () => { tw?.kill(); gsap.to(bar, { scaleX: 0, duration: 0.4, ease: 'settle' }); };
      a.addEventListener('pointerup', cancel); a.addEventListener('pointerleave', cancel);
    });
    // decorative forms: validate, then confirm
    root.querySelectorAll<HTMLFormElement>('form[data-fake]').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = Array.from(f.querySelectorAll<HTMLInputElement>('[required]')).filter((i) => !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)));
      f.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
      const err = f.querySelector('.err')!;
      if (bad.length) {
        bad.forEach((i) => i.setAttribute('aria-invalid', 'true'));
        err.textContent = `Fill in ${bad.map((i) => i.closest('label')?.firstChild?.textContent?.trim().toLowerCase()).join(', ')} to continue.`;
        f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
        bad[0].focus();
        return;
      }
      f.innerHTML = `<h3 class="h3">Got it, thank you.</h3><p>We will reply within one working day, from ${'hola@rincon74.cat'}. If it is urgent, call ${'+34 934 41 72 08'}.</p>`;
      gsap.from(f.children, { y: 20, opacity: 0, duration: 0.8, ease: 'settle', stagger: 0.08 });
    }));
  }, root);
  // measure only this page's triggers; the home page's stay frozen while it is hidden
  ScrollTrigger.getAll().filter((t) => root.contains(t.trigger as Node)).forEach((t) => t.refresh());
}

const jumpTo = (y: number) => {
  scrollTo(0, y);
  // Lenis caches the page height, so measure again before jumping
  // and drop any glide still running from the last wheel
  if (pageLenis) { pageLenis.resize(); pageLenis.reset(); pageLenis.scrollTo(y, { immediate: true, force: true }); }
};

/* Opening: the home page is pinned in place behind, the detail page becomes the document. */
function enterFlow() {
  homeY = scrollY;
  homeTriggers = ScrollTrigger.getAll().filter((t) => !sheet().contains(t.trigger as Node));
  homeTriggers.forEach((t) => t.disable(false));
  document.body.style.setProperty('--home-y', `${-homeY}px`);
  document.body.classList.add('sheet-flow');
  jumpTo(0);
}
/* Closing: the detail page is pinned in place, the home page returns to where it was. */
function leaveFlow() {
  const el = sheet();
  const sy = scrollY;
  el.classList.add('closing');
  content().style.transform = `translateY(${-sy}px)`;
  document.body.classList.remove('sheet-flow');
  jumpTo(homeY);
  homeTriggers.forEach((t) => t.enable(false, false));
  homeTriggers = [];
  ScrollTrigger.update();
}

async function show(page: { title: string; html: string }) {
  const el = sheet();
  const root = content();
  document.title = `${page.title} | Rincón 74, Poble-sec`;
  announce(`${page.title} opened`);
  if (!open) {
    open = true;
    root.innerHTML = page.html;
    const r = lastOrigin;
    enterFlow();
    el.classList.add('on');
    mountPage();
    const H = el.offsetHeight;
    const from = r && !env.reduced
      ? `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, H - r.bottom)}px ${Math.max(0, r.left)}px round 6px)`
      : `inset(0px 0px ${H}px 0px round 0px)`;
    if (env.reduced) { gsap.set(el, { clipPath: 'none' }); gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.2 }); }
    else {
      gsap.fromTo(el, { clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.05, ease: 'architect', onComplete: () => { gsap.set(el, { clipPath: 'none' }); } });
      gsap.from(root.querySelector('.sheet-hero h1, .album-page, .article-head') ?? root, { y: 60, opacity: 0, duration: 1.1, ease: 'settle', delay: 0.5 });
      const heroImg = root.querySelector('[data-hero] .ph-in');
      if (heroImg) gsap.from(heroImg, { scale: 1.3, duration: 1.6, ease: 'settle' });
    }
    lastOrigin = null;
    (el.querySelector('.close-btn') as HTMLElement)?.focus({ preventScroll: true });
  } else {
    // swap pages inside the open sheet
    if (env.reduced) { root.innerHTML = page.html; jumpTo(0); mountPage(); return; }
    await gsap.to(root, { y: -40, opacity: 0, duration: 0.45, ease: 'quiet' });
    ctx?.revert(); ctx = null;
    root.innerHTML = page.html;
    jumpTo(0);
    mountPage();
    gsap.fromTo(root, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'settle', clearProps: 'transform' });
    (el.querySelector('.close-btn') as HTMLElement)?.focus({ preventScroll: true });
  }
}

async function hide() {
  if (!open) return;
  open = false;
  const el = sheet();
  document.title = 'Rincón 74 | CDs, listening room and repairs in Poble-sec, Barcelona';
  announce('Returned to the main page');
  ctx?.revert(); ctx = null;
  leaveFlow();
  if (!env.reduced) await gsap.fromTo(el, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(0% 0% 100% 0% round 0px)', duration: 0.9, ease: 'architect' });
  el.classList.remove('on', 'closing');
  gsap.set(el, { clearProps: 'clipPath' });
  content().innerHTML = '';
  content().style.transform = '';
  returnFocus?.focus({ preventScroll: true });
}

export function route() {
  const page = resolve(location.hash);
  if (page) show(page);
  else hide();
}

export function initSheet(onGoto: (id: string) => void) {
  addEventListener('hashchange', route);
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const close = t.closest<HTMLElement>('[data-close]');
    if (close && open) {
      e.preventDefault();
      history.pushState(null, '', location.pathname + location.search);
      route();
      const goto = close.dataset.goto;
      if (goto) setTimeout(() => onGoto(goto), 950);
      return;
    }
    const opener = t.closest<HTMLElement>('[data-open]');
    if (opener && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault();
      if (!open) rememberOrigin(opener);
      location.hash = '/' + opener.dataset.open;
      return;
    }
    const a = t.closest<HTMLAnchorElement>('a[href="#/"]');
    if (a && open) { e.preventDefault(); history.pushState(null, '', location.pathname + location.search); route(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open && !document.getElementById('drawer')!.classList.contains('on')) { history.pushState(null, '', location.pathname + location.search); route(); }
    if (e.key === 'Tab' && open && !document.getElementById('drawer')!.classList.contains('on')) trap(e, sheet());
  });
  if (resolve(location.hash)) route();
}

export function trap(e: KeyboardEvent, box: HTMLElement) {
  const f = Array.from(box.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

export type { Album };
export { albumBy };
