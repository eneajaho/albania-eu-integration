# Weekly check: sources and how to monitor them

Purpose: a weekly bot that finds **new EU-alignment laws** (adopted, in Parliament or in consultation) and **new accession milestones**. Every endpoint below was tested live on 2026-12-14.

## Pipeline, in the order a law moves

```
konsultimipublik (draft)  ->  Council of Ministers approves  ->  Kuvendi (deposited, voted)
                          ->  President decree  ->  Fletorja Zyrtare / QBZ (published, in force +15 days)
EU side: Commission RSS (reports, payments)  +  Council RSS (IGCs, chapters opened/closed)
```

---

## 1. QBZ, the Official Gazette (qbz.gov.al): JSON API (best source for adopted acts)

- **Site:** https://qbz.gov.al. This is an Angular single-page app, so the HTML is empty. Use the API behind it.
- **API base:** `https://qbz.gov.al/api/v1`. It is public JSON with no key, and plain `curl` works.

**Endpoints**

| Endpoint | What it returns |
|---|---|
| `GET /gazettes?page=0&size=20` | Newest issues first: `{year, number, publishDate, pdf.url, rdf.url}`. Issue 270/2026 is dated 2026-12-14. |
| `GET /acts?type=Ligj&sort=date&size=50` | Newest laws: `{id, type, kind, number, date, title, institution, gazette{year,number}, pdf, word (.docx), rdf, eliPath, fields[], proposers[]}`. |
| `GET /acts/{id}` | Detail for one act. |
| `GET /acts/{id}/versions` and `/relations` | Amendments and repeals (CHANGES, REPEALS, BASED_ON, CITES). |
| `GET /acts/filters` | Lists of responsible bodies, proposers and fields (e.g. `Integrimi`, `Marrëdhënie ndërkombëtare`, `Politikat e sigurisë së jashtme`). |

**Parameters for `/acts`**
- `q`: title search; add `content=true` to search the full text.
- `type`: `Ligj`, `Vendim`, `Udhëzim`, `Urdhër`, `Dekret`, …
- `field`, `proposer`, `responsible`.
- `from`, `to`: the act date (YYYY-MM-DD).
- `sort`: only `date` or `relevance` (anything else returns a 400 error).
- `page`, `size`.

**Stable links:** ELI, e.g. `https://qbz.gov.al/eli/ligj/2026/03/05/29`, plus `/pdf/<sha256>.pdf` and `/files/<sha256>.docx`.

**How to spot EU alignment.** Albanian laws that transpose EU acts cite them in an article and in the explanatory report. Run full-text queries for the last 21 days (the window allows for publication lag):
- `GET /acts?q=përafron&content=true&from=<today-21>&sort=date&size=50`. On 14.12.2026 this matched 4 laws since September: cross-border mergers, AML, payment system, designs.
- `GET /acts?q=CELEX&content=true&from=<today-21>&sort=date&size=50`. This matched 26 acts since October, including bylaws such as the Schengen Information System preparation decision (VKM 887/2026) and a dual-use risk instruction.
- Also run `q=acquis`, `q=Direktivës`, `q=Rregullores (BE)` and `q=ratifikimin` (international agreements, for CEFTA and Berlin Process items).

**Bot recipe**
1. Call `/gazettes?size=10` and check for issue numbers not seen before.
2. If there are new issues, call `/acts?sort=date&from=<today-30>&size=100` (all types) and keep the ids not yet seen. Store the set of seen ids: ids are **not** monotonic (e.g. 173509 is older than 120856).
3. For each new `Ligj` or `Vendim`, download the `.docx` and grep for `përafr|CELEX|Direktiv|Rregullore \(BE\)|acquis`. A hit means EU alignment, so extract the cited EU act.
4. Use `fields` for a rough topic-to-cluster mapping.

**Caveats**
- `from`/`to` filter on the act's adoption date, not the publication date. Laws appear 1–4 weeks after adoption, so keep a 30-day window.
- Most laws enter into force 15 days after publication.
- Some international agreements are approved by a government decision (`type=Vendim`, "Për miratimin e marrëveshjes…"), not by a law.

## 2. Kuvendi, the Parliament: OData API (best source for drafts in Parliament)

- **Site:** https://www.parlament.al. This is a React single-page app, and `/rss` just returns the app shell (there is no RSS).
- **API base:** `https://kuvendiapi.azurewebsites.net/api`. It is public OData with no key.

**Newest draft laws deposited**

```
GET /aktet?$filter=tip eq 'Projektligj' and status ne 'Pasiv' and status ne 'Draft'
          &$top=50&$select=id,titull,tip,propozuesi,datemiratimi,datedepozitimi,status
          &$orderby=datedepozitimi desc
```

- Use URL-encoding.
- `Tip` is returned as an integer: 4 = Projektligj, 0 = Ligj, 1 = Vendim, 5 = ProjektVendim.
- `Status` 2 = in process, 4 = done (observed values).
- `Propozuesi` 1 = Council of Ministers, 2 = MP.
- Dates are UTC: `2026-12-10T23:00Z` is 11 Dec in Tirana.

**Other calls**
- Detail with files: `GET /aktet/{id}` returns `dokumentet[]` with `url` values on `kuvendiwebfiles.blob.core.windows.net`. These include the **relacion** (explanatory report).
- Title search: `$filter=contains(titull,'RATIFIKIM')`. Titles are in capitals, so search with capital letters including Ë/Ç.
- Adopted laws: `$filter=tip eq 'Ligj'` with `$orderby=datemiratimi desc`.

**How to spot EU alignment.** Every government relacion has a section **"VLERËSIMI I SHKALLËS SË PËRAFRIMIT ME ACQUIS COMMUNAUTAIRE"** that says whether alignment is full or partial and gives the CELEX number. Download the relacion PDF, extract the text and read that section. Example from 14.12.2026: the Common Transit Convention draft gives "përafrim të plotë … Celex 21987a0813(01)".

**Bot recipe:** weekly, query Projektligj ordered by `datedepozitimi desc` with `$top=50`. For new ids, fetch the detail, take the PDFs whose file name contains "RELACION", and parse the acquis section. Then track `status` and `DateMiratimi` until the law is voted.

**Seen this week:** two drafts deposited 11.12.2026:
- accession to the Common Transit Convention;
- accession to the SAD Convention (simplification of formalities).

**EU affairs committee (Komisioni për Çështjet Europiane):** structure id `2bc4536d-d197-4e8a-af43-b06ba9cf34e2`. Documents: `GET /strukturat/{id}/dokumentet?$top=10&$skip=0&$orderby=datekrijimi desc`. The last upload was Sept 2025 (previous legislature). The current-legislature committee id was not found, so this is low value.

## 3. European Commission, enlargement news: RSS

- **Feed:** `https://enlargement.ec.europa.eu/node/2/rss_en` (application/rss+xml). It tested fine; the latest item on 14.12.2026 was "Almost €338 million released … Growth Plan".
- **Filter:** keep items whose title contains `Albania`, `Western Balkans`, `Growth Plan` or `Enlargement Package`. They give report dates, Growth Plan payments and IGC statements.
- **Backup:** Commission press corner RSS `https://ec.europa.eu/commission/presscorner/api/rss?language=en&keywords=albania`.
- **Country page** for verification (HTML; milestone list is month-level only): https://enlargement.ec.europa.eu/countries/albania_en

## 4. Council of the EU: press releases RSS

- **Feed:** `https://www.consilium.europa.eu/en/rss/pressreleases.ashx` (text/xml). It tested fine; it contained "Media advisory - General Affairs Council and accession conferences with Albania and Montenegro of 15 December 2026".
- **Filter:** `Albania` together with `accession conference`, `intergovernmental`, `chapter` or `cluster`. This is the authoritative source for IGC dates and chapters opened or closed.
- **Meeting pages:** `https://www.consilium.europa.eu/en/meetings/international-ministerial-meetings/YYYY/MM/DD/albania/`. These worked from a browser; the press-release search pages return 403 to scripts.

## 5. Public consultation portal (konsultimipublik.gov.al): no feed, behind a bot wall

- **List:** https://konsultimipublik.gov.al/Konsultime. It shows open consultations with RENJK numbers, the ministry and deadlines.
- **Access:** Imperva/Incapsula blocks curl and WebFetch on every HTML page (it returns an iframe challenge). There is **no RSS**: `/rss` is also blocked.
- **Attachments can be downloaded directly** once you know the URL, e.g. `https://konsultimipublik.gov.al/documents/RENJK_846_Relacioni-shpjegues-46.doc` (200, application/msword).
- **Bot recipe:** run a headless browser (Playwright with a normal user agent) once a week. Open `/Konsultime`, read the table, and for new RENJK items download the "Relacioni shpjegues" and grep for `acquis|përafr|CELEX|Direktiv`.
- **Fallback:** if the browser is blocked, skip this source. Drafts reach Kuvendi (source 2) within weeks or months anyway, so this source is an early signal, not a must-have.

## 6. National Plan for European Integration (PKIE / NPEI)

- **Adopted by government decision, published in QBZ:**

| Plan | Decision | Gazette |
|---|---|---|
| PKIE 2024–2026 | VKM 16, 11.1.2024 | FZ 11/2024 |
| PKIE 2023–2025 | VKM 122, 1.3.2023 | |
| PKIE 2022–2024 | VKM 91, 9.2.2022 | |

  Query: `GET https://qbz.gov.al/api/v1/acts?q=Planit Kombëtar për Integrimin Evropian&sort=date`.
- **No PKIE 2025–2027 or 2026–2028 was found in QBZ.** The plan may have been replaced, after negotiations opened, by negotiating-position action plans or the Commission roadmap. This is an open gap: ask the Chief Negotiator's office or the MFA (punetejashtme.gov.al, which is behind Incapsula).
- **Bot recipe:** in January to March each year, query QBZ for `Planit Kombëtar për Integrimin` with `type=Vendim`. When found, download the `.docx` annex. It lists every planned law with the EU act and the target quarter, which gives the forward pipeline.

## 7. Parliament's legislative programme and the government's analytical programme

- **Kuvendi work programmes** are uploaded as PDFs to committee and structure documents ("Program pune …"). There is no single list.
- **The government's "Programi analitik i projektakteve"** for each year is referenced in every relacion (section II) but was not found as an open list.
- **Not machine-friendly. Skip;** use sources 1 and 2.

## Not usable by script (tested)

| Site | Result |
|---|---|
| kryeministria.al | Homepage HTML loads, but `/feed/` and `/wp-json/*` return 403 (Incapsula). `/akte-ligjore/` is rendered client-side. |
| punetejashtme.gov.al | Incapsula; `/feed/` returns a WordPress 403. |

## Suggested weekly job (order and cost)

1. **Council RSS and Commission RSS.** These cover timeline events: IGCs, chapters, reports, payments. There are 2 requests.
2. **Kuvendi API.** New Projektligj and newly voted Ligj; parse the relacion acquis section. This takes about 5–30 requests.
3. **QBZ API.** New gazettes, new acts in the last 30 days, and the full-text queries `përafron`/`CELEX`; grep the .docx files. This takes about 10–60 requests.
4. **Konsultimipublik**, via headless browser, best effort.
5. **Output:** candidate entries in the `SCHEMA.md` format, with `status` = `draft`, `in_parliament` or `in_force` and a `confidence` value. Every candidate goes through human or LLM review before it is published.
