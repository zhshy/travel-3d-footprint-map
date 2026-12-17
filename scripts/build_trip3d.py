#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Compose a single-file offline 3D travel footprint map HTML.

Injects trip data, Three.js r186, post-processing addons (EffectComposer /
UnrealBloom / OutputPass), tree-js (ez-tree), tree_v8 helpers, terrain
texture and tree point list into assets/trip3d_template.html.

Usage:
  python build_trip3d.py --data trip3d_data.json --out map.html
  python build_trip3d.py --data data.json --out map.html --trees trees.json \
      --tex terrain_tex.jpg --title "川西 · 3D 足迹地图"
"""
import argparse
import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_TEMPLATE = ROOT / "assets" / "trip3d_template.html"
DEFAULT_THREE = ROOT / "assets" / "lib" / "three.r186.min.js"
DEFAULT_POST = ROOT / "assets" / "lib" / "postprocess.r186.iife.js"
DEFAULT_EZ = ROOT / "assets" / "lib" / "ez-tree.iife.js"
DEFAULT_TREE_V8 = ROOT / "assets" / "lib" / "tree_v8.js"
DEFAULT_TEX = ROOT / "assets" / "terrain_tex_placeholder.jpg"

PLACEHOLDERS = (
    "/*__THREE_JS__*/",
    "/*__POSTPROCESS_JS__*/",
    "/*__EZ_TREE_JS__*/",
    "/*__TREE_V8__*/",
    "__TRIP_DATA__",
    "__TEX_DATA__",
    "__TREES__",
)


def data_uri(path: Path, mime: str) -> str:
    raw = path.read_bytes()
    if not raw:
        raise SystemExit(f"ERROR: empty file: {path}")
    return f"data:{mime};base64," + base64.b64encode(raw).decode("ascii")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--data", required=True, help="trip3d_data.json path")
    ap.add_argument("--out", required=True, help="output single-file HTML path")
    ap.add_argument("--template", default=str(DEFAULT_TEMPLATE))
    ap.add_argument("--three", default=str(DEFAULT_THREE), help="Three.js r186 minified bundle")
    ap.add_argument("--postprocess", default=str(DEFAULT_POST), help="post-processing IIFE bundle (global TPOST)")
    ap.add_argument("--ez-tree", default=str(DEFAULT_EZ), help="tree-js IIFE bundle (global EZTree)")
    ap.add_argument("--tree-v8", default=str(DEFAULT_TREE_V8), help="buildTreeSet / tree patches script")
    ap.add_argument("--trees", default="", help="JSON list of [lon, lat] tree points (default: [])")
    ap.add_argument("--tex", default="", help="terrain texture JPEG (default: placeholder)")
    ap.add_argument("--title", default="", help="replace <title> text (optional)")
    args = ap.parse_args()

    tpl = Path(args.template).read_text(encoding="utf-8")
    for ph in PLACEHOLDERS:
        n = tpl.count(ph)
        if n != 1:
            raise SystemExit(f"ERROR: template placeholder {ph!r} must occur once, got {n}")

    # Validate data JSON and minify compactly so the HTML stays smaller.
    data_obj = json.loads(Path(args.data).read_text(encoding="utf-8"))
    if not isinstance(data_obj, dict) or "photos" not in data_obj:
        raise SystemExit("ERROR: --data must be a trip3d_data.json object containing 'photos'")
    data_txt = json.dumps(data_obj, ensure_ascii=False, separators=(",", ":"))

    trees_txt = "[]"
    if args.trees:
        trees_obj = json.loads(Path(args.trees).read_text(encoding="utf-8"))
        if not isinstance(trees_obj, list):
            raise SystemExit("ERROR: --trees must be a JSON list of [lon, lat]")
        trees_txt = json.dumps(trees_obj, separators=(",", ":"))

    tex_path = Path(args.tex) if args.tex else DEFAULT_TEX
    tex_uri = data_uri(tex_path, "image/jpeg")

    three = Path(args.three).read_text(encoding="utf-8")
    post = Path(args.postprocess).read_text(encoding="utf-8")
    ez = Path(args.ez_tree).read_text(encoding="utf-8")
    tree_v8 = Path(args.tree_v8).read_text(encoding="utf-8")

    for name, val in (("data", data_txt), ("trees", trees_txt)):
        if "</script" in val.lower():
            raise SystemExit(f"ERROR: {name} contains '</script', cannot inline safely")
    for name, val in (("three", three), ("postprocess", post), ("ez-tree", ez), ("tree_v8", tree_v8)):
        if "</script" in val.lower():
            raise SystemExit(f"ERROR: {name} contains '</script', cannot inline safely")

    html = (
        tpl.replace("/*__THREE_JS__*/", three)
        .replace("/*__POSTPROCESS_JS__*/", post)
        .replace("/*__EZ_TREE_JS__*/", ez)
        .replace("/*__TREE_V8__*/", tree_v8)
        .replace("__TRIP_DATA__", data_txt)
        .replace("__TEX_DATA__", tex_uri)
        .replace("__TREES__", trees_txt)
    )

    if args.title:
        html = re.sub(r"<title>.*?</title>", "<title>" + args.title.replace("&", "&amp;").replace("<", "&lt;") + "</title>", html, count=1, flags=re.S)

    for ph in PLACEHOLDERS:
        if ph in html:
            raise SystemExit(f"ERROR: unresolved placeholder after injection: {ph}")

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    mb = len(html.encode("utf-8")) / 1e6
    print(f"built {out} ({mb:.2f} MB) | photos={len(data_obj.get('photos', []))} "
          f"cityPhotos={len(data_obj.get('cityPhotos', []))} trees={len(json.loads(trees_txt))}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
