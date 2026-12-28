#!/usr/bin/env python3
"""maps/ folder ke saare .glb scan karke maps.json update karta hai."""
import json
from pathlib import Path

here = Path(__file__).parent
manifest = here / "maps.json"
old = {m["file"]: m for m in json.loads(manifest.read_text())["maps"]} if manifest.exists() else {}
CDN = "https://cdn.jsdelivr.net/gh/jack12554/R-Video-creator@main/ai-robox-videos/maps"
maps = []
for f in sorted(here.iterdir()):
    if f.suffix.lower() != ".glb":
        continue
    item = old.get(f.name, {
        "name": f.stem,
        "file": f.name,
        "label": f.stem.replace("_", " ").title(),
        "path": f"maps/{f.name}",
        "cdnUrl": f"{CDN}/{f.name}",
    })
    item["sizeMB"] = round(f.stat().st_size / (1024 * 1024), 2)
    maps.append(item)

manifest.write_text(json.dumps({"maps": maps}, indent=2) + "\n")
print(f"{len(maps)} map(s) maps.json me likh diye")
