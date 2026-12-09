#!/usr/bin/env python3
"""Generate 1200x630 Void Graphite OpenGraph PNG for L⁰ Labs."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "public" / "og-image.png"
PHOTO = ROOT / "web" / "src" / "assets" / "industrial-surface.jpg"

W, H = 1200, 630
img = Image.new("RGB", (W, H), (14, 16, 18))  # #0E1012 Void Graphite
draw = ImageDraw.Draw(img)

# Right-side cropped dark-lit industrial photography plate
if PHOTO.exists():
    src = Image.open(PHOTO).convert("RGB")
    target_w, target_h = 460, 490
    src_ratio = src.width / src.height
    tgt_ratio = target_w / target_h
    if src_ratio > tgt_ratio:
        new_w = int(src.height * tgt_ratio)
        left = (src.width - new_w) // 2
        src = src.crop((left, 0, left + new_w, src.height))
    else:
        new_h = int(src.width / tgt_ratio)
        top = (src.height - new_h) // 2
        src = src.crop((0, top, src.width, top + new_h))
    src = src.resize((target_w, target_h), Image.Resampling.LANCZOS)
    # Darken slightly for cohesive monolith mood
    overlay = Image.new("RGB", (target_w, target_h), (14, 16, 18))
    src = Image.blend(src, overlay, 0.25)
    img.paste(src, (680, 70))
    draw.rectangle([680, 70, 680 + target_w, 70 + target_h], outline=(42, 46, 53), width=2)

# Subtle outer hairline frame
draw.rectangle([32, 32, W - 32, H - 32], outline=(42, 46, 53), width=1)

# Geometric L⁰ mark (top-left)
ox, oy = 72, 76
draw.polygon([(ox, oy), (ox + 14, oy), (ox + 14, oy + 58), (ox + 48, oy + 58), (ox + 48, oy + 72), (ox, oy + 72)], fill=(239, 236, 228))
draw.rounded_rectangle([ox + 50, oy, ox + 74, oy + 38], radius=12, outline=(208, 107, 77), width=6)

def load_font(candidates: list[str], size: int):
    for c in candidates:
        p = Path(c)
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()

sans_bold = [
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
]
mono_reg = [
    r"C:\Windows\Fonts\consola.ttf",
    r"C:\Windows\Fonts\lucon.ttf",
]

f_label = load_font(mono_reg, 20)
f_hero = load_font(sans_bold, 66)
f_sub = load_font(mono_reg, 21)
f_meta = load_font(mono_reg, 17)

draw.text((166, 94), "level0 labs // independent engineering lab", fill=(150, 154, 148), font=f_label)

# Oxide rule
draw.rectangle([72, 186, 144, 190], fill=(208, 107, 77))

# Headline (strict lowercase — only the L⁰ mark uses uppercase L)
draw.text((72, 216), "zero layers.", fill=(239, 236, 228), font=f_hero)
draw.text((72, 294), "pure signal.", fill=(208, 107, 77), font=f_hero)

# Cadence
draw.text((72, 404), "diagnose the core. engineer the system.", fill=(239, 236, 228), font=f_sub)
draw.text((72, 434), "verify the proof.", fill=(150, 154, 148), font=f_sub)

# Footer telemetry
draw.line([(72, 520), (632, 520)], fill=(42, 46, 53), width=1)
draw.text((72, 540), "00 software & automation · 01 industrial · 02 security · 03 lab", fill=(150, 154, 148), font=f_meta)

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, format="PNG", optimize=True)
print(f"[OK] Generated {OUT} ({OUT.stat().st_size // 1024} KB)")
