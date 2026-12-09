#!/usr/bin/env python3
"""Generate 1200x630 Void Graphite OpenGraph PNG for L⁰ labs."""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "web" / "public" / "og-image.png"
PHOTO_PATH = ROOT / "web" / "src" / "assets" / "industrial-surface.jpg"

WIDTH, HEIGHT = 1200, 630
COLOR_VOID = (14, 16, 18)
COLOR_CHALK = (239, 236, 228)
COLOR_OXIDE = (208, 107, 77)
COLOR_ASH = (150, 154, 148)
COLOR_BORDER = (42, 46, 53)

SANS_BOLD_CANDIDATES = [
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
]
MONO_CANDIDATES = [
    r"C:\Windows\Fonts\consola.ttf",
    r"C:\Windows\Fonts\lucon.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    "/System/Library/Fonts/Menlo.ttc",
]


def load_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for candidate in candidates:
        path = Path(candidate)
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def crop_cover(src: Image.Image, target_w: int, target_h: int) -> Image.Image:
    src_ratio = src.width / src.height
    tgt_ratio = target_w / target_h
    if src_ratio > tgt_ratio:
        new_w = int(src.height * tgt_ratio)
        left = (src.width - new_w) // 2
        cropped = src.crop((left, 0, left + new_w, src.height))
    else:
        new_h = int(src.width / tgt_ratio)
        top = (src.height - new_h) // 2
        cropped = src.crop((0, top, src.width, top + new_h))
    return cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)


def main() -> int:
    img = Image.new("RGB", (WIDTH, HEIGHT), COLOR_VOID)
    draw = ImageDraw.Draw(img)

    if PHOTO_PATH.exists():
        plate = crop_cover(Image.open(PHOTO_PATH).convert("RGB"), 460, 490)
        plate = Image.blend(plate, Image.new("RGB", (460, 490), COLOR_VOID), 0.25)
        img.paste(plate, (680, 70))
        draw.rectangle([680, 70, 1140, 560], outline=COLOR_BORDER, width=2)

    draw.rectangle([32, 32, WIDTH - 32, HEIGHT - 32], outline=COLOR_BORDER, width=1)

    ox, oy = 72, 76
    draw.polygon(
        [(ox, oy), (ox + 14, oy), (ox + 14, oy + 58), (ox + 48, oy + 58), (ox + 48, oy + 72), (ox, oy + 72)],
        fill=COLOR_CHALK,
    )
    draw.rounded_rectangle([ox + 50, oy, ox + 74, oy + 38], radius=12, outline=COLOR_OXIDE, width=6)

    f_label = load_font(MONO_CANDIDATES, 20)
    f_hero = load_font(SANS_BOLD_CANDIDATES, 66)
    f_sub = load_font(MONO_CANDIDATES, 21)
    f_meta = load_font(MONO_CANDIDATES, 17)

    draw.text((166, 94), "level0 labs // independent engineering lab", fill=COLOR_ASH, font=f_label)
    draw.rectangle([72, 186, 144, 190], fill=COLOR_OXIDE)
    draw.text((72, 216), "zero layers.", fill=COLOR_CHALK, font=f_hero)
    draw.text((72, 294), "pure signal.", fill=COLOR_OXIDE, font=f_hero)
    draw.text((72, 404), "diagnose the core. engineer the system.", fill=COLOR_CHALK, font=f_sub)
    draw.text((72, 434), "verify the proof.", fill=COLOR_ASH, font=f_sub)
    draw.line([(72, 520), (632, 520)], fill=COLOR_BORDER, width=1)
    draw.text(
        (72, 540),
        "00 software · 01 websites & commerce · 02 industrial · 03 security & lab",
        fill=COLOR_ASH,
        font=f_meta,
    )

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT_PATH, format="PNG", optimize=True)
    print(f"[OK] generated {OUT_PATH} ({OUT_PATH.stat().st_size // 1024} kb)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
