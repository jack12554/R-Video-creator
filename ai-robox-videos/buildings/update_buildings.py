#!/usr/bin/env python3
"""buildings/ folder ke saare .glb scan karke buildings.json update karta hai."""
import json
from pathlib import Path

here = Path(__file__).parent
manifest = here / "buildings.json"
old = {b["file"]: b for b in json.loads(manifest.read_text())["buildings"]} if manifest.exists() else {}
CDN = "https://cdn.jsdelivr.net/gh/jack12554/R-Video-creator@main/ai-robox-videos/buildings"
buildings = []
for f in sorted(here.iterdir()):
    if f.suffix.lower() != ".glb":
        continue
    item = old.get(f.name, {
        "name": f.stem,
        "file": f.name,
        "label": f.stem.replace("_", " ").title(),
        "recommendedHeight": 8.0,
        "headingOffset": 0,
        "tags": ["building"],
        "path": f"buildings/{f.name}",
        "cdnUrl": f"{CDN}/{f.name}",
    })
    item["sizeMB"] = round(f.stat().st_size / (1024 * 1024), 2)
    buildings.append(item)

manifest.write_text(json.dumps({"buildings": buildings}, indent=2) + "\n")
print(f"{len(buildings)} building(s) buildings.json me likh di")
