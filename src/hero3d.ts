/*
 * The hero's floating records: CD jewel cases, bare CDs and vinyl, drawn with three.js.
 * Two canvases share one set of objects: one behind the headline, one in front of it.
 * Light, reflections and tilt follow the pointer (an idle wander on touch screens).
 * Hovering a case lifts it 15% and slides its disc out of the top.
 */
import * as THREE from 'three';
import { gsap, ScrollTrigger, env } from './core';
import { albumBy } from './data';
import { CASE_H, fontsReady, litScene, makeKit, makeRenderer, onTexture, qualityGovernor, warmGPU, type Kind } from './records3d';
interface Spec {
  kind: Kind; slug: string;
  x: number; y: number; z: number; // x, y: share of the hero (0..1), z: depth in world units (camera at 10)
  s: number;                       // case: width multiplier, cd / vinyl: radius
  front: boolean; mob: boolean;
  rx: number; ry: number; rz: number;
}

// Back to front. Big records sit partly off the edges so the headline stays clear.
const S = (kind: Kind, slug: string, x: number, y: number, z: number, s: number, front: boolean, mob: boolean, rx = 0, ry = 0, rz = 0): Spec => ({ kind, slug, x, y, z, s, front, mob, rx, ry, rz });
const specs: Spec[] = [
  S('vinyl', 'carrer-blai-3am', 0.95, 0.78, -3.2, 2.7, false, true, 0.42, -0.55, 0.3),
  S('vinyl', 'le-bleu-de-minuit', 0.03, 0.24, -3.6, 1.25, false, true, -0.5, 0.6, 0),
  S('case', 'midnight-expressway', 0.83, 0.17, -2.2, 0.68, false, false, 0.1, -0.35, 0.16),
  S('cd', 'neon-typhoon', 0.62, 0.16, -1.3, 0.55, false, true, -0.6, -0.5, 0),
  S('case', 'carrer-blai-3am', 0.36, 0.22, -0.7, 0.76, false, true, 0.12, 0.28, -0.12),
  S('cd', 'pool-side-memory', 0.3, 0.66, -2.0, 0.42, false, false, 0.7, 0.3, 0),
  S('case', 'calor-de-agosto', 0.45, 0.87, -1.6, 0.7, false, false, -0.1, 0.42, 0.2),
  S('case', 'luz-de-carburo', 0.07, 0.57, 1.3, 0.72, true, true, -0.08, 0.4, 0.14),
  S('case', 'montserrat-vespers', 0.86, 0.6, 1.0, 0.78, true, true, 0.1, -0.42, -0.2),
  S('cd', 'midnight-expressway', 0.56, 0.68, 2.3, 0.34, true, true, -0.8, 0.45, 0),
  S('vinyl', 'rumba-del-parallel', 0.62, 1.0, 0.4, 1.25, true, false, 0.55, 0.25, 0),
  S('cd', 'pool-side-memory', 0.985, 0.3, 1.2, 0.5, true, true, 0.5, -0.7, 0),
];

export interface HeroShared { introAt: number }

const FOV = 30, CAM_Z = 10;

/* ---------------- Build ---------------- */
interface Item {
  spec: Spec; root: THREE.Group; tilt: THREE.Group; spin: THREE.Object3D;
  disc?: THREE.Object3D; hit?: THREE.Object3D[];
  ph: number[]; pop: number; hover: number; delay: number; introSpin: number; scale: number;
}

export async function mountHeroGL(hero: HTMLElement, stage: HTMLElement, shared: HeroShared) {
  const coarse = matchMedia('(hover: none), (pointer: coarse)').matches;
  const small = () => hero.clientWidth < 768;
  const dprCap = env.lowPower || coarse ? 1.5 : 1.75;
  let visible = true, dirty = true; // first, since cover photos can arrive while the GPU warms up

  const back = makeRenderer('hero-gl back', env.lowPower);
  const front = makeRenderer('hero-gl front', env.lowPower);
  const aniso = Math.min(8, back.capabilities.getMaxAnisotropy());
  onTexture(() => { dirty = true; });
  await fontsReady();

  const lit = [litScene(back), litScene(front)];
  const scenes = lit.map((l) => l.scene);
  const lamps = lit.map((l) => l.lamp);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAM_Z;
  const kit = makeKit(aniso);

  /* place items */
  const items: Item[] = [];
  const active = specs.filter((s) => !small() || s.mob);
  active.forEach((spec, i) => {
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    root.add(tilt);
    const { g: spin, disc, hit } = kit.build(spec.kind, spec.slug);
    spin.scale.setScalar(spec.s);
    tilt.add(spin);
    scenes[spec.front ? 1 : 0].add(root);
    items.push({
      spec, root, tilt, spin, disc, hit,
      ph: [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28, 0.55 + Math.random() * 0.35],
      pop: 0, hover: 0, delay: 0.08 * i + Math.random() * 0.25, introSpin: (Math.random() - 0.5) * 2.4, scale: 1,
    });
  });

  const hitOrder = items.filter((i) => i.hit).sort((a, b) => b.spec.z - a.spec.z); // front layer first

  /* screen-reader and keyboard access: one real button per case */
  const picks = document.createElement('div');
  picks.className = 'hero-picks';
  items.forEach((it, i) => {
    if (it.spec.kind !== 'case') return;
    const a = albumBy(it.spec.slug);
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.open = `disco/${a.slug}`; b.dataset.i = String(i);
    b.setAttribute('aria-label', `${a.title} by ${a.artist}, open album`);
    b.addEventListener('focus', () => { focused = it; place(b, it); });
    b.addEventListener('blur', () => { if (focused === it) focused = null; });
    picks.appendChild(b);
  });

  // every shader and texture is ready before the intro starts, so the curtain lift never stalls
  const roots = items.map((i) => i.root);
  await Promise.all([
    warmGPU(back, scenes[0], camera, roots.filter((_, i) => !items[i].spec.front)),
    warmGPU(front, scenes[1], camera, roots.filter((_, i) => items[i].spec.front)),
  ]);

  stage.prepend(back.domElement);
  stage.append(front.domElement, picks);

  /* sizing */
  let W = 1, H = 1, sizeK = 1, quality = 1;
  const gov = qualityGovernor((q) => { quality = q; resize(); });
  const resize = () => {
    W = hero.clientWidth; H = hero.clientHeight;
    const dpr = Math.max(0.75, Math.min(devicePixelRatio || 1, dprCap) * quality);
    [back, front].forEach((r) => { r.setPixelRatio(dpr); r.setSize(W, H, false); });
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    sizeK = gsap.utils.clamp(0.55, 1, (W / H) / 1.55);
    dirty = true;
  };
  const visH = (z: number) => 2 * (CAM_Z - z) * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  // project an item's case to screen pixels, to put its focus ring and click origin on it
  const v = new THREE.Vector3(), box = new THREE.Box3();
  function place(b: HTMLElement, it: Item) {
    box.setFromObject(it.spin);
    const a = v.copy(box.min).project(camera), ax = (a.x + 1) / 2 * W, ay = (1 - a.y) / 2 * H;
    const c = v.copy(box.max).project(camera), cx = (c.x + 1) / 2 * W, cy = (1 - c.y) / 2 * H;
    const l = Math.min(ax, cx), t = Math.min(ay, cy);
    b.style.transform = `translate(${l.toFixed(1)}px, ${t.toFixed(1)}px)`;
    b.style.width = `${Math.abs(cx - ax).toFixed(1)}px`;
    b.style.height = `${Math.abs(cy - ay).toFixed(1)}px`;
  }

  /* pointer */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, sx: 0, sy: 0, ndc: new THREE.Vector2(9, 9), has: false };
  let focused: Item | null = null, hovered: Item | null = null;
  const ray = new THREE.Raycaster();
  if (!env.reduced) {
    // the hero sits at the top of the page: its box is W x H and its top edge is -scrollY, so no layout read per move
    hero.addEventListener('pointermove', (e) => {
      const left = hero.offsetLeft, top = -scrollY;
      ptr.tx = (e.clientX - left) / W - 0.5;
      ptr.ty = (e.clientY - top) / H - 0.5;
      ptr.ndc.set(((e.clientX - left) / W) * 2 - 1, -((e.clientY - top) / H) * 2 + 1);
      ptr.has = e.pointerType === 'mouse';
      lastMove = performance.now();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { ptr.has = false; ptr.ndc.set(9, 9); }, { passive: true });
  }
  let lastMove = -1e9;

  stage.addEventListener('click', () => {
    if (!hovered) return;
    const b = picks.querySelector<HTMLElement>(`[data-i="${items.indexOf(hovered)}"]`);
    if (b) { place(b, hovered); b.click(); }
  });

  /* scroll: records drift up and apart at their own depth */
  let scrollT = 0, scrollP = 0;
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: (s) => { scrollT = s.progress; if (env.reduced) dirty = true; } });

  /* visibility */
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '80px' }).observe(hero);

  new ResizeObserver(resize).observe(hero);
  resize();

  const introEase = gsap.parseEase('back.out(1.1)');
  const settle = gsap.parseEase('settle');
  const readyAt = performance.now() / 1000;
  const t0 = performance.now() / 1000;
  const lerpK = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
  let last = performance.now() / 1000;

  function frame() {
    const now = performance.now() / 1000;
    const raw = now - last;
    const dt = Math.min(0.05, raw);
    last = now;
    // nothing to draw off screen, in a background tab, or under an open detail page
    if (!visible || document.hidden || document.body.classList.contains('sheet-flow')) return;
    gov(raw);
    if (env.reduced && !dirty) return;
    dirty = false;
    const t = now - t0;

    // touch screens and idle mice: the light wanders slowly on its own
    if (!env.reduced && now * 1000 - lastMove > 2600) {
      ptr.tx = Math.sin(t * 0.31) * 0.32;
      ptr.ty = Math.sin(t * 0.23 + 1.3) * 0.22;
    }
    const kP = lerpK(env.reduced ? 1e3 : 3.2, dt);
    ptr.sx += (ptr.tx - ptr.sx) * kP;
    ptr.sy += (ptr.ty - ptr.sy) * kP;
    scrollP += (scrollT - scrollP) * lerpK(env.reduced ? 1e3 : 9, dt);

    // lamp sits in front of the stage under the pointer; reflections turn with it
    const lh = visH(4);
    lamps.forEach((l) => l.position.set(ptr.sx * lh * camera.aspect * 1.1, -ptr.sy * lh * 1.1, 4));
    scenes.forEach((sc) => sc.environmentRotation.set(ptr.sy * 0.9, ptr.sx * 1.6, 0));

    // hover: cases only, front layer first
    let hit: Item | null = null;
    if (ptr.has && env.fine && scrollT < 0.4) {
      ray.setFromCamera(ptr.ndc, camera);
      for (const it of hitOrder) { if (ray.intersectObjects(it.hit!, false).length) { hit = it; break; } }
    }
    if (hit !== hovered) {
      hovered = hit;
      if (hit) stage.dataset.cursor = 'Open'; else delete stage.dataset.cursor;
    }

    const introOn = shared.introAt >= 0 || env.reduced;
    const introStart = Math.max(shared.introAt, readyAt);
    const kPop = lerpK(env.reduced ? 1e3 : 4.2, dt);

    for (const it of items) {
      const s = it.spec;
      const hz = visH(s.z);
      const depth = (s.z + 4) / 6.5; // 0 far .. 1 near
      // intro: rise from below with a little overshoot
      let u = 1;
      if (!env.reduced) u = introOn ? gsap.utils.clamp(0, 1, (now - introStart - it.delay) / 1.7) : 0;
      const e = introEase(u);
      const [p1, p2, p3, sp] = it.ph;
      const fl = env.reduced ? 0 : 1;

      const target = hovered === it || focused === it ? 1 : 0;
      it.pop += (target - it.pop) * kPop;
      const pop = settle(gsap.utils.clamp(0, 1, it.pop));

      const scl = s.s > 1.6 ? Math.max(sizeK, 0.8) : sizeK; // giant records keep their size
      it.root.scale.setScalar(scl * (1 + 0.15 * pop));

      it.root.position.set(
        (s.x - 0.5) * hz * camera.aspect + Math.sin(t * 0.37 * sp + p1) * 0.12 * fl + ptr.sx * (0.15 + depth * 0.55) + (s.x - 0.5) * scrollP * 2.2 * depth,
        (0.5 - s.y) * hz + Math.sin(t * 0.52 * sp + p2) * 0.16 * fl - ptr.sy * (0.1 + depth * 0.4) - (1 - e) * hz * 0.95 + scrollP * (2 + depth * 5) + 0.12 * pop,
        s.z + Math.sin(t * 0.29 * sp + p3) * 0.2 * fl,
      );

      // turn toward the pointer so the glare slides across faces as you move
      const face = s.kind === 'case' ? 1 - pop * 0.6 : 1;
      it.tilt.rotation.set(
        s.rx * face + Math.sin(t * 0.41 * sp + p2) * 0.1 * fl + ptr.sy * 0.55 + (1 - e) * it.introSpin * 0.6 + scrollP * 0.8 * (s.rx >= 0 ? 1 : -1),
        s.ry * face + Math.sin(t * 0.33 * sp + p1) * 0.12 * fl + ptr.sx * 0.75 + (1 - e) * it.introSpin,
        s.rz * (1 - pop * 0.7) + Math.sin(t * 0.27 * sp + p3) * 0.05 * fl + scrollP * it.introSpin * 0.6,
      );
      if (s.kind !== 'case') it.spin.rotation.z = env.reduced ? 0.6 : t * (s.kind === 'vinyl' ? 0.16 : 0.32) * (it.ph[3] > 0.7 ? -1 : 1);
      if (it.disc) {
        it.disc.position.y = pop * CASE_H * 0.56;
        it.disc.rotation.z = pop * 0.9;
      }
      it.root.visible = u > 0 || env.reduced;
    }

    back.render(scenes[0], camera);
    front.render(scenes[1], camera);
    if (focused) { const b = picks.querySelector<HTMLElement>(`[data-i="${items.indexOf(focused)}"]`); if (b) place(b, focused); }
  }

  gsap.ticker.add(frame);
  frame();
  stage.classList.add('gl-on');
  document.fonts?.ready.then(() => { dirty = true; });
}
