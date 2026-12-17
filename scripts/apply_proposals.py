#!/usr/bin/env python3
"""Apply an approved weekly proposals file to the data.

  python3 scripts/apply_proposals.py research/data/proposals/2026-12-15.json            # everything
  python3 scripts/apply_proposals.py research/data/proposals/2026-12-15.json --only a,b # only these ids
  python3 scripts/apply_proposals.py research/data/proposals/2026-12-15.json --skip c   # all but these

Proposals file:
  {
    "patches":   [{"id": "...", "status": "adopted", "law": {"number": "138/2026", ...}}],
    "additions": [{ full entry in research/SCHEMA.md }],
    "timeline":  [{ event in research/data/timeline.json shape, optional "replaces": "<old title_en>" }],
    "progress":  { keys of data/progress.json to replace },
    "rejected":  [{"title": "...", "why": "..."}]   # kept for the record, never applied
  }

Patches and additions go into research/data/corrections.json (so a re-run of merge.py keeps
them), timeline events into research/data/timeline.json, progress into data/progress.json.
Then merge.py rebuilds data/changes.json, history.py adds one entry to data/history.json
(what this update added and changed, for the Koha page), and the proposals file is marked "applied".
"""
import argparse
import datetime as dt
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import history  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORR = os.path.join(ROOT, "research", "data", "corrections.json")
TIMELINE = os.path.join(ROOT, "research", "data", "timeline.json")
PROGRESS = os.path.join(ROOT, "data", "progress.json")


def load(path):
    with open(path) as f:
        return json.load(f)


def save(path, data):
    with open(path, "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--only", default="")
    ap.add_argument("--skip", default="")
    args = ap.parse_args()
    only = {x for x in args.only.split(",") if x}
    skip = {x for x in args.skip.split(",") if x}
    keep = lambda i: (not only or i in only) and i not in skip

    prop = load(args.file)
    if prop.get("applied"):
        sys.exit(f"{args.file} was already applied on {prop['applied']}")
    before = history.snapshot()
    corr = load(CORR)

    n_patch = n_add = 0
    for p in prop.get("patches", []):
        if keep(p["id"]):
            corr["patches"].append(p)
            n_patch += 1
    ids = {a["id"]: i for i, a in enumerate(corr["additions"])}
    for a in prop.get("additions", []):
        if not keep(a["id"]):
            continue
        if a["id"] in ids:
            corr["additions"][ids[a["id"]]] = a
        else:
            corr["additions"].append(a)
        if a.get("confidence") == "high" and a["law"].get("number"):
            corr.setdefault("high_if_number", [])
            if a["law"]["number"] not in corr["high_if_number"]:
                corr["high_if_number"].append(a["law"]["number"])
        n_add += 1
    save(CORR, corr)

    events = prop.get("timeline", [])
    if events and not only:
        tl = load(TIMELINE)
        # An event with "replaces": "<old title_en>" swaps out the event with that title
        # (e.g. "Planned: chapters 7 and 13 to close" becomes "Chapters 7 and 13 closed").
        gone = {e.pop("replaces") for e in events if e.get("replaces")}
        tl = [e for e in tl if e["title_en"] not in gone]
        seen = {(e["date"], e["title_en"]) for e in tl}
        tl += [e for e in events if (e["date"], e["title_en"]) not in seen]
        tl.sort(key=lambda e: e["date"])
        save(TIMELINE, tl)

    if prop.get("progress") and not only:
        pr = load(PROGRESS)
        pr.update(prop["progress"])
        save(PROGRESS, pr)

    subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "merge.py")], check=True)
    entry = history.record(before, "weekly", source=os.path.relpath(args.file, ROOT))
    if entry:
        print(f"history: {entry['id']} +{len(entry['added'])} ~{len(entry['changed'])} chapters {entry['chapters_closed']}")
    prop["applied"] = dt.date.today().isoformat()
    prop["applied_ids"] = sorted(only) if only else "all" if not skip else f"all but {sorted(skip)}"
    save(args.file, prop)
    print(f"applied {n_patch} patches, {n_add} additions, {len(events) if not only else 0} timeline events")


if __name__ == "__main__":
    main()
