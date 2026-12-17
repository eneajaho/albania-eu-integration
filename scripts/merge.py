#!/usr/bin/env python3
"""Merge research/data/cluster-*.json into data/changes.json.

Duplicates across clusters are listed in MERGES (primary first). The primary keeps its
status and wording; sources, who, areas, chapters and enables are unioned, and empty law
fields are filled from the duplicates. Run: python3 scripts/merge.py
"""
import glob
import json
import re
import os
import shutil
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESEARCH = os.path.join(ROOT, "research", "data")
OUT = os.path.join(ROOT, "data")

# (primary, [duplicates]) as "id@cluster-file-number"
MERGES = [
    ("eid-trust-services-digital-wallet-law-51-2026@3", ["eidas-digital-identity-wallet@1"]),
    ("firearms-import-export-transit-2026@6", ["firearms-import-export-transit-law@1"]),
    ("agricultural-census-law@5", ["agricultural-census-law-2026@1"]),
    ("digital-europe-programme@6", ["digital-europe-programme-association@3"]),
    ("horizon-europe-association@6", ["horizon-europe-association@3"]),
    ("new-aml-cft-law-2026-eu-package@1", ["aml-law-2026@2"]),
    ("foreigners-law-2025-single-permit@1", ["foreigners-law-2025-unique-permit@3"]),
    ("sepa-euro-transfers@2", ["sepa-membership@6"]),
    ("single-market-programme-sme@6", ["single-market-programme-een@3"]),
    ("common-transit-convention-accession@6", ["ncts-common-transit-preparation@3"]),
    ("dual-use-export-control-2026@6", ["dual-use-and-drug-precursors-2026@3"]),
]


def union(a, b, key=lambda x: json.dumps(x, sort_keys=True)):
    seen, out = set(), []
    for x in (a or []) + (b or []):
        k = key(x)
        if k not in seen:
            seen.add(k)
            out.append(x)
    return out


def apply_corrections(out):
    """Apply research/data/corrections.json: patches by id, confidence raised to high for
    law numbers confirmed in the Official Gazette, and new entries."""
    path = os.path.join(RESEARCH, "corrections.json")
    if not os.path.exists(path):
        return
    c = json.load(open(path, encoding="utf-8"))
    # Additions first, so later weekly patches can also change an added entry.
    existing = {e["id"] for e in out}
    for a in c.get("additions", []):
        if a["id"] in existing:
            raise SystemExit(f"addition id already exists: {a['id']}")
        out.append(a)
    by_id = {e["id"]: e for e in out}
    for p in c.get("patches", []):
        e = by_id.get(p["id"])
        if e is None:
            raise SystemExit(f"correction for unknown id: {p['id']}")
        for k, v in p.items():
            if k == "id":
                continue
            if k == "law":
                e.setdefault("law", {}).update(v)
            else:
                e[k] = v
    confirmed = set(c.get("high_if_number", []))
    for e in out:
        number = (e.get("law") or {}).get("number") or ""
        if e["confidence"] != "high" and any(n.strip() in confirmed for n in number.split(";")):
            e["confidence"] = "high"


MONTHS = {m: i for i, m in enumerate(
    "january february march april may june july august september october november december".split(), 1)}
MONTHS.update({m[:3]: i for m, i in list(MONTHS.items())})
DATE_PATTERNS = [
    # a range like "31 Jul – 28 Aug 2026" or "30 September–28 October 2026": take its start
    (re.compile(r"(\d{1,2})\s+([A-Za-z]+)\s*[–-]\s*\d{1,2}\s+[A-Za-z]+\s+(\d{4})"),
     lambda m: f"{m[3]}-{MONTHS[m[2].lower()]:02d}-{int(m[1]):02d}" if m[2].lower() in MONTHS else None),
    (re.compile(r"(\d{4})-(\d{2})-(\d{2})"), lambda m: f"{m[1]}-{m[2]}-{m[3]}"),
    (re.compile(r"(\d{1,2})\.(\d{1,2})\.(\d{4})"), lambda m: f"{m[3]}-{int(m[2]):02d}-{int(m[1]):02d}"),
    (re.compile(r"(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})"),
     lambda m: f"{m[3]}-{MONTHS[m[2].lower()]:02d}-{int(m[1]):02d}" if m[2].lower() in MONTHS else None),
    (re.compile(r"\b([A-Za-z]+)\s+(\d{4})"),
     lambda m: f"{m[2]}-{MONTHS[m[1].lower()]:02d}" if m[1].lower() in MONTHS else None),
]
STEP_WORDS = {
    "in_parliament": re.compile(r"filed|deposited|submitted", re.I),
    "draft": re.compile(r"consultation|filed", re.I),
}


def first_date(text):
    """Earliest-positioned date in text: 2026-12-11, 11.12.2026, 2 December 2026 or November 2025."""
    best = None
    for rx, fmt in DATE_PATTERNS:
        for m in rx.finditer(text):
            d = fmt(m)
            if d and (best is None or m.start() < best[0]):
                best = (m.start(), d)
            break
    return best[1] if best else None


def derive_filed(e):
    """law.filed: when a bill entered Parliament, or a draft went to public consultation.
    Taken from status_note unless the entry sets it; null when the note has no date."""
    law = e.setdefault("law", {})
    words = STEP_WORDS.get(e.get("status"))
    if law.get("filed") or not words or not e.get("status_note"):
        law.setdefault("filed", None)
        return
    m = words.search(e["status_note"])
    # only a date close after the keyword counts, so a later unrelated date is not picked up
    law["filed"] = first_date(e["status_note"][m.start():m.start() + 60]) if m else None


def main():
    entries = {}
    for f in sorted(glob.glob(os.path.join(RESEARCH, "cluster-*.json"))):
        n = os.path.basename(f)[8]
        for e in json.load(open(f, encoding="utf-8")):
            entries[f"{e['id']}@{n}"] = e

    for primary, dups in MERGES:
        p = entries[primary]
        for d in dups:
            e = entries.pop(d)
            for k in ("who", "areas", "chapters", "enables_sq", "enables_en"):
                p[k] = union(p.get(k), e.get(k))
            p["sources"] = union(p.get("sources"), e.get("sources"), key=lambda s: s.get("url"))
            law_p, law_e = p.setdefault("law", {}), e.get("law") or {}
            for k, v in law_e.items():
                if not law_p.get(k) and v:
                    law_p[k] = v
            if e.get("status_note") and e["status_note"] != p.get("status_note"):
                p["status_note"] = " ".join(x for x in (p.get("status_note"), e["status_note"]) if x)

    ids = Counter(e["id"] for e in entries.values())
    out = []
    for key, e in entries.items():
        if ids[e["id"]] > 1:
            e["id"] = f"{e['id']}-c{key.split('@')[1]}"
        out.append(e)

    apply_corrections(out)
    for e in out:
        derive_filed(e)
    out.sort(key=lambda e: (e["cluster"], min(e.get("chapters") or [99]), e["id"]))

    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "changes.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    shutil.copy(os.path.join(RESEARCH, "timeline.json"), os.path.join(OUT, "timeline.json"))

    print(f"{len(out)} changes")
    print("status", dict(Counter(e["status"] for e in out)))
    print("confidence", dict(Counter(e["confidence"] for e in out)))
    print("cluster", dict(sorted(Counter(e["cluster"] for e in out).items())))
    print("who", dict(Counter(w for e in out for w in e["who"]).most_common()))
    print("areas", dict(Counter(a for e in out for a in e["areas"]).most_common()))


if __name__ == "__main__":
    main()
