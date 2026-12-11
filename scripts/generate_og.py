#!/usr/bin/env python3
"""Generate 1200x630 Void Graphite OpenGraph PNG for L⁰ labs with strict bounding-box guards."""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "web" / "public" / "og-image.png"
PHOTO_PATH = ROOT / "web" / "src" / "assets" / "industrial-surface.jpg"

WIDTH, HEIGHT = 1200, 630
LEFT_X = 72
CONTENT_MAX_X = 636  # 44px safe gutter before x=680 industrial plate
CONTENT_MAX_Y = 582  # 16px safe padding inside y=598 outer border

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


def draw_checked_text(
    draw: ImageDraw.ImageDraw,
    pos: tuple[int, int],
    text: str,
    fill: tuple[int, int, int],
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    max_x: int = CONTENT_MAX_X,
    max_y: int = CONTENT_MAX_Y,
) -> None:
    bbox = draw.textbbox(pos, text, font=font)
    if bbox[2] > max_x:
        raise ValueError(f"OG text overflow X ({bbox[2]} > {max_x}): {text!r}")
    if bbox[3] > max_y:
        raise ValueError(f"OG text overflow Y ({bbox[3]} > {max_y}): {text!r}")
    draw.text(pos, text, fill=fill, font=font)


def main() -> int:
    img = Image.new("RGB", (WIDTH, HEIGHT), COLOR_VOID)
    draw = ImageDraw.Draw(img)

    if PHOTO_PATH.exists():
        plate = crop_cover(Image.open(PHOTO_PATH).convert("RGB"), 460, 490)
        plate = Image.blend(plate, Image.new("RGB", (460, 490), COLOR_VOID), 0.25)
        img.paste(plate, (680, 70))
        draw.rectangle([680, 70, 1140, 560], outline=COLOR_BORDER, width=2)

    draw.rectangle([32, 32, WIDTH - 32, HEIGHT - 32], outline=COLOR_BORDER, width=1)

    ox, oy = LEFT_X, 74
    # Architectural L (capline at oy + 12, matching 34% superscript overshoot)
    draw.polygon(
        [
            (ox, oy + 12),
            (ox + 14, oy + 12),
            (ox + 14, oy + 70),
            (ox + 50, oy + 70),
            (ox + 50, oy + 84),
            (ox, oy + 84),
        ],
        fill=COLOR_CHALK,
    )
    # Raised mathematical exponent 0 (4px optical kiss over L foot tip)
    draw.rounded_rectangle([ox + 46, oy, ox + 70, oy + 34], radius=12, outline=COLOR_OXIDE, width=7)

    f_label = load_font(MONO_CANDIDATES, 19)
    f_hero = load_font(SANS_BOLD_CANDIDATES, 66)
    f_sub = load_font(MONO_CANDIDATES, 21)
    f_meta = load_font(MONO_CANDIDATES, 16)

    draw_checked_text(draw, (164, 96), "level0 labs // independent engineering lab", COLOR_ASH, f_label)
    draw.rectangle([LEFT_X, 186, LEFT_X + 72, 190], fill=COLOR_OXIDE)
    draw_checked_text(draw, (LEFT_X, 214), "zero layers.", COLOR_CHALK, f_hero)
    draw_checked_text(draw, (LEFT_X, 292), "pure signal.", COLOR_OXIDE, f_hero)
    draw_checked_text(draw, (LEFT_X, 396), "diagnose the core. engineer the system.", COLOR_CHALK, f_sub)
    draw_checked_text(draw, (LEFT_X, 426), "verify the proof.", COLOR_ASH, f_sub)

    draw.line([(LEFT_X, 496), (CONTENT_MAX_X, 496)], fill=COLOR_BORDER, width=1)
    # 2x2 aligned division index strictly inside LEFT_X..CONTENT_MAX_X
    col_right = LEFT_X + 290
    draw_checked_text(draw, (LEFT_X, 514), "00 L⁰ engineering · active", COLOR_CHALK, f_meta, max_x=col_right - 12)
    draw_checked_text(draw, (col_right, 514), "01 L⁰ research · active", COLOR_CHALK, f_meta)
    draw_checked_text(draw, (LEFT_X, 540), "02 L⁰ cybersecurity · upcoming", COLOR_ASH, f_meta, max_x=col_right - 12)
    draw_checked_text(draw, (col_right, 540), "03 L⁰ intelligence · upcoming", COLOR_ASH, f_meta)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT_PATH, format="PNG", optimize=True)
    print(f"[OK] generated {OUT_PATH} ({OUT_PATH.stat().st_size // 1024} kb · all text bounds verified)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
