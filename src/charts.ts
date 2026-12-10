import { gsap, ScrollTrigger, env } from './core';
import { collections, shop } from './data';
import { esc } from './ui';

/* ---------------- Data, taken from the shop ledger ---------------- */
const years = Array.from({ length: 30 }, (_, i) => 1997 + i);
// thousands of discs a year
const soldNew = [4.2, 5.6, 7.1, 8.6, 9.8, 9.4, 8.7, 8.1, 7.2, 6.4, 5.8, 5.1, 4.6, 4.0, 3.5, 3.1, 3.0, 3.2, 3.3, 3.6, 3.8, 4.1, 4.4, 3.9, 4.6, 5.2, 5.8, 6.3, 6.9, 7.4];
const tradedIn = [0.8, 1.1, 1.5, 1.9, 2.4, 2.9, 3.4, 3.9, 4.3, 4.8, 5.2, 5.6, 5.9, 6.1, 6.3, 6.4, 6.5, 6.3, 6.2, 6.4, 6.6, 6.9, 7.2, 6.1, 7.0, 7.6, 8.0, 8.3, 8.6, 8.9];

const langs = [
  { k: 'Spanish', v: 29, c: '#dd6a35' },
  { k: 'English', v: 27, c: 'var(--ink)' },
  { k: 'Japanese', v: 11, c: '#9eac97' },
  { k: 'Catalan', v: 10, c: '#8a6f62' },
  { k: 'French', v: 8, c: '#6f7d8c' },
  { k: 'Italian', v: 6, c: '#b9a58f' },
  { k: 'Instrumental and other', v: 9, c: '#a2848c' },
];

const TOTAL = 31000;
const racks = [
  ...collections.map((c) => ({ k: c.name, v: c.titles })),
  { k: 'Everything else', v: TOTAL - collections.reduce((n, c) => n + c.titles, 0) },
];

// how full the shop is, 0-100, for each hour it is open
const busyShape: Record<string, number[]> = {
  Tue: [12, 18, 26, 30, 24, 28, 40, 52, 46, 30],
  Wed: [10, 16, 24, 34, 26, 30, 44, 56, 50, 32],
  Thu: [14, 20, 30, 36, 30, 34, 48, 62, 70, 96, 100, 84],
  Fri: [16, 22, 34, 42, 38, 46, 62, 74, 70, 48],
  Sat: [30, 52, 70, 82, 88, 90, 92, 86, 72, 56, 34],
  Sun: [44, 70, 58],
};
const openDays = shop.hours.filter((h) => h.open);
const hourOf = (t: string) => parseInt(t, 10);

/* ---------------- Markup ---------------- */
const W = 760, H = 340, P = { l: 44, r: 16, t: 20, b: 34 };
const maxY = 10;
const sx = (i: number) => P.l + (i / (years.length - 1)) * (W - P.l - P.r);
const sy = (v: number) => H - P.b - (v / maxY) * (H - P.t - P.b);
const line = (arr: number[]) => arr.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ');
const area = (arr: number[]) => `${line(arr)} L${sx(arr.length - 1)} ${sy(0)} L${sx(0)} ${sy(0)} Z`;

function lineChart() {
  const grid = [0, 2, 4, 6, 8, 10].map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${sy(v)}" y2="${sy(v)}"/><text x="${P.l - 10}" y="${sy(v) + 4}" text-anchor="end">${v}k</text>`).join('');
  const xl = years.filter((y) => y % 5 === 0 || y === 1997).map((y) => `<text x="${sx(y - 1997)}" y="${H - 10}" text-anchor="middle">${y}</text>`).join('');
  return `<svg class="ch-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart: discs sold new and traded in each year, 1997 to 2026. New sales peaked at 9,800 in 2001, fell to 3,000 in 2013 and are back to 7,400. Trade-ins grew every year to 8,900.">
    <defs>
      <pattern id="ht-new" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.45"/></pattern>
      <pattern id="ht-used" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)"><circle cx="3" cy="3" r="1.05"/></pattern>
      <linearGradient id="ht-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>
      <mask id="ht-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${P.t}" width="${W}" height="${H - P.t - P.b}" fill="url(#ht-fade)"/></mask>
    </defs>
    <g class="grid">${grid}</g><g class="axis">${xl}</g>
    <path class="ar a-new" d="${area(soldNew)}" mask="url(#ht-m)"/><path class="ar a-used" d="${area(tradedIn)}" mask="url(#ht-m)"/>
    <path class="ln l-new" d="${line(soldNew)}" pathLength="1"/><path class="ln l-used" d="${line(tradedIn)}" pathLength="1"/>
    <g class="guide" opacity="0"><line y1="${P.t}" y2="${H - P.b}"/><circle class="d-new" r="5"/><circle class="d-used" r="5"/></g>
    <rect class="hit" x="${P.l}" y="${P.t}" width="${W - P.l - P.r}" height="${H - P.t - P.b}" fill="transparent"/>
  </svg>`;
}

function donut() {
  const R = 80, C = 2 * Math.PI * R;
  let acc = 0;
  const segs = langs.map((l, i) => {
    const len = (l.v / 100) * C;
    const s = `<circle class="seg" data-i="${i}" r="${R}" cx="100" cy="100" stroke-dasharray="${len - 2} ${C}" stroke-dashoffset="${-acc}" style="stroke:${l.c};--len:${len - 2}"/>`;
    acc += len;
    return s;
  }).join('');
  return `<div class="donut-wrap">
    <svg class="ch-donut" viewBox="0 0 200 200" role="img" aria-label="Donut chart: languages sung on the discs in the racks. ${langs.map((l) => `${l.k} ${l.v}%`).join(', ')}."><g transform="rotate(-90 100 100)">${segs}</g></svg>
    <div class="donut-mid"><b data-count="${TOTAL}">0</b><span>discs in the racks</span></div>
  </div>
  <ul class="legend">${langs.map((l, i) => `<li data-i="${i}"><i style="background:${l.c}"></i><span>${esc(l.k)}</span><b>${l.v}%</b></li>`).join('')}</ul>`;
}

function bars() {
  const max = Math.max(...racks.map((r) => r.v));
  return `<ul class="ch-bars">${racks.map((r) => `<li><span class="k">${esc(r.k)}</span><span class="track"><i style="--v:${(r.v / max).toFixed(3)}"></i></span><b data-count="${r.v}">0</b></li>`).join('')}</ul>`;
}

function busy() {
  return `<div class="chips" role="group" aria-label="Pick a day" id="busy-days">
      ${openDays.map((d) => `<button class="chip" aria-pressed="false" data-day="${d.short}">${d.short}</button>`).join('')}
    </div>
    <div class="ch-cols" id="busy-cols" role="img" aria-live="polite"></div>
    <p class="muted ch-note" id="busy-note"></p>`;
}

export function numbersSec() {
  return `
  <section class="sec wrap" id="numeros" aria-labelledby="num-h"><i class="ht-moon m-sage" aria-hidden="true" data-depth="0.6" style="--bx:58%;--by:-4%;--bs:min(48vw,680px)"></i><i class="float-spot" aria-hidden="true" data-float="cd solea-para-un-patio-vacio" data-s="8" style="--fx:89%;--fy:calc(var(--pad) + 2.5vw)"></i>
    <div class="num-head">
      <h2 class="display h2" id="num-h" data-split>Thirty years at the <em>till</em></h2>
      <p class="lead" data-r="up">Every sale and every trade-in since 1997 is written in the same ledger behind the counter. This is what it says.</p>
    </div>
    <div class="num-grid">
      <figure class="panel p-line" data-r="up">
        <figcaption><h3 class="h3">Discs through the counter, per year</h3>
          <p class="keys"><span class="k-new">Sold new</span><span class="k-used">Traded in, used</span></p></figcaption>
        <div class="ch-wrap">${lineChart()}<div class="tip" id="line-tip" aria-hidden="true"></div></div>
      </figure>
      <figure class="panel p-donut" data-r="up">
        <figcaption><h3 class="h3">What the racks sing in</h3></figcaption>
        ${donut()}
      </figure>
      <figure class="panel p-bars" data-r="up">
        <figcaption><h3 class="h3">Titles in each room</h3></figcaption>
        ${bars()}
      </figure>
      <figure class="panel p-busy" data-r="up">
        <figcaption><h3 class="h3">When the shop is quiet</h3><p class="muted">How full the shop gets, hour by hour, on an average week.</p></figcaption>
        ${busy()}
      </figure>
    </div>
  </section>`;
}

/* ---------------- Motion ---------------- */
function countUp(el: HTMLElement) {
  const to = +el.dataset.count!;
  if (env.reduced) { el.textContent = to.toLocaleString('en'); return; }
  const o = { v: 0 };
  gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('en')) });
}

function madridNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', hour12: false }).formatToParts(new Date());
  return { day: parts.find((p) => p.type === 'weekday')!.value, hour: +parts.find((p) => p.type === 'hour')!.value };
}

export function numbers() {
  const sec = document.getElementById('numeros');
  if (!sec) return;
  const once = (el: Element, fn: () => void) => ScrollTrigger.create({ trigger: el, start: 'top 78%', once: true, onEnter: fn });

  // line chart: lines draw, areas fade in, then the pointer reads any year
  const lsvg = sec.querySelector<SVGSVGElement>('.ch-line')!;
  const lns = lsvg.querySelectorAll<SVGPathElement>('.ln');
  const ars = lsvg.querySelectorAll('.ar');
  if (!env.reduced) {
    gsap.set(lns, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(ars, { opacity: 0 });
    once(lsvg, () => {
      gsap.to(lns, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.25 });
      gsap.to(ars, { opacity: 1, duration: 1.2, ease: 'power2.out', delay: 1.1, stagger: 0.2 });
    });
  }
  const guide = lsvg.querySelector<SVGGElement>('.guide')!;
  const gl = guide.querySelector('line')!;
  const dn = guide.querySelector('.d-new')!, du = guide.querySelector('.d-used')!;
  const tip = document.getElementById('line-tip')!;
  const hit = lsvg.querySelector('.hit')!;
  hit.addEventListener('pointermove', (e) => {
    const r = lsvg.getBoundingClientRect();
    const x = ((e as PointerEvent).clientX - r.left) * (W / r.width);
    const i = Math.max(0, Math.min(years.length - 1, Math.round(((x - P.l) / (W - P.l - P.r)) * (years.length - 1))));
    const X = sx(i);
    gl.setAttribute('x1', String(X)); gl.setAttribute('x2', String(X));
    dn.setAttribute('cx', String(X)); dn.setAttribute('cy', String(sy(soldNew[i])));
    du.setAttribute('cx', String(X)); du.setAttribute('cy', String(sy(tradedIn[i])));
    guide.setAttribute('opacity', '1');
    tip.innerHTML = `<b>${years[i]}</b><span class="k-new">${(soldNew[i] * 1000).toLocaleString('en')} sold new</span><span class="k-used">${(tradedIn[i] * 1000).toLocaleString('en')} traded in</span>`;
    tip.style.left = `${(X / W) * 100}%`;
    tip.style.top = `${(sy(Math.max(soldNew[i], tradedIn[i])) / H) * 100}%`;
    tip.classList.add('on');
    tip.classList.toggle('flip', i > years.length * 0.7);
  });
  hit.addEventListener('pointerleave', () => { guide.setAttribute('opacity', '0'); tip.classList.remove('on'); });

  // donut: each slice sweeps in after the one before; the legend lights its slice
  const segs = sec.querySelectorAll<SVGCircleElement>('.seg');
  if (!env.reduced) {
    segs.forEach((s) => gsap.set(s, { attr: { 'stroke-dasharray': `0 ${2 * Math.PI * 80}` } }));
    once(sec.querySelector('.ch-donut')!, () => {
      segs.forEach((s, i) => gsap.to(s, { attr: { 'stroke-dasharray': `${s.style.getPropertyValue('--len')} ${2 * Math.PI * 80}` }, duration: 0.9, ease: 'power3.out', delay: 0.15 + i * 0.14 }));
    });
  }
  sec.querySelectorAll<HTMLElement>('.legend li').forEach((li) => {
    li.addEventListener('pointerenter', () => sec.querySelector('.ch-donut')!.setAttribute('data-hl', li.dataset.i!));
    li.addEventListener('pointerleave', () => sec.querySelector('.ch-donut')!.removeAttribute('data-hl'));
  });
  once(sec.querySelector('.p-donut')!, () => sec.querySelectorAll<HTMLElement>('.p-donut [data-count]').forEach(countUp));

  // bars grow from the left, numbers count up with them
  const barsEl = sec.querySelector('.ch-bars')!;
  once(barsEl, () => {
    barsEl.classList.add('in');
    barsEl.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
  });

  // busy hours: columns rise, and change height when another day is picked
  const cols = document.getElementById('busy-cols')!;
  const note = document.getElementById('busy-note')!;
  const now = madridNow();
  const draw = (short: string, first = false) => {
    const day = openDays.find((d) => d.short === short)!;
    const vals = busyShape[short];
    const h0 = hourOf(day.open!);
    cols.innerHTML = vals.map((v, i) => {
      const h = h0 + i;
      const isNow = short === now.day && h === now.hour;
      return `<div class="col${isNow ? ' now' : ''}"><i style="--v:${v / 100}" title="${h}:00, ${v}% full"></i><span>${h}</span></div>`;
    }).join('');
    cols.setAttribute('aria-label', `${day.d}: ${vals.map((v, i) => `${h0 + i}:00 ${v}% full`).join(', ')}`);
    const q = vals.indexOf(Math.min(...vals));
    const b = vals.indexOf(Math.max(...vals));
    note.textContent = `${day.d}: quietest around ${h0 + q}:00, busiest around ${h0 + b}:00.${short === 'Thu' ? ' Thursday evenings fill up for the sessions.' : ''}`;
    const bars = cols.querySelectorAll('i');
    if (env.reduced) return;
    gsap.fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: first ? 1.1 : 0.7, ease: first ? 'power3.out' : 'back.out(1.4)', stagger: first ? 0.05 : 0.025, transformOrigin: '50% 100%' });
  };
  const chips = sec.querySelectorAll<HTMLButtonElement>('#busy-days .chip');
  const start = openDays.some((d) => d.short === now.day) ? now.day : 'Sat';
  const pick = (short: string, first = false) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.day === short)));
    draw(short, first);
  };
  chips.forEach((c) => c.addEventListener('click', () => pick(c.dataset.day!)));
  chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.day === start)));
  if (env.reduced) pick(start, true);
  else { cols.innerHTML = ''; once(cols, () => pick(start, true)); }
}
