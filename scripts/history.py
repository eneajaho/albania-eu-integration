#!/usr/bin/env python3
"""The site's own update history: data/history.json, shown on the Koha page ("Updates" view).

Each entry is one update of the data: what was added, removed or changed, which chapters
closed and which timeline events were added.

  python3 scripts/history.py --bootstrap   # rebuild the whole file from git history

apply_proposals.py calls record() after every approved update, so the file grows by one
entry per update and is committed together with the data.
"""
import datetime as dt
import json
import os
import subprocess
import sys
import zoneinfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
HISTORY = os.path.join(DATA, "history.json")
TIRANA = zoneinfo.ZoneInfo("Europe/Tirane")

# Fields compared per change; the paired sq/en fields count as one.
FIELDS = {
    "title": ("title_sq", "title_en"),
    "summary": ("summary_sq", "summary_en"),
    "enables": ("enables_sq", "enables_en"),
    "status": ("status",),
    "status_note": ("status_note",),
    "law": ("law",),
    "who": ("who",),
    "areas": ("areas",),
    "chapters": ("chapters",),
    "cluster": ("cluster",),
    "sources": ("sources",),
    "confidence": ("confidence",),
    "notes": ("notes",),
}
# Derived fields that merge.py adds later; their first appearance is not an edit.
IGNORE_LAW_KEYS = {"filed"}


def ref(c):
    return {"id": c["id"], "title_sq": c["title_sq"], "title_en": c["title_en"]}


def comparable(c, keys):
    vals = []
    for k in keys:
        v = c.get(k)
        if k == "law" and isinstance(v, dict):
            v = {a: b for a, b in v.items() if a not in IGNORE_LAW_KEYS}
        vals.append(v)
    return json.dumps(vals, sort_keys=True, ensure_ascii=False)


def diff(prev, cur, prev_progress=None, cur_progress=None, prev_timeline=None, cur_timeline=None):
    """What changed between two states of the data. prev is None for the first state."""
    before = {c["id"]: c for c in (prev or [])}
    after = {c["id"]: c for c in cur}
    added = [ref(after[i]) for i in after if i not in before]
    removed = [ref(before[i]) for i in before if i not in after]
    changed = []
    for i, c in after.items():
        p = before.get(i)
        if not p:
            continue
        fields = [f for f, keys in FIELDS.items() if comparable(p, keys) != comparable(c, keys)]
        if fields:
            item = {"id": i, "fields": fields}
            if "status" in fields:
                item["status"] = [p["status"], c["status"]]
            changed.append(item)

    closed = []
    if prev_progress and cur_progress:
        closed = sorted(set(cur_progress["chapters_closed"]) - set(prev_progress["chapters_closed"]))

    events = []
    if prev is not None and prev_timeline is not None and cur_timeline is not None:
        seen = {(e["date"], e["title_en"]) for e in prev_timeline}
        events = [
            {"date": e["date"], "title_sq": e["title_sq"], "title_en": e["title_en"], "kind": e["kind"]}
            for e in cur_timeline
            if (e["date"], e["title_en"]) not in seen
        ]
    return {
        "added": added,
        "removed": removed,
        "changed": changed,
        "chapters_closed": closed,
        "timeline_added": events,
        "total": len(cur),
    }


def load(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save(entries):
    with open(HISTORY, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, indent=1)
        f.write("\n")


def today():
    return dt.datetime.now(TIRANA).date().isoformat()


def snapshot():
    """The current data, to diff against after an update."""
    return {
        "changes": load(os.path.join(DATA, "changes.json"), []),
        "progress": load(os.path.join(DATA, "progress.json")),
        "timeline": load(os.path.join(DATA, "timeline.json"), []),
    }


def record(before, kind, source=None, date=None):
    """Append one entry for the update that turned `before` (a snapshot()) into the current data."""
    after = snapshot()
    d = diff(before["changes"], after["changes"], before["progress"], after["progress"],
             before["timeline"], after["timeline"])
    if not any(d[k] for k in ("added", "removed", "changed", "chapters_closed", "timeline_added")):
        return None
    entries = load(HISTORY, [])
    date = date or today()
    n = sum(1 for e in entries if e["date"] == date)
    entry = {"id": f"{date}-{n + 1}", "date": date, "kind": kind, "source": source, **d}
    entries.append(entry)
    save(entries)
    return entry


# ---------- bootstrap from git ----------

def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def at(sha, path):
    try:
        return json.loads(git("show", f"{sha}:{path}"))
    except subprocess.CalledProcessError:
        return None


def kind_of(subject):
    s = subject.lower()
    if s.startswith("research"):
        return "research"
    if "fact-check" in s:
        return "fact-check"
    if s.startswith("data:") or s.startswith("weekly"):
        return "weekly"
    return "manual"


def state_at(rev):
    return {
        "changes": at(rev, "data/changes.json"),
        "progress": at(rev, "data/progress.json"),
        "timeline": at(rev, "data/timeline.json"),
    }


def bootstrap():
    """One entry per commit that changed data/changes.json, diffed against its parent commit."""
    log = git("log", "--reverse", "--format=%H|%cI|%s", "--", "data/changes.json").strip().splitlines()
    entries = []
    for line in log:
        sha, when, subject = line.split("|", 2)
        prev, cur = state_at(sha + "^"), state_at(sha)
        d = diff(prev["changes"], cur["changes"], prev["progress"], cur["progress"],
                 prev["timeline"], cur["timeline"])
        date = dt.datetime.fromisoformat(when).astimezone(TIRANA).date().isoformat()
        n = sum(1 for e in entries if e["date"] == date)
        entries.append({"id": f"{date}-{n + 1}", "date": date, "kind": kind_of(subject), "source": sha[:7], **d})
    save(entries)
    return entries


if __name__ == "__main__":
    if "--bootstrap" in sys.argv:
        for e in bootstrap():
            print(e["id"], e["kind"], f"+{len(e['added'])} -{len(e['removed'])} ~{len(e['changed'])}",
                  "chapters", e["chapters_closed"], "events", len(e["timeline_added"]))
    else:
        print(__doc__)
