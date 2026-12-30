"""Paper, grain and halftone textures for the v2 illustrated look.

Writes into public/textures/:
  paper-grain.png    1080x1920 greyscale fibre grain (blend it with overlay / soft-light)
  riso-speckle.png   1080x1920 sparse ink flecks on transparent (risograph noise)
  halftone.png       96x96 tiling dot screen (24 px cells)
  halftone-fine.png  48x48 tiling fine dot screen (12 px cells)

Deterministic seed, no external art. Run: python scripts/textures/make_textures.py
"""

import os

import numpy as np
from PIL import Image, ImageFilter

W, H = 1080, 1920
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "textures")


def grain():
    rng = np.random.default_rng(1301)
    base = rng.normal(128, 30, (H, W)).astype(np.float32)
    # soft paper fibres: a blurred copy blended back in
    soft = np.asarray(Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), dtype=np.float32)
    fibres = rng.normal(128, 22, (H // 3, W // 3)).astype(np.float32)
    fibres = np.repeat(np.repeat(fibres, 3, axis=0), 3, axis=1)[:H, :W]
    out = 0.55 * base + 0.3 * soft + 0.35 * (fibres - 128) + 128
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="L")
    img.save(os.path.join(OUT, "paper-grain.png"), optimize=True)


def speckle():
    rng = np.random.default_rng(1302)
    img = np.zeros((H, W, 4), dtype=np.uint8)
    n = 9000
    ys = rng.integers(0, H, n)
    xs = rng.integers(0, W, n)
    dark = rng.random(n) < 0.6
    for i in range(n):
        y, x = ys[i], xs[i]
        r = int(rng.integers(1, 4))
        if dark[i]:
            colour = (30, 24, 20, int(rng.integers(26, 70)))
        else:
            colour = (255, 244, 226, int(rng.integers(30, 80)))
        img[max(0, y - r) : y + r + 1, max(0, x - r) : x + r + 1] = colour
    Image.fromarray(img, mode="RGBA").save(os.path.join(OUT, "riso-speckle.png"), optimize=True)


def halftone(cell, radius, name, angle=45):
    size = cell * 4
    big = size * 2
    canvas = np.zeros((big, big), dtype=np.uint8)
    yy, xx = np.mgrid[0:big, 0:big].astype(np.float32)
    rad = np.deg2rad(angle)
    # rotate the grid so the dots sit on a diagonal screen
    rx = (xx - big / 2) * np.cos(rad) + (yy - big / 2) * np.sin(rad)
    ry = -(xx - big / 2) * np.sin(rad) + (yy - big / 2) * np.cos(rad)
    dx = (rx % cell) - cell / 2
    dy = (ry % cell) - cell / 2
    dist = np.sqrt(dx * dx + dy * dy)
    dot = np.clip((radius - dist) * 2.2, 0, 1)
    canvas[big // 4 : big // 4 + size, big // 4 : big // 4 + size] = (dot[big // 4 : big // 4 + size, big // 4 : big // 4 + size] * 255).astype(np.uint8)
    rgba = np.zeros((size, size, 4), dtype=np.uint8)
    rgba[..., 0] = 255
    rgba[..., 1] = 255
    rgba[..., 2] = 255
    rgba[..., 3] = canvas[0:size, 0:size]
    Image.fromarray(rgba, mode="RGBA").save(os.path.join(OUT, name), optimize=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    grain()
    speckle()
    halftone(24, 7.0, "halftone.png")
    halftone(12, 3.2, "halftone-fine.png")
    print("textures written to", os.path.abspath(OUT))


if __name__ == "__main__":
    main()
