# Albania EU Integration research schema

Scope (decided 2026-12-14): **only laws that are adopted, or in process** (government-approved draft, in Parliament, or in official public consultation). No forecasts about membership. Each entry answers: *what does this law make possible, for whom, and from when?*

Today is 2026-12-14. Look for the newest information (2024, 2025 and 2026 especially), but include older laws if they are still a key part of EU alignment and still change what people can do.

## One entry = one "change" (a law or a tight package of laws that enables something concrete)

```json
{
  "id": "kebab-case-unique-slug",
  "cluster": 2,
  "chapters": [6],
  "areas": ["business"],
  "who": ["businesses", "investors"],
  "title_sq": "Shkurt, në shqip të thjeshtë",
  "title_en": "Short, plain English",
  "summary_sq": "1–3 fjali: çfarë ndryshon.",
  "summary_en": "1–3 sentences: what changes.",
  "enables_sq": ["Tani mund të ... (konkrete, praktike)", "..."],
  "enables_en": ["You can now ... (concrete, practical)", "..."],
  "law": {
    "name_sq": "Ligji nr. 15/2025 \"Për ...\"",
    "number": "15/2025",
    "adopted": "2025-03-06",
    "in_force": "2025-04-01",
    "filed": null,
    "gazette": "Fletorja Zyrtare nr. 30/2025",
    "eu_act": "Directive (EU) 2019/1023 (restructuring and insolvency)"
  },
  "status": "in_force",
  "status_note": "Optional: e.g. 'secondary legislation still missing', 'applies from 2027-01-01'",
  "sources": [
    { "title": "qbz.gov.al – Ligji 15/2025", "url": "https://...", "kind": "official" }
  ],
  "confidence": "high",
  "notes": "Optional caveats, what could not be verified."
}
```

### Fixed values

- `status`: `in_force` · `adopted` (passed, not yet in force or applies later) · `in_parliament` · `draft` (government-approved draft or in official public consultation)
- `who`: `citizens` · `businesses` · `investors` · `workers` · `students` · `farmers` · `consumers` · `travellers` · `public-sector`
- `areas`: `justice` · `anti-corruption` · `rights` · `business` · `finance` · `tax-customs` · `digital` · `data-privacy` · `energy` · `environment` · `transport` · `agriculture-food` · `health` · `education` · `labour-social` · `consumer` · `property` · `migration-travel` · `procurement` · `competition` · `media` · `tourism` · `public-admin` · `security`
- `sources[].kind`: `official` (qbz.gov.al, parlament.al, kryeministria.al, ministries, Official Gazette) · `eu` (European Commission, EUR-Lex, EU Delegation, Council) · `ngo` (think tanks, NGOs, chambers) · `media` · `other`
- `law.filed` (bills only): the day a bill reached Parliament, or a draft went to public consultation. Set it for new bills; for older entries `scripts/merge.py` reads it from `status_note` ("filed 2026-12-11", "Public consultation 31 Jul – 28 Aug 2026"). It places the bill on the Koha page.
- `confidence`: `high` (law number + date confirmed in an official or EU source) · `medium` (confirmed by reliable secondary sources, official text not reached) · `low` (single source or unclear status). Never invent a law number or date: leave the field `null` and lower the confidence.
- Dates: ISO `YYYY-MM-DD`, or `YYYY-MM` / `YYYY` when that is all that is known.

### Clusters and chapters (EU negotiating framework)

1. **Fundamentals**: 23 Judiciary & fundamental rights, 24 Justice, freedom & security, 5 Public procurement, 18 Statistics, 32 Financial control, + economic criteria, functioning of democratic institutions, public administration reform
2. **Internal market**: 1 Free movement of goods, 2 Freedom of movement for workers, 3 Right of establishment & freedom to provide services, 4 Free movement of capital, 6 Company law, 7 Intellectual property, 8 Competition, 9 Financial services, 28 Consumer & health protection
3. **Competitiveness & inclusive growth**: 10 Digital transformation & media, 16 Taxation, 17 Economic & monetary policy, 19 Social policy & employment, 20 Enterprise & industrial policy, 25 Science & research, 26 Education & culture, 29 Customs union
4. **Green agenda & sustainable connectivity**: 14 Transport, 15 Energy, 21 Trans-European networks, 27 Environment & climate change
5. **Resources, agriculture & cohesion**: 11 Agriculture & rural development, 12 Food safety, veterinary & phytosanitary, 13 Fisheries & aquaculture, 22 Regional policy, 33 Financial & budgetary provisions
6. **External relations**: 30 External relations, 31 Foreign, security & defence policy

## Output per research agent

- `research/clusters/<n>-<slug>.md`: readable report (Albanian-first headings OK, body English or Albanian), with a search-strategy box, the change list, the evidence map (well-established / contested / gaps), and every source.
- `research/data/cluster-<n>.json`: a JSON array of entries in the schema above. Must parse (`python3 -c "import json;json.load(open(...))"`).
