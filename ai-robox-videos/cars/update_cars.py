#!/usr/bin/env python3
"""cars/ folder ke saare .glb scan karke cars.json banata hai. Purani settings bachi rehti hain."""
import json
from pathlib import Path

here = Path(__file__).parent
manifest = here / "cars.json"
old = {c["file"]: c for c in json.loads(manifest.read_text())["cars"]} if manifest.exists() else {}
cars = [
    old.get(f.name, {"name": f.stem, "file": f.name, "length": 4.4, "headingOffset": 0})
    for f in sorted(here.iterdir()) if f.suffix.lower() == ".glb"
]
manifest.write_text(json.dumps({"cars": cars}, indent=2) + "\n")
print(f"{len(cars)} car(s) cars.json me likh di")
