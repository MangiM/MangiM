# seswa.ai

The Seswa AI Labs website. Plain static HTML and CSS: no build step, no dependencies.

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Files

- `index.html`: the one-page site
- `styles.css`: all styles, self-hosted fonts in `assets/fonts`
- `404.html`, `favicon.svg`, `robots.txt`, `sitemap.xml`
- `assets/og.png`: link-preview image (1200×630)

## Before launch

- Add `assets/collaboration.webp`, the hero photo. Until it exists the hero shows a drawn landscape.
- Create the `hello@seswa.ai` mailbox the contact links point to.
- Deploy to any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages) and point seswa.ai at it.
