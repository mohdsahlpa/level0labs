#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10.0"]
# ///
"""Generate 1200x630 Sculpted Obsidian OpenGraph PNG and L⁰ favicons matching the redesigned monolith."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_PATH = ROOT / "web" / "public" / "og-image.png"
FONTS_DIR = ROOT / "web" / "node_modules" / "@fontsource"

WIDTH, HEIGHT = 1200, 630
SS = 2

COLOR_VOID = (14, 16, 18)
COLOR_GRAPHITE = (23, 25, 28)
COLOR_ELEVATED = (31, 34, 39)
COLOR_CHALK = (239, 236, 228)
COLOR_ASH = (150, 154, 148)
COLOR_OXIDE = (208, 107, 77)
COLOR_BORDER = (42, 46, 53)
COLOR_BORDER_STRONG = (62, 67, 76)

SANS_SEMIBOLD_CANDIDATES = [
    str(
        FONTS_DIR
        / "instrument-sans"
        / "files"
        / "instrument-sans-latin-600-normal.woff2"
    ),
    r"C:\Windows\Fonts\segoeuib.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
SANS_MEDIUM_CANDIDATES = [
    str(
        FONTS_DIR
        / "instrument-sans"
        / "files"
        / "instrument-sans-latin-500-normal.woff2"
    ),
    r"C:\Windows\Fonts\segoeui.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]
SANS_REGULAR_CANDIDATES = [
    str(
        FONTS_DIR
        / "instrument-sans"
        / "files"
        / "instrument-sans-latin-400-normal.woff2"
    ),
    r"C:\Windows\Fonts\segoeui.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]
MONO_CANDIDATES = [
    str(FONTS_DIR / "ibm-plex-mono" / "files" / "ibm-plex-mono-latin-400-normal.woff2"),
    r"C:\Windows\Fonts\consola.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]

HERO_TILES = [
    ("disciplines", "engineering, research, security & intelligence."),
    ("projects", "deployed client systems & open lab prototypes."),
    ("direct to sahl", "fixed-scope builds with 48h direct reply."),
]


def load_font(
    candidates: list[str], size: int
) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for candidate in candidates:
        path = Path(candidate)
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def cubic_bezier(
    p0: tuple[float, float],
    p1: tuple[float, float],
    p2: tuple[float, float],
    p3: tuple[float, float],
    steps: int = 80,
) -> list[tuple[float, float]]:
    pts: list[tuple[float, float]] = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1.0 - t
        x = (
            (mt**3) * p0[0]
            + 3 * (mt**2) * t * p1[0]
            + 3 * mt * (t**2) * p2[0]
            + (t**3) * p3[0]
        )
        y = (
            (mt**3) * p0[1]
            + 3 * (mt**2) * t * p1[1]
            + 3 * mt * (t**2) * p2[1]
            + (t**3) * p3[1]
        )
        pts.append((x, y))
    return pts


def blend_rgb(
    a: tuple[int, int, int], b: tuple[int, int, int], t: float
) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(a[0] + (b[0] - a[0]) * t),
        int(a[1] + (b[1] - a[1]) * t),
        int(a[2] + (b[2] - a[2]) * t),
    )


def draw_obsidian_wave(canvas: Image.Image) -> None:
    """Paint sculpted obsidian curve matching Hero.astro at SS resolution."""
    w, h = canvas.size
    curve = cubic_bezier(
        (420 * SS, -20 * SS),
        (575 * SS, 232 * SS),
        (850 * SS, 345 * SS),
        (1225 * SS, 424 * SS),
        steps=120,
    )
    polygon = [*curve, (w + 10, -20 * SS)]

    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon(polygon, fill=255)

    sheen_layer = Image.new("RGB", (w, h), COLOR_GRAPHITE)
    px = sheen_layer.load()
    cx, cy, rad = 910 * SS, 195 * SS, 380 * SS
    for y in range(0, int(430 * SS), 2):
        for x in range(int(415 * SS), w, 2):
            dist = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            glow = max(0.0, 1.0 - dist / rad) ** 1.65
            diag = min(1.0, (x / w) * 0.55 + (y / (440 * SS)) * 0.45)
            base = blend_rgb(COLOR_GRAPHITE, COLOR_ELEVATED, diag * 0.85)
            tinted = blend_rgb(base, COLOR_OXIDE, glow * 0.14)
            px[x, y] = tinted
            if x + 1 < w:
                px[x + 1, y] = tinted
            if y + 1 < h:
                px[x, y + 1] = tinted
                if x + 1 < w:
                    px[x + 1, y + 1] = tinted

    canvas.paste(sheen_layer, (0, 0), mask)

    rim_draw = ImageDraw.Draw(canvas)
    for i in range(len(curve) - 1):
        t = i / max(1, len(curve) - 2)
        highlight = max(0.0, 1.0 - abs(t - 0.52) / 0.52)
        col = blend_rgb(COLOR_BORDER_STRONG, COLOR_OXIDE, highlight * 0.68)
        rim_draw.line([curve[i], curve[i + 1]], fill=col, width=max(2, SS))


def draw_checked_text(
    draw: ImageDraw.ImageDraw,
    pos: tuple[float, float],
    text: str,
    fill: tuple[int, int, int],
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    max_x: float,
    max_y: float,
) -> tuple[int, int, int, int]:
    bbox = draw.textbbox(pos, text, font=font)
    if bbox[2] > max_x:
        raise ValueError(f"OG text overflow X ({bbox[2]} > {max_x}): {text!r}")
    if bbox[3] > max_y:
        raise ValueError(f"OG text overflow Y ({bbox[3]} > {max_y}): {text!r}")
    draw.text(pos, text, fill=fill, font=font)
    return bbox


def wrap_lines(
    draw: ImageDraw.ImageDraw,
    text: str,
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    max_width: float,
) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = word if not current else f"{current} {word}"
        box = draw.textbbox((0, 0), candidate, font=font)
        if box[2] - box[0] <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_stadium_zero(
    canvas: Image.Image, l_box: tuple[int, int, int, int]
) -> tuple[int, int, int, int]:
    """Paint the canonical 26x38 narrow stadium exponent 0 matching BrandMark.astro."""
    l_h = l_box[3] - l_box[1]
    h0 = max(12, round(0.475 * l_h))
    w0 = max(8, round(h0 * (26.0 / 38.0)))
    x0 = round(l_box[2] - 0.05 * l_h)
    y0 = round(l_box[1] - 0.342 * h0)

    local_ss = 4
    mw, mh = w0 * local_ss, h0 * local_ss
    mask = Image.new("L", (mw, mh), 0)
    md = ImageDraw.Draw(mask)
    inset = (8.5 / 38.0) * mh
    md.rounded_rectangle([0, 0, mw - 1, mh - 1], radius=mw / 2.0, fill=255)
    md.rounded_rectangle(
        [inset, inset, mw - 1 - inset, mh - 1 - inset],
        radius=max(1.0, (mw - 2.0 * inset) / 2.0),
        fill=0,
    )
    resized_mask = mask.resize((w0, h0), Image.Resampling.LANCZOS)
    canvas.paste(COLOR_OXIDE, (x0, y0), resized_mask)
    return (x0, y0, x0 + w0, y0 + h0)


def main() -> int:
    img = Image.new("RGB", (WIDTH * SS, HEIGHT * SS), COLOR_VOID)
    draw_obsidian_wave(img)
    draw = ImageDraw.Draw(img)

    pad_x = 60 * SS
    f_wordmark = load_font(SANS_SEMIBOLD_CANDIDATES, 114 * SS)
    f_headline = load_font(SANS_MEDIUM_CANDIDATES, 42 * SS)
    f_tile_title = load_font(SANS_SEMIBOLD_CANDIDATES, 24 * SS)
    f_tile_body = load_font(SANS_REGULAR_CANDIDATES, 16 * SS)
    f_arrow = load_font(MONO_CANDIDATES, 16 * SS)

    # Hero monumental lockup: L (chalk) + canonical stadium 0 (oxide) + labs (chalk)
    word_y = 56 * SS
    l_box = draw_checked_text(
        draw, (pad_x, word_y), "L", COLOR_CHALK, f_wordmark, 300 * SS, 220 * SS
    )
    exp_box = draw_stadium_zero(img, l_box)
    labs_x = exp_box[2] + round(0.14 * (l_box[3] - l_box[1]))
    draw_checked_text(
        draw, (labs_x, word_y), "labs", COLOR_CHALK, f_wordmark, 720 * SS, 220 * SS
    )

    # Concise Hero H1 directly matching Hero.astro
    draw_checked_text(
        draw,
        (pad_x, 204 * SS),
        "engineering security, software,",
        COLOR_ASH,
        f_headline,
        920 * SS,
        320 * SS,
    )
    draw_checked_text(
        draw,
        (pad_x, 252 * SS),
        "systems & infrastructure.",
        COLOR_ASH,
        f_headline,
        920 * SS,
        360 * SS,
    )

    # Bottom 3 proof-plate tiles matching Hero.astro dock
    tile_top = 378 * SS
    tile_bottom = 574 * SS
    gap = 20 * SS
    total_w = (WIDTH * SS) - (2 * pad_x)
    tile_w = (total_w - 2 * gap) / 3.0

    for idx, (title, summary) in enumerate(HERO_TILES):
        x0 = pad_x + idx * (tile_w + gap)
        x1 = x0 + tile_w
        draw.rounded_rectangle(
            [x0, tile_top, x1, tile_bottom],
            radius=6 * SS,
            fill=COLOR_GRAPHITE,
            outline=COLOR_BORDER_STRONG,
            width=max(1, SS),
        )
        inner_x = x0 + 26 * SS
        max_text_x = x1 - 24 * SS
        draw_checked_text(
            draw,
            (inner_x, tile_top + 26 * SS),
            title,
            COLOR_CHALK,
            f_tile_title,
            max_text_x,
            tile_bottom - 20 * SS,
        )
        body_lines = wrap_lines(draw, summary, f_tile_body, tile_w - 52 * SS)
        for line_i, line in enumerate(body_lines[:2]):
            draw_checked_text(
                draw,
                (inner_x, tile_top + (66 + line_i * 23) * SS),
                line,
                COLOR_ASH,
                f_tile_body,
                max_text_x,
                tile_bottom - 36 * SS,
            )
        draw_checked_text(
            draw,
            (x1 - 32 * SS, tile_bottom - 36 * SS),
            "↓",
            COLOR_ASH,
            f_arrow,
            x1 - 12 * SS,
            tile_bottom - 8 * SS,
        )

    final_og = img.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    final_og.save(OUT_PATH, format="PNG", optimize=True)
    print(
        f"[OK] generated {OUT_PATH} ({OUT_PATH.stat().st_size // 1024} kb · sculpted obsidian card)"
    )

    generate_icons()
    return 0


def render_l0_icon(size: int, *, maskable: bool = False) -> Image.Image:
    ss = 4
    w = size * ss
    icon = Image.new("RGB", (w, w), COLOR_VOID)
    d = ImageDraw.Draw(icon)

    # Subtle Sculpted Obsidian diagonal facet for >=32px clarity (keeps 16px sharp flat void)
    if size >= 32:
        facet = cubic_bezier(
            (w * 0.44, 0),
            (w * 0.60, w * 0.31),
            (w * 0.78, w * 0.47),
            (w, w * 0.56),
            steps=40,
        )
        d.polygon([*facet, (w, 0)], fill=COLOR_GRAPHITE)
        for i in range(len(facet) - 1):
            d.line(
                [facet[i], facet[i + 1]],
                fill=blend_rgb(COLOR_BORDER, COLOR_OXIDE, 0.32),
                width=max(1, ss // 2),
            )

    if not maskable and size >= 32:
        d.rectangle([0, 0, w - 1, w - 1], outline=COLOR_BORDER, width=ss)

    s = w / 120.0
    scale = 0.65 if maskable else 1.0
    cy_origin = 61.5 if maskable else 60.0

    def tx(x: float) -> float:
        return (60.0 + (x - 60.0) * scale) * s

    def ty(y: float) -> float:
        return (60.0 + (y - cy_origin) * scale) * s

    d.polygon(
        [
            (tx(21), ty(28)),
            (tx(37), ty(28)),
            (tx(37), ty(92)),
            (tx(77), ty(92)),
            (tx(77), ty(108)),
            (tx(21), ty(108)),
        ],
        fill=COLOR_CHALK,
    )
    d.rounded_rectangle(
        [tx(73), ty(15), tx(99), ty(53)],
        radius=13 * scale * s,
        fill=COLOR_OXIDE,
    )
    d.rounded_rectangle(
        [tx(81.5), ty(23.5), tx(90.5), ty(44.5)],
        radius=4.5 * scale * s,
        fill=COLOR_VOID,
    )
    return icon.resize((size, size), Image.Resampling.LANCZOS)


def generate_icons() -> None:
    pub = ROOT / "web" / "public"
    render_l0_icon(180).save(pub / "apple-touch-icon.png", format="PNG", optimize=True)
    render_l0_icon(192).save(pub / "icon-192.png", format="PNG", optimize=True)
    render_l0_icon(512).save(pub / "icon-512.png", format="PNG", optimize=True)
    render_l0_icon(512, maskable=True).save(
        pub / "icon-512-maskable.png", format="PNG", optimize=True
    )

    f48 = render_l0_icon(48)
    f48.save(pub / "favicon-48x48.png", format="PNG", optimize=True)

    f32 = render_l0_icon(32)
    f32.save(pub / "favicon-32x32.png", format="PNG", optimize=True)

    f16 = render_l0_icon(16)
    f16.save(pub / "favicon-16x16.png", format="PNG", optimize=True)

    f48.save(
        pub / "favicon.ico",
        format="ICO",
        sizes=[(48, 48), (32, 32), (16, 16)],
        append_images=[f32, f16],
    )
    print(
        "[OK] generated favicon.ico (16/32/48), favicon-{16,32,48}.png, apple-touch-icon.png, icon-{192,512,512-maskable}.png"
    )


if __name__ == "__main__":
    raise SystemExit(main())
