declare module 'virtual:images' {
  /** src: JPG fallback (or a plain file); base + w: AVIF/WebP at each width ("img/1-slug-640.avif"). */
  export interface ImgEntry { src: string; base?: string; w?: number[]; ratio?: string; lq?: string }
  const map: Record<string, ImgEntry>;
  export default map;
}
