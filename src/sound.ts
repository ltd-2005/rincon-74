/* Acoustic interface sounds, synthesised with WebAudio (no audio files).
   Nylon-string plucks (Karplus-Strong) for hover, wooden taps and a soft disc click for presses.
   Entering a section (scroll into view) plays a soft guitar phrase, opening or closing a detail page a
   paper sweep and a chord. The AudioContext is only created after the first user gesture, hover sounds are mouse-only and
   rate limited, and the choice to mute is remembered. */
import { env } from './core';

const KEY = 'rincon74-sound';
const HOVER = '.btn, .icon-btn, .nav-links a, .brand, .chip, .add, .case, .pill, .menu nav a, [data-open], .footer a';
const ICON_ON = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M155.5 24.8a8 8 0 0 0-8.4.9L77.3 80H32a16 16 0 0 0-16 16v64a16 16 0 0 0 16 16h45.3l69.8 54.3A8 8 0 0 0 160 224V32a8 8 0 0 0-4.5-7.2ZM144 207.6 85.9 162.4a8 8 0 0 0-4.9-1.7H32V96h49a8 8 0 0 0 4.9-1.7L144 48.4Zm58.3-117.9a8 8 0 0 1 11.3-.3 56 56 0 0 1 0 77.2 8 8 0 1 1-11.8-10.8 40 40 0 0 0 0-55.6 8 8 0 0 1 .5-10.5Z"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M155.5 24.8a8 8 0 0 0-8.4.9L77.3 80H32a16 16 0 0 0-16 16v64a16 16 0 0 0 16 16h45.3l69.8 54.3A8 8 0 0 0 160 224V32a8 8 0 0 0-4.5-7.2ZM144 207.6 85.9 162.4a8 8 0 0 0-4.9-1.7H32V96h49a8 8 0 0 0 4.9-1.7L144 48.4Zm69.7-81.3 18.4-18.3a8 8 0 0 0-11.4-11.4L202.3 115l-18.3-18.4a8 8 0 0 0-11.4 11.4l18.4 18.3-18.4 18.3a8 8 0 0 0 11.4 11.4l18.3-18.4 18.4 18.4a8 8 0 0 0 11.4-11.4Z"/></svg>';

let on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage blocked */ }

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
const SR = 44100; // buffers are made without a context, so they can be ready before the first click; the context resamples
let noiseBuf: AudioBuffer | null = null;
const plucks = new Map<number, AudioBuffer>();
const makeBuf = (n: number) => new AudioBuffer({ numberOfChannels: 1, length: n, sampleRate: SR });
function noiseBuffer() {
  if (noiseBuf) return noiseBuf;
  noiseBuf = makeBuf(Math.floor(SR * 0.12));
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

function boot() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC({ latencyHint: 'interactive' });
  const comp = ctx.createDynamicsCompressor();
  out = ctx.createGain();
  out.gain.value = 0.55;
  out.connect(comp).connect(ctx.destination);
}

/** Karplus-Strong string, a low-passed noise burst circulating in a delay line; built once per pitch. */
function pluckBuf(freq: number) {
  let b = plucks.get(freq);
  if (b) return b;
  const sr = SR, n = Math.floor(sr * 0.9);
  b = makeBuf(n);
  const d = b.getChannelData(0), len = Math.max(2, Math.round(sr / freq));
  const line = new Float32Array(len);
  let seed = Math.round(freq * 97);
  for (let i = 0; i < len; i++) { seed = (seed * 16807) % 2147483647; line[i] = (seed / 1073741823) - 1; }
  for (let i = 1; i < len; i++) line[i] = line[i] * 0.5 + line[i - 1] * 0.5; // soften the pick
  for (let i = 0, p = 0; i < n; i++) {
    const nx = (p + 1) % len;
    d[i] = line[p];
    line[p] = (line[p] + line[nx]) * 0.5 * 0.9965;
    p = nx;
    d[i] *= Math.min(1, i / 60) * Math.exp(-i / (sr * 0.38)); // no click at the start, nylon decay
  }
  plucks.set(freq, b);
  return b;
}

/** Synthesises every note and the noise burst up front (one per task), so the first hover or section entry costs nothing. */
export async function warmSound(onTick?: () => void) {
  if (typeof AudioBuffer === 'undefined') return;
  const notes = [...new Set([...PHRASES.flat(), ...SCALE, 110, 196, 261.63, 293.66, 329.63, 392, 493.88, 587.33])];
  noiseBuffer();
  for (const f of notes) { pluckBuf(f); onTick?.(); await new Promise<void>((r) => setTimeout(r, 0)); }
}

function pluck(freq: number, vol: number, when = 0) {
  if (!ctx || !out) return;
  const t = ctx.currentTime + when;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = pluckBuf(freq);
  g.gain.value = vol;
  s.connect(g).connect(out);
  s.start(t);
}

/** Wooden tap: a short band-passed noise knock over a low sine body. */
function tap(vol: number, pitch = 220, when = 0) {
  if (!ctx || !out) return;
  const t = ctx.currentTime + when;
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noiseBuffer();
  f.type = 'bandpass'; f.frequency.value = pitch * 5; f.Q.value = 1.4;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  n.connect(f).connect(g).connect(out);
  n.start(t, 0, 0.08);
  const o = ctx.createOscillator(), og = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(pitch, t); o.frequency.exponentialRampToValueAtTime(pitch * 0.62, t + 0.09);
  og.gain.setValueAtTime(vol * 1.5, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  o.connect(og).connect(out);
  o.start(t); o.stop(t + 0.13);
}

/** Jewel case snap: two tiny plastic-on-wood ticks, then a soft low string. */
function snap(vol: number) {
  if (!ctx || !out) return;
  const t = ctx.currentTime;
  for (const [dt, fq] of [[0, 3200], [0.05, 2400]] as const) {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuffer();
    f.type = 'highpass'; f.frequency.value = fq;
    g.gain.setValueAtTime(vol * 0.5, t + dt); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.025);
    n.connect(f).connect(g).connect(out);
    n.start(t + dt, 0, 0.03);
  }
  pluck(110, vol * 1.4, 0.03);
}

/** Paper / vinyl sleeve sweep: band-passed noise whose centre glides, for page turns. */
function sweep(vol: number, up: boolean, dur = 0.32) {
  if (!ctx || !out) return;
  const t = ctx.currentTime;
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noiseBuffer(); n.loop = true;
  f.type = 'bandpass'; f.Q.value = 0.8;
  f.frequency.setValueAtTime(up ? 700 : 2600, t);
  f.frequency.exponentialRampToValueAtTime(up ? 2600 : 600, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f).connect(g).connect(out);
  n.start(t); n.stop(t + dur + 0.02);
}

// Section phrases (A minor pentatonic), one per section so the page has a quiet melody as you scroll
const PHRASES: number[][] = [
  [220, 329.63, 440], [261.63, 392, 523.25], [293.66, 440, 587.33], [196, 293.66, 392],
  [329.63, 440, 523.25], [220, 261.63, 392],
];
let phrase = 0;
function enter(id: string) {
  const arp = PHRASES[(id ? [...id].reduce((a, c) => a + c.charCodeAt(0), 0) : phrase++) % PHRASES.length];
  arp.forEach((f, i) => pluck(f, 0.075 - i * 0.012, i * 0.075));
  tap(0.1, 180, 0.01);
}
const pageOpen = () => { sweep(0.16, true); pluck(196, 0.14, 0.12); pluck(293.66, 0.12, 0.2); pluck(392, 0.1, 0.28); };
const pageClose = () => { sweep(0.12, false, 0.28); pluck(392, 0.1, 0.02); pluck(261.63, 0.12, 0.1); tap(0.14, 200, 0.2); };

// A minor pentatonic, one octave of nylon-string notes
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
let last = -1;
const note = () => { let i: number; do { i = Math.floor(Math.random() * SCALE.length); } while (i === last); last = i; return SCALE[i]; };

const hover = () => pluck(note(), 0.11);
const press = (el: Element) => {
  if (el.closest('.case')) return snap(0.5);
  if (el.closest('.add')) { pluck(329.63, 0.2); pluck(493.88, 0.18, 0.07); return tap(0.25, 260); }
  if (el.closest('.chip')) return tap(0.3, 300);
  if (el.closest('#sound')) { pluck(392, 0.2); return pluck(587.33, 0.16, 0.08); }
  if (el.closest('.btn')) { tap(0.35, 200); return pluck(196, 0.22, 0.02); }
  tap(0.32, 240);
};

function paint(btn: Element | null) {
  const b = btn ?? document.getElementById('sound');
  if (!b) return;
  b.innerHTML = on ? ICON_ON : ICON_OFF;
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'Mute site sounds' : 'Unmute site sounds');
}

export function initSound() {
  paint(null);
  const unlock = () => boot();
  addEventListener('pointerdown', unlock, { passive: true, capture: true });
  addEventListener('keydown', unlock, { passive: true, capture: true });

  let lastHover = 0;
  document.addEventListener('pointerover', (e) => {
    if (!on || !ctx || e.pointerType !== 'mouse' || env.reduced) return;
    const el = (e.target as Element | null)?.closest?.(HOVER);
    if (!el || el === (e.relatedTarget as Element | null)?.closest?.(HOVER)) return;
    const now = performance.now();
    if (now - lastHover < 110) return;
    lastHover = now;
    hover();
  }, { passive: true });

  // Section entry: one observer, no scroll handler. Quiet while jumping fast, once per visit to a section.
  let lastEnter = 0, pageOn = false;
  const seen = new Set<Element>();
  const io = new IntersectionObserver((list) => {
    for (const en of list) {
      if (!en.isIntersecting) { seen.delete(en.target); continue; }
      if (seen.has(en.target)) continue;
      seen.add(en.target);
      const now = performance.now();
      if (!on || !ctx || env.reduced || pageOn || document.hidden || now - lastEnter < 1400) continue;
      lastEnter = now;
      enter((en.target as HTMLElement).id);
    }
  }, { threshold: 0.35 });
  document.querySelectorAll('main section.sec, main section.band, section.sec').forEach((el) => io.observe(el));

  // Detail pages open and close via the hash route
  const isPage = () => /^#\/./.test(location.hash);
  pageOn = isPage();
  addEventListener('hashchange', () => {
    const now = isPage();
    if (now === pageOn) { return; }
    pageOn = now;
    if (!on || !ctx || env.reduced) return;
    now ? pageOpen() : pageClose();
  });

  document.addEventListener('click', (e) => {
    const t = e.target as Element | null;
    const sw = t?.closest?.('#sound');
    if (sw) {
      on = !on;
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ }
      boot();
      paint(sw);
      if (on) press(sw);
      return;
    }
    if (!on || !ctx || !t?.closest?.('a, button, .case, [data-open], [role="button"]')) return;
    press(t);
  }, { passive: true });
}
