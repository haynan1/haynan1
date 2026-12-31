"""Turns a photo into the hero's three-ink bitmap (data/portrait.json).

Only needed when the photo changes:
    python tools/portrait.py photo.jpg        (needs pillow and numpy)

Inks: 1 bone (the figure), 2 gold (the lights), 3 green (the wall).
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

COLS, ROWS = 184, 236
CROP = (54, 0, 412, 459)  # 184:236 of the 460 px avatar

# Outline of the figure in the avatar's pixels.
FIGURE = [
    (206, 100), (203, 84), (206, 62), (220, 50), (244, 45), (266, 50), (282, 62), (286, 78), (285, 98),
    (284, 118), (280, 134), (272, 148), (264, 156), (268, 162), (292, 170), (318, 178), (328, 196),
    (338, 228), (352, 258), (360, 284), (358, 304), (342, 322), (324, 319), (311, 303), (316, 340), (326, 380),
    (341, 440), (341, 460), (152, 460), (156, 420), (162, 376), (167, 345), (170, 327), (148, 335), (128, 337), (113, 324),
    (114, 296), (126, 256), (138, 220), (150, 186), (172, 172), (200, 162), (207, 148), (214, 142),
    (212, 126), (205, 116),
]


def load(path):
    img = Image.open(path).convert("RGB").resize((460, 460), Image.LANCZOS)
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).polygon(FIGURE, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(1.2))

    def fit(i):
        return i.crop(CROP).resize((COLS, ROWS), Image.LANCZOS)

    return fit(img), np.asarray(fit(mask), float) / 255


def diffuse(tone):
    """Atkinson dithering, serpentine: keeps blacks open and highlights solid."""
    t = tone.copy()
    out = np.zeros(t.shape, bool)
    h, w = t.shape
    for y in range(h):
        step = 1 if y % 2 == 0 else -1
        for x in range(w)[::step]:
            on = t[y, x] > 0.5
            out[y, x] = on
            err = (t[y, x] - on) / 8
            for dx, dy in ((1, 0), (2, 0), (-1, 1), (0, 1), (1, 1), (0, 2)):
                nx, ny = x + dx * step, y + dy
                if 0 <= nx < w and ny < h:
                    t[ny, nx] += err
    return out


def smooth(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def main(path):
    img, figure = load(path)
    rgb = np.asarray(img, float) / 255
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722])
    yy, xx = np.mgrid[0:ROWS, 0:COLS]
    u, v = xx / COLS, yy / ROWS

    # The suit is nearly black: open its shadows, then sharpen so lapels and hands read.
    lifted = np.clip(lum, 0, 1) ** 0.72
    soft = np.asarray(Image.fromarray((lifted * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(5)), float) / 255
    person = np.clip(0.04 + lifted * 0.86 + (lifted - soft) * 1.5, 0, 1)

    warm = np.clip((rgb[..., 0] - rgb[..., 2]) * 1.4, 0, 1) * smooth(lum, 0.32, 0.85)
    white = smooth(lum, 0.5, 0.95) * 0.75
    lights = np.maximum(warm, white)
    wall = np.clip(0.05 + lum * 0.42, 0, 0.3)

    # The scene dissolves towards the text; the figure lets go later than the wall.
    fade_bg = 1 - smooth(u, 0.62, 0.98)
    fade_fig = 1 - smooth(u, 0.9, 1.04)
    floor = 1 - 0.75 * smooth(v, 0.8, 1.0)

    behind = figure < 0.5
    ink = np.zeros((ROWS, COLS), int)
    fig = diffuse(np.where(behind, 0, person * fade_fig * floor))
    gold = diffuse(np.where(behind, lights * fade_bg * floor, 0))
    green = diffuse(np.where(behind, wall * fade_bg * floor * (1 - lights), 0))
    ink[green & behind] = 3
    ink[gold & behind] = 2
    ink[fig & ~behind] = 1

    flat = ink.ravel()
    flat = np.pad(flat, (0, -len(flat) % 4)).reshape(-1, 4)
    packed = (flat @ np.array([1, 4, 16, 64])).astype("uint8").tobytes()
    out = Path(__file__).resolve().parent.parent / "data" / "portrait.json"
    out.write_text(json.dumps({"cols": COLS, "rows": ROWS, "ink": base64.b64encode(packed).decode()}) + "\n", encoding="utf-8")
    print(out.name, {n: int((ink == i).sum()) for i, n in enumerate(["empty", "bone", "gold", "green"])})

    if len(sys.argv) > 2:
        pal = np.array([[11, 16, 13], [236, 232, 218], [242, 184, 102], [47, 107, 74]], "uint8")
        Image.fromarray(pal[ink]).resize((COLS * 4, ROWS * 4), Image.NEAREST).save(sys.argv[2])


main(sys.argv[1])
