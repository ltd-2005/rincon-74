/*
 * Shared 3D records for the hero and the floaters around the page:
 * jewel cases, bare CDs and vinyl, plus the lighting they are tuned for.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import images from 'virtual:images';
import { bestUrl } from './ahead';
import { albumBy, type Album } from './data';

export type Kind = 'case' | 'cd' | 'vinyl';
export const CASE_W = 1.42, CASE_H = 1.25;


/* ---------------- Canvas textures ---------------- */
const texWaiters = new Set<() => void>();
const texLoaded = () => texWaiters.forEach((f) => f());
export const onTexture = (f: () => void) => texWaiters.add(f);
const fontFace = '"Anybody Variable", "Arial Narrow", sans-serif';
const bodyFace = '"Hanken Grotesk Variable", "Helvetica Neue", sans-serif';

/** Every canvas texture is 20% smaller per side than the first build: less to upload, same look at these sizes. */
export const TEX = 0.8;
const px = (n: number) => Math.round(n * TEX);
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

// Cases can fill a third of a big screen, so sharp screens get the 1024 px cover.
const coverTexW = innerWidth * Math.min(devicePixelRatio, 2) > 2000 ? 820 : 410;

/** Cover photos still on their way to a texture; the GPU warm-up waits for them so it uploads the real ones. */
const coverJobs: Promise<unknown>[] = [];
export const coversLoaded = async () => { for (let n = 0; n < coverJobs.length; ) { n = coverJobs.length; await Promise.all(coverJobs); } };

// Placeholder cover: the album tone with its title, like the flat placeholders elsewhere.
function coverTexture(a: Album, aniso: number) {
  const [c, x] = canvas(px(512));
  x.scale(TEX, TEX); // drawn in a 512 grid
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
  // the photo is decoded off the main thread before it replaces the placeholder,
  // so its upload never waits on a decode inside a frame
  if (images[`cover-${a.slug}`]) coverJobs.push(bestUrl(`cover-${a.slug}`, coverTexW).then(async (src) => {
    if (!src) return;
    const img = new Image();
    img.src = src;
    try { await img.decode(); } catch { return; }
    // the placeholder was uploaded as 512 px immutable storage; a bigger cover needs fresh storage
    t.dispose();
    (t as THREE.Texture).image = img; t.needsUpdate = true; texLoaded();
  }));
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
  bottom.translate(0, 0, -thick / 2);
  const rim = new THREE.CylinderGeometry(1, 1, thick, 128, 1, true);
  rim.rotateX(Math.PI / 2);
  return { top, bottom, rim };
}


export function fontsReady() {
  return Promise.race([
    Promise.all([document.fonts.load(`800 58px ${fontFace}`), document.fonts.load(`600 21px ${bodyFace}`)]),
    new Promise((r) => setTimeout(r, 1500)),
  ]).catch(() => {});
}

/** A scene lit like the shop: room reflections, a warm lamp, a cool rim and a lamp that follows the pointer. */
export function litScene(r: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  pm.dispose();
  const key = new THREE.DirectionalLight(0xffd8b0, 1.6);
  key.position.set(-4, 5, 6);
  const rimL = new THREE.DirectionalLight(0xb9c8ff, 0.5);
  rimL.position.set(5, -2, 3);
  const lamp = new THREE.PointLight(0xfff0dc, 16, 0, 1.6);
  lamp.position.set(0, 0, 4);
  scene.add(key, rimL, lamp);
  return { scene, lamp };
}

/**
 * Adaptive resolution: watches the real frame time while a renderer is drawing and steps
 * the pixel ratio down when frames run long (slow phones, busy GPUs), then back up when
 * there is plenty of headroom. Returns tick(rawDtSeconds); onChange(q) gets a 0.65..1 factor.
 */
export function qualityGovernor(onChange: (q: number) => void) {
  const levels = [1, 0.8, 0.65];
  let lvl = 0, avg = 1 / 60, slow = 0, fast = 0, cool = 0;
  return (dt: number) => {
    if (dt > 0.25) return; // a stall (tab switch, curtain), not a trend
    avg += (dt - avg) * 0.08;
    cool -= dt;
    slow = avg > 0.028 ? slow + 1 : 0;
    fast = avg < 0.0185 ? fast + 1 : 0;
    if (slow > 40 && lvl < levels.length - 1) { lvl++; slow = 0; cool = 6; onChange(levels[lvl]); }
    else if (fast > 360 && cool <= 0 && lvl > 0) { lvl--; fast = 0; cool = 6; onChange(levels[lvl]); }
  };
}

export function makeRenderer(cls: string, lowPower: boolean) {
  const r = new THREE.WebGLRenderer({ antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NeutralToneMapping;
  r.toneMappingExposure = 1;
  r.setClearColor(0x000000, 0);
  r.domElement.className = cls;
  r.domElement.setAttribute('aria-hidden', 'true');
  return r;
}

export interface Record3D { g: THREE.Group; disc?: THREE.Object3D; hit?: THREE.Object3D[] }

/** Builds records that share geometry and materials. */
export function makeKit(aniso: number) {
  /* shared geometry and materials */
  const cdG = discGeometries(0.125, 0.04);
  const vinylG = discGeometries(0.024, 0.016);

  // CD data side: silver, rainbow film over the data area, grooves stretch the highlight
  const N5 = px(512), N2 = px(256), N10 = px(1024);
  const [cdC, cdX] = canvas(N5);
  cdX.fillStyle = '#c9cbd0'; cdX.fillRect(0, 0, N5, N5);
  ring(cdX, N5, 0.125, 0.29, '#9fa3a8');
  ring(cdX, N5, 0.29, 0.38, '#e4e6ea');
  ring(cdX, N5, 0.975, 1, '#e8e9ec');
  const cdMap = colorTex(cdC); cdMap.anisotropy = aniso;
  const [irC, irX] = canvas(N2);
  irX.fillStyle = '#000'; irX.fillRect(0, 0, N2, N2);
  for (let r = 0.39; r < 0.975; r += 0.006) ring(irX, N2, r, r + 0.006, `rgb(255,${Math.round(80 + 175 * ((r - 0.39) / 0.59) ** 0.8)},0)`);
  const irMap = new THREE.CanvasTexture(irC);
  const cdDataMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, map: cdMap, metalness: 1, roughness: 0.16,
    iridescence: 1, iridescenceIOR: 1.85, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 820, iridescenceMap: irMap, iridescenceThicknessMap: irMap,
    anisotropy: 0.85, anisotropyMap: grooveDirections(N2, 0.38, 0.975),
  });
  const cdRimMat = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 0.6, roughness: 0.3 });

  // vinyl: near-black lacquer, fine grooves, matte paper label
  const [vC, vX] = canvas(N10);
  vX.fillStyle = '#0c0b0e'; vX.fillRect(0, 0, N10, N10);
  for (let r = 0.36; r < 0.97; r += 0.0035) ring(vX, N10, r, r + 0.0018, Math.random() > 0.5 ? '#141317' : '#0f0e11');
  for (const g of [0.47, 0.58, 0.68, 0.79, 0.88]) ring(vX, N10, g, g + 0.012, '#1b1a1f');
  ring(vX, N10, 0.97, 1, '#121115');
  const vRough = (() => {
    const [c, x] = canvas(N2);
    x.fillStyle = 'rgb(0,90,0)'; x.fillRect(0, 0, N2, N2); // roughness is the green channel
    ring(x, N2, 0, 0.345, 'rgb(0,220,0)');
    return new THREE.CanvasTexture(c);
  })();
  const vGrooves = grooveDirections(N2, 0.35, 0.99);
  const vinylRimMat = new THREE.MeshStandardMaterial({ color: 0x0d0c10, roughness: 0.4 });

  const labelMats = new Map<string, THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial>();
  const vinylMat = (a: Album) => {
    const key = `v-${a.slug}`;
    if (!labelMats.has(key)) {
      const [c, x] = canvas(N10);
      x.drawImage(vC, 0, 0);
      labelPrint(x, N10, a, 0.34, 0.024, true);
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
      const [c, x] = canvas(N5);
      x.fillStyle = '#c9cbd0'; x.fillRect(0, 0, N5, N5);
      ring(x, N5, 0.125, 0.29, '#b0b3b8');
      labelPrint(x, N5, a, 0.975, 0.29, false);
      ring(x, N5, 0.29, 0.31, '#e4e6ea');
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

  const build = (kind: Kind, slug: string): Record3D => {
    const a = albumBy(slug);
    if (kind === 'case') return jewelCase(a);
    return { g: kind === 'cd' ? cd(a) : vinyl(a) };
  };
  return { build };
}

const yieldTask = () => new Promise<void>((r) => setTimeout(r, 0));
const TEX_SLOTS = ['map', 'roughnessMap', 'anisotropyMap', 'iridescenceMap', 'iridescenceThicknessMap'] as const;

/**
 * Compiles every shader and uploads every texture before the first visible
 * frame, so no frame (the intro, a scroll) stalls on them later. Shaders
 * compile in parallel off the main thread where the browser allows it
 * (KHR_parallel_shader_compile); textures go up one per task.
 * Objects must be visible while compiling: three.js skips hidden ones.
 * Leaves the canvas at 64 px: callers size it afterwards.
 */
export async function warmGPU(r: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, roots: THREE.Object3D[]) {
  await coversLoaded();
  const was = roots.map((o) => o.visible);
  roots.forEach((o) => (o.visible = true));
  try { await r.compileAsync(scene, camera); } catch { /* falls back to compiling on first draw */ }
  const texs = new Set<THREE.Texture>();
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (!m) return;
    for (const k of TEX_SLOTS) { const t = (m as unknown as Record<string, THREE.Texture | null>)[k]; if (t) texs.add(t); }
  });
  for (const t of texs) { r.initTexture(t); await yieldTask(); }
  // one real draw, while the canvas is not on the page yet: drivers finish
  // linking shaders and laying out textures on first use, not on compile
  r.setSize(64, 64, false);
  r.render(scene, camera);
  roots.forEach((o, i) => (o.visible = was[i]));
}
