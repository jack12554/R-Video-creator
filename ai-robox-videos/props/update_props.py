#!/usr/bin/env python3
"""props/ folder ke saare .glb scan karke props.json update karta hai."""
import json
from pathlib import Path

here = Path(__file__).parent
manifest = here / "props.json"
old = {p["file"]: p for p in json.loads(manifest.read_text())["props"]} if manifest.exists() else {}
CDN = "https://cdn.jsdelivr.net/gh/jack12554/R-Video-creator@main/ai-robox-videos/props"
props = []
for f in sorted(here.iterdir()):
    if f.suffix.lower() != ".glb":
        continue
    item = old.get(f.name, {
        "name": f.stem,
        "file": f.name,
        "label": f.stem.replace("_", " ").title(),
        "recommendedLength": 1.0,
        "headingOffset": 0,
        "tags": ["prop"],
        "path": f"props/{f.name}",
        "cdnUrl": f"{CDN}/{f.name}",
    })
    item["sizeMB"] = round(f.stat().st_size / (1024 * 1024), 2)
    props.append(item)

manifest.write_text(json.dumps({"props": props}, indent=2) + "\n")
print(f"{len(props)} prop(s) props.json me likh diye")
