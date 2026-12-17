# Albania EU Integration (web)

Angular 22 PWA that shows what Albania's EU-accession laws make possible. No backend: the data is static JSON from `../data`, copied into `public/data` by `scripts/sync-data.mjs` before every serve and build.

```bash
pnpm install
pnpm start                      # http://localhost:4200 (add --host 0.0.0.0 to open it from a phone)
pnpm ng test --watch=false      # unit tests (filters, dates, dictionaries)
pnpm exec playwright test       # e2e at 390x844 and 1440x900 (dev server on 4320)
node scripts/shots.mjs          # screenshots of every page, light and dark, phone and desktop
pnpm icons                      # PNG icons from public/icon.svg and icon-maskable.svg
```

- Languages: Albanian first, English second (`src/app/core/i18n`, a spec fails on a missing key). Albanian month names are written by hand because browsers often ship without Albanian date data.
- Filters live in the URL (`?q=&per=&status=&fusha=&grupi=`), so a filtered view can be bookmarked.
- Saved changes, theme and language stay in `localStorage` on this device.
- Offline: after the first visit the app and the data work without a connection (Angular service worker, production builds only).

## Install on your phone

iPhone: open the site in Safari, tap Share, then "Add to Home Screen". Android: Chrome menu, then "Install app".

## Deploy

Netlify, from the repo root `netlify.toml` (base `web`, tests run in the build). Every push to `main` deploys https://albania-eu-integration.netlify.app.
