"""Render the still images used when a visitor prefers reduced motion or has no WebGL.
Start `npm run dev -- --port 5199` first, then run this file. Needs playwright and Pillow."""
import base64, io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).parent.parent / "src/assets"
BASE = dict(scene="cherry", open=0, fly=0, peel=0, wet=0, rain=0, cx=0, cox=0, coy=0, clift=0, cover=0, trio=0, ex=0, coil=0, puck=0, over=0, ox=0, oy=0, lift=0, water=0, px=0, py=0, bar=0)
SHOTS = {
    "cherry": (dict(caz=.35, cel=.12, cdist=10), 1100),
    "cherryOpen": (dict(open=1, cover=1, caz=.5, cel=.16), 1300),
    "arabica": (dict(scene="trio", trio=0), 700),
    "robusta": (dict(scene="trio", trio=1), 700),
    "liberica": (dict(scene="trio", trio=2), 700),
    "machineOpen": (dict(scene="machine", ex=1, ty=7.6, az=.5, el=.08, dist=25, water=1), 1500),
}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport=dict(width=1000, height=1000), device_scale_factor=1.9)
    pg.goto("http://localhost:5199/"); pg.wait_for_function("window.snap"); pg.wait_for_timeout(6000)
    for name, (state, size) in SHOTS.items():
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        url = pg.evaluate("s => { Object.assign(S, s); shadow.current.visible = false; snap(); return snap() }", {**BASE, **state})
        im = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGBA")
        im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
        im.thumbnail((size, size), Image.LANCZOS)
        im.save(OUT / f"{name}.webp", quality=84, method=6)
        print(name, im.size, (OUT / f"{name}.webp").stat().st_size)
    b.close()
