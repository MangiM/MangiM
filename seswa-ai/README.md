# seswa.ai

The Seswa AI Labs website. Plain static HTML, CSS and one small script: no build step, no dependencies.

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Files

- `index.html`: the one-page site
- `styles.css`: all styles, self-hosted fonts in `assets/fonts`
- `site.js`: motion layer (neural-network hero canvas, text decode, scroll reveals and scroll-linked effects, magnetic buttons, 3D photo tilt, cursor spotlights). The page reads fully without it, and motion switches off for visitors who set reduced motion.
- `404.html`, `favicon.svg`, `robots.txt`, `sitemap.xml`
- `assets/og.png`: link-preview image (1200×630)
- `assets/collaboration*.webp`: hero photo (AI-generated in Figma, recreating the ChatGPT prototype's image)

## Before launch

- Create the `hello@seswa.ai` mailbox the contact links point to.
- Deploy to any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages) and point seswa.ai at it.
