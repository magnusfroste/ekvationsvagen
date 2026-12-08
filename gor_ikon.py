#!/usr/bin/env python3
"""Ikoner för Ekvationsvågen: en vågbalk med två skålar, på grön botten."""
import os
from PIL import Image, ImageDraw

ACC = (47, 111, 94)       # våggrön
LJUS = (251, 243, 234)    # papper
GULD = (217, 162, 27)

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), ACC)
    d = ImageDraw.Draw(im)
    k = 0.74 if maskable else 0.86
    halv = S * 0.30 * k
    cx = S / 2
    by = S * 0.38
    t = max(3, int(S * 0.062 * k))
    d.line([cx - halv, by, cx + halv, by], fill=LJUS, width=t)
    # pivå
    d.ellipse([cx - t * 0.8, by - t * 0.8, cx + t * 0.8, by + t * 0.8], fill=GULD)
    # två skålar som fyllda halvcirklar
    for sx in (cx - halv, cx + halv):
        r = S * 0.105 * k
        d.line([sx, by, sx, by + S * 0.085 * k], fill=LJUS, width=max(2, t // 2))
        d.pieslice([sx - r, by + S * 0.055 * k - r, sx + r, by + S * 0.055 * k + r],
                   0, 180, fill=LJUS)
    # stativ
    d.line([cx, by, cx, S * 0.74], fill=LJUS, width=max(2, t // 2))
    d.line([cx - S * 0.10 * k, S * 0.74, cx + S * 0.10 * k, S * 0.74],
           fill=LJUS, width=max(2, t // 2))
    return im.resize((size, size), Image.LANCZOS)


def main():
    for size in (512, 192):
        draw(size).save(os.path.join(PUB, f"icon-{size}.png"))
    draw(512, maskable=True).save(os.path.join(PUB, "icon-maskable-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    print("ikoner skrivna")


if __name__ == "__main__":
    main()
