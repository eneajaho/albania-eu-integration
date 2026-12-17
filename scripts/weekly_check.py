#!/usr/bin/env python3
"""Weekly check for new EU-alignment laws (stdlib only).

Looks at two public APIs and compares them with data/changes.json:
  1. Official Gazette (qbz.gov.al/api/v1/acts): laws published recently whose number we
     don't have yet; their .docx text is scanned for EU-alignment markers.
  2. Parliament (kuvendiapi.azurewebsites.net/api/aktet): bills filed and bills adopted
     recently. Adopted bills are matched against our in-Parliament / draft entries.
It also lists our "adopted" entries whose in-force date has now passed.

Writes research/weekly/<date>.json (raw candidates) and research/weekly/<date>.md (report).
It never edits the data: an agent turns candidates into proposals, the maintainer approves them.

Usage: python3 scripts/weekly_check.py [--days 45] [--today YYYY-MM-DD]
"""
import argparse
import datetime as dt
import io
import json
import os
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
import zipfile
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QBZ = "https://qbz.gov.al"
KUVENDI = "https://kuvendiapi.azurewebsites.net/api/aktet"
TIRANA = ZoneInfo("Europe/Tirane")
UA = {"Accept": "application/json", "User-Agent": "albania-eu-integration-weekly-check/1.0"}

# Words that show a law transposes or aligns with EU law. Footnotes often hold the CELEX number.
MARKERS = re.compile(
    r"përafr\w*|CELEX|Direktiv\w*\s+\(?(?:BE|KE|EU)\)?|Rregullor\w*\s+\(?(?:BE|KE|EU)\)?|"
    r"\((?:BE|KE)\)\s*nr\.?|acquis|Bashkimi\w* Evropian\w*",
    re.IGNORECASE,
)


def get_json(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                body = r.read()
                return json.loads(body) if body else None
        except Exception as e:  # rate limits answer with an empty body or a reset
            if i == tries - 1:
                raise RuntimeError(f"{url}: {e}") from e
            time.sleep(2 + 2 * i)


def get_bytes(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA["User-Agent"]}), timeout=60) as r:
        return r.read()


def fold(text):
    text = unicodedata.normalize("NFD", text or "")
    return "".join(c for c in text if unicodedata.category(c) != "Mn").lower()


def words(text):
    return {w for w in re.findall(r"[a-z0-9]{4,}", fold(text)) if w not in STOP}


STOP = {"per", "disa", "ndryshime", "shtesa", "ligjin", "ligj", "projektligj", "ndryshuar", "nder", "dhe", "republikes", "shqiperise", "shqiperi"}


def tirana_date(iso):
    """Parliament dates are UTC midnight-ish (T23:00Z): convert to the Tirana calendar day."""
    if not iso:
        return None
    return dt.datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(TIRANA).date().isoformat()


def docx_text(url):
    """Text of document.xml + footnotes.xml. Tags are removed without spaces: Word splits words across runs."""
    z = zipfile.ZipFile(io.BytesIO(get_bytes(QBZ + url)))
    parts = []
    for name in ("word/document.xml", "word/footnotes.xml"):
        if name in z.namelist():
            xml = z.read(name).decode("utf-8", "ignore")
            xml = re.sub(r"</w:p>", "\n", xml)
            parts.append(re.sub(r"<[^>]+>", "", xml))
    return "\n".join(parts)


def snippets(text, limit=3):
    out = []
    for m in MARKERS.finditer(text):
        a, b = max(0, m.start() - 140), min(len(text), m.end() + 160)
        s = re.sub(r"\s+", " ", text[a:b]).strip()
        if not any(s[:60] in o for o in out):
            out.append(s)
        if len(out) >= limit:
            break
    return out


def known_numbers(changes):
    nums = set()
    for c in changes:
        for n in (c["law"].get("number") or "").split(";"):
            n = n.strip()
            if n:
                nums.add(n)
    return nums


def gazette_new(changes, since, until):
    nums = known_numbers(changes)
    q = urllib.parse.urlencode({"type": "Ligj", "from": since, "to": until, "size": 100})
    acts = []
    page = 0
    while True:
        d = get_json(f"{QBZ}/api/v1/acts?{q}&page={page}")
        acts += d["items"]
        if len(acts) >= d["total"] or not d["items"]:
            break
        page += 1
        time.sleep(0.5)
    out = []
    for a in acts:
        number = f"{a['number']}/{a['date'][:4]}"
        if number in nums:
            continue
        item = {
            "number": number,
            "date": a["date"],
            "title": a["title"],
            "kind": a.get("kind"),
            "fields": a.get("fields", []),
            "gazette": f"FZ {a['gazette']['number']}/{a['gazette']['year']}",
            "url": f"{QBZ}{a['eliPath']}" if a.get("eliPath") else None,
            "ratification": "ratifikim" in fold(a["title"]),
            "eu_markers": [],
        }
        if a.get("word"):
            try:
                text = docx_text(a["word"]["url"])
                item["eu_markers"] = snippets(text)
            except Exception as e:
                item["error"] = str(e)
            time.sleep(0.5)
        out.append(item)
    return out


def match_entry(title, entries):
    """Best entry for a Parliament title, by shared words (relative to the shorter title)."""
    tw = words(title)
    best, score = None, 0.0
    for c in entries:
        cw = words((c["law"].get("name_sq") or "") + " " + c["title_sq"])
        shared = len(tw & cw)
        if shared < 2:
            continue
        s = shared / min(len(tw), len(cw))
        if s > score:
            best, score = c, s
    return (best, round(score, 2)) if score >= 0.6 else (None, round(score, 2))


LAW_NO = re.compile(r"nr\.?\s*(\d+)\s*/\s*(\d{4})", re.IGNORECASE)


def parliament(changes, since):
    """Parliament keeps a bill (tip 4) and, once voted, a separate law record (tip 0, "Ligj nr. X/YYYY")
    with dateMiratimi. Bill status: 2 = in Parliament, 4 = done."""
    acts = []
    for order in ("dateModifikimi desc", "dateKrijimi desc"):
        try:
            acts = get_json(KUVENDI + "?" + urllib.parse.urlencode({"$orderby": order, "$top": 500})) or []
            break
        except RuntimeError:
            continue
    nums = known_numbers(changes)
    in_process = [c for c in changes if c["status"] in ("in_parliament", "draft")]
    laws_new, now_adopted, filed = [], [], []
    for a in acts:
        title = re.sub(r"\s+", " ", a["titull"]).strip()
        if a.get("tip") == 0 and a.get("dateMiratimi"):
            adopted_on = tirana_date(a["dateMiratimi"])
            m = LAW_NO.search(title)
            if adopted_on < since or not m:
                continue
            number = f"{int(m.group(1))}/{m.group(2)}"
            entry, score = match_entry(title, in_process)
            row = {"number": number, "adopted": adopted_on, "title": title, "kuvendi_id": a["id"], "matches": entry["id"] if entry else None, "match_score": score}
            if entry:
                now_adopted.append(row)  # one of our bills was voted: propose status "adopted" + number
            elif number not in nums:
                laws_new.append(row)
        elif a.get("tip") == 4 and a.get("status") == 2:
            filed_on = tirana_date(a.get("dateDepozitimi"))
            if not filed_on or filed_on < since:
                continue
            entry, score = match_entry(title, changes)
            if entry:
                continue
            filed.append({
                "title": title,
                "filed": filed_on,
                "by_mp": "NISM" in title.upper() and "DEPUTET" in title.upper(),
                "kuvendi_id": a["id"],
            })
    filed.sort(key=lambda r: (r["by_mp"], r["filed"]))
    return laws_new, now_adopted, filed


def status_due(changes, today):
    return [
        {"id": c["id"], "number": c["law"].get("number"), "in_force": c["law"]["in_force"]}
        for c in changes
        if c["status"] == "adopted" and c["law"].get("in_force") and len(c["law"]["in_force"]) == 10 and c["law"]["in_force"] <= today
    ]


def report(run):
    L = [f"# Weekly check {run['today']}", "", f"Window: {run['since']} to {run['today']}. Raw candidates for the agent; nothing here is in the app yet.", ""]
    L += ["## Official Gazette: laws we don't have", ""]
    for g in run["gazette_new"]:
        flag = "EU markers" if g["eu_markers"] else ("ratification" if g["ratification"] else "no EU marker")
        L.append(f"- **{g['number']}** ({g['date']}, {g['gazette']}) {g['title']} · {flag}")
        for s in g["eu_markers"][:2]:
            L.append(f"  - > {s}")
    if not run["gazette_new"]:
        L.append("- none")
    L += ["", "## Parliament: laws voted that we don't have", ""]
    L += [f"- **{p['number']}** voted {p['adopted']}: {p['title']}" for p in run["parliament_laws_new"]] or ["- none"]
    L += ["", "## Parliament: our bills that were voted", ""]
    L += [f"- `{p['matches']}` → law **{p['number']}**, voted {p['adopted']} ({p['match_score']})" for p in run["parliament_adopted"]] or ["- none"]
    L += ["", "## Parliament: new bills not in the data (government first, MP bills last)", ""]
    L += [f"- {p['filed']}{' (MP)' if p['by_mp'] else ''}: {p['title']}" for p in run["parliament_filed"]] or ["- none"]
    L += ["", "## Our adopted entries now in force", ""]
    L += [f"- `{s['id']}` ({s['number']}) in force since {s['in_force']}" for s in run["status_due"]] or ["- none"]
    if run["errors"]:
        L += ["", "## Errors", ""] + [f"- {e}" for e in run["errors"]]
    return "\n".join(L) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=45, help="look-back window; the Gazette lags Parliament by weeks")
    ap.add_argument("--today", default=dt.datetime.now(TIRANA).date().isoformat())
    args = ap.parse_args()
    today = args.today
    since = (dt.date.fromisoformat(today) - dt.timedelta(days=args.days)).isoformat()
    changes = json.load(open(os.path.join(ROOT, "data", "changes.json")))

    run = {"today": today, "since": since, "errors": [], "gazette_new": [], "parliament_laws_new": [], "parliament_adopted": [], "parliament_filed": []}
    try:
        run["gazette_new"] = gazette_new(changes, since, today)
    except Exception as e:
        run["errors"].append(f"gazette: {e}")
    try:
        run["parliament_laws_new"], run["parliament_adopted"], run["parliament_filed"] = parliament(changes, since)
    except Exception as e:
        run["errors"].append(f"parliament: {e}")
    run["status_due"] = status_due(changes, today)

    out = os.path.join(ROOT, "research", "weekly")
    os.makedirs(out, exist_ok=True)
    json.dump(run, open(os.path.join(out, f"{today}.json"), "w"), ensure_ascii=False, indent=2)
    open(os.path.join(out, f"{today}.md"), "w").write(report(run))
    print(
        f"gazette new: {len(run['gazette_new'])} ({sum(1 for g in run['gazette_new'] if g['eu_markers'])} with EU markers) · "
        f"parliament: {len(run['parliament_laws_new'])} new laws, {len(run['parliament_adopted'])} of our bills voted, {len(run['parliament_filed'])} new bills · "
        f"now in force: {len(run['status_due'])} · errors: {len(run['errors'])}"
    )
    print(f"report: research/weekly/{today}.md")
    return 1 if len(run["errors"]) == 2 else 0


if __name__ == "__main__":
    sys.exit(main())
