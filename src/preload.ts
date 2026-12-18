/*
 * The welcome screen is a stall. Nothing below it is allowed to reach 100% until
 * everything the page will ever need has been loaded and processed, so that the
 * first scroll through every section is as smooth as the fourth:
 *
 *   fonts, sounds, every photo on the page (decoded), the detail pages' photos,
 *   the 3D hero (shaders compiled, textures uploaded), the floating records,
 *   and finally one silent scroll through the whole page behind the curtain, so
 *   layout, paint, decode and compositing have all happened once.
 *
 * Progress is the weighted share of all of that, never a timer.
 */
import { ScrollTrigger, lenis, warmPass, env } from './core';

export type Stage = 'fonts' | 'sound' | 'photos' | 'pages' | 'hero' | 'floaters' | 'pass';
const WEIGHT: Record<Stage, number> = { fonts: 4, sound: 2, photos: 38, pages: 20, hero: 12, floaters: 10, pass: 14 };

export function progress(onChange: (p: number) => void) {
  const frac: Record<Stage, number> = { fonts: 0, sound: 0, photos: 0, pages: 0, hero: 0, floaters: 0, pass: 0 };
  const sum = Object.values(WEIGHT).reduce((a, b) => a + b, 0);
  const set = (k: Stage, v: number) => {
    frac[k] = Math.max(frac[k], Math.min(1, v));
    onChange((Object.keys(WEIGHT) as Stage[]).reduce((a, s) => a + WEIGHT[s] * frac[s], 0) / sum);
  };
  return { set, done: (k: Stage) => set(k, 1) };
}

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
export const frames = async (n: number) => { for (let i = 0; i < n; i++) await frame(); };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const setScroll = (y: number) => {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else scrollTo(0, y);
};

/**
 * One silent scroll from top to bottom and back, a bit under a screen per step, with a few frames
 * at each stop so the page is laid out, painted and decoded there. Entrance reveals (those that
 * play once) are parked meanwhile, so the visitor still sees them play on the first real scroll.
 */
export async function warmScroll(onFrac: (f: number) => void) {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (max < 10) return;
  const parked = ScrollTrigger.getAll().filter((st) => st.vars.once);
  parked.forEach((st) => st.disable(false));
  warmPass.on = true;
  const step = innerHeight * 0.75;
  const stops: number[] = [];
  for (let y = step; y < max; y += step) stops.push(y);
  stops.push(max);
  try {
    for (let i = 0; i < stops.length; i++) {
      setScroll(stops[i]);
      ScrollTrigger.update();
      await frames(env.lowPower ? 3 : 2);
      onFrac((i + 1) / (stops.length + 1));
    }
    setScroll(0);
    ScrollTrigger.update();
    await frames(2);
    await wait(750); // scrubbed tweens (hero, parallax) settle back to their start
  } finally {
    parked.forEach((st) => st.enable(false, false));
    warmPass.on = false;
    ScrollTrigger.refresh();
    onFrac(1);
  }
}
