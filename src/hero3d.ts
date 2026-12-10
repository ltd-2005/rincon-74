/*
 * The hero's floating records: CD jewel cases, bare CDs and vinyl, drawn with three.js.
 * Two canvases share one set of objects: one behind the headline, one in front of it.
 * Light, reflections and tilt follow the pointer (an idle wander on touch screens).
 * Hovering a case lifts it 15% and slides its disc out of the top.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import images from 'virtual:images';
import { gsap, ScrollTrigger, env } from './core';
import { albumBy, type Album } from './data';

type Kind = 'case' | 'cd' | 'vinyl';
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
  S('case', 'slow-tiles', 0.36, 0.22, -0.7, 0.76, false, true, 0.12, 0.28, -0.12),
  S('cd', 'sea-breeze-telephone', 0.3, 0.66, -2.0, 0.42, false, false, 0.7, 0.3, 0),
  S('case', 'calor-de-agosto', 0.45, 0.87, -1.6, 0.7, false, false, -0.1, 0.42, 0.2),
  S('case', 'luz-de-carburo', 0.07, 0.57, 1.3, 0.72, true, true, -0.08, 0.4, 0.14),
  S('case', 'montserrat-vespers', 0.86, 0.6, 1.0, 0.78, true, true, 0.1, -0.42, -0.2),
  S('cd', 'kanransha-radio', 0.56, 0.68, 2.3, 0.34, true, true, -0.8, 0.45, 0),
  S('vinyl', 'rumba-del-parallel', 0.62, 1.0, 0.4, 1.25, true, false, 0.55, 0.25, 0),
  S('cd', 'pool-side-memory', 0.985, 0.3, 1.2, 0.5, true, true, 0.5, -0.7, 0),
];

export interface HeroShared { introAt: number }

const FOV = 30, CAM_Z = 10;
const CASE_W = 1.42, CASE_H = 1.25;

/* ---------------- Canvas textures ---------------- */
let texLoaded = () => {};
const fontFace = '"Anybody Variable", "Arial Narrow", sans-serif';
const bodyFace = '"Hanken Grotesk Variable", "Helvetica Neue", sans-serif';

function canvas(n: number) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return [c, c.getContext('2d')!] as const;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function colorTex(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Placeholder cover: the album tone with its title, like the flat placeholders elsewhere.
function coverTexture(a: Album, aniso: number) {
  const [c, x] = canvas(512);
  x.fillStyle = a.tone; x.fillRect(0, 0, 512, 512);
  const g = x.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.fillStyle = a.ink;
  x.font = `800 58px ${fontFace}`;
  const lines = wrap(x, a.title, 440);
  let y = 470 - 34 - (lines.length - 1) * 54;
  for (const l of lines) { x.fillText(l, 36, y); y += 54; }
  x.globalAlpha = 0.8; x.font = `600 21px ${bodyFace}`;
  x.fillText(a.artist.toUpperCase(), 36, 470);
  const t = colorTex(c); t.anisotropy = aniso;
  const src = images[`cover-${a.slug}`];
  if (src) new THREE.TextureLoader().load(src, (img) => { img.colorSpace = THREE.SRGBColorSpace; img.anisotropy = aniso; (t as THREE.Texture).image = img.image; t.needsUpdate = true; texLoaded(); });
  return t;
}

// Per-pixel tangential direction for the circular grooves (anisotropy map), strength in blue.
function grooveDirections(n: number, from: number, to: number) {
  const [c, x] = canvas(n);
  const d = x.createImageData(n, n);
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
    const dx = (px + 0.5) / n - 0.5, dy = 0.5 - (py + 0.5) / n;
    const r = Math.hypot(dx, dy) * 2, l = Math.hypot(dx, dy) || 1;
    const i = (py * n + px) * 4;
    d.data[i] = (-dy / l * 0.5 + 0.5) * 255;
    d.data[i + 1] = (dx / l * 0.5 + 0.5) * 255;
    d.data[i + 2] = r > from && r < to ? 255 : 0;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return new THREE.CanvasTexture(c);
}

function ring(x: CanvasRenderingContext2D, n: number, r0: number, r1: number, fill: string | CanvasGradient) {
  x.beginPath(); x.arc(n / 2, n / 2, (r1 * n) / 2, 0, Math.PI * 2); x.arc(n / 2, n / 2, (r0 * n) / 2, 0, Math.PI * 2, true);
  x.fillStyle = fill; x.fill('evenodd');
}

// Label print, centred, for the CD label side and the record label.
function labelPrint(x: CanvasRenderingContext2D, n: number, a: Album, r: number, hole: number, big: boolean) {
  ring(x, n, hole, r, a.tone);
  x.save();
  x.fillStyle = a.ink; x.textAlign = 'center';
  const R = (r * n) / 2;
  x.font = `800 ${Math.round(R * (big ? 0.2 : 0.17))}px ${fontFace}`;
  const lines = wrap(x, a.title, R * 1.3);
  let y = n / 2 - R * 0.42 - (lines.length - 1) * R * 0.18;
  for (const l of lines) { x.fillText(l, n / 2, y); y += R * 0.19; }
  x.globalAlpha = 0.75; x.font = `600 ${Math.round(R * 0.075)}px ${bodyFace}`;
  x.fillText(a.artist.toUpperCase(), n / 2, n / 2 + R * 0.5);
  x.fillText(`RINCÓN 74 · ${a.year}`, n / 2, n / 2 + R * 0.64);
  x.restore();
}

/* ---------------- Geometry ---------------- */
function discGeometries(hole: number, thick: number) {
  const top = new THREE.RingGeometry(hole, 1, 128, 1);
  top.translate(0, 0, thick / 2);
  const bottom = new THREE.RingGeometry(hole, 1, 128, 1);
  bottom.rotateY(Math.PI);
  const uv = bottom.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); // so text on the back reads the right way
  bottom.translate(0, 0, -thick / 2);
  const rim = new THREE.CylinderGeometry(1, 1, thick, 128, 1, true);
  rim.rotateX(Math.PI / 2);
  return { top, bottom, rim };
}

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

  const makeRenderer = (cls: string) => {
    const r = new THREE.WebGLRenderer({ antialias: !env.lowPower, alpha: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1;
    r.setClearColor(0x000000, 0);
    r.domElement.className = `hero-gl ${cls}`;
    r.domElement.setAttribute('aria-hidden', 'true');
    return r;
  };
  const back = makeRenderer('back');
  const front = makeRenderer('front');
  const aniso = Math.min(8, back.capabilities.getMaxAnisotropy());
  texLoaded = () => { dirty = true; };

  await Promise.race([
    Promise.all([document.fonts.load(`800 58px ${fontFace}`), document.fonts.load(`600 21px ${bodyFace}`)]),
    new Promise((r) => setTimeout(r, 1500)),
  ]).catch(() => {});

  const scenes = [new THREE.Scene(), new THREE.Scene()];
  [back, front].forEach((r, i) => {
    const pm = new THREE.PMREMGenerator(r);
    scenes[i].environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scenes[i].environmentIntensity = 0.6;
    pm.dispose();
  });

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAM_Z;

  // lights: a warm lamp from the upper left and a lamp that follows the pointer
  const lamps = scenes.map((sc) => {
    const key = new THREE.DirectionalLight(0xffd8b0, 1.6);
    key.position.set(-4, 5, 6);
    const rimL = new THREE.DirectionalLight(0xb9c8ff, 0.5);
    rimL.position.set(5, -2, 3);
    const p = new THREE.PointLight(0xfff0dc, 16, 0, 1.6);
    p.position.set(0, 0, 4);
    sc.add(key, rimL, p);
    return p;
  });

  /* shared geometry and materials */
  const cdG = discGeometries(0.125, 0.04);
  const vinylG = discGeometries(0.024, 0.016);

  // CD data side: silver, rainbow film over the data area, grooves stretch the highlight
  const [cdC, cdX] = canvas(512);
  cdX.fillStyle = '#c9cbd0'; cdX.fillRect(0, 0, 512, 512);
  ring(cdX, 512, 0.125, 0.29, '#9fa3a8');
  ring(cdX, 512, 0.29, 0.38, '#e4e6ea');
  ring(cdX, 512, 0.975, 1, '#e8e9ec');
  const cdMap = colorTex(cdC); cdMap.anisotropy = aniso;
  const [irC, irX] = canvas(256);
  irX.fillStyle = '#000'; irX.fillRect(0, 0, 256, 256);
  for (let r = 0.39; r < 0.975; r += 0.006) ring(irX, 256, r, r + 0.006, `rgb(255,${Math.round(80 + 175 * ((r - 0.39) / 0.59) ** 0.8)},0)`);
  const irMap = new THREE.CanvasTexture(irC);
  const cdDataMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, map: cdMap, metalness: 1, roughness: 0.16,
    iridescence: 1, iridescenceIOR: 1.85, iridescenceThicknessRange: [180, 820], iridescenceMap: irMap, iridescenceThicknessMap: irMap,
    anisotropy: 0.85, anisotropyMap: grooveDirections(256, 0.38, 0.975),
  });
  const cdRimMat = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 0.6, roughness: 0.3 });

  // vinyl: near-black lacquer, fine grooves, matte paper label
  const [vC, vX] = canvas(1024);
  vX.fillStyle = '#0c0b0e'; vX.fillRect(0, 0, 1024, 1024);
  for (let r = 0.36; r < 0.97; r += 0.0035) ring(vX, 1024, r, r + 0.0018, Math.random() > 0.5 ? '#141317' : '#0f0e11');
  for (const g of [0.47, 0.58, 0.68, 0.79, 0.88]) ring(vX, 1024, g, g + 0.012, '#1b1a1f');
  ring(vX, 1024, 0.97, 1, '#121115');
  const vRough = (() => {
    const [c, x] = canvas(256);
    x.fillStyle = 'rgb(0,90,0)'; x.fillRect(0, 0, 256, 256); // roughness is the green channel
    ring(x, 256, 0, 0.345, 'rgb(0,220,0)');
    return new THREE.CanvasTexture(c);
  })();
  const vGrooves = grooveDirections(256, 0.35, 0.99);
  const vinylRimMat = new THREE.MeshStandardMaterial({ color: 0x0d0c10, roughness: 0.4 });

  const labelMats = new Map<string, THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>();
  const vinylMat = (a: Album) => {
    const key = `v-${a.slug}`;
    if (!labelMats.has(key)) {
      const [c, x] = canvas(1024);
      x.drawImage(vC, 0, 0);
      labelPrint(x, 1024, a, 0.34, 0.024, true);
      const map = colorTex(c); map.anisotropy = aniso;
      labelMats.set(key, new THREE.MeshPhysicalMaterial({
        color: 0xffffff, map, roughnessMap: vRough, roughness: 1, metalness: 0,
        anisotropy: 0.9, anisotropyMap: vGrooves, clearcoat: 0.35, clearcoatRoughness: 0.28, specularIntensity: 1,
      }));
    }
    return labelMats.get(key)!;
  };
  const cdLabelMat = (a: Album) => {
    const key = `c-${a.slug}`;
    if (!labelMats.has(key)) {
      const [c, x] = canvas(512);
      x.fillStyle = '#c9cbd0'; x.fillRect(0, 0, 512, 512);
      ring(x, 512, 0.125, 0.29, '#b0b3b8');
      labelPrint(x, 512, a, 0.975, 0.29, false);
      ring(x, 512, 0.29, 0.31, '#e4e6ea');
      const map = colorTex(c); map.anisotropy = aniso;
      labelMats.set(key, new THREE.MeshStandardMaterial({ map, roughness: 0.48, metalness: 0.05 }));
    }
    return labelMats.get(key)!;
  };

  const cd = (a: Album) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(cdG.top, cdDataMat), new THREE.Mesh(cdG.bottom, cdLabelMat(a)), new THREE.Mesh(cdG.rim, cdRimMat));
    return g;
  };
  const vinyl = (a: Album) => {
    const g = new THREE.Group();
    const m = vinylMat(a);
    g.add(new THREE.Mesh(vinylG.top, m), new THREE.Mesh(vinylG.bottom, m), new THREE.Mesh(vinylG.rim, vinylRimMat));
    return g;
  };

  // jewel case: dark tray, cover insert, disc between them, clear lid that only adds reflections
  const trayG = new THREE.BoxGeometry(CASE_W, CASE_H, 0.05);
  const coverG = new THREE.PlaneGeometry(1.2, 1.2);
  const lidG = new THREE.BoxGeometry(CASE_W, CASE_H, 0.014);
  const hingeG = new THREE.BoxGeometry(0.13, CASE_H, 0.11);
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x17141b, roughness: 0.42, metalness: 0.15 });
  const lidMat = new THREE.MeshPhysicalMaterial({
    color: 0x000000, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02,
    specularIntensity: 1, envMapIntensity: 1.8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const hingeMat = new THREE.MeshPhysicalMaterial({ color: 0xd9dde2, roughness: 0.22, metalness: 0, transparent: true, opacity: 0.42, clearcoat: 1 });

  const jewelCase = (a: Album) => {
    const g = new THREE.Group();
    const tray = new THREE.Mesh(trayG, trayMat); tray.position.z = -0.03;
    const disc = cd(a); disc.scale.setScalar(0.585); disc.rotation.y = Math.PI; disc.position.set(0.09, 0, 0.012);
    const cover = new THREE.Mesh(coverG, new THREE.MeshStandardMaterial({ map: coverTexture(a, aniso), roughness: 0.8 }));
    cover.position.set(0.09, 0, 0.04);
    const lid = new THREE.Mesh(lidG, lidMat); lid.position.z = 0.05; lid.renderOrder = 2;
    const hinge = new THREE.Mesh(hingeG, hingeMat); hinge.position.set(-CASE_W / 2 + 0.065, 0, 0.002);
    g.add(tray, disc, cover, hinge, lid);
    return { g, disc, hit: [tray, lid] };
  };

  /* place items */
  const items: Item[] = [];
  const active = specs.filter((s) => !small() || s.mob);
  active.forEach((spec, i) => {
    const a = albumBy(spec.slug);
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    root.add(tilt);
    let spin: THREE.Object3D, disc: THREE.Object3D | undefined, hit: THREE.Object3D[] | undefined;
    if (spec.kind === 'case') {
      const c = jewelCase(a);
      spin = c.g; disc = c.disc; hit = c.hit;
      spin.scale.setScalar(spec.s);
    } else {
      spin = spec.kind === 'cd' ? cd(a) : vinyl(a);
      spin.scale.setScalar(spec.s);
    }
    tilt.add(spin);
    scenes[spec.front ? 1 : 0].add(root);
    items.push({
      spec, root, tilt, spin, disc, hit,
      ph: [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28, 0.55 + Math.random() * 0.35],
      pop: 0, hover: 0, delay: 0.08 * i + Math.random() * 0.25, introSpin: (Math.random() - 0.5) * 2.4, scale: 1,
    });
  });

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

  stage.prepend(back.domElement);
  stage.append(front.domElement, picks);

  /* sizing */
  let W = 1, H = 1, sizeK = 1;
  const resize = () => {
    W = hero.clientWidth; H = hero.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, dprCap);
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
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      ptr.tx = (e.clientX - r.left) / r.width - 0.5;
      ptr.ty = (e.clientY - r.top) / r.height - 0.5;
      ptr.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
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
  let visible = true, dirty = true;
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
    const dt = Math.min(0.05, now - last);
    last = now;
    if (!visible || document.hidden) return;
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
      const cand = items.filter((i) => i.hit).sort((a, b) => b.spec.z - a.spec.z);
      for (const it of cand) { if (ray.intersectObjects(it.hit!, false).length) { hit = it; break; } }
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
