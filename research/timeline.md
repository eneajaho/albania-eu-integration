# Albania–EU accession timeline and the legislative pipeline

Research date: 2026-12-14. Data: `research/data/timeline.json` (30 events). How to watch the pipeline each week: `research/sources-for-weekly-check.md`.

## Where things stand (14 Dec 2026)

- **All 33 chapters are open.** The last cluster opened on 17 Nov 2025, 13 months after the first.
- **Interim benchmarks on the rule of law are met.** The IBAR was approved and closing benchmarks set at the 8th IGC on 26 May 2026. This made Albania the second candidate, after Montenegro, to reach the closing phase.
- **4 of 33 chapters are provisionally closed:**
  - 25, 26 and 30 on 14 Jul 2026;
  - 20 on 13 Oct 2026.
- **11th IGC on 15 Dec 2026, tomorrow.** It is confirmed by the Council's media advisory, and chapters 7 (intellectual property) and 13 (fisheries) are expected to close. If they do, 6 of 33 will be closed and 27 will remain.
- **Target:** the government aims to close negotiations by the end of 2027 and join by 2030. The Commission calls 2027 "ambitious but achievable" (4 Nov 2026). This is a target, not a fact; the app should label it that way.
- **Growth Plan:** €398.5m released out of €922.1m, in four payments:

| Date | Amount | What it was |
|---|---|---|
| March 2025 | €64.5m | Pre-financing |
| October 2025 | €99.3m | First assessed reform period |
| 20 May 2026 | €49m | Third payment request |
| 4 Dec 2026 | €185.7m | Fourth payment request |

## Key milestones

| Date | Event | Confidence |
|---|---|---|
| 2006-06-12 | SAA signed | medium (day from memory, month confirmed by the Commission) |
| 2009-04-01 | SAA in force | medium |
| 2009-04-28 | Membership application | medium |
| 2010-12-15 | Visa-free Schengen travel | medium |
| 2014-06-27 | Candidate status (European Council; GAC decision 24.6.2014) | medium |
| 2020-03-25 | Council decides to open negotiations | high |
| 2022-07-19 | 1st IGC, negotiations open, screening starts | high |
| 2023-11 | Screening completed | medium |
| 2024-10-15 | 2nd IGC: Cluster 1 Fundamentals opened | high |
| 2024-10-23 | Reform Agenda approved (€922.1m) | high |
| 2024-10-30 | Commission report 2024 | high |
| 2024-11-21 | SEPA membership approved (live Oct 2025) | high |
| 2024-12-17 | 3rd IGC: Cluster 6 External relations opened | medium |
| 2025-04-14 | 4th IGC: Cluster 2 Internal market opened | high |
| 2025-05-22 | 5th IGC: Cluster 3 Competitiveness opened | high |
| 2025-09-16 | 6th IGC: Cluster 4 Green agenda opened | high |
| 2025-11-04 | Commission report 2025 | high |
| 2025-11-17 | 7th IGC: Cluster 5 opened; all chapters open | high |
| 2026-05-26 | 8th IGC: IBAR positive, closing benchmarks set | high |
| 2026-07-14 | 9th IGC: chapters 25, 26, 30 closed | high |
| 2026-10-13 | 10th IGC: chapter 20 closed | high |
| 2026-11-04 | Commission report 2026 (SWD(2026) 690) | high |
| 2026-11-06 | EU roaming integration talks opened | high |
| 2026-12-04 | Growth Plan: €185.7m released | high |
| 2026-12-15 | 11th IGC (planned): chapters 7 and 13 | medium |
| 2027-12 | Target: close negotiations | high (as a stated target) |

## Commission report verdicts

**2024 (30 Oct, SWD(2024) 690)**
- Good preparation on a functioning market economy.
- "Corruption remains a serious concern."
- Screening completed November 2023.

**2025 (4 Nov, SWD(2025) 750)**
- The government "continued to show its commitment to EU integration".
- Parliament works "in a partially effective way".
- Undue political pressure on the judiciary is "an issue of serious concern".
- Corruption "remained widespread".
- Chapters 30 and 31: good preparation (Ch. 31 good progress; Ch. 30 some progress).

**2026 (4 Nov, SWD(2026) 690)**
- "Albania continues to make progress towards EU accession."
- During the period it opened the last cluster, met the interim benchmarks and provisionally closed four chapters.
- 2027 is "ambitious but achievable".
- Indicative roadmap for the year ahead.
- 33 of 66 Reform Agenda steps due by December 2025 were completed (secondary summary).
- Chapters 30 and 31: good level of preparation, good progress; full CFSP alignment.

## Conflicts and gaps

- **Cluster 5 date.** The Commission country page says "December 2025" in one place. The EEAS, Euronews, EWB and the Commission's own timeline give 17 Nov 2025, which is what we use.
- **Screening date.** The Commission page body says screening ended in November 2025, while its milestone list says November 2023. 2023 is correct: the 2024 report says it was completed in November 2023.
- **Reform Agenda step counts** per payment come only from secondary sources.
- **Chapters 7 and 13 on 15 Dec.** These come from media (ATA, inAlbania), and the Council advisory confirms only that the conference is happening. Re-check on 15–16 Dec.
- **Not found:**
  - the closing benchmarks for each chapter (Council documents are LIMITE);
  - the Commission's indicative roadmap text.

## Where Albania tracks EU-alignment legislation (summary)

Full detail and bot recipes are in `sources-for-weekly-check.md`.

| Source | URL | Machine access | Verdict |
|---|---|---|---|
| Official Gazette (QBZ) | https://qbz.gov.al | **JSON API** `/api/v1/acts`, `/gazettes`, full-text search, ELI links | Best source for adopted acts |
| Parliament (Kuvendi) | https://www.parlament.al | **OData API** `kuvendiapi.azurewebsites.net/api/aktet` | Best source for drafts in Parliament |
| Commission enlargement news | https://enlargement.ec.europa.eu | RSS `/node/2/rss_en` | IGCs, reports, payments |
| Council press releases | https://www.consilium.europa.eu | RSS `/en/rss/pressreleases.ashx` | IGC advisories and outcomes |
| Public consultation | https://konsultimipublik.gov.al | No feed; Incapsula blocks scripts; document files are directly downloadable | Needs a headless browser |
| PKIE (National Plan for European Integration) | VKMs in QBZ | Latest in QBZ: **PKIE 2024–2026** (VKM 16, 11.1.2024). No 2025–27 or 2026–28 plan found. | Annual check |
| Parliament EU affairs committee | Kuvendi API structure `2bc4536d-...` (Komisioni për Çështjet Europiane) | Documents via API; last upload Sep 2025 (previous legislature) | Low value |
| Government (kryeministria.al, punetejashtme.gov.al) | | Incapsula; RSS 403 | Not scriptable |

## Sources

Timeline:
- Commission, Albania country page: https://enlargement.ec.europa.eu/countries/albania_en
- First IGCs (19.7.2022): https://enlargement.ec.europa.eu/news/first-intergovernmental-conferences-albania-and-north-macedonia-kick-start-accession-negotiation-2022-07-19_en
- EU Delegation to North Macedonia, 25.3.2020 decision: https://www.eeas.europa.eu/delegations/north-macedonia/intergovernmental-conference-accession-north-macedonia_en
- Council, IGC 14.4.2025: https://www.consilium.europa.eu/en/meetings/international-ministerial-meetings/2025/04/14/eu-albania/
- Commission, Cluster 3 (22.5.2025): https://enlargement.ec.europa.eu/news/accession-conference-albania-eu-opens-negotiations-competitiveness-and-inclusive-growth-cluster-2025-05-22_en
- Council, 16.9.2025: https://www.consilium.europa.eu/en/meetings/international-ministerial-meetings/2025/09/16/
- EU Delegation, last cluster: https://www.eeas.europa.eu/delegations/albania/eu-opens-last-accession-negotiating-cluster-albania-resources-agriculture-and-cohesion_en
- Euronews, final cluster: https://www.euronews.com/2025/11/17/when-you-deliver-you-progress-eu-opens-final-negotiations-cluster-with-albania
- EWB, IBAR and concluding phase: https://europeanwesternbalkans.com/2026/05/27/kos-albania-has-officially-transitioned-into-the-concluding-phase-of-eu-accession-negotiations/
- EWB, first three chapters closed: https://europeanwesternbalkans.com/2026/07/15/albania-closes-its-first-three-negotiating-chapters/
- Council, 10th Accession Conference: https://www.consilium.europa.eu/en/meetings/international-ministerial-meetings/2026/10/13/albania/
- Commission, 2026 Enlargement Package: https://enlargement.ec.europa.eu/news/2026-enlargement-package-shows-reform-commitment-delivers-progress-towards-eu-membership-2026-11-04_en
- Commission, Albania Report 2026: https://enlargement.ec.europa.eu/albania-report-2026_en
- Council RSS (media advisory for 15.12.2026): https://www.consilium.europa.eu/en/rss/pressreleases.ashx
- inAlbania, 15 December conference: https://www.inalbania.info/albania-and-eu-to-close-two-more-negotiating-chapters-at-december-15-conference/
- Growth Plan:
  - https://enlargement.ec.europa.eu/news/almost-eur338-million-released-albania-montenegro-and-north-macedonia-under-eu-growth-plan-western-2026-12-04_en
  - https://enlargement.ec.europa.eu/news/commission-releases-eu1589-million-albania-montenegro-and-north-macedonia-under-eu-growth-plan-2026-05-20_en
  - https://webalkans.eu/en/albania-receives-e64-5-million-in-pre-financing-under-the-growth-plan/
  - https://albaniandailynews.com/news/eu-disburses-100-million-euro-to-albania-under-the-eu-growth-plan
- European Parliament resolution TA-10-2025-0155: https://www.europarl.europa.eu/doceo/document/TA-10-2025-0155_EN.html
- EWB key findings:
  - 2024: https://europeanwesternbalkans.com/2024/10/31/key-findings-of-the-2024-european-commission-report-on-albania/
  - 2025: https://europeanwesternbalkans.com/2025/11/05/key-findings-on-albania/
- Commission, roaming: https://digital-strategy.ec.europa.eu/en/policies/roaming

Pipeline: tested live on 2026-12-14. Endpoints are listed in `sources-for-weekly-check.md`.
