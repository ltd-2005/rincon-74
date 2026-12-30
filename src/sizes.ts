/** Shared `sizes` strings, also used by vite.config.ts for the hero preload. */
// Full-screen 16:9 hero inside a 120% box (it drifts and zooms): on tall screens the height decides.
export const HERO_SIZES = '(max-aspect-ratio: 16/9) 214vh, 120vw';
// Detail page header: 78% of the screen tall, 120% box, 3:2 or 16:9 photo.
export const SHEET_SIZES = '(max-aspect-ratio: 7/6) 140vh, 120vw';
// Second picture on a house page (left half of a split) and pictures inside stories.
export const SPLIT_SIZES = '(max-width: 767px) 120vw, 60vw';
export const FIGURE_SIZES = '(max-width: 767px) 120vw, 84vw';
export const STORY_SIZES = '120vw';

/**
 * Photos are fetched for at most 2x pixel density: on 3x phones the extra
 * pixels cost a lot of download for a difference nobody can see. Scales every
 * length in a sizes string by min(dpr, 2) / dpr.
 */
export const DENSITY = typeof devicePixelRatio === 'number' ? Math.min(devicePixelRatio, 1.5) / Math.max(devicePixelRatio, 1) : 1;
const scale = (len: string) => len.replace(/(\d+(?:\.\d+)?)(vw|vh|px)/g, (_m, n, u) => `${Math.ceil(+n * DENSITY)}${u}`);
// only the lengths, never the media conditions in brackets
export const capSizes = (s: string) => (DENSITY === 1 ? s : s.split(',').map((part) => {
  const i = part.lastIndexOf(')') + 1;
  return part.slice(0, i) + scale(part.slice(i));
}).join(','));
