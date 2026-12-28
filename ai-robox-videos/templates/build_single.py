#!/usr/bin/env python3
# (c) 2026 Hardest Tech | See LICENSE.md
"""Packs a scene HTML into ONE file. Usage: python3 templates/build_single.py templates/scene.html final.html [voice.mp3]
The scene HTML must sit in templates/. In it, use audioUrl: window.VOICE_URL."""
import base64, json, pathlib, re, sys

src, dst = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2])
base, root = src.parent, src.parent.parent
uri = lambda p, mime: f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()
html = src.read_text()

# Only the cars the scene names are embedded, to keep the file small.
cars = json.loads((root / "cars/cars.json").read_text())["cars"]
used = [c for c in cars if c["name"] in html]
map_files = sorted(p.name for p in (root / "maps").glob("*.glb"))
used_maps = [m for m in map_files if m in html]
if not used_maps and "realistic_world.glb" in map_files:
    used_maps = ["realistic_world.glb"]
assets = {m: uri(root / "maps" / m, "model/gltf-binary") for m in used_maps}
for c in used:
    assets[c["file"]] = uri(root / "cars" / c["file"], "model/gltf-binary")

html = re.sub(r'<link rel="stylesheet" href="(?!https?:)([^"]+)"\s*/?>',
              lambda m: "<style>" + (base / m[1]).read_text() + "</style>", html)
html = re.sub(r'<script src="(?!https?:)([^"]+)"></script>',
              lambda m: "<script>" + (base / m[1]).read_text().replace("</script", "<\\/script") + "</script>", html)

kit = (base / "world-kit.js").read_text() + (
    "\nTHREE.DefaultLoadingManager.setURLModifier((u) => (window.ASSETS && window.ASSETS[u.split('/').pop()]) || u);\n")
kit = kit.replace("await fetch(carsDir + 'cars.json').then((r) => r.json())", json.dumps({"cars": used}))
kit_uri = "data:text/javascript;base64," + base64.b64encode(kit.encode()).decode()
html = html.replace('"three":', f'"worldkit": "{kit_uri}",\n    "three":', 1).replace("'./world-kit.js'", "'worldkit'")

voice = uri(pathlib.Path(sys.argv[3]), "audio/mpeg") if len(sys.argv) > 3 else ""
data = f"<script>window.ASSETS={json.dumps(assets)};window.VOICE_URL={json.dumps(voice)};</script>\n"
html = html.replace("</head>", data + "</head>", 1)
dst.write_text(html)
print(dst, round(dst.stat().st_size / 1e6, 1), "MB")
