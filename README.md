# Albania EU Integration

[![CI](https://github.com/eneajaho/albania-eu-integration/actions/workflows/ci.yml/badge.svg)](https://github.com/eneajaho/albania-eu-integration/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**What Albania's EU-accession laws make possible for you, now and soon.**

Live: https://albania-eu-integration.netlify.app

> **Shqip:** Albania EU Integration tregon çfarë mundësojnë ligjet që Shqipëria miraton për anëtarësimin në BE: çfarë mund të bësh sot, çfarë vjen së shpejti dhe çfarë është ende në Kuvend. Filtro sipas kujt i shërben (qytetarë, biznese, studentë, fermerë…), shiko kapitujt e negociatave dhe ndiq çfarë ndryshoi çdo javë.

![Explore page on desktop](docs/screenshots/explore-desktop.png)

<p>
  <img src="docs/screenshots/timeline-phone.png" alt="Timeline on a phone" width="260">
  <img src="docs/screenshots/cluster-phone.png" alt="A negotiation cluster on a phone" width="260">
</p>

## What it does

Albania is negotiating EU membership and is passing a large number of laws to align with EU rules. Each law changes something concrete: a payment that now arrives in seconds, a right to see the data a company holds on you, a cheaper way to register a business. Albania EU Integration turns those laws into plain-language entries.

- **Explore** (Zbulo): about 200 changes. Filter them by who benefits, status (in force, adopted, in Parliament, draft), area and negotiation cluster, or search them. Filters live in the URL, so any view can be shared.
- **Chapters** (Kapitujt): all 33 negotiation chapters and the 6 clusters, which chapters are provisionally closed, and the laws behind each one.
- **Time** (Koha): a month-by-month slider showing when laws were filed, adopted or came into force, plus a second view of every data update to the app (what was added, changed or removed, and when).
- **Deadlines** (Afatet): dates coming up soon.
- **Saved** (Ruajtur): bookmarks, kept on your device only.
- Albanian first, English second. Light and dark themes. Works offline after the first visit and can be installed on a phone.

Only adopted laws and laws in progress are included. There are no forecasts about the membership date.

## Not legal advice

Albania EU Integration is an independent, non-official summary. Entries simplify the law and can be wrong or out of date. Every entry links to its sources (Official Gazette, Parliament, the government, the EU). Check them before you rely on anything. Each entry also carries a confidence level:

- **high**: law number and date confirmed in an official or EU source (for example the Official Gazette, qbz.gov.al);
- **medium**: confirmed by reliable secondary sources, official text not reached;
- **low**: a single source or an unclear status.

Found a mistake? [Open a data correction](https://github.com/eneajaho/albania-eu-integration/issues/new/choose).

## How the data is built

There is no backend. The app reads four static JSON files in [`data/`](data):

| File | Content |
|---|---|
| `changes.json` | every change: title and summary in both languages, what it enables, who benefits, status, law number and dates, chapters, sources, confidence |
| `timeline.json` | accession milestones (clusters opened, chapters closed, conferences) |
| `progress.json` | where things stand: chapters closed, next event, Growth Plan funds |
| `history.json` | every data update to the app, used by the Time page and the "New" badges |

These files are generated. Do not edit them by hand.

```
research/clusters/*.md      research notes per cluster, with sources
research/data/cluster-N.json  structured entries per cluster
research/data/timeline.json   milestones
research/data/corrections.json  fact-check fixes, applied on top
            │
            ▼  python3 scripts/merge.py
data/*.json  ──►  web/public/data (copied before every build)
```

The field rules are in [`research/SCHEMA.md`](research/SCHEMA.md). The original research summary (in Albanian) is in [`RESEARCH.md`](RESEARCH.md).

### Weekly update

Once a week, [`scripts/weekly_check.py`](scripts/weekly_check.py) asks the Official Gazette API and the Parliament API for new acts, and writes a report to `research/weekly/`. A reviewer (a person, or an agent following [`research/weekly/AGENT.md`](research/weekly/AGENT.md)) turns the relevant finds into a proposals file in `research/data/proposals/`. Nothing is applied until a maintainer approves it:

```bash
python3 scripts/weekly_check.py                                  # report of new acts
python3 scripts/apply_proposals.py research/data/proposals/<date>.json   # after approval
```

`apply_proposals.py` merges the data and records the update in `data/history.json` through [`scripts/history.py`](scripts/history.py).

## Project structure

```
data/            generated JSON the app reads
research/        research notes, structured entries, corrections, weekly reports
scripts/         Python (stdlib only): merge, weekly check, apply proposals, history
web/             the Angular app
docs/            design notes, mockups, screenshots
netlify.toml     build, headers and redirects for Netlify
```

## Run it locally

You need Node 24 (see `web/.nvmrc`), pnpm 10 and Python 3.

```bash
cd web
pnpm install
pnpm start                     # http://localhost:4200
pnpm ng test --watch=false     # unit tests
pnpm build                     # production build in web/dist/albania-eu-integration
pnpm exec playwright test      # end-to-end tests, phone and desktop (uses Chrome)
```

Other scripts in `web/`:

| Command | What it does |
|---|---|
| `pnpm sync-data` | copies `../data` into `public/data` and writes `sitemap.xml` (runs before `start` and `build`) |
| `pnpm shots` | screenshots of every page, light and dark, phone and desktop |
| `pnpm icons` | PNG app icons from the SVGs in `public/` |
| `pnpm og` | the social share image `public/og.png` |

More detail about the app is in [`web/README.md`](web/README.md).

## Tech

Angular 22 (zoneless, signals), Tailwind CSS 4, Spartan UI, Lucide icons, TanStack Query, Vitest and Playwright. Hosted on Netlify: every push to `main` deploys the site.

## Contributing

Corrections and missing laws are the most useful contributions. See [CONTRIBUTING.md](CONTRIBUTING.md). For security issues, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE), for the code and the data.
