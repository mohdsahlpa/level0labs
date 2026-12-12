#!/usr/bin/env python3
"""L⁰ labs — numbered archival brief generator (brief // L⁰-xxx)."""

from __future__ import annotations

import argparse
import datetime
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRIEFS_DIR = ROOT / "ops" / "briefs"
TEMPLATES_DIR = ROOT / "templates"

DISCIPLINES = {
    "00": "00 / L⁰ engineering",
    "01": "01 / L⁰ research",
    "02": "02 / L⁰ cybersecurity",
    "03": "03 / L⁰ intelligence",
}


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", text.strip().lower()).strip("-")
    return slug or "client"


def normalize_brand_case(text: str) -> str:
    return text.strip().lower().replace("l⁰", "L⁰")


def next_brief_number() -> int:
    BRIEFS_DIR.mkdir(parents=True, exist_ok=True)
    max_num = 0
    for entry in BRIEFS_DIR.iterdir():
        if entry.is_dir():
            match = re.match(r"^L0-(\d{3})-", entry.name)
            if match:
                max_num = max(max_num, int(match.group(1)))
    return max_num + 1


def render_template(
    content: str, replacements: dict[str, str], escape_html: bool = False
) -> str:
    rendered = content
    for key, value in replacements.items():
        safe_val = html.escape(value, quote=True) if escape_html else value
        rendered = rendered.replace(f"{{{{{key}}}}}", safe_val)
    return rendered


def render_l0_html_marks(document: str) -> str:
    head, sep, body = document.partition("<body>")
    if not sep:
        return document
    mark = (
        'L<sup class="l0-exp"><span class="sr-only">0</span>'
        '<svg class="l0-exp-zero" aria-hidden="true"><use href="#l0-zero"/></svg>'
        "</sup>"
    )
    return f"{head}{sep}{body.replace('L⁰', mark)}"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate a numbered L⁰ labs client brief."
    )
    parser.add_argument("--client", required=True, help="Client or company name")
    parser.add_argument("--scope", required=True, help="Short engagement title")
    parser.add_argument(
        "--discipline",
        default="00",
        choices=sorted(DISCIPLINES.keys()),
        help="Zero-indexed discipline (00, 01, 02, 03)",
    )
    parser.add_argument(
        "--tier",
        default="L⁰ / build",
        help="Engagement tier (e.g., L⁰ / diagnostic, L⁰ / build)",
    )
    parser.add_argument(
        "--timeline", default="1–4 weeks", help="Estimated delivery window"
    )
    parser.add_argument(
        "--investment", default="inr [tbd]", help="Fixed investment string"
    )
    parser.add_argument(
        "--status", default="draft", help="Brief status (draft / issued)"
    )
    args = parser.parse_args()

    num = next_brief_number()
    brief_id = f"L⁰-{num:03d}"
    today = datetime.date.today().isoformat()
    client_clean = normalize_brand_case(args.client)
    discipline_label = DISCIPLINES[args.discipline]

    target_dir = BRIEFS_DIR / f"L0-{num:03d}-{slugify(args.client)}"
    target_dir.mkdir(parents=True, exist_ok=False)

    replacements = {
        "BRIEF_ID": brief_id,
        "CLIENT_NAME": client_clean,
        "SCOPE_TITLE": normalize_brand_case(args.scope),
        "DISCIPLINE_LABEL": discipline_label,
        "ENGAGEMENT_TIER": normalize_brand_case(args.tier),
        "TIMELINE": normalize_brand_case(args.timeline),
        "INVESTMENT": normalize_brand_case(args.investment),
        "BRIEF_STATUS": normalize_brand_case(args.status),
        "DATE": today,
    }

    md_tmpl = (TEMPLATES_DIR / "brief-dossier.md").read_text(encoding="utf-8")
    (target_dir / "brief.md").write_text(
        render_template(md_tmpl, replacements, escape_html=False), encoding="utf-8"
    )

    html_tmpl = (TEMPLATES_DIR / "brief-dossier.html").read_text(encoding="utf-8")
    rendered_html = render_template(html_tmpl, replacements, escape_html=True)
    (target_dir / "brief.html").write_text(
        render_l0_html_marks(rendered_html), encoding="utf-8"
    )

    ledger = (TEMPLATES_DIR / "verification-ledger.md").read_text(encoding="utf-8")
    ledger = (
        ledger.replace("L⁰-xxx", brief_id)
        .replace("[client name]", client_clean)
        .replace("yyyy-mm-dd", today)
    )
    (target_dir / "verification-ledger.md").write_text(ledger, encoding="utf-8")

    print(f"[OK] created {brief_id} at {target_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
