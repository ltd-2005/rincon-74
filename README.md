# Rincón 74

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

Every photo slot is a single-colour block at its final shape until a file with its key appears in `public/img/`. The prompts for all 70 images, the 40 site photos (1-40) and the 30 album covers (41-70), are in one file, [`docs/image-prompts.md`](docs/image-prompts.md), written by `python3 scripts/write-prompts.py`.

- Name files with their prompt number first, for example `1-shop-interior-at-dusk.jpg`. The number is ignored, so `shop-interior-at-dusk.jpg` also works.
- Album covers are `cover-<album key>.jpg` (for example `41-cover-luz-de-carburo.jpg`), square, at least 1200 px.
- Rebuild (or restart `npm run dev`) after adding files.
- Add `?keys` to the address to see every slot's key printed on the page.

## Where things live

- `src/data.ts`: every piece of copy: shop details, collections, albums, services, sessions, people, magazine stories.
- `src/render.ts`: the main page markup. `src/sheet.ts`: the detail pages and router.
- `src/home.ts`: main page motion. `src/core.ts`: shared motion helpers. `src/styles.css`: tokens and all styles.

The shop bag and the forms are for show: they respond, validate and confirm, but nothing is sent or charged.
