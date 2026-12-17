#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Static validation for a built single-file 3D footprint map HTML.

Checks placeholders, offline guarantees, embedded JSON structures, photo
ordering / bucket rules and city mini-map photo indexes.

Usage:
  python validate_build.py map.html
  python validate_build.py map.html --json
"""
import argparse
import collections
import datetime as dt
import json
import re
import sys
from pathlib import Path

PLACEHOLDERS = (
    "/*__THREE_JS__*/",
    "/*__POSTPROCESS_JS__*/",
    "/*__EZ_TREE_JS__*/",
    "/*__TREE_V8__*/",
    "__TRIP_DATA__",
    "__TEX_DATA__",
    "__TREES__",
)
DT_RE = re.compile(r"^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$")


def parse_dt(s: str) -> dt.datetime:
    return dt.datetime.strptime(s[:16], "%Y-%m-%d %H:%M")


def slot(dt_str: str, minutes: int) -> str:
    d = parse_dt(dt_str)
    m = (d.minute // minutes) * minutes
    return d.strftime("%Y-%m-%d %H:") + f"{m:02d}"


def validate(html_path: Path):
    errors, warnings, info = [], [], {}
    s = html_path.read_text(encoding="utf-8")

    # 1) placeholders / external dependencies
    for ph in PLACEHOLDERS:
        if ph in s:
            errors.append(f"unresolved placeholder: {ph}")
    if re.search(r"<script[^>]+\bsrc\s*=", s, re.I):
        errors.append("external <script src=...> found; page must stay offline single-file")
    if re.search(r"<link[^>]+\bhref\s*=\s*[\"']https?://", s, re.I):
        errors.append("external <link href=http...> found")
    if not re.search(r"const\s+DATA\s*=\s*\{", s):
        errors.append("embedded DATA object not found")
    if "Procedural trees: tree.js" not in s:
        warnings.append("tree-js MIT notice comment missing")
    if "TPOST.EffectComposer" not in s:
        errors.append("post-processing pipeline missing (TPOST.EffectComposer)")
    if "outputEncoding" in s:
        errors.append("legacy renderer.outputEncoding found; r186 requires outputColorSpace")
    if "new THREE.Clock(" in s:
        warnings.append("THREE.Clock is deprecated in r186; use the lightweight timer")
    if "ACESFilmicToneMapping" not in s:
        warnings.append("ACES tone mapping missing")

    # 2) embedded DATA
    m = re.search(r"const DATA = (\{.*?\});\nDATA\.cityPhotos = DATA\.cityPhotos \|\| \[\];", s, re.S)
    if not m:
        errors.append("cannot extract DATA json (expected 'const DATA = {...};' followed by cityPhotos init)")
        return errors, warnings, info
    try:
        data = json.loads(m.group(1))
    except Exception as e:
        errors.append(f"DATA json invalid: {e}")
        return errors, warnings, info

    photos = data.get("photos") or []
    city_photos = data.get("cityPhotos") or []
    stops = data.get("stops") or []
    phases = data.get("phases") or []
    info["photos"] = len(photos)
    info["cityPhotos"] = len(city_photos)
    info["stops"] = len(stops)
    info["phases"] = len(phases)

    for key in ("dem", "stops", "phases", "photos", "labels", "water", "cities", "cities3d"):
        if key not in data:
            errors.append(f"DATA missing top-level key: {key}")

    stop_ids = {x.get("id") for x in stops}
    if len(stop_ids) != len(stops):
        errors.append("duplicate stop ids")
    for i, p in enumerate(photos):
        for k in ("dt", "lat", "lon", "stop", "model", "fn", "thumb"):
            if k not in p:
                errors.append(f"photos[{i}] missing field: {k}")
        if not DT_RE.match(str(p.get("dt", ""))):
            errors.append(f"photos[{i}] bad dt: {p.get('dt')!r}")
        if p.get("stop") not in stop_ids:
            errors.append(f"photos[{i}] unknown stop: {p.get('stop')!r}")
        th = str(p.get("thumb", ""))
        if not (th.startswith("data:image/") or th.startswith("data:image/jpeg;base64,") or th.startswith("data:image/png;base64,")):
            errors.append(f"photos[{i}] thumb is not an embedded data URI")
    for i, p in enumerate(city_photos):
        for k in ("dt", "lat", "lon", "stop", "model", "fn", "thumb"):
            if k not in p:
                errors.append(f"cityPhotos[{i}] missing field: {k}")
        if p.get("stop") not in stop_ids:
            errors.append(f"cityPhotos[{i}] unknown stop: {p.get('stop')!r}")

    def ts(p):
        return parse_dt(p["dt"]) if DT_RE.match(str(p.get("dt", ""))) else dt.datetime.min

    if [ts(p) for p in photos] != sorted(ts(p) for p in photos):
        errors.append("main photos are not sorted by dt")

    # 3) main rule: at most one photo per stop x hour bucket
    main_buckets = collections.Counter((p["stop"], slot(p["dt"], 60)) for p in photos if DT_RE.match(str(p.get("dt", ""))))
    dup_hour = [k for k, c in main_buckets.items() if c > 1]
    if dup_hour:
        warnings.append(f"main photos share stop+hour buckets: {dup_hour[:5]}")
        info["dupHourSlots"] = len(dup_hour)

    # 4) phase and time consistency (relative to first phase t0; assumes phase t0==0)
    if phases:
        if abs(float(phases[0].get("t0", 0))) > 1e-6:
            warnings.append("first phase t0 is not 0; template END_T must match trip duration")
        for i, ph in enumerate(phases):
            if int(ph.get("t0", 0) * 100) > int(ph.get("t1", 0) * 100):
                errors.append(f"phases[{i}] t0 > t1")
            if i and abs(float(phases[i - 1].get("t1", 0)) - float(ph.get("t0", 0))) > 1e-6:
                warnings.append(f"phases[{i}] does not start at previous t1")
        dur = max(float(p.get("t1", 0)) for p in phases)
        info["durationHours"] = round(dur, 2)
        # compare with template END_T / input max
        me = re.search(r"const END_T = ([0-9.]+);", s)
        if me and abs(float(me.group(1)) - dur) > 0.06:
            errors.append(f"template END_T={me.group(1)} != phases duration {dur:.2f}; update BASE_MS/END_T/max")
        mm = re.search(r'id="prog"[^>]*max="([0-9.]+)"', s)
        if mm and abs(float(mm.group(1)) - dur) > 0.06:
            errors.append(f"#prog max={mm.group(1)} != phases duration {dur:.2f}")
        if not re.search(r"const BASE_MS = Date\.UTC\(", s):
            warnings.append("BASE_MS not found as Date.UTC(...)")

    # 5) cities3d and unified PHOTO indices
    c3 = (data.get("cities3d") or {}).get("list") or {}
    order = (data.get("cities3d") or {}).get("order") or []
    n_main = len(photos)
    unified = photos + city_photos
    if order and set(order) != set(c3.keys()):
        errors.append("cities3d.order and cities3d.list keys differ")
    info["cityCounts"] = {}
    for key, v in c3.items():
        idxs = v.get("photos") or []
        info["cityCounts"][key] = len(idxs)
        if not idxs:
            warnings.append(f"city {key}: empty photos list")
        seen_slots = collections.Counter()
        prev_t = None
        for gi in idxs:
            if not isinstance(gi, int) or gi < 0 or gi >= len(unified):
                errors.append(f"city {key}: photo index {gi} out of range (unified {len(unified)})")
                continue
            ph = unified[gi]
            t = ts(ph)
            if prev_t is not None and t < prev_t:
                errors.append(f"city {key}: photos not sorted by time")
            prev_t = t
            seen_slots[slot(ph["dt"], 10)] += 1
        dup10 = [k for k, c in seen_slots.items() if c > 1]
        if dup10:
            errors.append(f"city {key}: duplicate 10-minute slots {dup10[:5]}")
        for fld in ("heights", "tex", "routes", "trees", "labels"):
            if fld not in v:
                warnings.append(f"city {key}: missing field {fld}")
    # 6) counts surfaced by template
    gcount = re.search(r'id="galleryCount"[^>]*>(.*?)<', s)
    if gcount is not None:
        txt = gcount.group(1).strip()
        if not txt:  # count filled dynamically at runtime
            pass
    return errors, warnings, info


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("html")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    p = Path(args.html)
    if not p.exists():
        raise SystemExit(f"ERROR: file not found: {p}")
    errors, warnings, info = validate(p)
    if args.json:
        print(json.dumps({"ok": not errors, "errors": errors, "warnings": warnings, "info": info}, ensure_ascii=False, indent=1))
    else:
        print(f"file: {p} ({p.stat().st_size / 1e6:.2f} MB)")
        print("info:", json.dumps(info, ensure_ascii=False))
        for w in warnings:
            print("WARN:", w)
        for e in errors:
            print("FAIL:", e)
        print("RESULT:", "PASS" if not errors else f"FAIL ({len(errors)} errors)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
