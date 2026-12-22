#!/usr/bin/env python3
"""Generate WebP display images, gallery thumbnails, and the Open Graph image."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src" / "pics"
OUT = SRC / "webp"
THUMBS = OUT / "thumbs"
PUBLIC = ROOT / "public"

USED = [
    *[f"cottage_gal_{i}.jpg" for i in range(1, 41) if i != 33],
    "cottage_studio_bed_sofa_tv.jpg",
    "college_park_welcome_sign.jpg",
]

DISPLAY_MAX = 1400
THUMB_MAX = 640
DISPLAY_QUALITY = 78
THUMB_QUALITY = 72


def fit(image: Image.Image, max_edge: int) -> Image.Image:
    width, height = image.size
    longest = max(width, height)
    if longest <= max_edge:
        return image
    scale = max_edge / longest
    size = (max(1, round(width * scale)), max(1, round(height * scale)))
    return image.resize(size, Image.Resampling.LANCZOS)


def save_webp(image: Image.Image, dest: Path, quality: int) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    image.save(dest, "WEBP", quality=quality, method=6)


def make_og_image() -> None:
    source = Image.open(SRC / "cottage_studio_bed_sofa_tv.jpg").convert("RGB")
    target_w, target_h = 1200, 630
    src_w, src_h = source.size
    crop_h = round(src_w * target_h / target_w)
    # Keep the sofa, bed, and TV in frame without adding any text.
    top = max(0, min(src_h - crop_h, round(src_h * 0.28)))
    cropped = source.crop((0, top, src_w, top + crop_h))
    og = cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    og.save(PUBLIC / "og-image.jpg", "JPEG", quality=82, optimize=True, progressive=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    THUMBS.mkdir(parents=True, exist_ok=True)
    for name in USED:
        image = Image.open(SRC / name).convert("RGB")
        stem = Path(name).stem
        display = fit(image, DISPLAY_MAX)
        thumb = fit(image, THUMB_MAX)
        save_webp(display, OUT / f"{stem}.webp", DISPLAY_QUALITY)
        save_webp(thumb, THUMBS / f"{stem}.webp", THUMB_QUALITY)
        print(
            f"{stem}: display {display.size[0]}x{display.size[1]} "
            f"{(OUT / f'{stem}.webp').stat().st_size}B, "
            f"thumb {thumb.size[0]}x{thumb.size[1]} "
            f"{(THUMBS / f'{stem}.webp').stat().st_size}B"
        )
    make_og_image()
    og = PUBLIC / "og-image.jpg"
    print(f"og-image.jpg: {og.stat().st_size}B")


if __name__ == "__main__":
    main()
