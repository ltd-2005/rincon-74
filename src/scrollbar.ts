import { lenis, sc } from './core';

/* The site draws its own scrollbar. The browser's is hidden for good, so it can never
   appear or vanish and nudge the layout, whatever opens, closes or animates. */
export function customScrollbar() {
  const bar = document.createElement('div');
  bar.className = 'sbar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="sbar-thumb"></i>';
  document.body.appendChild(bar);
  const thumb = bar.firstElementChild as HTMLElement;

  let docH = 0, viewH = 0, trackH = 0, thumbH = 0;
  const measure = () => {
    docH = document.documentElement.scrollHeight;
    viewH = innerHeight;
    trackH = bar.clientHeight;
    thumbH = Math.max(44, Math.min(trackH, (viewH / Math.max(docH, 1)) * trackH));
    thumb.style.height = `${thumbH}px`;
    paint();
  };
  const paint = () => {
    const max = Math.max(1, docH - viewH);
    const p = Math.min(1, Math.max(0, sc.y / max)); // cached by the scroll event: reading scrollY here, after other writes, forced a layout every frame
    thumb.style.transform = `translate3d(0, ${p * (trackH - thumbH)}px, 0)`;
  };
  // the scroll event runs before the frame's work, so layout is clean and sc.y is fresh: paint right here
  addEventListener('scroll', paint, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  measure();

  const jump = (y: number) => {
    const max = Math.max(0, docH - viewH);
    const t = Math.min(max, Math.max(0, y));
    if (lenis) lenis.scrollTo(t, { immediate: true });
    else scrollTo(0, t);
  };

  // drag the thumb
  let dragging = false, startY = 0, startScroll = 0;
  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    dragging = true; startY = e.clientY; startScroll = scrollY;
    thumb.setPointerCapture(e.pointerId);
    bar.classList.add('drag');
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const ratio = (docH - viewH) / Math.max(1, trackH - thumbH);
    jump(startScroll + (e.clientY - startY) * ratio);
  });
  const end = (e: PointerEvent) => { if (!dragging) return; dragging = false; thumb.releasePointerCapture(e.pointerId); bar.classList.remove('drag'); };
  thumb.addEventListener('pointerup', end);
  thumb.addEventListener('pointercancel', end);

  // click the track to page up or down
  bar.addEventListener('pointerdown', (e) => {
    if (e.target !== bar) return;
    const r = thumb.getBoundingClientRect();
    const dir = e.clientY < r.top ? -1 : 1;
    const to = scrollY + dir * viewH * 0.9;
    if (lenis) lenis.scrollTo(Math.max(0, to), { duration: 0.6 });
    else scrollTo({ top: to, behavior: 'smooth' });
  });
}
