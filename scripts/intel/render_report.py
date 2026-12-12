#!/usr/bin/env python3
"""Standardized Markdown report renderer for L0 labs Track A & Track B batches."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any


def _format_dm_line(item: dict[str, Any]) -> str:
    row = item["row"]
    return (
        f"- **decision maker:** {row['Decision maker']} ({row['DM status']})\n"
        f"- **published contact:** {row['Published contact']}"
    )


def render_report(
    batch_dir: Path,
    track: str,
    market: str,
    region: str,
    segment: str,
    batch_date: str,
    skipped_master: int = 0,
) -> Path:
    ledger = json.loads((batch_dir / "ledger.json").read_text(encoding="utf-8"))
    counts = ledger["counts"]
    ranked: list[dict[str, Any]] = ledger.get("ranked", [])
    greenfield: list[dict[str, Any]] = ledger.get("greenfield", [])
    partial: list[dict[str, Any]] = ledger.get("partial", [])
    rejected: list[dict[str, Any]] = ledger.get("rejected", [])

    track_label = (
        "Track A — industrial & B2B systems" if track == "A" else "Track B — design & marketing agencies"
    )
    lines: list[str] = [
        f"# L⁰ labs // {track_label} ({market})",
        "",
        f"- **track:** `{track}` | **market:** `{market}` | **region:** `{region}`",
        f"- **segment:** {segment}",
        f"- **date:** {batch_date}",
        f"- **skipped via 90-day master rule:** {skipped_master}",
        "",
        "## 00 // batch summary",
        "",
        "| bucket | count |",
        "| :--- | ---: |",
        f"| verified & ranked | {counts.get('ranked', 0)} |",
        f"| greenfield (no website) | {counts.get('greenfield', 0)} |",
        f"| partially verified | {counts.get('partial', 0)} |",
        f"| rejected | {counts.get('rejected', 0)} |",
        "",
        "## 01 // prioritized outreach queue",
        "",
    ]

    if not ranked:
        lines.append("_no candidates passed all verification gates in this batch._\n")
    else:
        for idx, item in enumerate(ranked, 1):
            data = item["data"]
            row = item["row"]
            outreach = data.get("outreach_ready") or {}
            lines.extend(
                [
                    f"### #{idx} — {data['company']} (`{item['score']}/100` | `{data.get('icp')}` | `{row['DM status']}`)",
                    f"- **website:** {row['Official website']} | **location:** {row['Location']}",
                    f"- **probe telemetry:** `{row['Probe summary']}`",
                    f"- **recommended offer:** `{outreach.get('recommended_tier')}` via `{outreach.get('recommended_channel')}`",
                    _format_dm_line(item),
                    f"- **why worth contacting:** {outreach.get('why_worth_contacting', '')}",
                    f"- **observed facts:** {row['Observed facts']}",
                    f"- **opening angle:** {outreach.get('opening_angle', '')}",
                    f"- **brief command:** `{row['Brief seed']}`",
                    "",
                ]
            )

    lines.extend(["## 02 // greenfield opportunities (no website)", ""])
    if not greenfield:
        lines.append("_none in this batch._\n")
    else:
        for item in greenfield:
            row = item["row"]
            lines.append(
                f"- **{row['Company name']}** ({row['Location']}) — {row['DM status']} | {row['Published contact']}"
            )
        lines.append("")

    lines.extend(["## 03 // partially verified (held separate)", ""])
    if not partial:
        lines.append("_none in this batch._\n")
    else:
        for item in partial:
            row = item["row"]
            lines.append(
                f"- **{row['Company name']}** ({row['Location']}) — {row['Unresolved questions']}"
            )
        lines.append("")

    lines.extend(["## 04 // rejected", ""])
    if not rejected:
        lines.append("_none in this batch._\n")
    else:
        for item in rejected:
            row = item["row"]
            lines.append(
                f"- **{row['Company name']}** — {item['data'].get('rejection_reason') or 'disqualified'}"
            )
        lines.append("")

    lines.extend(
        [
            "## 05 // verification & methodology notes",
            "- transport, TLS, viewport, form-action, and indexability checks were measured deterministically by `scripts/intel/probe_site.py`.",
            "- all qualified records passed the two-source verification gate (`>= 2` distinct sources, `>= 1` independent) and anti-slop / no-guarantee validation in `scripts/intel/score.py`.",
            "",
        ]
    )

    out_path = batch_dir / "report.md"
    out_path.write_text("\n".join(lines), encoding="utf-8")
    return out_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Render L0 labs standardized prospect report")
    parser.add_argument("--batch-dir", type=Path, required=True)
    parser.add_argument("--track", choices=["A", "B"], required=True)
    parser.add_argument("--market", choices=["local", "global"], required=True)
    parser.add_argument("--region", required=True)
    parser.add_argument("--segment", required=True)
    parser.add_argument("--batch-date", required=True)
    parser.add_argument("--skipped-master-count", type=int, default=0)
    args = parser.parse_args()

    out = render_report(
        batch_dir=args.batch_dir,
        track=args.track,
        market=args.market,
        region=args.region,
        segment=args.segment,
        batch_date=args.batch_date,
        skipped_master=args.skipped_master_count,
    )
    print(str(out))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
