#!/usr/bin/env python3
"""Cumulative master prospect ledger: 90-day freshness deduplication & top-30 merge."""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import sys
import tempfile
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from score import (
    CSV_COLUMNS,
    canonical_key,
    extract_domain,
    normalize_city,
    normalize_company_name,
)

MASTER_COLUMNS = ["Dedupe key", "Bucket"] + CSV_COLUMNS


def parse_date(value: str | None) -> dt.date | None:
    if not value:
        return None
    try:
        return dt.date.fromisoformat(value.strip()[:10])
    except ValueError:
        return None


def load_master(master_path: Path) -> list[dict[str, str]]:
    if not master_path.exists():
        return []
    with master_path.open("r", encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def _index_master(
    rows: list[dict[str, str]],
) -> tuple[dict[str, dict[str, str]], dict[str, dict[str, str]]]:
    by_domain: dict[str, dict[str, str]] = {}
    by_name_city: dict[str, dict[str, str]] = {}
    for row in rows:
        domain = extract_domain(row.get("Official website"))
        if domain:
            by_domain[domain] = row
        loc = row.get("Location") or ""
        city = loc.split(",", 1)[0].strip()
        nc_key = f"{normalize_company_name(row.get('Company name'))}|{normalize_city(city)}"
        if nc_key != "|":
            by_name_city[nc_key] = row
    return by_domain, by_name_city


def check_candidates(
    master_path: Path,
    candidates: list[dict[str, Any]],
    fresh_days: int = 90,
    today: dt.date | None = None,
) -> dict[str, Any]:
    ref_date = today or dt.date.today()
    by_domain, by_name_city = _index_master(load_master(master_path))

    to_verify: list[dict[str, Any]] = []
    skipped: list[dict[str, Any]] = []
    seen: set[str] = set()

    for cand in candidates:
        company = str(cand.get("company") or "").strip()
        website = cand.get("website")
        city = str(cand.get("city") or "").strip()
        dkey = canonical_key(company, website, city)
        if dkey in seen:
            skipped.append({"company": company, "reason": "Duplicate within discovery list"})
            continue
        seen.add(dkey)

        domain = extract_domain(website)
        nc_key = f"{normalize_company_name(company)}|{normalize_city(city)}"
        match = (by_domain.get(domain) if domain else None) or by_name_city.get(nc_key)
        if match:
            verified_date = parse_date(match.get("Date last verified"))
            if verified_date is not None:
                age_days = (ref_date - verified_date).days
                if age_days < fresh_days:
                    skipped.append(
                        {
                            "company": company,
                            "matched_master": match.get("Company name"),
                            "age_days": age_days,
                            "reason": f"Verified {age_days} day(s) ago (< {fresh_days}-day window)",
                        }
                    )
                    continue
        to_verify.append(cand)

    return {
        "checked_count": len(candidates),
        "to_verify_count": len(to_verify),
        "skipped_count": len(skipped),
        "to_verify": to_verify,
        "skipped": skipped,
    }


def _write_csv_atomic(path: Path, fieldnames: list[str], rows: list[dict[str, str]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        "w", encoding="utf-8", newline="", dir=path.parent, delete=False
    ) as tmp:
        writer = csv.DictWriter(tmp, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
        tmp_path = Path(tmp.name)
    tmp_path.replace(path)


def merge_ledger(
    master_path: Path,
    ledger_path: Path,
    top30_path: Path | None = None,
) -> dict[str, Any]:
    existing = load_master(master_path)
    by_key: dict[str, dict[str, str]] = {}
    for row in existing:
        dkey = row.get("Dedupe key") or canonical_key(
            row.get("Company name", ""),
            row.get("Official website"),
            (row.get("Location") or "").split(",", 1)[0].strip(),
        )
        by_key[dkey] = row

    ledger = json.loads(ledger_path.read_text(encoding="utf-8"))
    upserted = 0
    for bucket in ("ranked", "greenfield", "partial", "rejected"):
        for item in ledger.get(bucket, []):
            dkey = item["dedupe_key"]
            merged_row = {"Dedupe key": dkey, "Bucket": bucket, **item["row"]}
            by_key[dkey] = merged_row
            upserted += 1

    all_rows = list(by_key.values())
    all_rows.sort(
        key=lambda r: (
            0 if r.get("Bucket") == "ranked" else 1,
            -int(r.get("Score") or 0),
            (r.get("Company name") or "").lower(),
        )
    )
    _write_csv_atomic(master_path, MASTER_COLUMNS, all_rows)

    if top30_path:
        ranked_rows = [
            {col: row.get(col, "") for col in CSV_COLUMNS}
            for row in all_rows
            if row.get("Bucket") == "ranked"
        ][:30]
        _write_csv_atomic(top30_path, CSV_COLUMNS, ranked_rows)

    return {"master_total": len(all_rows), "upserted": upserted}


def main() -> int:
    parser = argparse.ArgumentParser(description="L0 labs cumulative prospect ledger manager")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_check = sub.add_parser("check")
    p_check.add_argument("--master", type=Path, required=True)
    p_check.add_argument("--candidates", type=Path, required=True)
    p_check.add_argument("--days", type=int, default=90)
    p_check.add_argument("--out", type=Path, required=True)

    p_merge = sub.add_parser("merge")
    p_merge.add_argument("--master", type=Path, required=True)
    p_merge.add_argument("--batch-ledger", type=Path, required=True)
    p_merge.add_argument("--top30-out", type=Path)

    args = parser.parse_args()
    if args.cmd == "check":
        raw = json.loads(args.candidates.read_text(encoding="utf-8"))
        cands = raw.get("candidates", raw) if isinstance(raw, dict) else raw
        res = check_candidates(args.master, cands, fresh_days=args.days)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
        print(json.dumps({"to_verify": res["to_verify_count"], "skipped": res["skipped_count"]}))
        return 0

    summary = merge_ledger(args.master, args.batch_ledger, args.top30_out)
    print(json.dumps(summary))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
