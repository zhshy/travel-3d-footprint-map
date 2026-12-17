#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Select representative photos per time bucket from a GPS/EXIF metadata list.

Input JSON: list of objects with at least {"dt":"YYYY-MM-DD HH:MM","lat":..,"lon":..};
typical extra fields: model, fn, rec, city, stop. All fields are preserved.

Selection rule (same convention as the 3D footprint map):
  - trim dt to "YYYY-MM-DD HH:MM";
  - optionally filter by --start/--end and --bbox;
  - group by fixed bucket (--step-min 60 = main map hourly rule, 10 = city maps);
  - within a bucket pick highest model priority (--prefer order), then earliest dt;
  - optional --min-gap-min enforces a hard spacing between kept photos (strict mode);
  - optional --exclude-files removes already-used fn (e.g. deleted photos or main picks).

Example:
  python select_photos.py --photos photos_gps.json --out picks_hourly.json \
      --start "2026-02-12 14:30" --end "2026-02-22 16:00" --step-min 60 \
      --prefer "NIKON Z 7_2,iPhone 16 Pro,iPhone 14 Pro Max,iPhone 15 Pro,iPhone 15"
"""
import argparse
import collections
import datetime as dt
import json
import sys
from pathlib import Path


def parse_dt(s: str) -> dt.datetime:
    return dt.datetime.strptime(s[:16], "%Y-%m-%d %H:%M")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--photos", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--step-min", type=int, default=60)
    ap.add_argument("--start", default="", help='"YYYY-MM-DD HH:MM" inclusive')
    ap.add_argument("--end", default="", help='"YYYY-MM-DD HH:MM" inclusive')
    ap.add_argument("--bbox", default="", help="lonMin,lonMax,latMin,latMax")
    ap.add_argument("--prefer", default="NIKON Z 7_2,iPhone 16 Pro,iPhone 14 Pro Max,iPhone 15 Pro,iPhone 15")
    ap.add_argument("--exclude-files", default="", help="comma separated fn to skip")
    ap.add_argument("--exclude-slots-from", default="", help="selected JSON; skip buckets already occupied by its photos")
    ap.add_argument("--min-gap-min", type=float, default=0, help="strict minimum minutes between kept photos (0=off)")
    ap.add_argument("--keep-all-models", action="store_true")
    args = ap.parse_args()

    rows = json.loads(Path(args.photos).read_text(encoding="utf-8"))
    if not isinstance(rows, list):
        raise SystemExit("ERROR: --photos must be a JSON list")
    prefer = [x.strip().lower() for x in args.prefer.split(",") if x.strip()]
    excl_files = {x.strip() for x in args.exclude_files.split(",") if x.strip()}
    t0 = parse_dt(args.start) if args.start else None
    t1 = parse_dt(args.end) if args.end else None
    box = [float(x) for x in args.bbox.split(",")] if args.bbox else None
    occupied = set()
    if args.exclude_slots_from:
        prev = json.loads(Path(args.exclude_slots_from).read_text(encoding="utf-8"))
        for p in prev:
            d = parse_dt(p["dt"])
            m = (d.minute // args.step_min) * args.step_min
            slot = d.strftime("%Y-%m-%d %H:") + f"{m:02d}"
            occupied.add((str(p.get("stop", "")), slot))

    def prio(r):
        m = str(r.get("model", "")).lower()
        if args.keep_all_models:
            return 0
        for i, name in enumerate(prefer):
            if name in m:
                return i
        return len(prefer)

    buckets = collections.defaultdict(list)
    skipped = 0
    for r in rows:
        if "dt" not in r or "lat" not in r or "lon" not in r:
            continue
        r["dt"] = str(r["dt"])[:16]
        try:
            d = parse_dt(r["dt"])
        except Exception:
            continue
        if t0 and d < t0:
            continue
        if t1 and d > t1:
            continue
        if box and not (box[0] <= float(r["lon"]) <= box[1] and box[2] <= float(r["lat"]) <= box[3]):
            continue
        if r.get("fn") in excl_files:
            skipped += 1
            continue
        m = (d.minute // args.step_min) * args.step_min
        slot = d.strftime("%Y-%m-%d %H:") + f"{m:02d}"
        key = (str(r.get("stop", "")), slot) if args.exclude_slots_from else slot
        if key in occupied:
            skipped += 1
            continue
        buckets[key].append(r)

    picks = []
    for key in sorted(buckets, key=lambda k: (k[-1] if isinstance(k, tuple) else k)):
        cand = sorted(buckets[key], key=lambda r: (prio(r), r["dt"], str(r.get("fn", ""))))
        picks.append(cand[0])
    picks.sort(key=lambda r: (r["dt"], str(r.get("fn", ""))))

    if args.min_gap_min > 0:
        kept = []
        last = None
        dropped = 0
        for p in picks:
            t = parse_dt(p["dt"])
            if last is not None and (t - last).total_seconds() < args.min_gap_min * 60:
                dropped += 1
                continue
            kept.append(p)
            last = t
        print(f"min-gap strict: dropped {dropped} photos closer than {args.min_gap_min} min")
        picks = kept

    Path(args.out).write_text(json.dumps(picks, ensure_ascii=False, indent=1), encoding="utf-8")
    models = collections.Counter(p.get("model", "?") for p in picks)
    print(f"selected {len(picks)} photos ({len(buckets)} candidate buckets, skipped {skipped}) -> {args.out}")
    print("models:", dict(models))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
