#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build a DEM grid (DATA.dem) from AWS Terrarium elevation tiles.

Tiles: https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
Decode: elev(m) = R*256 + G + B/256 - 32768

Example:
  python build_dem_grid.py --bbox 113.6,132.6,38.2,48.2 --gw 340 --gh 240 \
      --zoom 8 --out dem_grid.json --cache dem_cache
  python build_dem_grid.py --bbox 126.3,126.98,45.52,45.97 --gw 260 --gh 245 \
      --zoom 11 --out city_harbin_dem.json --no-preview
"""
import argparse
import json
import math
import os
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"


def lon2x(lon: float, z: int) -> float:
    return (lon + 180.0) / 360.0 * (2 ** z)


def lat2y(lat: float, z: int) -> float:
    s = math.sin(math.radians(lat))
    return (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * (2 ** z)


def fetch_tile(x, y, z, cache: Path, proxy: str = ""):
    p = cache / f"{x}_{y}.png"
    if p.exists() and p.stat().st_size > 1000:
        return True
    opener = urllib.request.build_opener()
    if proxy:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({"http": proxy, "https": proxy}))
    opener.addheaders = [("User-Agent", "Mozilla/5.0 (travel-3d-footprint-map DEM builder)")]
    url = TILE_URL.format(z=z, x=x, y=y)
    for _ in range(3):
        try:
            with opener.open(url, timeout=30) as r:
                raw = r.read()
            if raw[:4] == b"\x89PNG":
                p.write_bytes(raw)
                return True
        except Exception:
            pass
    return False


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--bbox", required=True, help="lonMin,lonMax,latMin,latMax")
    ap.add_argument("--gw", type=int, default=340, help="output grid width (cols)")
    ap.add_argument("--gh", type=int, default=240, help="output grid height (rows, row 0 = north)")
    ap.add_argument("--zoom", type=int, default=8, help="terrarium zoom: z8 region, z11 city")
    ap.add_argument("--out", required=True)
    ap.add_argument("--cache", default="", help="tile cache dir (default: ./dem_cache_z{zoom})")
    ap.add_argument("--proxy", default="", help="optional HTTP(S) proxy, e.g. http://127.0.0.1:7890")
    ap.add_argument("--no-preview", action="store_true")
    args = ap.parse_args()

    lon_min, lon_max, lat_min, lat_max = [float(v) for v in args.bbox.split(",")]
    z = args.zoom
    cache = Path(args.cache or f"dem_cache_z{z}")
    cache.mkdir(parents=True, exist_ok=True)

    x0, x1 = math.floor(lon2x(lon_min, z)), math.floor(lon2x(lon_max, z))
    y0, y1 = math.floor(lat2y(lat_max, z)), math.floor(lat2y(lat_min, z))  # north image row smaller
    tiles = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    print(f"tiles x {x0}..{x1}, y {y0}..{y1}, count {len(tiles)}")
    with ThreadPoolExecutor(8) as ex:
        ok = list(ex.map(lambda t: fetch_tile(t[0], t[1], z, cache, args.proxy), tiles))
    if not all(ok):
        raise SystemExit(f"ERROR: failed to fetch {ok.count(False)}/{len(tiles)} tiles (check network/proxy)")

    W, H = (x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256
    mosaic = np.zeros((H, W), dtype=np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            im = np.asarray(Image.open(cache / f"{x}_{y}.png").convert("RGB"), dtype=np.float32)
            elev = im[:, :, 0] * 256.0 + im[:, :, 1] + im[:, :, 2] / 256.0 - 32768.0
            mosaic[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = elev

    GW, GH = args.gw, args.gh
    lons = np.linspace(lon_min, lon_max, GW)
    lats = np.linspace(lat_max, lat_min, GH)  # row 0 = north
    px = np.array([lon2x(v, z) * 256 for v in lons]) - x0 * 256 - 0.5
    py = np.array([lat2y(v, z) * 256 for v in lats]) - y0 * 256 - 0.5
    PX, PY = np.meshgrid(px, py)
    xi = np.clip(np.floor(PX).astype(int), 0, W - 2)
    yi = np.clip(np.floor(PY).astype(int), 0, H - 2)
    fx = np.clip(PX - xi, 0, 1)
    fy = np.clip(PY - yi, 0, 1)
    h = (mosaic[yi, xi] * (1 - fx) * (1 - fy) + mosaic[yi, xi + 1] * fx * (1 - fy)
         + mosaic[yi + 1, xi] * (1 - fx) * fy + mosaic[yi + 1, xi + 1] * fx * fy)
    h = np.clip(h, 0, None).astype(np.int32)

    out = {
        "lonMin": lon_min, "lonMax": lon_max, "latMin": lat_min, "latMax": lat_max,
        "gw": GW, "gh": GH, "heights": h.flatten().tolist(),
    }
    Path(args.out).write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    print(f"saved {args.out} | grid {GW}x{GH} | elevation min/max/mean = {h.min()}/{h.max()}/{round(float(h.mean()))} m")

    if not args.no_preview:
        gx, gy = np.gradient(h.astype(float))
        shade = np.clip(0.5 + (gx * 0.5 - gy * 0.5) / 60.0, 0, 1)
        img = (np.clip(h / max(1.0, float(h.max())) * 255.0, 0, 255)).astype(np.uint8)
        prev = Path(args.out).with_name(Path(args.out).stem + "_preview.png")
        Image.fromarray(img).save(prev)
        print("preview:", prev)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
