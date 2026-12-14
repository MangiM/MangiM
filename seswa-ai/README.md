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
- `assets/og.jpg`: link-preview image (1200×630)
- `assets/collaboration*.webp`: hero photo (the original image from the ChatGPT prototype)

## Deploying

Changes go live automatically. `.github/workflows/deploy-seswa.yml` uploads this folder to the DirectAdmin hosting over FTPS whenever a change to `seswa-ai/` is merged into `main`. Only changed files are sent; the action keeps a small `.ftp-deploy-sync-state.json` on the server to track what's there.

It needs these repository secrets (Settings → Secrets and variables → Actions):

- `FTP_SERVER`: the FTP host shown in DirectAdmin's FTP Management
- `FTP_USERNAME`: a dedicated FTP account limited to `domains/seswa.ai/public_html`
- `FTP_PASSWORD`: that account's password

Optional repository variable `FTP_SERVER_DIR` (default `./`): set it to `domains/seswa.ai/public_html/` only if the FTP account opens at the hosting account's home folder rather than in `public_html`.

To redeploy without a change, run the workflow from the Actions tab.
