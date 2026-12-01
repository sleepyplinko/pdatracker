import io, json, os, re, sys, urllib.request, datetime
import openpyxl

SHEET = os.environ.get("AMMO_SHEET_URL") or "https://docs.google.com/spreadsheets/d/1mYZNMzwVYPd5Bts4Goy7LZol-SsWZl5navPDvob-PEw/export?format=xlsx"
BASE = "tools/ammo-sheet-base.json"
OUT = "e/ammo-sheet.json"
DATA = "e/ammo-sheet-data.json"
HDR={"base damage":"base","damage mult":"mult","spread multiplier":"spread","# of projectiles":"proj","armor pen":"pen","fracture":"fracture","causes bleed":"bleed","super armor bypass":"saBypass","supershield bypass":"ssBypass","alert radius mult":"alert","causes weakness":"weakness","shield piercing":"shieldPierce","statuses":"statuses"}
def sheet_rows(cells):
    sh={}
    for k,v in cells.items():
        s,c=k.split("!",1);m=re.match(r"([A-Z]+)(\d+)$",c)
        if m: sh.setdefault(s,{}).setdefault(int(m.group(2)),{})[m.group(1)]=v
    out={}
    for s,R in sh.items():
        hr=next((r for r in sorted(R) if any(HDR.get(v.strip().lower())=="base" for v in R[r].values())),None)
        if hr is None: continue
        cols={c:HDR[v.strip().lower()] for c,v in R[hr].items() if v.strip().lower() in HDR}
        items=[]
        for r in sorted(R):
            if r<=hr: continue
            row=R[r];name=(row.get("A") or "").strip()
            if not name or name.startswith("*") or not any(row.get(c,"").strip() for c in cols): continue
            items.append({"name":name,"row":r,"raw":{k:row.get(c,"").strip() for c,k in cols.items()}})
        out[s]={"caliber":R[hr].get("A","").strip(),"items":items}
    return out


def norm(v):
    if isinstance(v, float):
        return "%g" % v
    return str(v).strip()


def cells(data):
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    out = {}
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                if c.value is not None and norm(c.value) != "":
                    out[ws.title + "!" + c.coordinate] = norm(c.value)
    return out


def main():
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    prev = {}
    if os.path.exists(OUT):
        try:
            prev = json.load(open(OUT))
        except Exception:
            prev = {}
    if len(sys.argv) > 2 and sys.argv[1] == "--base":
        json.dump(cells(open(sys.argv[2], "rb").read()), open(BASE, "w"), indent=0, sort_keys=True)
        return
    try:
        req = urllib.request.Request(SHEET, headers={"User-Agent": "Mozilla/5.0"})
        data = urllib.request.urlopen(req, timeout=60).read()
        now_cells = cells(data)
    except Exception as e:
        res = {"ok": False, "error": str(e)[:200], "failedSince": prev.get("failedSince") or now, "changed": prev.get("changed", 0), "since": prev.get("since"), "cells": prev.get("cells", [])}
        json.dump(res, open(OUT, "w"), indent=1)
        return
    json.dump({"sheets": sheet_rows(now_cells)}, open(DATA, "w"), indent=0, sort_keys=True)
    base = json.load(open(BASE))
    diff = []
    for k in sorted(set(base) | set(now_cells)):
        if base.get(k) != now_cells.get(k):
            s, c = k.split("!", 1)
            r = s + "!A" + "".join(ch for ch in c if ch.isdigit())
            diff.append({"sheet": s, "cell": c, "row": now_cells.get(r) or base.get(r, ""), "old": base.get(k, ""), "new": now_cells.get(k, "")})
    res = {"ok": True, "changed": len(diff), "since": (prev.get("since") or now) if diff else None, "cells": diff[:60]}
    json.dump(res, open(OUT, "w"), indent=1)


main()
