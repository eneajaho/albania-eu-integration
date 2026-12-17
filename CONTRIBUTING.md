# Contributing to Albania EU Integration

Thanks for helping. Wrong entries and missing laws matter most: people may act on what the site says, so a correct status or date is worth more than a new feature.

Issues and pull requests are welcome in Albanian or English.

## Report a mistake or a missing law

Open an issue with the **Data correction** template: https://github.com/eneajaho/albania-eu-integration/issues/new/choose

Include:
- the link to the entry on the site (or "missing" for a new law);
- what should change: law number, adoption or in-force date, status, who benefits;
- a source, preferably official: the Official Gazette (qbz.gov.al), Parliament (parlament.al), the government or an EU institution.

For bugs in the app, use the **Bug** template.

## Data rules

1. **Every fact needs a source.** Add the URL to the entry's `sources`.
2. **Never invent a law number or a date.** If you can't confirm it, leave the field `null` and lower `confidence` (see [`research/SCHEMA.md`](research/SCHEMA.md)).
3. **Don't edit `data/` by hand.** It is generated. CI regenerates it and fails if the result differs from what you committed.
4. Write both languages: `*_sq` and `*_en`. Plain words, short sentences, say what the person can now do.
5. Only adopted laws and laws in progress. No predictions about the membership date.

### How to change an entry

All changes go in [`research/data/corrections.json`](research/data/corrections.json), which `merge.py` applies on top of the original research in `research/data/cluster-N.json`:

- **Fix an existing entry:** add a patch to `patches`. A patch has the entry `id` and only the fields that change; keys inside `law` are merged into the entry's law object.
- **Add a new entry:** add a full entry to `additions`, following the schema (`"cluster": 0` for laws that cut across clusters).
- **Add a milestone:** edit `research/data/timeline.json`.

Then regenerate and check:

```bash
python3 scripts/merge.py          # writes data/*.json
git diff data/                    # review what changed
```

Commit the research file and the regenerated `data/` together.

### Weekly updates

Weekly updates go through proposals files in `research/data/proposals/` and `scripts/apply_proposals.py`, which also records the update in `data/history.json`. See [`research/weekly/AGENT.md`](research/weekly/AGENT.md).

## Working on the app

You need Node 24 (`web/.nvmrc`), pnpm 10 and Python 3.

```bash
cd web
pnpm install
pnpm start                     # http://localhost:4200
```

Before you open a pull request:

```bash
pnpm ng test --watch=false     # unit tests
pnpm build                     # production build
pnpm exec playwright test      # e2e, phone (390x844) and desktop (1440x900), uses Chrome
```

Conventions:
- Angular 22: standalone components, signals, `input()`/`output()`, native control flow (`@if`, `@for`). No zone.js.
- Tailwind 4 with the theme tokens in `src/styles.css`; check both light and dark.
- Every user-facing string goes in both `src/app/core/i18n/sq.ts` and `en.ts` (a unit test fails on a missing key).
- Check the layout at phone width (390 px) as well as desktop.
- Keep the app static: no backend, no tracking, no third-party scripts (the Content-Security-Policy in `netlify.toml` blocks them).

## Pull requests

- One topic per pull request, with a short description of what changed and why.
- For data changes, link the sources in the description.
- CI must pass: data reproducibility, unit tests, build and e2e.

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
