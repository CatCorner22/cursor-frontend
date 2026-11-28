"""Rebuild Reverie's looks from the approved master kit (Reverie-character-studio.zip).

Rules from character-guide.md:
- never mirror or recolor her; keep ears, whiskers and props uncropped;
- prefer isolated art with no baked-in words (lockup wordmarks are removed by
  connected-component analysis, never by a rectangular crop through the art);
- keep the original aspect ratio and add clear space.

Usage: python rebuild-reverie-looks.py <kit-dir> <out-dir> [--preview sheet.jpg]
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

MAX_SIDE = 440
PAD_RATIO = 0.035
ALPHA_ON = 24

SOURCES = {
    "archer": ("logos/reverie-focus-archer-lockup.png", True),
    "painter": ("logos/reverie-vision-painter-lockup.png", True),
    "astronaut": ("logos/reverie-telescope-explorer-lockup.png", True),
    "hoop": ("logos/reverie-target-prepare-lockup.png", True),
    "sunrise": ("logos/reverie-horizon-next-steps-lockup.png", True),
    "kite": ("stickers/reverie-walking-with-kite.png", False),
    "map": ("stickers/reverie-reading-garden-map.png", False),
    "rocket": ("stickers/reverie-red-rocket.png", False),
    "parcel": ("stickers/reverie-presenting-parcel.png", False),
    "reader": ("stickers/reverie-reading-book.png", False),
    "face": ("stickers/reverie-friendly-face.png", False),
}


def remove_wordmark(rgba: np.ndarray) -> np.ndarray:
    """Clear the lockup wordmark: dark-green components that sit to the right of
    every coloured (non-dark) part of the illustration."""
    alpha = rgba[..., 3] > ALPHA_ON
    labels, count = ndimage.label(alpha, structure=np.ones((3, 3)))
    rgb = rgba[..., :3].astype(np.int32)
    lum = (rgb[..., 0] * 299 + rgb[..., 1] * 587 + rgb[..., 2] * 114) // 1000
    slices = ndimage.find_objects(labels)
    info = []
    for idx, sl in enumerate(slices, start=1):
        if sl is None:
            continue
        mask = labels[sl] == idx
        size = int(mask.sum())
        dark_share = float((lum[sl][mask] < 90).mean())
        x0, x1 = sl[1].start, sl[1].stop
        info.append((idx, size, dark_share, x0, x1))
    coloured_right = max(x1 for _, size, dark, _, x1 in info if dark < 0.85 and size > 200)
    out = rgba.copy()
    removed = 0
    for idx, size, dark, x0, x1 in info:
        centre = (x0 + x1) / 2
        if dark >= 0.85 and centre > coloured_right:
            out[labels == idx, 3] = 0
            removed += 1
    if removed == 0:
        raise SystemExit("wordmark not found")
    return out


def finish(img: Image.Image) -> Image.Image:
    bbox = img.split()[-1].point(lambda a: 255 if a > ALPHA_ON else 0).getbbox()
    img = img.crop(bbox)
    w, h = img.size
    pad = round(max(w, h) * PAD_RATIO)
    canvas = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    canvas.paste(img, (pad, pad))
    scale = MAX_SIDE / max(canvas.size)
    if scale < 1:
        canvas = canvas.resize(
            (round(canvas.width * scale), round(canvas.height * scale)), Image.LANCZOS
        )
    return canvas


def edge_touch(img: Image.Image) -> int:
    a = np.asarray(img.split()[-1]) > ALPHA_ON
    return int(a[0].sum() + a[-1].sum() + a[:, 0].sum() + a[:, -1].sum())


def main() -> None:
    kit, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    report = {}
    built = []
    for look, (rel, lockup) in SOURCES.items():
        src = Image.open(kit / rel).convert("RGBA")
        arr = np.asarray(src).copy()
        if lockup:
            arr = remove_wordmark(arr)
        img = finish(Image.fromarray(arr, "RGBA"))
        if edge_touch(img):
            raise SystemExit(f"{look}: art touches the edge")
        path = out / f"{look}.png"
        img.save(path, optimize=True)
        report[look] = {"source": rel, "width": img.width, "height": img.height, "bytes": path.stat().st_size}
        built.append(img)
    print(json.dumps(report, indent=2))
    if "--preview" in sys.argv:
        sheet_path = sys.argv[sys.argv.index("--preview") + 1]
        cell = 300
        cols = 6
        rows = (len(built) + cols - 1) // cols
        sheet = Image.new("RGB", (cell * cols, cell * rows), "#eef4f2")
        for i, img in enumerate(built):
            t = img.copy()
            t.thumbnail((cell - 20, cell - 20))
            x, y = (i % cols) * cell + (cell - t.width) // 2, (i // cols) * cell + (cell - t.height) // 2
            sheet.paste(t, (x, y), t)
        sheet.save(sheet_path, quality=85)


if __name__ == "__main__":
    main()
