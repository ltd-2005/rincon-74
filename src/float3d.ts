/*
 * Records that float in the quiet corners of the page below the hero.
 * Each one sits on a zero-size anchor (.float-spot) placed in an empty spot of
 * its section, so layout never changes. One fixed canvas, drawn behind the
 * page content, follows the anchors; it only renders while an anchor is near
 * the screen. Glare and tilt follow the pointer, cases pop their disc on hover.
 */
import * as THREE from 'three';
import { gsap, ScrollTrigger, env, sc } from './core';
import { CASE_H, CASE_W, fontsReady, litScene, makeKit, makeRenderer, onTexture, qualityGovernor, warmGPU, type Kind } from './records3d';

const FOV = 30, CAM_Z = 10;

interface Floater {
  el: HTMLElement; kind: Kind; slug: string;
  root: THREE.Group; tilt: THREE.Group; spin: THREE.Object3D;
  disc?: THREE.Object3D; hit?: THREE.Object3D[];
  near: boolean; hide: boolean; ox: number; oy: number; left: number; top: number; pop: number; ph: number[]; base: [number, number, number];
}

export async function mountFloaters(main: HTMLElement) {
  const spots = Array.from(main.querySelectorAll<HTMLElement>('.float-spot'));
  if (!spots.length) return;

  let dirty = true;
  const coarse = matchMedia('(hover: none), (pointer: coarse)').matches;
  const dprCap = env.lowPower || coarse ? 1.25 : 1.5;
  const renderer = makeRenderer('float-gl', env.lowPower);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  onTexture(() => { dirty = true; });
  await fontsReady();

  const { scene, lamp } = litScene(renderer);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAM_Z;
  const kit = makeKit(aniso);

  const items: Floater[] = spots.map((el) => {
    const [kind, slug] = el.dataset.float!.split(' ') as [Kind, string];
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    const { g: spin, disc, hit } = kit.build(kind, slug);
    tilt.add(spin);
    root.add(tilt);
    root.visible = false;
    scene.add(root);
    const r = (n: number) => (Math.random() - 0.5) * n;
    return {
      el, kind, slug, root, tilt, spin, disc, hit, near: false, hide: false, ox: 0, oy: 0, left: 0, top: 0, pop: 0,
      ph: [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28, 0.6 + Math.random() * 0.4],
      base: [r(0.6) + (kind === 'case' ? 0 : 0.2), r(0.8), r(0.5)],
    };
  });

  // a hidden button per case, so a click on a floating case opens its album like any other
  const opener = document.createElement('button');
  opener.type = 'button'; opener.tabIndex = -1; opener.className = 'float-open'; opener.setAttribute('aria-hidden', 'true');
  main.append(opener);

  // compile and upload everything first, so the first record to come into view never stalls the scroll
  await warmGPU(renderer, scene, camera, items.map((i) => i.root));

  main.appendChild(renderer.domElement); // last of the z -1 layers: above the plum wash and the halftone moons

  /* sizing */
  let W = 1, H = 1, k = 1;
  const visH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  let quality = 1;
  const gov = qualityGovernor((q) => { quality = q; resize(); });
  // anchors are zero-size and nothing is pinned, so measure each once (page coordinates)
  // and derive the on-screen position from the scroll offset: no layout reads while drawing
  const measure = () => {
    const y = scrollY;
    const rects = items.map((i) => i.el.getBoundingClientRect()); // read all first
    items.forEach((i, n) => { i.left = rects[n].left; i.top = rects[n].top + y; });
  };
  /*
   * Keeping records off text. Records are locked to page coordinates (no parallax),
   * so a clearance check against the page's text lines and controls is valid at every
   * scroll position. For each record we take the worst-case radius (hover pop, drift,
   * lift, tilt, a safety margin), then search outward from its anchor for the nearest
   * spot where that circle touches no text line, button, pill, link or field. If no
   * clear spot exists nearby, the record stays hidden at this viewport size.
   */
  type Box = [number, number, number, number]; // left, top, right, bottom in page px
  const SKIP = '.sheet, .drawer, .menu, .loader, .toast, .scrim, .float-spot, script, style, noscript, canvas';
  const CONTROLS = 'a, button, input, select, textarea, summary, label, [data-open], [role="button"]';
  const collectObstacles = (): Box[] => {
    const sx = scrollX, sy = scrollY, out: Box[] = [];
    const add = (r: DOMRect | DOMRectReadOnly, pad = 0) => {
      if (r.width < 1 || r.height < 1) return;
      out.push([r.left + sx - pad, r.top + sy - pad, r.right + sx + pad, r.bottom + sy + pad]);
    };
    const strips = new Set<Element>();
    const range = document.createRange();
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue && /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || el.closest(SKIP)) continue;
      const strip = el.closest('.marquee');
      if (strip) { strips.add(strip.parentElement || strip); continue; } // moving text: the whole strip
      range.selectNodeContents(n);
      for (const r of Array.from(range.getClientRects())) add(r);
    }
    strips.forEach((el) => add(el.getBoundingClientRect()));
    main.querySelectorAll<HTMLElement>(CONTROLS).forEach((el) => {
      if (el.closest(SKIP) || el.classList.contains('float-open')) return;
      if (el.querySelector('img, picture, video, canvas, svg, figure')) return; // photo cards: the photo may sit over a record
      const r = el.getBoundingClientRect();
      if (r.width > innerWidth * 0.6 && r.height > 160) return;
      add(r);
    });
    return out;
  };
  let solveTimer = 0, lastSolve = 0;
  const solve = () => {
    lastSolve = performance.now(); solveTimer = 0;
    if (document.body.classList.contains('sheet-flow')) return; // page is frozen behind a detail view; keep the last result
    const obs = collectObstacles();
    const MARGIN = W < 768 ? 10 : 16;
    const maxSearch = Math.max(180, W * 0.3);
    items.forEach((it) => {
      const size = (parseFloat((W < 768 ? it.el.dataset.ms : it.el.dataset.s) || '0') / 100) * W;
      const half = it.kind === 'case' ? 0.5 * size * Math.hypot(1, CASE_H / CASE_W) : 0.5 * size;
      const R = half * 1.15 * 1.06 + size * 0.14 + MARGIN; // pop, perspective, drift and lift, margin
      const ax = it.left, ay = it.top;
      const near = obs.filter((b) => b[2] > ax - maxSearch - R && b[0] < ax + maxSearch + R && b[3] > ay - maxSearch - R && b[1] < ay + maxSearch + R);
      const clear = (x: number, y: number) => {
        if (x - R < 2 || x + R > W - 16) return false; // keep fully on screen, clear of the scrollbar
        for (const b of near) {
          const dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]);
          if (dx * dx + dy * dy < R * R) return false;
        }
        return true;
      };
      let best: [number, number] | null = clear(ax, ay) ? [0, 0] : null;
      for (let d = 12; !best && d <= maxSearch; d += 12) {
        const steps = Math.max(12, Math.round((2 * Math.PI * d) / 14));
        let bd = Infinity;
        for (let s = 0; s < steps; s++) {
          const a = (s / steps) * 2 * Math.PI, ox = Math.cos(a) * d, oy = Math.sin(a) * d;
          if (clear(ax + ox, ay + oy) && Math.hypot(ox, oy) < bd) { bd = Math.hypot(ox, oy); best = [ox, oy]; }
        }
      }
      it.hide = !best;
      if (best) { it.ox = best[0]; it.oy = best[1]; }
      it.root.visible = it.near && !it.hide;
    });
    dirty = true;
  };
  // layout changes (images, fonts, filters, resize) can move text: re-solve, at most twice a second
  const schedule = () => {
    if (solveTimer) return;
    solveTimer = window.setTimeout(solve, Math.max(60, 500 - (performance.now() - lastSolve)));
  };

  const resize = () => {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.max(0.75, Math.min(devicePixelRatio || 1, dprCap) * quality));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    k = visH / H;
    dirty = true;
  };
  addEventListener('resize', resize, { passive: true });
  resize();
  measure();
  solve();
  addEventListener('resize', schedule, { passive: true });
  new ResizeObserver(() => { measure(); dirty = true; schedule(); }).observe(document.body);
  new MutationObserver(schedule).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  ScrollTrigger.addEventListener('refresh', () => { measure(); schedule(); });
  document.fonts?.ready.then(() => { measure(); schedule(); });

  /* which anchors are near the screen */
  let nearCount = 0;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      const it = items.find((i) => i.el === e.target)!;
      it.near = e.isIntersecting && getComputedStyle(it.el).display !== 'none';
      it.root.visible = it.near && !it.hide;
    });
    nearCount = items.filter((i) => i.near).length;
    dirty = true;
  }, { rootMargin: '35% 0px' });
  items.forEach((i) => io.observe(i.el));

  /* pointer */
  const ptr = { tx: 0, ty: 0, sx: 0, sy: 0, ndc: new THREE.Vector2(9, 9), mouse: false, last: -1e9 };
  let hovered: Floater | null = null;
  const ray = new THREE.Raycaster();
  if (!env.reduced) {
    addEventListener('pointermove', (e) => {
      ptr.tx = e.clientX / W - 0.5; ptr.ty = e.clientY / H - 0.5;
      ptr.ndc.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1);
      ptr.mouse = e.pointerType === 'mouse';
      ptr.last = performance.now();
    }, { passive: true });
  }
  const interactive = 'a, button, input, select, textarea, label, [data-open], [role="button"], .hero';
  document.addEventListener('click', (e) => {
    if (!hovered || hovered.kind !== 'case') return;
    if ((e.target as HTMLElement).closest(interactive)) return;
    opener.dataset.open = `disco/${hovered.slug}`;
    const r = hovered.el.getBoundingClientRect();
    opener.style.transform = `translate(${r.left.toFixed(1)}px, ${r.top.toFixed(1)}px)`;
    opener.click();
  });

  if (env.reduced) addEventListener('scroll', () => { dirty = true; }, { passive: true });

  const t0 = performance.now() / 1000;
  let last = t0, cleared = true;
  const lerpK = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
  const settle = gsap.parseEase('settle');

  function frame() {
    const now = performance.now() / 1000;
    const raw = now - last;
    const dt = Math.min(0.05, raw);
    last = now;
    if (document.hidden) return;
    const off = !nearCount || document.body.classList.contains('sheet-flow');
    if (off) {
      if (!cleared) { renderer.clear(); cleared = true; }
      return;
    }
    if (env.reduced && !dirty) return;
    dirty = false; cleared = false;
    const t = now - t0;

    if (!env.reduced && now * 1000 - ptr.last > 2600) {
      ptr.tx = Math.sin(t * 0.31) * 0.32;
      ptr.ty = Math.sin(t * 0.23 + 1.3) * 0.22;
    }
    const kP = lerpK(env.reduced ? 1e3 : 3.2, dt);
    ptr.sx += (ptr.tx - ptr.sx) * kP;
    ptr.sy += (ptr.ty - ptr.sy) * kP;
    lamp.position.set(ptr.sx * visH * camera.aspect * 0.9, -ptr.sy * visH * 0.9, 7);
    scene.environmentRotation.set(ptr.sy * 0.9, ptr.sx * 1.6, 0);

    gov(raw);
    const sy = sc.y; // cached by the scroll event: no layout flush while drawing

    let hit: Floater | null = null;
    if (ptr.mouse && env.fine && !env.reduced) {
      ray.setFromCamera(ptr.ndc, camera);
      for (const it of items) if (it.near && !it.hide && it.hit && ray.intersectObjects(it.hit, false).length) { hit = it; break; }
    }
    if (hit !== hovered) { hovered = hit; document.body.classList.toggle('float-hover', !!hit); }

    const fl = env.reduced ? 0 : 1;
    const kPop = lerpK(env.reduced ? 1e3 : 4.2, dt);
    items.forEach((it, i) => {
      if (!it.near || it.hide) return;
      const r = { left: it.left + it.ox, top: it.top + it.oy - sy };
      const size = (parseFloat((W < 768 ? it.el.dataset.ms : it.el.dataset.s) || '0') / 100) * W * k;
      const cy = r.top - H / 2; // px from the middle of the screen
      const [p1, p2, p3, sp] = it.ph;
      it.pop += ((hovered === it ? 1 : 0) - it.pop) * kPop;
      const pop = settle(gsap.utils.clamp(0, 1, it.pop));
      const lift = size * 0.08 * pop;

      it.spin.scale.setScalar(it.kind === 'case' ? size / CASE_W : size / 2);
      it.root.scale.setScalar(1 + 0.15 * pop);
      it.root.position.set(
        (r.left - W / 2) * k + Math.sin(t * 0.37 * sp + p1) * size * 0.04 * fl,
        -cy * k + Math.sin(t * 0.52 * sp + p2) * size * 0.06 * fl + lift,
        Math.sin(t * 0.29 * sp + p3) * 0.15 * fl,
      );
      const scroll = (cy / H) * fl; // turns gently as it passes through the screen
      const face = it.kind === 'case' ? 1 - pop * 0.6 : 1;
      const [bx, by, bz] = it.base;
      it.tilt.rotation.set(
        bx * face + scroll * 0.3 + Math.sin(t * 0.41 * sp + p2) * 0.1 * fl + ptr.sy * 0.5,
        by * face - scroll * 0.25 + Math.sin(t * 0.33 * sp + p1) * 0.12 * fl + ptr.sx * 0.7,
        bz * (1 - pop * 0.7) + scroll * 0.3,
      );
      if (it.kind !== 'case') it.spin.rotation.z = env.reduced ? 0.6 : t * (it.kind === 'vinyl' ? 0.16 : 0.32) * (sp > 0.8 ? -1 : 1);
      if (it.disc) { it.disc.position.y = pop * CASE_H * 0.56; it.disc.rotation.z = pop * 0.9; }
    });

    renderer.render(scene, camera);
  }

  gsap.ticker.add(frame);
  requestAnimationFrame(() => renderer.domElement.classList.add('on'));
}
