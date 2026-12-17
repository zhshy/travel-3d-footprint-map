#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Decode Fog of World (世界迷雾) sync tiles into lit cell coordinates.

Tile format (from CaviarChen/Fog-of-World-Data-Parser, reverse engineered):
- Filename: 12 chars; chars [4:-2] encode tile id in base-14-ish masks:
  digit masks MASK1="olhwjsktri" (0..9), MASK2="eizxdwknmo" (also 0..9).
  tid = tx + ty*512; coordinates X/Y are in 1/8192 degree grid.
- zlib decompress -> 128*128 uint16 header -> for each active block
  512 bytes bitmap (64 rows x 64 cols) + 3 bytes, plus 128*128*2 header.
- Each active cell maps to global index (tx*8192 + bx*64 + cx, ty*8192 + by*64 + cy);
  lon = X/8192, lat = mercator(Y/8192) in tile_lnglat().

Example:
  python parse_fog_tiles.py --src "F:/FogOfWorld-Sync" \
      --bbox 113.5,132.8,37.8,48.8 --out fog_cells_region.json
"""
import argparse
import json
import math
import os
import struct
import zlib
from collections import defaultdict
from pathlib import Path

MASK1 = "olhwjsktri"
MASK2 = "eizxdwknmo"
ENC = {k: v for v, k in enumerate(MASK1)}


def tile_lnglat(X, Y):
    lng = X / 512 * 360 - 180
    lat = math.degrees(math.atan(math.sinh(math.pi - 2 * math.pi * Y / 512)))
    return lng, lat


def parse_tile(fn, data):
    tid = 0
    for ch in fn[4:-2]:
        tid = tid * 10 + ENC[ch]
    tx, ty = tid % 512, tid // 512
    d = zlib.decompress(data)
    header = struct.unpack("<%dH" % (128 * 128), d[:128 * 128 * 2])
    cells = []
    for i, bidx in enumerate(header):
        if bidx == 0:
            continue
        bx, by = i % 128, i // 128
        off = 128 * 128 * 2 + (bidx - 1) * (512 + 3)
        blob = d[off:off + 512]
        if len(blob) < 512:
            continue
        for row_i in range(64):
            row = blob[row_i * 8:(row_i + 1) * 8]
            if not any(row):
                continue
            for bi, byte in enumerate(row):
                if byte == 0:
                    continue
                for bit in range(8):
                    if byte & (1 << (7 - bit)):
                        cx = bi * 8 + bit
                        cells.append((tx * 8192 + bx * 64 + cx, ty * 8192 + by * 64 + row_i))
    return tx, ty, cells


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="Fog of World sync directory containing 12-char tile files")
    ap.add_argument("--bbox", required=True, help="lonMin,lonMax,latMin,latMax to keep")
    ap.add_argument("--out", required=True, help="output JSON list of [lon, lat]")
    ap.add_argument("--summary", action="store_true", help="print 0.5-degree coarse cluster counts")
    args = ap.parse_args()
    lon_min, lon_max, lat_min, lat_max = [float(v) for v in args.bbox.split(",")]

    src = Path(args.src)
    if not src.is_dir():
        raise SystemExit(f"ERROR: source directory not found: {src}")
    pts = []
    hit_tiles = 0
    bad = 0
    for fn in sorted(os.listdir(src)):
        p = src / fn
        if not p.is_file() or len(fn) < 8:
            continue
        try:
            tx, ty, cells = parse_tile(fn, p.read_bytes())
        except Exception:
            bad += 1
            continue
        lng0, lat0 = tile_lnglat(tx, ty)
        lng1, lat1 = tile_lnglat(tx + 1, ty + 1)
        if lng1 < lon_min or lng0 > lon_max or lat1 > lat_max or lat0 < lat_min:
            continue
        hit_tiles += 1
        for (X, Y) in cells:
            lng, lat = tile_lnglat(X / 8192, Y / 8192)
            if lon_min <= lng <= lon_max and lat_min <= lat <= lat_max:
                pts.append([round(lng, 5), round(lat, 5)])
    out = Path(args.out)
    out.write_text(json.dumps(pts, separators=(",", ":")), encoding="utf-8")
    print(f"tiles hit: {hit_tiles}, bad/skipped tiles: {bad}, cells: {len(pts)}")
    if pts:
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        print(f"bbox of cells: lon {min(xs)}..{max(xs)}, lat {min(ys)}..{max(ys)}")
        if args.summary:
            cnt = defaultdict(int)
            for lng, lat in pts:
                cnt[(round(lat * 2) / 2, round(lng * 2) / 2)] += 1
            for k, v in sorted(cnt.items(), key=lambda kv: -kv[1])[:30]:
                print("  ", k, v)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
