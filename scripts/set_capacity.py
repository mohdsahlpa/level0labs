#!/usr/bin/env python3
"""L⁰ labs — update ops/CAPACITY.json cleanly (stdlib only)."""

from __future__ import annotations

import argparse
import datetime as dt
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAPACITY_PATH = ROOT / "ops" / "CAPACITY.json"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Inspect or update L⁰ labs live capacity in ops/CAPACITY.json."
    )
    parser.add_argument(
        "--open", type=int, dest="build_open", help="Open project slots (0..build_max)"
    )
    parser.add_argument(
        "--max", type=int, dest="build_max", help="Max concurrent project slots (1..5)"
    )
    parser.add_argument(
        "--diagnostic", type=int, dest="diagnostic_open", help="Open diagnostic slots"
    )
    parser.add_argument(
        "--retainer", type=int, dest="retainer_open", help="Open retainer slots"
    )
    parser.add_argument(
        "--sla",
        type=int,
        dest="response_sla_hours",
        help="Principal response SLA in hours",
    )
    parser.add_argument("--quarter", type=str, help='Quarter label, e.g. "q1 2027"')
    parser.add_argument(
        "--status",
        type=str,
        help='Operational status, e.g. "operational" or "waitlist"',
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    data = json.loads(CAPACITY_PATH.read_text(encoding="utf-8"))
    slots = data["slots"]

    changed = False
    if args.build_max is not None:
        if not 1 <= args.build_max <= 5:
            raise SystemExit("Error: --max must be between 1 and 5.")
        slots["build_max"] = args.build_max
        changed = True

    if args.build_open is not None:
        if not 0 <= args.build_open <= slots["build_max"]:
            raise SystemExit(
                f"Error: --open must be between 0 and {slots['build_max']}."
            )
        slots["build_open"] = args.build_open
        changed = True

    if args.diagnostic_open is not None:
        if args.diagnostic_open < 0:
            raise SystemExit("Error: --diagnostic must be >= 0.")
        slots["diagnostic_open"] = args.diagnostic_open
        changed = True

    if args.retainer_open is not None:
        if not 0 <= args.retainer_open <= slots["retainer_max"]:
            raise SystemExit(
                f"Error: --retainer must be between 0 and {slots['retainer_max']}."
            )
        slots["retainer_open"] = args.retainer_open
        changed = True

    if args.response_sla_hours is not None:
        if args.response_sla_hours < 1:
            raise SystemExit("Error: --sla must be >= 1.")
        data["response_sla_hours"] = args.response_sla_hours
        changed = True

    if args.quarter is not None:
        data["quarter"] = args.quarter.strip().lower()
        changed = True

    if args.status is not None:
        data["status"] = args.status.strip().lower()
        changed = True

    if not changed:
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return 0

    slots["build_open"] = min(slots["build_open"], slots["build_max"])
    data["display_string"] = (
        f"capacity: {slots['build_open']} of {slots['build_max']} project slots open · {data['quarter']}"
    )
    data["updated_at"] = dt.date.today().isoformat()

    CAPACITY_PATH.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(
        f"[OK] updated ops/CAPACITY.json -> {data['display_string']} ({data['response_sla_hours']}h SLA)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
