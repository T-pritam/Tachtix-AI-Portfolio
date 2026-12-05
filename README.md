# Tachtix AI — Portfolio

Single-page portfolio for Tachtix AI. Built with Vite and Three.js (the hero scene, loaded after first paint). No other runtime libraries.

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
- `src/main.js` — rendering, navigation and the case-study reveal
- `src/hero3d.js` — the Three.js ring of product screens in the hero
- `public/work/` — project screenshots (WebP, `<project>-web` 1280px wide, `<project>-phone` 600px wide)
