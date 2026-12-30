# Rincón 74

**Live site: https://ltd-2005.github.io/rincon-74/**

Website for Rincón 74, a fictional compact disc shop on Carrer del Roser in Poble-sec, Barcelona. One long page, with detail pages that open over it for each collection, album, service and magazine story.

## Run it

```bash
npm install
npm run dev      # local preview
npm run build    # static site in dist/
```

Built with Vite, TypeScript, GSAP (ScrollTrigger, SplitText, Flip) and Lenis. No framework. Detail pages use hash addresses (`#/disco/midnight-expressway`), so the site works on GitHub Pages with no server setup.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds on every push to `main` and publishes `dist/`. In the repository go to Settings, Pages, and set Source to "GitHub Actions" once.

## Adding photos

Every photo slot is a single-colour block at its final shape until its image exists. The prompts for all 50 images, the 30 site photos (1-30) and the 20 album covers (31-50), are in one file, [`docs/image-prompts.md`](docs/image-prompts.md), written by `python3 scripts/write-prompts.py`.

The photos in `public/img/` are built from the generator originals (kept outside the repo, in the project's `rincon.zip`) by:

```bash
python3 scripts/make-images.py <folder with originals>        # all of them
python3 scripts/make-images.py <folder with originals> 4 31   # just these numbers
```

It removes the Gemini sparkle from the bottom-right corner by reversing its overlay (nothing is cropped, so every ratio stays exact), crops the old cover that came back as a mock-up (59 in the first set), and writes AVIF and WebP at 3-4 widths with the quality picked per image (lowest that keeps SSIM >= 0.965), a JPG fallback and a tiny blurred preview. It lists everything in `src/images.gen.json`, which the site reads to build `<picture>` tags. Needs Pillow 11.3+ and numpy.

3D records: the hero's records start loading with the HTML (`modulepreload`) and get every shader and texture onto the GPU while the loader counts (`warmGPU()` in `src/records3d.ts`); the curtain lifts once fonts, the hero photo and the records are ready, or after 2.6 s at most. The records around the rest of the page warm up the same way, after the intro. Cover photos are decoded before they replace the placeholder covers.

Loading: the hero is preloaded from the HTML, with the two Latin font files; photos within two screens load and decode at once; after the page loads, the rest follow nearest first, then the detail-page photos in the exact file each page will pick (`src/ahead.ts`). Each slot fetches the width it is shown at, for at most 2x pixel density.

A plain file named after its slot (`3-open-jewel-case-on-counter.jpg`) still works for quick swaps. Add `?keys` to the address to see every slot's key printed on the page.

## Where things live

- `src/data.ts`: every piece of copy: shop details, collections, albums, services, sessions, people, magazine stories.
- `src/render.ts`: the main page markup. `src/sheet.ts`: the detail pages and router.
- `src/home.ts`: main page motion. `src/core.ts`: shared motion helpers. `src/styles.css`: tokens and all styles.

The shop bag and the forms are for show: they respond, validate and confirm, but nothing is sent or charged.
