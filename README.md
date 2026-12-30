# Recipe App

A mobile-first, installable, local-first recipe organiser. The deployed app is plain static HTML, CSS and JavaScript. No account, backend, npm dependency, AI API key or paid database is required.

## Run locally

Requires Node.js 18+ (only to run the optional dev server and tests).

```sh
npm run dev
# Open http://localhost:8000 in your browser
npm test
```

You do not need to run npm install. Alternatively, use any static file server pointed at dist/, such as Python's http.server.

## Files

| Path | Purpose |
| --- | --- |
| dist/index.html | App shell and PWA metadata |
| dist/styles.css | Responsive UI and mobile layout |
| dist/app.js | Application UI, IndexedDB persistence, imports, photos, backups, and navigation |
| dist/core.mjs | Recipe validation, AI import schema, filtering, ingredient matching, and quantity scaling |
| dist/sw.js | Service worker and offline caching |
| dist/manifest.webmanifest | Installable PWA configuration |
| dist/icon-192.png, dist/icon-512.png | App icons |
| tests/core.test.mjs | Unit tests for core logic |
| scripts/serve.mjs | Optional local Node static development server |

## Git

Create an empty repository in your own account, then:

```sh
git init
git add .
git commit -m "Initial Recipe App"
git branch -M main
git remote add origin <YOUR_REPOSITORY_URL>
git push -u origin main
```

## Hosting

Deploy the contents of dist/ on an HTTPS static host. No build step is needed. For example, in Cloudflare Pages or Vercel, connect your repository and configure dist as the output directory with no framework or build command. Relative URLs also make the app suitable for a subpath on GitHub Pages. Follow your host's publishing setup.

To install on an iPhone, open the URL in Safari, use Share -> Add to Home Screen, and open the new icon before creating your recipe library. Service workers require HTTPS (or localhost in development).

### Data and privacy

Each browser installation maintains its own IndexedDB recipe collection, photos, pantry, and shopping list. There is no remote recipe database. Backups are JSON files exported by the app; merge-restore is supported. Changing the hosting origin or moving to a new device will not automatically move existing recipes. Export first and restore on the new installation.

AI scanning is intentionally external: the app provides a recipe extraction prompt for ChatGPT or another capable multimodal chatbot. Supply a photo to the chatbot, copy the returned JSON, paste it into Import from AI, verify and save. The app has no AI API integration and does not send personal recipe data anywhere.

### Limits

- Ingredient matching is approximate and does not verify quantities.
- Dietary tags are saved labels, not validated nutritional or allergen guarantees.
- Scaling only adjusts straightforward leading ingredient quantities; cooking times, ranges and ambiguous quantities require manual review.
- Browser storage may be lost when device/browser data is cleared. Export backups regularly.
- Browser-based QA tested the main import, save, match and shopping workflow and persistence after reload; physical iPhone installation and offline mode should be verified on an actual phone.

The source code in dist/ and the original core tests were copied from the published first version. This portable export adds only the local dev-server helper, package manifest, Git ignore file, and documentation; it omits the original host-specific project identity and Git metadata.

## Updating

If modifying cached application files, bump the CACHE version in dist/sw.js before deploying so existing installations can refresh their offline assets. Always back up the data and test changes before sharing the new URL.
