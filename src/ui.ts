import images from 'virtual:images';
import { albumBy, type Album } from './data';
import bag from '@phosphor-icons/core/assets/regular/tote.svg?raw';
import sun from '@phosphor-icons/core/assets/regular/sun.svg?raw';
import moon from '@phosphor-icons/core/assets/regular/moon.svg?raw';
import list from '@phosphor-icons/core/assets/regular/list.svg?raw';
import x from '@phosphor-icons/core/assets/regular/x.svg?raw';
import arrowR from '@phosphor-icons/core/assets/regular/arrow-right.svg?raw';
import arrowUR from '@phosphor-icons/core/assets/regular/arrow-up-right.svg?raw';
import arrowL from '@phosphor-icons/core/assets/regular/arrow-left.svg?raw';
import minus from '@phosphor-icons/core/assets/regular/minus.svg?raw';
import plus from '@phosphor-icons/core/assets/regular/plus.svg?raw';

const fix = (s: string) => s.replace('<svg', '<svg aria-hidden="true" focusable="false" fill="currentColor"');
export const icon = { bag: fix(bag), sun: fix(sun), moon: fix(moon), list: fix(list), x: fix(x), arrowR: fix(arrowR), arrowUR: fix(arrowUR), arrowL: fix(arrowL), minus: fix(minus), plus: fix(plus) };

export const brandMark = `<svg viewBox="0 0 32 32" aria-hidden="true"><g class="spin"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 2a14 14 0 0 1 0 28z" fill="currentColor"/><circle cx="16" cy="16" r="3.2" fill="var(--accent)"/></g></svg>`;

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/**
 * A photo slot. Unicolour block at its exact ratio until a file named after
 * the key (optionally prefixed by its prompt number) is dropped in public/img.
 */
export function ph(key: string, color: string, ratio = '4/5', opts: { over?: boolean; alt?: string; eager?: boolean } = {}) {
  const src = images[key];
  const alt = esc(opts.alt ?? '');
  const img = src ? `<img src="${src}" alt="${alt}" ${opts.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onload="this.classList.add('on')">` : '';
  const role = src ? '' : (alt ? ` role="img" aria-label="${alt}"` : ' aria-hidden="true"');
  return `<span class="ph" data-key="${key}" style="--r:${ratio};--c:${color}"${role}><span class="ph-in${opts.over ? ' over' : ''}">${img}</span><span class="ph-key">${key}</span></span>`;
}

export const coverKey = (a: Album) => `cover-${a.slug}`;

/** A CD jewel case with the album cover on the front and the disc in the tray. */
export function jewel(a: Album | string, opts: { back?: boolean; title?: boolean } = {}) {
  const al = typeof a === 'string' ? albumBy(a) : a;
  const hasCover = !!images[coverKey(al)];
  const label = !hasCover && opts.title !== false ? `<div class="case-cover-text" style="--ink-c:${al.ink}">${esc(al.title)}<small>${esc(al.artist)}</small></div>` : '';
  const back = opts.back !== false ? `<div class="case-back"><b>${esc(al.title)}</b><div class="mono">${al.tracks.slice(0, 6).map((t, i) => `${String(i + 1).padStart(2, '0')} ${esc(t[0])}`).join('<br>')}</div></div>` : '';
  return `<div class="case" style="--tone:${al.tone}">
    <div class="case-body">
      <div class="case-tray"><div class="disc"></div></div>
      <div class="case-lid">
        <div class="case-front"><div class="cover">${ph(coverKey(al), al.tone, '1/1', { alt: `Cover of ${al.title} by ${al.artist}` })}${label}</div><div class="hinge"></div><div class="glare"></div></div>
        ${back}
      </div>
    </div>
  </div>`;
}

export const euro = (n: number) => (Number.isInteger(n) ? `€${n}` : `€${n.toFixed(2)}`);

export function roll(label: string) {
  return `<span class="roll"><span>${label}</span><span aria-hidden="true">${label}</span></span>`;
}

export function splitChars(text: string) {
  return [...text].map((c) => (c === ' ' ? ' ' : `<span class="ch">${esc(c)}</span>`)).join('');
}
