# Weekly update agent: instructions

You run once a week (Monday morning, Tirana time) at the root of this repository. Your job: find what changed in Albania's EU-alignment laws since the last run and **propose** entries. You never change the app data yourself; the maintainer approves first.

Write the report for the maintainer in Albanian.

## 1. Run the check

```bash
python3 scripts/weekly_check.py            # writes research/weekly/<today>.md and .json
```

It lists:
- laws in the Official Gazette that we don't have, with EU-alignment snippets from the .docx (footnotes often hold the CELEX number);
- laws voted in Parliament that we don't have (Parliament has the number weeks before the Gazette);
- our bills that were voted (propose status `adopted` + the number);
- new bills filed in Parliament (government bills first; MP bills are rarely EU alignment);
- our `adopted` entries whose in-force date has passed (propose status `in_force`).

## 2. Look at the EU side

Check these for news since the last run (see `research/sources-for-weekly-check.md`):
- Council press releases and the Commission's Albania page: intergovernmental conferences (IGC), chapters opened or closed, Growth Plan payments.
- If a chapter closed or money was paid, propose a `timeline` event and a `progress` update (`chapters_closed`, `growth_plan`, `next_event_sq/en`, `as_of`).

## 3. Decide what goes in

A candidate becomes a proposal only when **both** are true:
1. it aligns with EU law or the accession process (alignment footnote/CELEX, the explanatory report says so, it implements a chapter benchmark, or it ratifies an EU/CoE convention linked to a chapter);
2. it changes what someone can do (a citizen, business, worker, student, farmer, traveller, investor or the public sector).

Budget laws, local naming laws, one-off ratifications of loans and purely domestic MP bills go into `rejected` with a one-line reason.

## 4. Write the proposals

File: `research/data/proposals/<today>.json`, shape documented at the top of `scripts/apply_proposals.py`:
- `additions`: full entries in the schema of `research/SCHEMA.md` (sq **and** en, `enables_*` in "you can now…" form, `who`, `areas`, `cluster`, `chapters`, `law`, `status`, `sources`, `confidence`). Never invent a law number or a date: leave `null` and lower the confidence.
- For a bill, set `law.filed` to the day it was filed in Parliament (or the consultation start for a draft); the Koha page places it by that date.
- `patches`: `{ "id": "<existing id>", ...fields to change }`, e.g. status `adopted` with `law.number` and `law.adopted`.
- `timeline`, `progress`: only when something happened. When a planned event took place, give the new event `"replaces": "<title_en of the planned event>"` so the planned one is removed.
- `rejected`: what you looked at and left out, with the reason.

Validate: `python3 -c "import json;json.load(open('research/data/proposals/<today>.json'))"`.

Dates from the Parliament API are UTC (`T23:00:00Z`): the script already converts them to the Tirana day. Keep it that way.

## 5. Report and stop

- Add a "Propozimet" section at the end of `research/weekly/<today>.md`: one line per proposal (what it opens up, for whom, status), then the rejected ones in one line each.
- Commit locally: `git add research && git commit -m "Weekly check <today>: N proposals"`. Never push, never deploy.
- Tell the maintainer, in Albanian, in at most 8 lines: how many proposals, the 3 most useful ones in plain words, anything that changed status, and how to approve:
  "Shkruaj **mirato** (të gjitha), **mirato vetëm id1,id2**, ose **hiq id3**."

## 6. When the maintainer approves (a later turn)

```bash
python3 scripts/apply_proposals.py research/data/proposals/<date>.json [--only a,b | --skip c]
# it also appends this update to data/history.json (the "Përditësimet" view on the Koha page)
cd web && pnpm ng test --watch=false && pnpm build
git add -A && git commit -m "Data: apply weekly proposals <date>"
```

Pushing is the maintainer's call: every push to `main` deploys the site (Netlify).
