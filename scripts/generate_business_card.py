#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10.0", "qrcode>=7.4"]
# ///
"""Generate L⁰ labs print-ready business card HTML/PDF spec and 300 DPI PNG assets."""

from __future__ import annotations

from pathlib import Path

import qrcode
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "brand" / "assets"
FONTS_DIR = ROOT / "web" / "node_modules" / "@fontsource"

# 3.5 in x 2.0 in at 300 DPI
CARD_W, CARD_H = 1050, 600
SS = 2

COLOR_VOID = (14, 16, 18)
COLOR_GRAPHITE = (23, 25, 28)
COLOR_ELEVATED = (31, 34, 39)
COLOR_CHALK = (239, 236, 228)
COLOR_PAPER = (247, 245, 239)
COLOR_INK = (17, 19, 21)
COLOR_SLATE = (82, 86, 81)
COLOR_ASH = (150, 154, 148)
COLOR_OXIDE = (208, 107, 77)
COLOR_OXIDE_LIGHT = (168, 72, 43)
COLOR_BORDER_DARK = (42, 46, 53)
COLOR_BORDER_DARK_STRONG = (62, 67, 76)
COLOR_BORDER_LIGHT = (216, 212, 201)
COLOR_BORDER_LIGHT_STRONG = (185, 180, 167)

SANS_SEMIBOLD = [
    str(
        FONTS_DIR
        / "instrument-sans"
        / "files"
        / "instrument-sans-latin-600-normal.woff2"
    ),
    r"C:\Windows\Fonts\segoeuib.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
SANS_MEDIUM = [
    str(
        FONTS_DIR
        / "instrument-sans"
        / "files"
        / "instrument-sans-latin-500-normal.woff2"
    ),
    r"C:\Windows\Fonts\segoeui.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]
MONO_MEDIUM = [
    str(FONTS_DIR / "ibm-plex-mono" / "files" / "ibm-plex-mono-latin-500-normal.woff2"),
    r"C:\Windows\Fonts\consola.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]
MONO_REGULAR = [
    str(FONTS_DIR / "ibm-plex-mono" / "files" / "ibm-plex-mono-latin-400-normal.woff2"),
    r"C:\Windows\Fonts\consola.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]


def load_font(
    candidates: list[str], size: int
) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for candidate in candidates:
        path = Path(candidate)
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def build_qr_matrix(url: str) -> list[list[bool]]:
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=1,
        border=0,
    )
    qr.add_data(url)
    qr.make(fit=True)
    return qr.get_matrix()


def qr_svg_markup(matrix: list[list[bool]], color: str = "#111315") -> str:
    n = len(matrix)
    quiet = 2
    vb = n + quiet * 2
    rects: list[str] = []
    for r, row in enumerate(matrix):
        for c, on in enumerate(row):
            if on:
                rects.append(f"M{c + quiet},{r + quiet}h1v1h-1z")
    d = "".join(rects)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb} {vb}" '
        f'shape-rendering="crispEdges" role="img" aria-label="qr code to https://level0labs.dev/go">'
        f'<path d="{d}" fill="{color}"/></svg>'
    )


def draw_l0_emblem(
    draw: ImageDraw.ImageDraw,
    origin_x: float,
    origin_y: float,
    box_size: float,
    l_fill: tuple[int, int, int],
    zero_fill: tuple[int, int, int],
    hole_fill: tuple[int, int, int],
) -> None:
    """Draw canonical 120x120 L⁰ geometric vector mark."""
    s = box_size / 120.0
    draw.polygon(
        [
            (origin_x + 21 * s, origin_y + 28 * s),
            (origin_x + 37 * s, origin_y + 28 * s),
            (origin_x + 37 * s, origin_y + 92 * s),
            (origin_x + 77 * s, origin_y + 92 * s),
            (origin_x + 77 * s, origin_y + 108 * s),
            (origin_x + 21 * s, origin_y + 108 * s),
        ],
        fill=l_fill,
    )
    draw.rounded_rectangle(
        [
            origin_x + 73 * s,
            origin_y + 15 * s,
            origin_x + 99 * s,
            origin_y + 53 * s,
        ],
        radius=13 * s,
        fill=zero_fill,
    )
    draw.rounded_rectangle(
        [
            origin_x + 81.5 * s,
            origin_y + 23.5 * s,
            origin_x + 90.5 * s,
            origin_y + 44.5 * s,
        ],
        radius=4.5 * s,
        fill=hole_fill,
    )


def draw_stadium_zero(
    canvas: Image.Image,
    l_box: tuple[int, int, int, int],
    fill: tuple[int, int, int],
) -> tuple[int, int, int, int]:
    """Paint canonical 26x38 vertical stadium 0 superscript next to rendered L."""
    l_h = l_box[3] - l_box[1]
    h0 = max(10, round(0.475 * l_h))
    w0 = max(7, round(h0 * (26.0 / 38.0)))
    x0 = round(l_box[2] - 0.04 * l_h)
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
    canvas.paste(fill, (x0, y0), mask.resize((w0, h0), Image.Resampling.LANCZOS))
    return (x0, y0, x0 + w0, y0 + h0)


def draw_inline_l0_text(
    canvas: Image.Image,
    draw: ImageDraw.ImageDraw,
    pos: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont | ImageFont.ImageFont,
    fill: tuple[int, int, int],
    zero_fill: tuple[int, int, int],
) -> None:
    """Draw mono/sans text substituting L⁰ with the canonical stadium 0."""
    x, y = pos
    parts = text.split("L⁰")
    for idx, part in enumerate(parts):
        if idx > 0:
            l_box = draw.textbbox((x, y), "L", font=font)
            draw.text((x, y), "L", fill=fill, font=font)
            exp_box = draw_stadium_zero(canvas, l_box, zero_fill)
            x = exp_box[2] + round(0.06 * (l_box[3] - l_box[1]))
        if part:
            draw.text((x, y), part, fill=fill, font=font)
            p_box = draw.textbbox((x, y), part, font=font)
            x = p_box[2]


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


def render_front() -> Image.Image:
    w, h = CARD_W * SS, CARD_H * SS
    card = Image.new("RGB", (w, h), COLOR_GRAPHITE)

    # Subtle Sculpted Obsidian upper-right diagonal facet
    curve = cubic_bezier(
        (w * 0.42, 0),
        (w * 0.56, h * 0.34),
        (w * 0.76, h * 0.50),
        (w, h * 0.62),
        steps=80,
    )
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon([*curve, (w + 4, -4)], fill=255)
    facet = Image.new("RGB", (w, h), COLOR_ELEVATED)
    card.paste(facet, (0, 0), mask)

    draw = ImageDraw.Draw(card)
    for i in range(len(curve) - 1):
        draw.line(
            [curve[i], curve[i + 1]], fill=COLOR_BORDER_DARK_STRONG, width=max(1, SS)
        )

    # Centered canonical L⁰ emblem
    emblem_size = 152 * SS
    draw_l0_emblem(
        draw,
        (w - emblem_size) / 2.0,
        (h - emblem_size) / 2.0 - 12 * SS,
        emblem_size,
        COLOR_CHALK,
        COLOR_OXIDE,
        COLOR_GRAPHITE,
    )

    # Subtle architectural footer specs
    f_mono = load_font(MONO_REGULAR, 17 * SS)
    pad_x = 58 * SS
    foot_y = h - 60 * SS
    draw_inline_l0_text(
        card,
        draw,
        (pad_x, foot_y),
        "L⁰ labs",
        f_mono,
        COLOR_ASH,
        COLOR_OXIDE,
    )
    coord = "0.0000°n 0.0000°e"
    c_box = draw.textbbox((0, 0), coord, font=f_mono)
    draw.text(
        (w - pad_x - (c_box[2] - c_box[0]), foot_y), coord, fill=COLOR_ASH, font=f_mono
    )

    return card.resize((CARD_W, CARD_H), Image.Resampling.LANCZOS)


def render_back(matrix: list[list[bool]]) -> Image.Image:
    w, h = CARD_W * SS, CARD_H * SS
    card = Image.new("RGB", (w, h), COLOR_CHALK)
    draw = ImageDraw.Draw(card)

    pad_x = 64 * SS
    pad_y = 62 * SS

    f_name = load_font(SANS_SEMIBOLD, 58 * SS)
    f_role = load_font(MONO_MEDIUM, 20 * SS)
    f_div = load_font(MONO_REGULAR, 17 * SS)
    f_contact = load_font(MONO_MEDIUM, 21 * SS)
    f_qr_cap = load_font(MONO_REGULAR, 15 * SS)

    # Left column: Signed architecture identity
    draw.text((pad_x, pad_y), "sahl", fill=COLOR_INK, font=f_name)
    draw_inline_l0_text(
        card,
        draw,
        (pad_x, pad_y + 78 * SS),
        "principal & founder · L⁰ labs",
        f_role,
        COLOR_OXIDE_LIGHT,
        COLOR_OXIDE_LIGHT,
    )

    # Hairline rule
    rule_y = pad_y + 132 * SS
    draw.line(
        [(pad_x, rule_y), (w - 390 * SS, rule_y)],
        fill=COLOR_BORDER_LIGHT_STRONG,
        width=SS,
    )

    # Active divisions & statement
    draw_inline_l0_text(
        card,
        draw,
        (pad_x, rule_y + 24 * SS),
        "00 L⁰ engineering · 01 L⁰ research",
        f_div,
        COLOR_SLATE,
        COLOR_OXIDE_LIGHT,
    )
    draw.text(
        (pad_x, rule_y + 58 * SS),
        "quiet systems. undeniable proof.",
        fill=COLOR_SLATE,
        font=f_div,
    )

    # Bottom-left direct contact channels
    contact_y = h - pad_y - 118 * SS
    for idx, line in enumerate(
        ["+91 9562684814", "sahl@level0labs.dev", "level0labs.dev"]
    ):
        draw.text(
            (pad_x, contact_y + idx * 38 * SS), line, fill=COLOR_INK, font=f_contact
        )

    # Right column: Spec Paper QR tile with full quiet zone
    qr_box_size = 248 * SS
    qr_x1 = w - pad_x
    qr_x0 = qr_x1 - qr_box_size
    qr_y0 = (h - qr_box_size) // 2 - 14 * SS
    qr_y1 = qr_y0 + qr_box_size
    draw.rectangle(
        [qr_x0, qr_y0, qr_x1, qr_y1],
        fill=COLOR_PAPER,
        outline=COLOR_BORDER_LIGHT_STRONG,
        width=SS,
    )

    n = len(matrix)
    quiet_px = 24 * SS
    inner = qr_box_size - 2 * quiet_px
    mod = inner // n
    qr_render_size = mod * n
    qx_start = qr_x0 + (qr_box_size - qr_render_size) // 2
    qy_start = qr_y0 + (qr_box_size - qr_render_size) // 2
    for r, row in enumerate(matrix):
        for c, on in enumerate(row):
            if on:
                x0 = qx_start + c * mod
                y0 = qy_start + r * mod
                draw.rectangle([x0, y0, x0 + mod - 1, y0 + mod - 1], fill=COLOR_INK)

    cap = "scan · whatsapp or web"
    cap_box = draw.textbbox((0, 0), cap, font=f_qr_cap)
    cap_w = cap_box[2] - cap_box[0]
    draw.text(
        (qr_x0 + (qr_box_size - cap_w) / 2.0, qr_y1 + 18 * SS),
        cap,
        fill=COLOR_SLATE,
        font=f_qr_cap,
    )

    return card.resize((CARD_W, CARD_H), Image.Resampling.LANCZOS)


def render_sheet(front: Image.Image, back: Image.Image) -> Image.Image:
    sw, sh = 1440, 920
    sheet = Image.new("RGB", (sw, sh), COLOR_VOID)
    draw = ImageDraw.Draw(sheet)

    f_title = load_font(MONO_MEDIUM, 18)
    f_sub = load_font(MONO_REGULAR, 15)

    draw_inline_l0_text(
        sheet,
        draw,
        (72, 56),
        "L⁰ labs // physical business card · 89 × 51 mm (3.5 × 2.0 in) · 300 dpi",
        f_title,
        COLOR_CHALK,
        COLOR_OXIDE,
    )

    # Place Front & Back centered
    scale_w, scale_h = 616, 352
    f_resized = front.resize((scale_w, scale_h), Image.Resampling.LANCZOS)
    b_resized = back.resize((scale_w, scale_h), Image.Resampling.LANCZOS)

    y_card = 154
    x_left, x_right = 72, sw - 72 - scale_w

    draw.text(
        (x_left, y_card - 32),
        "01 / front · machined graphite (#17191c)",
        fill=COLOR_ASH,
        font=f_sub,
    )
    sheet.paste(f_resized, (x_left, y_card))
    draw.rectangle(
        [x_left, y_card, x_left + scale_w - 1, y_card + scale_h - 1],
        outline=COLOR_BORDER_DARK_STRONG,
        width=1,
    )

    draw.text(
        (x_right, y_card - 32),
        "02 / back · archival chalk (#efece4)",
        fill=COLOR_ASH,
        font=f_sub,
    )
    sheet.paste(b_resized, (x_right, y_card))
    draw.rectangle(
        [x_right, y_card, x_right + scale_w - 1, y_card + scale_h - 1],
        outline=COLOR_BORDER_DARK_STRONG,
        width=1,
    )

    # Print specification footer panel
    spec_y = y_card + scale_h + 64
    draw.line(
        [(72, spec_y - 24), (sw - 72, spec_y - 24)], fill=COLOR_BORDER_DARK, width=1
    )
    specs = [
        "trim size: 3.5 × 2.0 in (89 × 51 mm) · recommended bleed: 3 mm (0.125 in) on machined graphite front",
        "stock: 350–400 gsm uncoated matte cotton or soft-touch graphite + optional clear spot-uv over centered L⁰ mark",
        "typography: instrument sans (600) & ibm plex mono (400/500) · strictly lowercase except L in L⁰ · qr encodes level0labs.dev/go",
    ]
    for idx, line in enumerate(specs):
        draw_inline_l0_text(
            sheet,
            draw,
            (72, spec_y + idx * 34),
            line,
            f_sub,
            COLOR_ASH,
            COLOR_OXIDE,
        )

    return sheet


def l0_mark_html(color: str | None = None) -> str:
    style = f' style="color:{color}"' if color else ""
    d = (
        "M86 15 A13 13 0 0 1 99 28 V40 A13 13 0 0 1 86 53 A13 13 0 0 1 73 40 V28 "
        "A13 13 0 0 1 86 15 Z M86 23.5 A4.5 4.5 0 0 0 81.5 28 V40 A4.5 4.5 0 0 0 86 44.5 "
        "A4.5 4.5 0 0 0 90.5 40 V28 A4.5 4.5 0 0 0 86 23.5 Z"
    )
    return (
        f'L<sup class="l0-exp"{style}><span class="sr-only">0</span>'
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="73 15 26 38" '
        'fill="currentColor" overflow="visible" class="l0-exp-zero" aria-hidden="true">'
        f'<path fill-rule="evenodd" clip-rule="evenodd" d="{d}"/></svg></sup>'
    )


def write_html_document(qr_svg: str) -> None:
    l0_oxide = l0_mark_html("#D06B4D")
    l0_oxide_light = l0_mark_html("#A8482B")
    l0_inherit = l0_mark_html()
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>L⁰ labs · business card print spec (89 × 51 mm)</title>
  <link rel="stylesheet" href="../../tokens/tokens.css" />
  <style>
    @font-face {{
      font-family: 'Instrument Sans';
      src: url('../../web/node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-400-normal.woff2') format('woff2');
      font-weight: 400;
      font-style: normal;
    }}
    @font-face {{
      font-family: 'Instrument Sans';
      src: url('../../web/node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff2') format('woff2');
      font-weight: 500;
      font-style: normal;
    }}
    @font-face {{
      font-family: 'Instrument Sans';
      src: url('../../web/node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff2') format('woff2');
      font-weight: 600;
      font-style: normal;
    }}
    @font-face {{
      font-family: 'IBM Plex Mono';
      src: url('../../web/node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2') format('woff2');
      font-weight: 400;
      font-style: normal;
    }}
    @font-face {{
      font-family: 'IBM Plex Mono';
      src: url('../../web/node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2') format('woff2');
      font-weight: 500;
      font-style: normal;
    }}
    :root {{
      --l0-surface-void: #0E1012;
      --l0-ink-dark: #EFECE4;
      --card-w: 3.5in;
      --card-h: 2in;
      --bleed-accent: #52B088;
    }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      background: var(--l0-surface-void, #0E1012);
      color: var(--l0-ink-dark, #EFECE4);
      font-family: 'Instrument Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
    }}
    .sr-only {{
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }}
    .l0-exp {{
      position: relative;
      top: -0.44em;
      display: inline-flex;
      align-items: baseline;
      font-size: 1em;
      line-height: 0;
      vertical-align: baseline;
      margin-left: -0.03em;
    }}
    .l0-exp-zero {{
      display: block;
      width: 0.287em;
      height: 0.42em;
      flex-shrink: 0;
    }}
    .toolbar {{
      border-bottom: 1px solid #2A2E35;
      padding: 12px 28px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 12px;
      color: #969A94;
      background: #0E1012;
      position: sticky;
      top: 0;
      z-index: 20;
    }}
    .toolbar-actions {{
      display: flex;
      gap: 10px;
      align-items: center;
    }}
    .btn {{
      background: #17191C;
      color: #EFECE4;
      border: 1px solid #3E434C;
      padding: 7px 14px;
      font-family: inherit;
      font-size: 11px;
      cursor: pointer;
    }}
    .btn:hover {{ border-color: #D06B4D; color: #D06B4D; }}
    .btn-primary {{
      background: #D06B4D;
      border-color: #D06B4D;
      color: #111315;
      font-weight: 500;
    }}
    .btn-primary:hover {{ background: #DE7E60; color: #111315; }}
    .stage {{
      max-width: 1120px;
      margin: 0 auto;
      padding: 48px 28px 64px;
    }}
    .stage-title {{
      font-size: 32px;
      font-weight: 600;
      letter-spacing: -0.03em;
      margin-bottom: 8px;
    }}
    .stage-sub {{
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 12px;
      color: #969A94;
      margin-bottom: 36px;
    }}
    .cards-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 36px;
      align-items: start;
    }}
    .card-label {{
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 11px;
      color: #969A94;
      margin-bottom: 12px;
    }}
    .card-frame {{
      width: 100%;
      max-width: 504px;
      aspect-ratio: 3.5 / 2;
      position: relative;
      border: 1px solid #3E434C;
      overflow: hidden;
      container-type: inline-size;
    }}
    .card-safe {{
      display: none;
      position: absolute;
      inset: 5.5% 3.4%;
      border: 1px dashed rgba(82, 176, 136, 0.65);
      pointer-events: none;
      z-index: 10;
    }}
    body.show-guides .card-safe {{ display: block; }}

    /* Front: Machined Graphite */
    .card-front {{
      background: #17191C;
      color: #EFECE4;
      display: flex;
      align-items: center;
      justify-content: center;
    }}
    .card-front-facet {{
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }}
    .card-front-mark {{
      position: relative;
      z-index: 2;
      width: 14.5%;
      height: auto;
      transform: translateY(-4%);
    }}
    .card-front-footer {{
      position: absolute;
      left: 5.5%;
      right: 5.5%;
      bottom: 8%;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 2.35cqi;
      color: #969A94;
      z-index: 2;
    }}

    /* Back: Archival Chalk */
    .card-back {{
      background: #EFECE4;
      color: #111315;
      padding: 9% 6%;
      display: flex;
      justify-content: space-between;
      gap: 4%;
    }}
    .back-left {{
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
      flex: 1;
    }}
    .back-name {{
      font-size: 5.5cqi;
      font-weight: 600;
      letter-spacing: -0.03em;
      line-height: 1;
    }}
    .back-role {{
      margin-top: 2.2cqi;
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 2.45cqi;
      font-weight: 500;
      color: #A8482B;
    }}
    .back-rule {{
      height: 1px;
      background: #B9B4A7;
      margin: 3.2cqi 0;
      width: 92%;
    }}
    .back-meta {{
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 2.2cqi;
      line-height: 1.55;
      color: #525651;
    }}
    .back-contact {{
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 2.55cqi;
      font-weight: 500;
      line-height: 1.6;
      color: #111315;
      font-variant-numeric: tabular-nums;
    }}
    .back-right {{
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 28%;
      flex-shrink: 0;
    }}
    .qr-box {{
      width: 100%;
      aspect-ratio: 1 / 1;
      background: #F7F5EF;
      border: 1px solid #B9B4A7;
      padding: 6%;
    }}
    .qr-box svg {{
      width: 100%;
      height: 100%;
      display: block;
    }}
    .qr-caption {{
      margin-top: 2cqi;
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 1.85cqi;
      color: #525651;
      text-align: center;
      white-space: nowrap;
    }}
    .spec-table {{
      margin-top: 44px;
      border-top: 1px solid #2A2E35;
      padding-top: 24px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      font-family: 'IBM Plex Mono', ui-monospace, monospace;
      font-size: 12px;
      color: #969A94;
      line-height: 1.6;
    }}
    .spec-k {{ color: #EFECE4; font-weight: 500; margin-bottom: 4px; }}

    @media print {{
      @page {{
        size: 3.5in 2in;
        margin: 0;
      }}
      body {{
        background: none;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }}
      .toolbar, .stage-title, .stage-sub, .card-label, .spec-table, .card-safe {{
        display: none !important;
      }}
      .stage {{
        max-width: none;
        margin: 0;
        padding: 0;
      }}
      .cards-grid {{
        display: block;
      }}
      .card-wrap {{
        page-break-after: always;
        break-after: page;
      }}
      .card-wrap:last-child {{
        page-break-after: auto;
        break-after: auto;
      }}
      .card-frame {{
        width: 3.5in;
        height: 2in;
        max-width: none;
        border: none;
      }}
    }}
  </style>
</head>
<body>
  <header class="toolbar">
    <div>{l0_oxide} labs // business card print document · 89 × 51 mm (3.5 × 2 in)</div>
    <div class="toolbar-actions">
      <button type="button" class="btn" onclick="document.body.classList.toggle('show-guides')">safe margin guides</button>
      <button type="button" class="btn btn-primary" onclick="window.print()">print / save pdf</button>
    </div>
  </header>

  <main class="stage">
    <h1 class="stage-title">signed architecture card.</h1>
    <p class="stage-sub">dual-surface physical artifact · machined graphite front + archival chalk back · print at 100% scale (zero margins)</p>

    <div class="cards-grid">
      <div class="card-wrap">
        <div class="card-label">01 / front · machined graphite (#17191c)</div>
        <div class="card-frame card-front">
          <div class="card-safe"></div>
          <svg class="card-front-facet" viewBox="0 0 1050 600" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 441 0 C 588 204, 798 300, 1050 372 L 1050 0 Z" fill="#1F2227" />
            <path d="M 441 0 C 588 204, 798 300, 1050 372" fill="none" stroke="#3E434C" stroke-width="1.5" />
          </svg>
          <svg class="card-front-mark" viewBox="0 0 120 120" aria-label="L⁰ mark">
            <path d="M21 28 H37 V92 H77 V108 H21 Z" fill="#EFECE4" />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M86 15 A13 13 0 0 1 99 28 V40 A13 13 0 0 1 86 53 A13 13 0 0 1 73 40 V28 A13 13 0 0 1 86 15 Z M86 23.5 A4.5 4.5 0 0 0 81.5 28 V40 A4.5 4.5 0 0 0 86 44.5 A4.5 4.5 0 0 0 90.5 40 V28 A4.5 4.5 0 0 0 86 23.5 Z"
              fill="#D06B4D"
            />
          </svg>
          <div class="card-front-footer">
            <span>{l0_oxide} labs</span>
            <span>0.0000°n 0.0000°e</span>
          </div>
        </div>
      </div>

      <div class="card-wrap">
        <div class="card-label">02 / back · archival chalk (#efece4)</div>
        <div class="card-frame card-back">
          <div class="card-safe"></div>
          <div class="back-left">
            <div>
              <div class="back-name">sahl</div>
              <div class="back-role">principal &amp; founder · {l0_inherit} labs</div>
              <div class="back-rule"></div>
              <div class="back-meta">
                00 {l0_oxide_light} engineering · 01 {l0_oxide_light} research<br />
                quiet systems. undeniable proof.
              </div>
            </div>
            <div class="back-contact">
              +91 9562684814<br />
              sahl@level0labs.dev<br />
              level0labs.dev
            </div>
          </div>
          <div class="back-right">
            <div class="qr-box">{qr_svg}</div>
            <div class="qr-caption">scan · whatsapp or web</div>
          </div>
        </div>
      </div>
    </div>

    <div class="spec-table">
      <div>
        <div class="spec-k">dimensions &amp; print</div>
        3.5 × 2.0 in (89 × 51 mm)<br />
        300 dpi png masters in brand/assets/<br />
        add 3 mm bleed for full-bleed trim
      </div>
      <div>
        <div class="spec-k">stock &amp; finish</div>
        350–400 gsm uncoated cotton / matte laminate<br />
        optional clear spot-uv over front {l0_oxide} mark<br />
        sharp square 0–1 mm corners
      </div>
      <div>
        <div class="spec-k">palette tokens</div>
        front: #17191c · #1f2227 · #efece4 · #d06b4d<br />
        back: #efece4 · #f7f5ef · #111315 · #a8482b
      </div>
    </div>
  </main>
</body>
</html>
"""
    (OUT_DIR / "business-card.html").write_text(html_content, encoding="utf-8")


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    qr_matrix = build_qr_matrix("https://level0labs.dev/go")
    front = render_front()
    back = render_back(qr_matrix)
    sheet = render_sheet(front, back)

    front.save(
        OUT_DIR / "business-card-front.png", format="PNG", dpi=(300, 300), optimize=True
    )
    back.save(
        OUT_DIR / "business-card-back.png", format="PNG", dpi=(300, 300), optimize=True
    )
    sheet.save(OUT_DIR / "business-card-sheet.png", format="PNG", optimize=True)
    write_html_document(qr_svg_markup(qr_matrix))

    print("[OK] generated business-card-front.png (1050x600 @ 300dpi)")
    print("[OK] generated business-card-back.png (1050x600 @ 300dpi)")
    print("[OK] generated business-card-sheet.png (1440x920 overview)")
    print("[OK] generated business-card.html (print/pdf document)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
