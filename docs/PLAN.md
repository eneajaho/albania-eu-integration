# Albania EU Integration: design notes

How the project was planned and built, for anyone who wants to understand or extend it.

## What it is

An app that lists what Albania's EU-accession laws make possible. Each change says, in plain Albanian and English: what it enables, who benefits, its status (in force, adopted, in Parliament, draft), when it applies, the law and the EU act behind it, and its sources with a confidence level.

- **Browse** by area, by who benefits, by status and by negotiating cluster; search.
- **Timeline** of the accession process and of when each change applies.
- **Weekly update agent** finds new EU-alignment laws and proposes entries; a maintainer approves them before they reach the app.

## Decisions

| Decision | Choice |
|---|---|
| Product type | frontend-only PWA (content explorer, no login, no backend) |
| Audience | everyone, filtered by "who benefits" |
| Research scope | only adopted laws and laws in process; no membership forecasts |
| Language | Albanian first, English second |
| Stack | Angular 22, Tailwind 4, Spartan UI, Lucide icons; data in JSON |
| Hosting | Netlify, static, no SSR |
| Updates | a weekly agent proposes changes; nothing is published without review |
| Design | direction "Dritare": zinc neutrals, one EU-blue accent, Inter; cards with an icon tile and a status pill; on phones, "who benefits" chips and bottom tabs. Mockups of the three explored directions are in `docs/design/project/` |

## Data

Schema: `research/SCHEMA.md`. Research per cluster: `research/clusters/*.md` and `research/data/cluster-*.json`. Fixes: `research/data/corrections.json`. `scripts/merge.py` builds the app data in `data/`:

- `changes.json`: every change;
- `timeline.json`: accession milestones;
- `progress.json`: chapters closed, Growth Plan money, next event (kept by hand);
- `history.json`: what each update added and changed (`scripts/history.py`).

`web/scripts/sync-data.mjs` copies them into the app before every serve and build.

## App

`web/`: Angular 22 PWA. Pages:

- Zbulo `/`: search and filters kept in the URL (`q`, `per`, `status`, `fusha`, `grupi`), a banner for the latest update;
- detail `/change/:id`, with the change's history on the site;
- Kapitujt `/clusters` and `/cluster/:n`: the 6 clusters, their chapters (closed ones marked) and the changes under each chapter;
- Koha `/timeline`: a month strip with a slider over the laws' own dates (adopted, in force, filed, EU steps), or the "Përditësimet" view of what each update changed (URL `pamja`, `muaji`, `hapi`);
- Afatet `/dates`, Ruajtur `/saved`, Rreth `/about`.

Texts are typed dictionaries in `web/src/app/core/i18n`. Tests: `pnpm ng test` (Vitest), `pnpm exec playwright test` (phone and desktop), `node scripts/shots.mjs` (screenshots).

## How it was built

1. **Research:** six parallel research passes (one per cluster), merged and de-duplicated, then fact-checked by a second AI model; corrections were re-checked against the Official Gazette API (`research/fact-check-gemini.md`).
2. **Design:** three mockup directions at phone and desktop size; "Dritare" was chosen.
3. **Build:** the explorer, detail page, timeline, filters, search, two languages and offline support, checked at 390 and 1440 px in light and dark mode.
4. **Weekly agent:** `research/weekly/AGENT.md`; its first run produced 14 proposals, reviewed and applied on 2026-12-17.
5. **Deploy:** Netlify; every push to `main` deploys.
