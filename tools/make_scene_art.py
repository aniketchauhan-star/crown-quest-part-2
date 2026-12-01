"""
Zippy's Crown Quest: the game's jungle lake and the title sign, from the pictures in art/ (2026-11-30).

Run from the project folder (after swift -O tools/make_title.swift, which puts the temple in place):

    python3 tools/make_scene_art.py

Needs numpy, Pillow and scipy (pip install numpy pillow scipy), and cwebp (brew install webp) for WebP.

The pictures, each drawn whole (the ones that stand alone on one flat key colour, which is taken out):
  art/background/scene.png    the lake: sky, hills, forest, water, paving and the two lawns, no tree
  art/background/tree.png     the big tree at the left (on magenta)
  art/background/branch.png   the leafy branch in the top right corner, already facing left (on magenta)
  art/background/clouds.png   the band of clouds (on green)
  art/ui/sign.png             the title sign, "Zippy's Crown Quest" (on magenta)
  art/ui/ribbon.png           the red ribbon under the sign, for the subtitle (on green; the words are
                              the game's own text, CONTENT.title.subtitle, written on it by js/main.js)
  (art/ui/title background.png, the temple, is put in place by tools/make_title.swift, with Zippy's grip.)

It writes:
  assets/bg/jungle/   01-sky (the scene's sky and hill tops, opaque), 02-clouds, 03-land (the scene with
                      its sky cut away, so the clouds pass behind the hills), 03-shore (the lake's strip
                      of the scene with its open water cut out, drawn over the light on the water, so the
                      light shows only on the water), 04-branch, 05-tree
  assets/bg/band.webp a small copy of the whole scene, for the bands round the stage (styles.css)
  assets/title/logo.webp, ribbon.webp and their places in assets/title/title.json
and their entries in assets/sprites.js (IMAGES, BG_LAYERS): every other line of that file is kept.

Where each piece goes is set below (TREE, BRANCH, CLOUDS, SIGN, RIBBON). The tree and the branch stand
exactly where the old ones stood (measured: the new pictures are the old ones drawn again, crisper), so
Zippy's vine, Grumble's place, Zippy's peek from behind the trunk (PEEK in js/world.js) and the tree's
sway (CROWN in js/world.js) still fit.
"""
import json
import os
import re
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "art")
OUT = os.path.join(ROOT, "assets")
W, H = 1920, 1080  # the stage

# Where the pieces go, in stage px (x, y: the top-left of what is drawn; w: its width as shown).
TREE = {"x": -144, "y": -176, "w": 935}  # the old tree's place (it stood at -131, -185, 915 wide, cut at its top)
BRANCH = {"x": 1352, "y": -4, "w": 674}  # the old branch's place (1350, -14, 671 wide)
CLOUDS = {"x": 330, "y": 236, "w": 1180}  # high over the lake; their lower edges tuck behind the hill tops
# The title sign and its ribbon, on the temple (title background.png, 1672 x 941 px, the frame js/main.js
# places the title's pieces in). The sign is a little higher and smaller than the old one (its middle was at
# 1252, 303, 772 wide), so that with the ribbon under it the two stay clear of Grumble's horns and the crown.
SIGN = {"mid": 1252, "top": 64, "w": 720}
RIBBON = {"w": 572, "over": 0.255}  # its width, and how far up over the sign it lies (a part of the sign's height)
SHOWN = 1920 / 1672 * 1.04  # stage px per title px (the title is shown a touch zoomed)
SHARP = 1.5  # title pieces are kept this much larger than they are shown on the 1920-px stage
BAND = (480, 270)


# ---------------------------------------------------------------- pictures
def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(np.float32)


def key_out(rgb, kind):
    """A drawing alone on one flat key colour (magenta or green): its RGBA, the key taken out.

    Each pixel's 'keyness' says how much of the key colour is in it (magenta: min(r, b) - g; green:
    g - max(r, b)). The drawing's solid inside (what is clearly not the key, 2 px in from its edge)
    keeps its colour. Along its edge, where the drawing was mixed with the key, each pixel gets as much
    opacity as puts it on the line from the key colour to the colour of the nearest solid pixel, and
    the key is taken out of its colour; then what is left of the key's tint goes (magenta: red and blue
    no stronger than green; green: green no stronger than red or blue), so no fringe of the key is left,
    even where a yellow leaf met the magenta."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    keyness = np.minimum(r, b) - g if kind == "magenta" else g - np.maximum(r, b)
    border = np.concatenate([rgb[:4].reshape(-1, 3), rgb[-4:].reshape(-1, 3), rgb[:, :4].reshape(-1, 3), rgb[:, -4:].reshape(-1, 3)])
    K = np.median(border, axis=0)  # the key colour as drawn
    drawn = ndi.binary_opening(keyness < 40, iterations=1)
    lab, n = ndi.label(drawn)
    if n:
        sizes = ndi.sum(drawn, lab, range(1, n + 1))
        drawn = np.isin(lab, 1 + np.where(sizes >= 60)[0])  # specks of noise in the key go
    core = ndi.binary_erosion(drawn, iterations=2)
    dist, (iy, ix) = ndi.distance_transform_edt(~core, return_indices=True)
    F = rgb[iy, ix]
    d = F - K
    alpha = np.clip(((rgb - K) * d).sum(-1) / np.maximum((d * d).sum(-1), 1), 0, 1)
    alpha[core] = 1
    alpha[(dist > 7) | (keyness > 200)] = 0
    a3 = alpha[..., None]
    unmixed = (rgb - (1 - a3) * K) / np.maximum(a3, 1e-3)  # the pixel's own colour, the key taken out
    col = np.where(core[..., None], rgb, np.where(a3 > 0.2, unmixed, F)).clip(0, 255)
    cr, cg, cb = col[..., 0], col[..., 1], col[..., 2]
    if kind == "magenta":
        spill = np.maximum(np.minimum(cr, cb) - cg, 0)
        col[..., 0] -= spill
        col[..., 2] -= spill
    else:
        col[..., 1] = np.minimum(cg, np.maximum(cr, cb))
    return np.dstack([col, alpha * 255]).clip(0, 255)


def trim(rgba, pad=2):
    ys, xs = np.where(rgba[..., 3] > 6)
    x0, y0 = max(0, xs.min() - pad), max(0, ys.min() - pad)
    x1, y1 = min(rgba.shape[1], xs.max() + 1 + pad), min(rgba.shape[0], ys.max() + 1 + pad)
    return rgba[y0:y1, x0:x1]


def resize(rgba, w, h):
    """Smoothly scaled, with its colours premultiplied, so transparent pixels don't darken the edges."""
    a = rgba[..., 3:4] / 255
    pre = np.dstack([rgba[..., :3] * a, rgba[..., 3:4]])
    chans = [np.asarray(Image.fromarray(pre[..., c].astype(np.float32), "F").resize((w, h), Image.LANCZOS)) for c in range(4)]
    out = np.dstack(chans)
    al = np.clip(out[..., 3:4], 0, 255)
    rgb = np.where(al > 0.5, out[..., :3] / np.maximum(al / 255, 1e-6), 0)
    return np.dstack([rgb, al]).clip(0, 255)


def save(rgba, rel, quality=88):
    """Saves a picture under assets/ as WebP (or PNG without cwebp); returns its path for the game."""
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    arr = rgba.round().astype(np.uint8)
    opaque = arr.shape[2] == 3 or arr[..., 3].min() == 255
    png = os.path.splitext(path)[0] + ".png"
    Image.fromarray(arr[..., :3] if opaque else arr, "RGB" if opaque else "RGBA").save(png)
    if not shutil.which("cwebp"):
        return os.path.relpath(png, ROOT).replace(os.sep, "/")
    webp = os.path.splitext(path)[0] + ".webp"
    opts = ["-q", str(quality)] if opaque else ["-q", str(quality), "-alpha_q", "100"]
    r = subprocess.run(["cwebp", "-quiet", "-m", "6", "-sharp_yuv", *opts, png, "-o", webp], capture_output=True)
    if r.returncode != 0:
        sys.exit(f"cwebp could not save {rel}")
    os.remove(png)
    return os.path.relpath(webp, ROOT).replace(os.sep, "/")


def over(back, front, x, y):
    """front (RGBA) laid over back (RGBA, float) at x, y, in place."""
    h, w = front.shape[:2]
    bx0, by0 = max(0, x), max(0, y)
    bx1, by1 = min(back.shape[1], x + w), min(back.shape[0], y + h)
    if bx1 <= bx0 or by1 <= by0:
        return
    f = front[by0 - y:by1 - y, bx0 - x:bx1 - x]
    a = f[..., 3:4] / 255
    region = back[by0:by1, bx0:bx1]
    region[..., :3] = f[..., :3] * a + region[..., :3] * (1 - a)
    region[..., 3:4] = 255 * (a + region[..., 3:4] / 255 * (1 - a))


# ---------------------------------------------------------------- the jungle lake
def sky_of(scene):
    """The sky: the smooth part of the picture reached from its top edge, stopping at the hills' outline."""
    bl = ndi.gaussian_filter(scene, (1.2, 1.2, 0))
    grad = sum(np.hypot(ndi.sobel(bl[..., c], 0), ndi.sobel(bl[..., c], 1)) for c in range(3))
    lab, _ = ndi.label(grad < 25)
    top = set(lab[0][lab[0] > 0].tolist())
    return ndi.binary_fill_holes(np.isin(lab, list(top)))


def water_of(scene, y0, y1):
    """The open water between the far shore and the near one (rows y0..y1): not the bushes and grass on
    its banks. The light on the lake (js/world.js, bgWater) is drawn only here."""
    band = scene[y0:y1]
    r, g, b = band[..., 0], band[..., 1], band[..., 2]
    green = (g > b + 10) & (g > r - 12)  # leaves and grass (the sun's golden path on the water is redder)
    water = ~green
    water = ndi.binary_opening(water, iterations=2)
    water = ndi.binary_closing(water, iterations=3)
    lab, n = ndi.label(water)
    sizes = ndi.sum(water, lab, range(1, n + 1))
    water = lab == 1 + int(np.argmax(sizes))
    water = ndi.binary_erosion(water, iterations=2)  # stay clear of the banks
    return ndi.gaussian_filter(water.astype(np.float32), 1.6)


def build_background():
    scene = np.asarray(Image.open(os.path.join(ART, "background", "scene.png")).convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32)
    layers, images = [], {}

    def add(key, name, rgba, x, y, anim, extra=None, quality=88):
        src = save(rgba, f"bg/jungle/{name}", quality)
        images[key] = {"src": src, "w": int(rgba.shape[1]), "h": int(rgba.shape[0])}
        layers.append(dict({"key": key, "x": x, "y": y, "w": int(rgba.shape[1]), "h": int(rgba.shape[0]), "anim": anim}, **(extra or {})))

    jungle = os.path.join(OUT, "bg", "jungle")
    if os.path.isdir(jungle):
        shutil.rmtree(jungle)  # layers that are gone go too
    sky = sky_of(scene)
    hill_top = int(np.argmin(sky, axis=0)[~sky.all(axis=0)].min())  # the highest point of the hills
    sky_h = int(np.argmin(sky, axis=0).max()) + 8  # (the sky layer goes a little below its lowest point)
    print(f"sky: down to y {sky_h - 8} (hills from y {hill_top})")
    # 1. the sky, with the hills' tops in it, so under the land's soft outline it is the picture itself
    add("bgSky", "01-sky", scene[:sky_h], 0, 0, None, quality=85)
    # 2. the clouds, which glide across the sky behind the hills
    clouds = trim(key_out(load(os.path.join(ART, "background", "clouds.png")), "green"))
    ch = round(clouds.shape[0] * CLOUDS["w"] / clouds.shape[1])
    add("bgClouds", "02-clouds", resize(clouds, CLOUDS["w"], ch), CLOUDS["x"], CLOUDS["y"], "drift")
    # 3. the land: everything but the sky, with a soft outline one pixel wide against it
    land_alpha = ndi.gaussian_filter((~sky).astype(np.float32), 0.7)
    land_alpha[~ndi.binary_dilation(sky, iterations=3)] = 1
    y0 = max(0, hill_top - 4)
    land = np.dstack([scene, land_alpha[..., None] * 255])[y0:]
    add("bgLand", "03-land", land, 0, y0, "shimmer")
    # the water's shape, for the light on it: the light (js/world.js, bgWater) is drawn over the land,
    # in the water's box, and the shore (the box's strip of the picture with the open water cut out of
    # it: the far bank, the bushes, grass and paving) is drawn over the light, so it shows only on the
    # water. (A plain picture over it, not a CSS mask: a mask's picture isn't loaded when the game is
    # opened straight from its folder, file://.)
    mid = scene[:, 700:1250]
    blue = (mid[..., 2] > 190) & (mid[..., 2] - mid[..., 0] > 100) & (mid[..., 2] > mid[..., 1] + 40)  # (the far forest is bluish too, but greener)
    rows = np.where(blue.mean(1) > 0.6)[0]
    rows = rows[rows > max(sky_h, H // 2)]
    runs = np.split(rows, np.where(np.diff(rows) > 1)[0] + 1)
    rows = max(runs, key=len)  # the lake: the longest run of blue rows
    wy0, wy1 = int(rows.min()) - 4, int(rows.max()) + 6
    water = water_of(scene, wy0, wy1)
    shore = np.dstack([scene[wy0:wy1], (1 - water[..., None]) * land_alpha[wy0:wy1, :, None] * 255])
    add("bgShore", "03-shore", shore, 0, wy0, None)
    images["bgShore"].update({"x": 0, "y": wy0})  # (its box is the water's box: js/world.js, WATER)
    print(f"water: y {wy0}..{wy1}")
    # 4. the branch in the top right corner (it joins its tree out of the picture, at its right end)
    branch = trim(key_out(load(os.path.join(ART, "background", "branch.png")), "magenta"))
    bh = round(branch.shape[0] * BRANCH["w"] / branch.shape[1])
    add("bgBranch", "04-branch", resize(branch, BRANCH["w"], bh), BRANCH["x"], BRANCH["y"], "branch", {"flip": True})
    # 5. the big tree at the left
    tree = trim(key_out(load(os.path.join(ART, "background", "tree.png")), "magenta"))
    th = round(tree.shape[0] * TREE["w"] / tree.shape[1])
    tree = resize(tree, TREE["w"], th)
    add("bgTree", "05-tree", tree, TREE["x"], TREE["y"], "crown")
    print(f"tree: {TREE['w']} x {th} at {TREE['x']}, {TREE['y']}")
    # the bands round the stage: the whole scene, small (they blur it)
    full = np.dstack([scene, np.full((H, W, 1), 255.0)])
    over(full, resize(clouds, CLOUDS["w"], ch), CLOUDS["x"], CLOUDS["y"])
    over(full, land, 0, y0)
    over(full, resize(branch, BRANCH["w"], bh), BRANCH["x"], BRANCH["y"])
    over(full, tree, TREE["x"], TREE["y"])
    band = np.asarray(Image.fromarray(full[..., :3].round().astype(np.uint8)).resize(BAND, Image.LANCZOS)).astype(np.float32)
    images["bgBand"] = {"src": save(band, "bg/band", 85), "w": BAND[0], "h": BAND[1]}
    return layers, images


# ---------------------------------------------------------------- the title sign and its ribbon
def build_title():
    tj_path = os.path.join(OUT, "title", "title.json")
    tj = json.load(open(tj_path))
    fx = tj["w"] / 1672  # the temple's px per frame px (it is drawn 1672 px wide)
    sign = trim(key_out(load(os.path.join(ART, "ui", "sign.png")), "magenta"))
    ribbon = trim(key_out(load(os.path.join(ART, "ui", "ribbon.png")), "green"))
    images = {}

    def place(rgba, name, x, y, w):
        """rgba shown w frame px wide with its top-left at x, y; kept SHARP x larger than it is shown."""
        keep = min(rgba.shape[1], round(w * fx * SHOWN * SHARP))
        kh = round(rgba.shape[0] * keep / rgba.shape[1])
        src = save(resize(rgba, keep, kh), f"title/{name}")
        s = round(w * fx / keep, 4)
        entry = {"src": src, "w": keep, "h": kh, "x": round(x * fx, 1), "y": round(y * fx, 1), "s": s}
        tj[name] = entry
        print(f"title: {name} {keep} x {kh}, at {entry['x']}, {entry['y']}, shown {round(keep * s)} x {round(kh * s)}")
        return entry

    sh = SIGN["w"] * sign.shape[0] / sign.shape[1]
    sx, sy = SIGN["mid"] - SIGN["w"] / 2, SIGN["top"]
    place(sign, "logo", sx, sy, SIGN["w"])
    rh = RIBBON["w"] * ribbon.shape[0] / ribbon.shape[1]
    ry = sy + sh * (1 - RIBBON["over"])
    e = place(ribbon, "ribbon", SIGN["mid"] - RIBBON["w"] / 2, ry, RIBBON["w"])
    # where its words go: the front of the ribbon, between its folds (parts of the picture)
    e["text"] = ribbon_face(ribbon)
    print(f"title: the ribbon's face {e['text']} (bottom at {round(ry + rh)} on the temple)")
    with open(tj_path, "w") as f:
        json.dump(tj, f, indent=2, sort_keys=True)
    # (not Zippy and Grumble: since 2026-12-01 the title shows the game's own sprites of them, js/main.js)
    for name, key in (("plate", "tPlate"), ("logo", "tLogo"), ("crown", "tCrown"), ("ribbon", "tRibbon")):
        v = tj[name]
        images[key] = {k: v[k] for k in ("src", "w", "h", "x", "y", "s") if k in v}
        if name == "ribbon":
            images[key].update({"tx": v["text"][0], "ty": v["text"][1], "tw": v["text"][2], "th": v["text"][3]})
    return images


def ribbon_face(rgba):
    """The front of the ribbon, where its words go (x, y, w, h in parts of the picture): the red between
    its gold edges, across the middle of its front (its two tails are folded behind it)."""
    h, w = rgba.shape[:2]
    r, g, b, a = (rgba[..., i] for i in range(4))
    red = (a > 200) & (r > 120) & (g < 70) & (b < 70)
    mid = red[:, w // 2]
    rows = np.where(mid)[0]
    y0, y1 = rows.min(), rows.max()
    # the front's ends: where, along its middle row, the red stops at the dark outline of the folds
    row = red[(y0 + y1) // 2]
    xs = np.where(row)[0]
    runs = np.split(xs, np.where(np.diff(xs) > 3)[0] + 1)
    front = max(runs, key=len)
    return [round(front.min() / w, 4), round(y0 / h, 4), round((front.max() - front.min()) / w, 4), round((y1 - y0) / h, 4)]


# ---------------------------------------------------------------- assets/sprites.js
def write_sprites(images, layers):
    path = os.path.join(OUT, "sprites.js")
    text = open(path, encoding="utf-8").read()

    def line(k, v):
        inner = ", ".join(f"{kk}: {json.dumps(vv)}" for kk, vv in v.items())
        return f"  {k}: {{ {inner} }},"

    m = re.search(r"window\.IMAGES = \{\n(.*?)\n\};", text, re.S)
    lines = m.group(1).split("\n")
    keys = [re.match(r"\s*(\w+):", l).group(1) for l in lines]
    # the old jungle's layers that are gone (bgMountains, bgLake…) go; the rest is replaced in place, and new
    # ones go where the jungle's (or the title's) other pictures are
    out = []
    for k, l in zip(keys, lines):
        if k.startswith("bg") and k not in images:
            continue
        out.append(line(k, images[k]) if k in images else l)
    have = {re.match(r"\s*(\w+):", l).group(1) for l in out}
    for k, v in images.items():
        if k in have:
            continue
        family = "t" if k.startswith("t") and k[1].isupper() else "bg"
        last = max(i for i, l in enumerate(out) if re.match(r"\s*" + family + r"[A-Z]", l))
        out.insert(last + 1, line(k, v))
    text = text[: m.start(1)] + "\n".join(out) + text[m.end(1):]
    text = re.sub(r"window\.BG_LAYERS = \[.*?\];", "window.BG_LAYERS = " + json.dumps(layers, indent=2) + ";", text, flags=re.S)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    print("wrote assets/sprites.js (IMAGES: the jungle and the title; BG_LAYERS)")


def main():
    for p in ("background/scene.png", "background/tree.png", "background/branch.png", "background/clouds.png", "ui/sign.png", "ui/ribbon.png"):
        if not os.path.exists(os.path.join(ART, p)):
            sys.exit(f"Missing art/{p}")
    layers, images = build_background()
    images.update(build_title())
    write_sprites(images, layers)


if __name__ == "__main__":
    main()
