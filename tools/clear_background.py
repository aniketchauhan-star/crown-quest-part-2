#!/usr/bin/env python3
"""The jungle lake behind the balance, uncluttered (asked 2026-12-08: "please remove the mountains and
1 cloud only there and remove fars trees ... i need background unclutterd").

Remakes the background's layers in assets/bg/ from the ones the game had before (in git: SOURCE), and
points assets/sprites.js at them:
  jungle/01-sky.webp     the sky alone: no mountain tops, and carried on down to the horizon (SKY_H
                         rows: it was 472, the land and its hills hid the rest). Down to row Y0 it is
                         the painted sky (no mountain reached above row 308); below, each column eases
                         into the horizon's glow (HORIZON) by row Y1, with the painted sky's colour and
                         slope at Y0, so no join shows. Only the row above the mountains is used, never
                         the sky seen between them, which was lower down and warmer and would leave a
                         faint wave of their outline.
  jungle/02-clouds.webp  one cloud: the right one, with the big puff (the left one is erased); its
                         strip now glides higher (CLOUD_Y; it was at y 236), above the beam and the
                         hub, so the cloud never passes behind the balance
  jungle/03-land.webp    no mountains and no forest across the lake: the lake meets the sky at a level
                         horizon (HZ). The far bank sloped a few px; the water's first rows are painted
                         again, a thin bright line catching the sky's glow, then the calm far water,
                         which becomes the lake's own water a dozen rows down
  jungle/03-shore.webp   the shore strip over the light on the water, its far bank gone the same way
  band.webp              the small copy of the whole scene for the bands round the stage
  jungle/06-calm.webp    the ground of the calm scene, with no grass (asked 2026-12-08, of the side view:
  jungle/06-calm-beyond.webp   "remove this grass also"): laid over the land and the shore from stage
                         row CALM_Y down, it fades in behind the maths (js/world.js, CALM; styles.css,
                         .bg-calm), the lawns and the bushes by the shore going with the tree. The
                         paving goes on to both edges: in each row of slabs the middle slab (between its
                         two joints, measured on the picture) is laid again and again, so the joints
                         further out lean further over, as the ground's own perspective has them; where
                         the bushes stood by the lake is lake (on the left the water beside them turned
                         round, on the right the water above them turned upside down about one level
                         line, so the sun's light on it carries on). -beyond is the same ground past the
                         scene's right edge, for the side views (the paving carries on there too, not
                         turned round, so no joints meet in a V at the edge), already turned round for
                         the box it stands in (js/world.js, mirrorBackground)
  jungle/06-low-sky.webp the low horizon of Balance 1's working (design sheet's A5, chosen 2026-12-09: "the
  jungle/06-low-sea.webp sea and floor move down, so all the maths can sit on plain sky"): the view looks
                         LOW_UP px higher there (CQ.ASIDE.low, js/activities.js), so the horizon and the
                         paving stand lower on the screen. -sky is the sky with no sun: each row the
                         colour of the sky's clear left side, stretched from rows 0..HZ to LOW_TOP..HZ
                         (so it carries on up past the scene's top, where the view now looks), narrow:
                         the game stretches it across. -sea is the lake with no sun's light on it, rows
                         SEA_Y0..SEA_Y1 (down to the line where it meets the paving), across the scene
                         and its copy past the right edge: the clear water on the left, laid again and
                         again, turned round every other time, so no join shows (js/world.js, LOW;
                         styles.css, .bg-low)
Everything else (the paving, the lawns, the bushes by the shore, the tree, the branch) is as it was.

The game has not used 06-calm*.webp or 06-low-*.webp since 2026-12-09: behind the maths the scene fades to
dark again, its grass and all (asked: "Make like before, fade black… the grass should there"). A plain run
no longer writes them; --calm and --low still make them, should they be wanted again.

Needs Python 3 with numpy, Pillow and scipy, and git. Run from the project folder:
    python3 tools/clear_background.py           everything the game uses
    python3 tools/clear_background.py --calm    only the calm scene's ground, from the land and shore there
    python3 tools/clear_background.py --low     only the low horizon's sky and sea, from the pictures there
"""
import io
import os
import re
import sys
import subprocess

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = "9e90eba"  # the commit with the old layers (mountains, forest, two clouds)
W = 1920
LAND_Y, SHORE_Y = 306, 623  # where the land and the shore strip start on the stage (assets/sprites.js)
HZ = 627  # the level horizon: the lake's first row (stage px)
SKY_H = 632  # the sky reaches a few rows under the water's top edge, so nothing shows between
Y0, Y1 = 300, 520  # the painted sky down to Y0; the horizon's glow from Y1 down
CLOUD_Y = 80  # the cloud strip's top on the stage
KEEP_CLOUD_FROM = 620  # the cloud strip's px: the left cloud is x 1..589, the right one 652..1178

# The horizon's colour, left to right: the warm glow the valleys between the mountains showed (a soft
# pink at the far left, peach in the middle), a little lighter, and brightest at the right, where the
# sun's glow is (its light lies on the water there).
HORIZON = [
    (0, (246, 204, 198)),
    (380, (251, 205, 186)),
    (820, (254, 208, 176)),
    (1220, (255, 214, 168)),
    (1520, (255, 226, 162)),
    (1720, (255, 240, 176)),
    (1920, (255, 232, 168)),
]


def old(name):
    """A picture as the game had it before (SOURCE), as floats."""
    data = subprocess.run(["git", "show", f"{SOURCE}:assets/bg/{name}.webp"], cwd=ROOT, check=True, capture_output=True).stdout
    return np.array(Image.open(io.BytesIO(data))).astype(np.float64)


def smoothstep(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def as_bytes(a):
    return np.clip(np.round(a), 0, 255).astype(np.uint8)


def horizon_colour():
    xs = np.arange(W, dtype=np.float64)
    px = [p[0] for p in HORIZON]
    out = np.stack([np.interp(xs, px, [p[1][c] for p in HORIZON]) for c in range(3)], -1)
    return ndi.gaussian_filter1d(out, 60, axis=0, mode="nearest")


def make_sky(sky0, hcol):
    top = ndi.gaussian_filter1d(sky0[Y0 - 4 : Y0 + 1].mean(0), 20, axis=0, mode="nearest")
    slope = (sky0[Y0 - 3 : Y0 + 1].mean(0) - sky0[Y0 - 23 : Y0 - 19].mean(0)) / 20.0
    slope = ndi.gaussian_filter1d(slope, 40, axis=0, mode="nearest")
    span = float(Y1 - Y0)
    sky = np.zeros((SKY_H, W, 3))
    sky[:Y0] = sky0[:Y0]
    for y in range(Y0, SKY_H):
        t = min((y - Y0) / span, 1.0)
        # a cubic: leaves Y0 with the painted sky's colour and slope, arrives at Y1 with no slope
        v = (2 * t**3 - 3 * t**2 + 1) * top + (t**3 - 2 * t**2 + t) * span * slope + (-2 * t**3 + 3 * t**2) * hcol
        haze = 0.10 * smoothstep((y - 560) / (HZ - 560))  # a little lighter right down at the horizon
        sky[y] = v + (255 - v) * haze
    # the painted sky's fine grain, so the new part looks no smoother than the rest
    grain = (sky0[40:280] - ndi.gaussian_filter(sky0[40:280], (2, 2, 0))).std()
    noise = ndi.gaussian_filter(np.random.default_rng(7).normal(0, 1, (SKY_H, W, 3)), (0.6, 0.6, 0))
    sky[Y0:] += (noise * grain / noise.std())[Y0:]
    return as_bytes(sky)


def make_land(land0, sky, hcol):
    land = land0.copy()
    r_hz = HZ - LAND_Y
    # the far water a little below the old bank, smoothed along the lake
    deep = land0[r_hz + 9 : r_hz + 12, :, :3].mean(0)
    deep = ndi.gaussian_filter1d(ndi.median_filter(deep, size=(41, 1), mode="nearest"), 12, axis=0, mode="nearest")
    line = np.array([96.0, 186.0, 234.0]) * 0.72 + hcol * 0.28  # the bright line, catching the sky's glow
    for k in range(14):
        r = r_hz + k
        mix = smoothstep(k / 13.0 * 2.2)
        painted = line * (1 - mix) + deep * mix
        was = land0[r, :, :3]
        water = (was[:, 2] > 165) & (was[:, 0] < 160) & (land0[r, :, 3] > 250)
        keep = smoothstep((k - 6) / 7.0) * water  # the lake's own water comes back from row HZ + 6
        land[r, :, :3] = painted * (1 - keep[:, None]) + was * keep[:, None]
        land[r, :, 3] = 255
    # above the horizon nothing (the sky shows), with one soft row so the edge isn't a stair on any screen
    land[:r_hz, :, :3] = sky[LAND_Y:HZ]
    land[:r_hz, :, 3] = 0
    land[r_hz - 1, :, :3] = line
    land[r_hz - 1, :, 3] = 0.35 * 255
    return as_bytes(land)


def make_shore(shore0, land):
    shore = shore0.copy()
    r_s = HZ - SHORE_Y
    shore[:r_s, :, 3] = 0  # the far bank
    # where it covers the rows painted again, it takes the new land's pixels
    shore[: r_s + 14, :, :3] = land[SHORE_Y - LAND_Y : HZ - LAND_Y + 14, :, :3]
    return as_bytes(shore)


# The calm scene's ground (06-calm*.webp): from stage row CALM_Y to the foot of the stage, 1920 wide (and
# 1920 + SEAM past the edge: js/world.js, mirrorBackground)
CALM_Y = 636
SEAM = 2
LAKE_END = 429  # the paving's front edge (land px): the lake's last row is above it
# the rows of slabs (land px, top and bottom joint), and in each a first guess at the middle slab's two
# joints, at the row's middle (the joints found on the picture, then fitted with a straight line)
SLAB_ROWS = [(429, 466, 830, 1228), (466, 512, 814, 1244), (512, 552, 797, 1263), (552, 632, 868, 1272), (632, 745, 830, 1332), (745, 774, 807, 1366)]
SUN_FROM = 1300  # the bushes past this x stand where the sun's light lies on the water


def make_calm(land, shore):
    L = land.astype(np.float64)
    H, Wl = L.shape[:2]
    R, G, B, A = (L[..., i] for i in range(4))
    lum = L[..., :3].mean(-1)
    r_lake = HZ - LAND_Y
    # leaves: green, darker than the light on the water, in a patch that is neither a stray glint nor the
    # thin line where the lake meets the paving; with the yellow-green edges of those leaves
    strict = (G > R + 8) & (G > B + 25) & (lum < 200) & (A > 0)
    lab, n = ndi.label(strict)
    size = ndi.sum(strict, lab, range(1, n + 1))
    boxes = ndi.find_objects(lab)
    strict = np.isin(lab, [k + 1 for k in range(n) if size[k] >= 150 and boxes[k][0].stop - boxes[k][0].start >= 8])
    leafy = (G > R - 4) & (G - B > 40) & (R < 235) & (A > 0)
    grass = ndi.binary_dilation(strict | (leafy & ndi.binary_dilation(strict, iterations=6)), iterations=5)
    out = L.copy()
    done = np.zeros((H, Wl), bool)
    xs_all = np.arange(Wl, dtype=np.float64)

    def joint(y0, y1, guess):
        ys, xs = [], []
        for y in range(y0 + 4, min(y1 - 3, H)):
            lo, hi = int(guess - 18), int(guess + 18)
            seg = lum[y, lo:hi]
            if seg.min() < np.median(lum[y, lo - 60 : hi + 60]) - 30 and not grass[y, lo:hi].any():
                ys.append(y)
                xs.append(lo + np.argmin(seg))
        return np.poly1d(np.polyfit(ys, xs, 1)) if len(ys) >= 3 else np.poly1d([guess])

    tiles = {}  # row: (where the middle slab starts, how wide it is)
    for y0, y1, gl, gr in SLAB_ROWS:
        fl, fr = joint(y0, y1, gl), joint(y0, y1, gr)
        for y in range(y0, min(y1, H)):
            tiles[y] = (fl(y) - 3, fr(y) - fl(y))

    def paving(y, xs):
        # columns xs (stage px, any distance past the edges) of row y: the middle slab laid again and again
        # (on a tuft in it, the slab turned round)
        a, p = tiles[y]
        u = a + np.mod(xs - a, p)
        bad = grass[y, np.clip(np.round(u).astype(int), 0, Wl - 1)]
        u = np.where(bad, a + p - (u - a), u)
        x0 = np.clip(np.floor(u).astype(int), 0, Wl - 1)
        t = (u - x0)[:, None]
        return L[y, x0] * (1 - t) + L[y, np.minimum(x0 + 1, Wl - 1)] * t

    for y in tiles:
        a, p = tiles[y]
        outer = (xs_all < a) | (xs_all >= a + p) | grass[y]
        out[y, outer] = paving(y, xs_all)[outer]
        done[y, outer] = True
    # the lake by the bushes on the left: anything there that is not blue is a leaf (the shore strip's own
    # leaves too); each run of them is turned round from the water beside it, past any other leaves
    leaf = ((B < G + 5) | (lum < 80)) & (A > 0)
    S = shore.astype(np.float64)
    leaf[SHORE_Y - LAND_Y : SHORE_Y - LAND_Y + S.shape[0]] |= ((S[..., 2] < S[..., 1] + 5) | (S[..., :3].mean(-1) < 80)) & (S[..., 3] > 20)
    leaf[:r_lake] = False
    leaf[LAKE_END:] = False
    leaf[:, SUN_FROM:] = False
    leaf = ndi.binary_dilation(leaf, iterations=3) & (xs_all[None, :] < SUN_FROM)
    for y in range(r_lake, LAKE_END):
        lab, n = ndi.label(leaf[y])
        for k in range(1, n + 1):
            xs = np.where(lab == k)[0]
            src = np.clip(2 * xs[-1] + 1 - xs, 0, Wl - 1)
            for _ in range(12):
                bad = leaf[y, src]
                if not bad.any():
                    break
                src = np.where(bad, np.clip(src + len(xs) + 7, 0, SUN_FROM - 1), src)
            out[y, xs] = L[y, src]
            done[y, xs] = True
    # on the right, in the sun's light: the water above the bushes turned upside down about one level line
    # just above them, melting into the water at its left over FADE px
    FADE = 40
    inb = grass[r_lake:LAKE_END, SUN_FROM:]
    cols = np.where(inb.any(0))[0]
    if len(cols):
        t0 = int((r_lake + np.argmax(inb[:, cols], 0)).min()) - 3
        x0 = SUN_FROM + cols.min() - FADE
        ys = np.arange(t0, LAKE_END)
        for x in range(x0, Wl):
            w = min(1.0, (x - x0) / FADE)
            out[ys, x] = L[2 * t0 - 1 - ys, x] * w + L[ys, x] * (1 - w)
            done[ys, x] = True
    top = CALM_Y - LAND_Y
    if done[:top].any():
        raise SystemExit("calm ground: something to change lies above CALM_Y")
    here = out[top:].copy()
    here[..., 3] = np.where(done[top:], 255, 0)
    # past the edge: stage x X shows at x 2W − X in its box (turned round), where the lake is the scene's
    # own, turned round (as the other layers there), and the paving carries on from the edge
    Wb = Wl + SEAM
    X = 2 * Wl - np.arange(Wb)
    water = np.minimum(np.where(X >= Wl, np.arange(Wb), X), Wl - 1)
    beyond = np.zeros((H - top, Wb, 4))
    for y in range(top, H):
        if y in tiles:
            beyond[y - top, :, :3] = paving(y, X.astype(np.float64))[:, :3]
            beyond[y - top, :, 3] = 255
        else:
            beyond[y - top] = out[y, water]
            beyond[y - top, :, 3] = np.where(done[y, water], 255, 0)
    return as_bytes(here), as_bytes(beyond)


def save_calm(land, shore):
    here, beyond = make_calm(land, shore)
    jungle = os.path.join(ROOT, "assets", "bg", "jungle")
    clear = dict(quality=88, method=6, alpha_quality=100, exact=True)
    Image.fromarray(here).save(os.path.join(jungle, "06-calm.webp"), **clear)
    Image.fromarray(beyond).save(os.path.join(jungle, "06-calm-beyond.webp"), **clear)
    print(f"calm ground: 06-calm.webp ({here.shape[1]} x {here.shape[0]}) and 06-calm-beyond.webp ({beyond.shape[1]} x {beyond.shape[0]}) at y {CALM_Y}")
    return here


LOW_UP = 158  # how much higher Balance 1's view looks (stage px: 160 screen px at its zoom, CQ.ASIDE)
LOW_TOP = -200  # the low sky's top row (a little above where the view looks)
LOW_SKY_W = 16  # the low sky's width (every column the same: the game stretches it across)
SEA_Y0, SEA_Y1 = 624, 735  # the low sea's rows: from just above the horizon to the paving's edge line
SEA_CLEAR = 1150  # the water left of this x has no sun's light on it


def make_low(sky, land, shore, calm):
    """The low horizon's sky and sea (06-low-sky.webp, 06-low-sea.webp), from the calm scene as it shows."""
    st = Image.new("RGBA", (W, 1080), (0, 0, 0, 255))
    st.alpha_composite(Image.fromarray(sky).convert("RGBA"), (0, 0))
    st.alpha_composite(Image.fromarray(land), (0, LAND_Y))
    st.alpha_composite(Image.fromarray(shore), (0, SHORE_Y))
    st.alpha_composite(Image.fromarray(calm), (0, CALM_Y))
    scene = np.asarray(st.convert("RGB")).astype(np.float64)
    # the sky: the clear left side's colour, row by row, stretched up past the scene's top
    col = np.median(scene[:HZ, 40:700], axis=1)
    col = ndi.gaussian_filter1d(col, 3, axis=0, mode="nearest")
    ys = np.arange(LOW_TOP, HZ + 1, dtype=np.float64)
    src = np.clip((ys + LOW_UP) * (HZ - 1) / (HZ + LOW_UP), 0, HZ - 1)
    rows = np.stack([np.interp(src, np.arange(HZ), col[:, c]) for c in range(3)], -1)
    low_sky = np.repeat(rows[:, None, :], LOW_SKY_W, axis=1)
    # the sea: the clear water, laid on across the scene and past its right edge, turned round every other time
    xs = np.arange(2 * W + 2) % (2 * SEA_CLEAR)
    xs = np.where(xs >= SEA_CLEAR, 2 * SEA_CLEAR - 1 - xs, xs)
    low_sea = scene[SEA_Y0:SEA_Y1][:, xs]
    return as_bytes(low_sky), as_bytes(low_sea)


def save_low(sky, land, shore, calm):
    low_sky, low_sea = make_low(sky, land, shore, calm)
    jungle = os.path.join(ROOT, "assets", "bg", "jungle")
    opaque = dict(quality=85, method=6)
    Image.fromarray(low_sky).save(os.path.join(jungle, "06-low-sky.webp"), lossless=True)
    Image.fromarray(low_sea).save(os.path.join(jungle, "06-low-sea.webp"), **opaque)
    print(f"low horizon: 06-low-sky.webp ({low_sky.shape[1]} x {low_sky.shape[0]}) at y {LOW_TOP}, 06-low-sea.webp ({low_sea.shape[1]} x {low_sea.shape[0]}) at y {SEA_Y0}")


def make_band(sky, clouds, land, shore):
    """The whole scene, 1920 x 1080, as it first shows, a quarter of the size."""
    st = Image.new("RGBA", (W, 1080), (0, 0, 0, 255))
    st.alpha_composite(Image.fromarray(sky).convert("RGBA"), (0, 0))
    st.alpha_composite(Image.fromarray(clouds), (330, CLOUD_Y))
    st.alpha_composite(Image.fromarray(land), (0, LAND_Y))
    st.alpha_composite(Image.fromarray(shore), (0, SHORE_Y))
    branch = Image.fromarray(as_bytes(old("jungle/04-branch"))).transpose(Image.FLIP_LEFT_RIGHT)
    st.alpha_composite(branch, (1352, 0), (0, 4))  # at x 1352, y -4, turned round
    st.alpha_composite(Image.fromarray(as_bytes(old("jungle/05-tree"))), (0, 0), (144, 176))  # at x -144, y -176
    return st.convert("RGB").reduce(4)


def main():
    if "--low" in sys.argv:
        jungle = os.path.join(ROOT, "assets", "bg", "jungle")
        pics = (np.array(Image.open(os.path.join(jungle, n)).convert(m)) for n, m in (("01-sky.webp", "RGB"), ("03-land.webp", "RGBA"), ("03-shore.webp", "RGBA"), ("06-calm.webp", "RGBA")))
        return save_low(*pics)
    if "--calm" in sys.argv:
        jungle = os.path.join(ROOT, "assets", "bg", "jungle")
        land, shore = (np.array(Image.open(os.path.join(jungle, n)).convert("RGBA")) for n in ("03-land.webp", "03-shore.webp"))
        return save_calm(land, shore)
    sky0 = old("jungle/01-sky")[..., :3]
    hcol = horizon_colour()
    sky = make_sky(sky0, hcol)
    land = make_land(old("jungle/03-land"), sky, hcol)
    shore = make_shore(old("jungle/03-shore"), land)
    clouds = old("jungle/02-clouds")
    clouds[:, :KEEP_CLOUD_FROM] = 0
    clouds = as_bytes(clouds)

    # saved as crown quest/tools/compress_assets.py saves them: opaque pictures at quality 85, pictures
    # with transparency at 88, their transparency kept exactly
    bg = os.path.join(ROOT, "assets", "bg")
    opaque = dict(quality=85, method=6)
    clear = dict(quality=88, method=6, alpha_quality=100, exact=True)
    Image.fromarray(sky).save(os.path.join(bg, "jungle", "01-sky.webp"), **opaque)
    Image.fromarray(clouds).save(os.path.join(bg, "jungle", "02-clouds.webp"), **clear)
    Image.fromarray(land).save(os.path.join(bg, "jungle", "03-land.webp"), **clear)
    Image.fromarray(shore).save(os.path.join(bg, "jungle", "03-shore.webp"), **clear)
    make_band(sky, clouds, land, shore).save(os.path.join(bg, "band.webp"), **opaque)

    # the sky's new height and the cloud strip's new place
    path = os.path.join(ROOT, "assets", "sprites.js")
    with open(path, encoding="utf-8") as f:
        js = f.read()
    js, a = re.subn(r'(bgSky: \{ src: "assets/bg/jungle/01-sky\.webp", w: 1920, h: )\d+', rf"\g<1>{SKY_H}", js)
    js, b = re.subn(r'("key": "bgSky",\s*"x": 0,\s*"y": 0,\s*"w": 1920,\s*"h": )\d+', rf"\g<1>{SKY_H}", js)
    js, c = re.subn(r'("key": "bgClouds",\s*"x": 330,\s*"y": )\d+', rf"\g<1>{CLOUD_Y}", js)
    if (a, b, c) != (1, 1, 1):
        raise SystemExit(f"assets/sprites.js: the sky's or the clouds' entry was not found ({a}, {b}, {c})")
    with open(path, "w", encoding="utf-8") as f:
        f.write(js)
    print("background: sky, one cloud, land, shore and band -> assets/bg/; assets/sprites.js updated")


if __name__ == "__main__":
    main()
