# Tachtix — Portfolio

Single-page portfolio for Tachtix. Built with Vite and Three.js (the hero and stat scenes, loaded after first paint). No other runtime libraries.

The look follows the Tachtix brand kit v1.0: Paper/Ink/Terracotta palette, General Sans (self-hosted in `public/fonts/`), the logo files in `public/brand/`, a 4 px grid and a flat style.

> Demo build: the contact address is a placeholder, and some screens contain sample data.

## Run

```bash
npm install
npm run dev      # local development
npm run build    # static site in dist/
npm run preview  # serve the production build
```

## Edit content

All copy — projects, services, process, tools and contact details — lives in `src/data.js`. Each project follows the same template (see the comment at the top of that file).

- `index.html` — page structure
- `src/style.css` — design tokens and styles
- `src/main.js` — rendering, navigation and the layout switcher
- `src/hero3d.js` — the Three.js ring of product screens in the hero
- `src/stats/` — the numbers band: each number is built from tiles (`build.js`, shared helpers in `tiles.js`)
- `src/work.js` — the projects section in five layouts (rows, grid, stack, index, rail). Open the site with `?layout=grid` (or any of them) to get a switcher; `DEFAULT_LAYOUT` in `src/main.js` sets what visitors see
- `public/work/` — project screenshots (WebP, `<project>-web` 1280px wide, `<project>-phone` 600px wide)
