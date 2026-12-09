#!/usr/bin/env python3
"""L⁰ Labs — Numbered Archival Brief Generator (BRIEF // L⁰-XXX).

Generates a private client dossier folder under ops/briefs/ containing both
an editable Markdown brief and a print-ready Archival Chalk HTML brief.

Usage:
    python scripts/new_brief.py --client "Acme Forgings" --discipline 00 --scope "Manufacturing Website & GBP System"
"""

from __future__ import annotations

import argparse
import datetime
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRIEFS_DIR = ROOT / "ops" / "briefs"
TEMPLATES_DIR = ROOT / "templates"

DISCIPLINES = {
    "00": "00 / digital infrastructure",
    "01": "01 / security",
    "02": "02 / industrial systems",
    "03": "03 / applied lab",
}


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", text.strip().lower()).strip("-")
    return slug or "client"


def next_brief_number() -> int:
    BRIEFS_DIR.mkdir(parents=True, exist_ok=True)
    max_num = 0
    for entry in BRIEFS_DIR.iterdir():
        if entry.is_dir():
            match = re.match(r"^L0-(\d{3})-", entry.name)
            if match:
                max_num = max(max_num, int(match.group(1)))
    return max_num + 1


def render_template(content: str, replacements: dict[str, str]) -> str:
    rendered = content
    for key, value in replacements.items():
        rendered = rendered.replace(f"{{{{{key}}}}}", value)
    return rendered


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate a numbered L⁰ Labs client brief.")
    parser.add_argument("--client", required=True, help="Client or company name")
    parser.add_argument("--scope", required=True, help="Short engagement title")
    parser.add_argument(
        "--discipline",
        default="00",
        choices=sorted(DISCIPLINES.keys()),
        help="Zero-indexed discipline (00, 01, 02, 03)",
    )
    parser.add_argument("--tier", default="L⁰ / build", help="Engagement tier (e.g., L⁰ / diagnostic, L⁰ / build)")
    parser.add_argument("--timeline", default="2–3 weeks", help="Estimated delivery window")
    parser.add_argument("--investment", default="inr [tbd]", help="Fixed investment string")
    parser.add_argument("--status", default="draft", help="Brief status (draft / issued)")
    args = parser.parse_args()

    num = next_brief_number()
    brief_id = f"L⁰-{num:03d}"
    folder_id = f"L0-{num:03d}-{slugify(args.client)}"
    target_dir = BRIEFS_DIR / folder_id
    target_dir.mkdir(parents=True, exist_ok=False)

    replacements = {
        "BRIEF_ID": brief_id,
        "CLIENT_NAME": args.client.strip().lower(),
        "SCOPE_TITLE": args.scope.strip().lower(),
        "DISCIPLINE_LABEL": DISCIPLINES[args.discipline],
        "ENGAGEMENT_TIER": args.tier.strip(),
        "TIMELINE": args.timeline.strip().lower(),
        "INVESTMENT": args.investment.strip().lower(),
        "BRIEF_STATUS": args.status.strip().lower(),
        "DATE": datetime.date.today().isoformat(),
    }

    for tmpl_name, out_name in [
        ("brief-dossier.md", "brief.md"),
        ("brief-dossier.html", "brief.html"),
    ]:
        template_text = (TEMPLATES_DIR / tmpl_name).read_text(encoding="utf-8")
        (target_dir / out_name).write_text(
            render_template(template_text, replacements),
            encoding="utf-8",
        )

    ledger_text = (TEMPLATES_DIR / "verification-ledger.md").read_text(encoding="utf-8")
    ledger_text = ledger_text.replace("L⁰-XXX", brief_id).replace("[Client Name]", args.client.strip())
    (target_dir / "verification-ledger.md").write_text(ledger_text, encoding="utf-8")

    print(f"[OK] Created {brief_id} at {target_dir}")
    print(f"     - {target_dir / 'brief.md'}")
    print(f"     - {target_dir / 'brief.html'}  (open in browser -> Ctrl+P to export Archival PDF)")
    print(f"     - {target_dir / 'verification-ledger.md'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
