#!/usr/bin/env python3
"""Deterministic validator, gate enforcer, and scorer for L0 labs Track A & Track B."""

from __future__ import annotations

import argparse
import csv
import json
import re
import tempfile
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

SUBSCORE_MAX: dict[str, int] = {
    "entity_legitimacy": 15,
    "offering_clarity": 15,
    "technical_opportunity": 25,
    "conversion_or_offload_gap": 15,
    "activity_and_growth": 10,
    "decision_maker_reachability": 10,
    "offer_fit": 10,
}

TRACK_ICPS = {
    "A": {"A1", "A2", "A3"},
    "B": {"B1", "B2", "B3"},
}

EVIDENCE_CLAIMS = {
    "operations",
    "location",
    "offerings",
    "export",
    "growth",
    "identity",
    "contact",
    "offload",
    "other",
}

GBP_ELIGIBILITY_VALUES = {
    "Likely eligible — requires owner confirmation",
    "Likely ineligible",
    "Uncertain — needs manual policy verification",
    "Not applicable",
}

BANNED_COPY_RE = re.compile(
    r"\b("
    r"delve|leverage|synergy|game-changer|seamlessly?|cutting-edge|next-gen|world-class|"
    r"disruptive|unlock|elevate|empower|bespoke solutions|digital transformation|"
    r"guaranteed\s+(?:leads?|#?1|rankings?|traffic|sales)|"
    r"guarantees?\s+(?:#?1\s+)?(?:leads?|rankings?|traffic|sales)"
    r")\b",
    re.IGNORECASE,
)

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
LEGAL_SUFFIX_RE = re.compile(
    r"\b(private\s+limited|pvt\.?\s*ltd\.?|limited|ltd\.?|llp|inc\.?|corp\.?|co\.?|gmbh|llc)\b",
    re.IGNORECASE,
)

DIRECTORY_HOSTS = {
    "indiamart.com",
    "tradeindia.com",
    "justdial.com",
    "facebook.com",
    "instagram.com",
    "linkedin.com",
    "exportersindia.com",
    "clutch.co",
    "behance.net",
    "dribbble.com",
    "thomasnet.com",
    "europages.com",
    "google.com",
    "maps.google.com",
}

CSV_COLUMNS = [
    "Track",
    "Market",
    "Company name",
    "Official website",
    "Location",
    "Segment",
    "Offerings",
    "ICP",
    "Website condition",
    "Probe summary",
    "Specific technical gaps",
    "Decision maker",
    "Published contact",
    "DM status",
    "Recommended tier",
    "Recommended channel",
    "Score",
    "Verification status",
    "Observed facts",
    "Opening angle",
    "Brief seed",
    "Evidence URLs",
    "Unresolved questions",
    "Date last verified",
]


def extract_domain(url: str | None) -> str:
    if not url:
        return ""
    raw = url.strip()
    if not raw:
        return ""
    if "://" not in raw:
        raw = f"https://{raw}"
    host = (urlparse(raw).netloc or "").lower().strip()
    if ":" in host:
        host = host.split(":", 1)[0]
    return host.removeprefix("www.")


def normalize_company_name(name: str | None) -> str:
    if not name:
        return ""
    cleaned = LEGAL_SUFFIX_RE.sub("", name.lower())
    return re.sub(r"[^a-z0-9]+", " ", cleaned).strip()


def normalize_city(city: str | None) -> str:
    if not city:
        return ""
    return re.sub(r"[^a-z0-9]+", " ", city.lower()).strip()


def canonical_key(company: str, website: str | None, city: str) -> str:
    domain = extract_domain(website)
    if domain and domain not in DIRECTORY_HOSTS:
        return f"domain:{domain}"
    return f"name_city:{normalize_company_name(company)}|{normalize_city(city)}"


def has_valid_phone(phone: str | None) -> bool:
    if not phone:
        return False
    digits = re.sub(r"\D", "", str(phone))
    return 7 <= len(digits) <= 15


def has_valid_email(email: str | None) -> bool:
    if not email or not isinstance(email, str):
        return False
    return bool(EMAIL_RE.match(email.strip()))


def is_valid_url(url: str | None) -> bool:
    if not url or not isinstance(url, str):
        return False
    parsed = urlparse(url.strip())
    return parsed.scheme in {"http", "https"} and bool(parsed.netloc)


def validate_candidate(data: dict[str, Any]) -> list[str]:
    """Validate structure, enums, track/market consistency, and anti-slop rules."""
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["Candidate payload must be a JSON object."]

    required = [
        "id",
        "track",
        "market",
        "company",
        "website",
        "city",
        "region",
        "country",
        "segment",
        "offerings",
        "entity_qualified",
        "icp",
        "evidence",
        "website_audit",
        "decision_makers",
        "subscores",
        "facts",
        "inferences",
        "unresolved",
        "outreach_ready",
        "date_verified",
    ]
    for key in required:
        if key not in data:
            errors.append(f"Missing required field: {key}")

    track = data.get("track")
    if track not in {"A", "B"}:
        errors.append(f"Invalid track: {track!r}")
    if data.get("market") not in {"local", "global"}:
        errors.append(f"Invalid market: {data.get('market')!r}")

    icp = data.get("icp")
    if track in TRACK_ICPS and icp is not None and icp not in TRACK_ICPS[track]:
        errors.append(f"ICP {icp!r} does not match track {track!r}")

    if track == "A" and not isinstance(data.get("track_a"), dict):
        errors.append("Track A candidate must include 'track_a' object.")
    if track == "B" and not isinstance(data.get("track_b"), dict):
        errors.append("Track B candidate must include 'track_b' object.")

    if track == "A" and isinstance(data.get("track_a"), dict):
        ta = data["track_a"]
        if ta.get("export_evidence_level") not in {
            "none",
            "claim",
            "directory",
            "independent",
            "demand",
        }:
            errors.append(f"Invalid export_evidence_level: {ta.get('export_evidence_level')!r}")
        if ta.get("gbp_eligibility") not in GBP_ELIGIBILITY_VALUES:
            errors.append(f"Invalid gbp_eligibility: {ta.get('gbp_eligibility')!r}")
        if icp == "A3" and ta.get("export_evidence_level") == "none":
            errors.append("ICP A3 (export-ready) cannot have export_evidence_level='none'.")

    website = data.get("website")
    if website is not None and not is_valid_url(website):
        errors.append(f"Invalid website URL: {website!r}")

    evidence = data.get("evidence")
    if not isinstance(evidence, list):
        errors.append("evidence must be an array.")
    else:
        for idx, ev in enumerate(evidence):
            if not isinstance(ev, dict):
                errors.append(f"evidence[{idx}] must be an object.")
                continue
            if ev.get("claim") not in EVIDENCE_CLAIMS:
                errors.append(f"evidence[{idx}].claim invalid: {ev.get('claim')!r}")
            if not is_valid_url(ev.get("url")):
                errors.append(f"evidence[{idx}].url invalid: {ev.get('url')!r}")
            if not re.match(r"^\d{4}-\d{2}-\d{2}$", str(ev.get("accessed") or "")):
                errors.append(f"evidence[{idx}].accessed must be YYYY-MM-DD")

    audit = data.get("website_audit")
    if not isinstance(audit, dict):
        errors.append("website_audit must be an object.")
    else:
        status = audit.get("status")
        if status not in {"ok", "weak", "down", "none"}:
            errors.append(f"Invalid website_audit.status: {status!r}")
        probe = audit.get("probe_telemetry")
        if isinstance(probe, dict):
            code = probe.get("status_code")
            if isinstance(code, int) and (code == 0 or code >= 500) and status == "ok":
                errors.append("website_audit.status cannot be 'ok' when probe status_code is 0 or >= 500.")

    subscores = data.get("subscores")
    if not isinstance(subscores, dict):
        errors.append("subscores must be an object.")
    else:
        for key, max_val in SUBSCORE_MAX.items():
            entry = subscores.get(key)
            if not isinstance(entry, dict) or not isinstance(entry.get("rating"), int):
                errors.append(f"subscores.{key}.rating must be an integer (0..{max_val}).")

    outreach = data.get("outreach_ready")
    if not isinstance(outreach, dict):
        errors.append("outreach_ready must be an object.")
    else:
        if outreach.get("recommended_tier") not in {"L⁰ / diagnostic", "L⁰ / build"}:
            errors.append(f"Invalid recommended_tier: {outreach.get('recommended_tier')!r}")
        if outreach.get("recommended_channel") not in {"whatsapp_call", "email_linkedin"}:
            errors.append(f"Invalid recommended_channel: {outreach.get('recommended_channel')!r}")
        texts_to_check = [
            str(outreach.get("opening_angle") or ""),
            str(outreach.get("why_worth_contacting") or ""),
            " ".join(str(x) for x in (outreach.get("observed_facts") or [])),
        ]
        for text in texts_to_check:
            hit = BANNED_COPY_RE.search(text)
            if hit:
                errors.append(f"Banned hype/guarantee copy detected in outreach_ready: {hit.group(0)!r}")

    if not re.match(r"^\d{4}-\d{2}-\d{2}$", str(data.get("date_verified") or "")):
        errors.append("date_verified must be YYYY-MM-DD.")

    return errors


def _source_key(ev: dict[str, Any]) -> str:
    domain = extract_domain(ev.get("url"))
    publisher = str(ev.get("publisher") or "").strip().lower()
    return domain or publisher


def evaluate_gates(data: dict[str, Any]) -> dict[str, Any]:
    """Enforce qualification, two-source verification, DM reachability, and scoring caps."""
    qualified = bool(data.get("entity_qualified"))
    rejection_reason = data.get("rejection_reason")
    if not qualified:
        return {
            "bucket": "rejected",
            "verification_status": "Rejected",
            "dm_status": "Not applicable",
            "score": 0,
            "gate_notes": [str(rejection_reason or "Entity did not qualify for target track.")],
        }

    evidence = data.get("evidence") or []
    identity_sources: set[str] = set()
    independent_identity_sources: set[str] = set()
    location_sources: set[str] = set()
    for ev in evidence:
        if not isinstance(ev, dict):
            continue
        skey = _source_key(ev)
        if not skey:
            continue
        claim = ev.get("claim")
        if claim in {"operations", "identity", "offerings", "offload"}:
            identity_sources.add(skey)
            if ev.get("independent") is True:
                independent_identity_sources.add(skey)
        if claim == "location":
            location_sources.add(skey)

    two_source_ok = len(identity_sources) >= 2 and len(independent_identity_sources) >= 1
    location_ok = len(location_sources) >= 1

    audit = data.get("website_audit") or {}
    website = data.get("website")
    is_greenfield = website is None and audit.get("status") == "none"

    gate_notes: list[str] = []
    if not two_source_ok:
        gate_notes.append(
            f"Two-source gate unmet ({len(identity_sources)} distinct source(s), "
            f"{len(independent_identity_sources)} independent)."
        )
    if not location_ok:
        gate_notes.append("Location claim lacks at least 1 verified source.")
    if not is_greenfield and not audit.get("inspected_live"):
        gate_notes.append("Live website was not inspected.")

    # Decision-maker published contact status
    dms = data.get("decision_makers") or []
    verified_phone = False
    verified_email = False
    has_named_dm = False
    for dm in dms:
        if not isinstance(dm, dict):
            continue
        name = str(dm.get("name") or "").strip()
        if name and name.lower() not in {"unknown", "unverified", "unverified decision maker"}:
            has_named_dm = True
        src_ok = is_valid_url(dm.get("contact_source_url"))
        if has_valid_phone(dm.get("contact_phone")) and src_ok:
            verified_phone = True
        if has_valid_email(dm.get("contact_email")) and src_ok:
            verified_email = True

    if verified_phone and verified_email:
        dm_status = "Verified (Phone + Email)"
    elif verified_phone:
        dm_status = "Verified (Phone)"
    elif verified_email:
        dm_status = "Verified (Email)"
    elif has_named_dm:
        dm_status = "Unverified decision maker"
        gate_notes.append("Named DM lacks verified published phone/email with source URL.")
    else:
        dm_status = "Unverified decision maker"
        gate_notes.append("No verified named decision maker with published contact.")

    # Compute clamped subscores & apply DM cap
    subscores = data.get("subscores") or {}
    total = 0
    for key, max_val in SUBSCORE_MAX.items():
        rating = int((subscores.get(key) or {}).get("rating") or 0)
        rating = max(0, min(rating, max_val))
        if key == "decision_maker_reachability" and dm_status == "Unverified decision maker":
            rating = min(rating, 3)
        total += rating

    if is_greenfield and two_source_ok and location_ok:
        bucket = "greenfield"
        verification_status = "Verified (No website)"
        total = 0
    elif two_source_ok and location_ok and audit.get("inspected_live"):
        bucket = "ranked"
        verification_status = "Verified"
    else:
        bucket = "partial"
        verification_status = "Partially verified"
        total = 0

    return {
        "bucket": bucket,
        "verification_status": verification_status,
        "dm_status": dm_status,
        "score": total,
        "gate_notes": gate_notes,
    }


def _probe_summary(audit: dict[str, Any]) -> str:
    probe = audit.get("probe_telemetry")
    if not isinstance(probe, dict):
        return "not probed"
    code = probe.get("status_code")
    ttfb = probe.get("ttfb_ms")
    https_redir = probe.get("http_redirects_to_https")
    defects = len(probe.get("auto_deficiencies") or [])
    return f"http={code}, ttfb={ttfb}ms, https_redir={https_redir}, probe_defects={defects}"


def to_csv_row(data: dict[str, Any], gate: dict[str, Any]) -> dict[str, str]:
    """Flatten a validated candidate + gate outcome into a canonical CSV row."""
    audit = data.get("website_audit") or {}
    deficiencies = "; ".join(
        f"[{d.get('source')}] {d.get('issue')} ({d.get('observed_at')})"
        for d in (audit.get("deficiencies") or [])
        if isinstance(d, dict)
    )
    dms = data.get("decision_makers") or []
    dm_label = "; ".join(
        f"{d.get('name')} — {d.get('title')}" for d in dms if isinstance(d, dict) and d.get("name")
    ) or "Unverified decision maker"

    contacts: list[str] = []
    for dm in dms:
        if not isinstance(dm, dict):
            continue
        parts: list[str] = []
        if has_valid_phone(dm.get("contact_phone")):
            parts.append(f"Phone ({dm.get('contact_phone_type') or 'business'}): {dm['contact_phone']}")
        if has_valid_email(dm.get("contact_email")):
            parts.append(f"Email: {dm['contact_email']}")
        if dm.get("profile_url"):
            parts.append(f"Profile: {dm['profile_url']}")
        if dm.get("contact_source_url"):
            parts.append(f"Src: {dm['contact_source_url']}")
        if parts:
            contacts.append(" | ".join(parts))

    outreach = data.get("outreach_ready") or {}
    seed = outreach.get("brief_seed") or {}
    brief_cmd = (
        f".\\l0.ps1 brief --client \"{seed.get('client', data.get('company', ''))}\" "
        f"--discipline {seed.get('discipline', '00')} "
        f"--scope \"{seed.get('scope', '')}\""
    )
    ev_urls = " | ".join(
        dict.fromkeys(
            str(e.get("url")) for e in (data.get("evidence") or []) if isinstance(e, dict) and e.get("url")
        )
    )
    unresolved = list(data.get("unresolved") or []) + list(gate.get("gate_notes") or [])

    return {
        "Track": str(data.get("track") or ""),
        "Market": str(data.get("market") or ""),
        "Company name": str(data.get("company") or ""),
        "Official website": str(data.get("website") or "None"),
        "Location": f"{data.get('city', '')}, {data.get('region', '')}, {data.get('country', '')}".strip(
            ", "
        ),
        "Segment": str(data.get("segment") or ""),
        "Offerings": "; ".join(str(x) for x in (data.get("offerings") or [])),
        "ICP": str(data.get("icp") or ""),
        "Website condition": f"{audit.get('status', '')} — {audit.get('summary') or ''}".strip(" —"),
        "Probe summary": _probe_summary(audit),
        "Specific technical gaps": deficiencies or "None recorded",
        "Decision maker": dm_label,
        "Published contact": " || ".join(contacts) if contacts else "None found",
        "DM status": gate["dm_status"],
        "Recommended tier": str(outreach.get("recommended_tier") or ""),
        "Recommended channel": str(outreach.get("recommended_channel") or ""),
        "Score": str(gate["score"]),
        "Verification status": gate["verification_status"],
        "Observed facts": " | ".join(str(x) for x in (outreach.get("observed_facts") or [])),
        "Opening angle": str(outreach.get("opening_angle") or ""),
        "Brief seed": brief_cmd,
        "Evidence URLs": ev_urls,
        "Unresolved questions": "; ".join(str(x) for x in unresolved),
        "Date last verified": str(data.get("date_verified") or ""),
    }


def _write_csv_atomic(path: Path, rows: list[dict[str, str]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        "w", encoding="utf-8", newline="", dir=path.parent, delete=False
    ) as tmp:
        writer = csv.DictWriter(tmp, fieldnames=CSV_COLUMNS)
        writer.writeheader()
        writer.writerows(rows)
        tmp_path = Path(tmp.name)
    tmp_path.replace(path)


def score_batch(input_dir: Path, output_dir: Path) -> dict[str, Any]:
    """Validate, gate, deduplicate, score, and bucket all candidate JSONs in input_dir."""
    files = sorted(p for p in input_dir.glob("*.json") if p.is_file())
    if not files:
        raise SystemExit(f"No candidate JSON files found in {input_dir}")

    buckets: dict[str, list[dict[str, Any]]] = {
        "ranked": [],
        "greenfield": [],
        "partial": [],
        "rejected": [],
    }
    seen_keys: dict[str, dict[str, Any]] = {}
    duplicates: list[dict[str, str]] = []
    validation_errors: list[dict[str, Any]] = []

    for path in files:
        data = json.loads(path.read_text(encoding="utf-8"))
        errs = validate_candidate(data)
        if errs:
            validation_errors.append({"file": path.name, "errors": errs})
            continue
        gate = evaluate_gates(data)
        dkey = canonical_key(
            str(data.get("company") or ""), data.get("website"), str(data.get("city") or "")
        )
        record = {
            "id": data["id"],
            "file": path.name,
            "dedupe_key": dkey,
            "data": data,
            "gate": gate,
            "row": to_csv_row(data, gate),
        }
        if dkey in seen_keys:
            duplicates.append({"dedupe_key": dkey, "dropped": path.name, "kept": seen_keys[dkey]["file"]})
            if gate["score"] > seen_keys[dkey]["gate"]["score"]:
                seen_keys[dkey] = record
            continue
        seen_keys[dkey] = record

    if validation_errors:
        raise SystemExit(
            "Schema validation failed:\n" + json.dumps(validation_errors, indent=2, ensure_ascii=False)
        )

    for rec in seen_keys.values():
        buckets[rec["gate"]["bucket"]].append(rec)

    buckets["ranked"].sort(key=lambda r: (-r["gate"]["score"], r["data"]["company"].lower()))

    _write_csv_atomic(output_dir / "ranked.csv", [r["row"] for r in buckets["ranked"]])
    _write_csv_atomic(output_dir / "greenfield.csv", [r["row"] for r in buckets["greenfield"]])
    _write_csv_atomic(output_dir / "partial.csv", [r["row"] for r in buckets["partial"]])
    _write_csv_atomic(output_dir / "rejected.csv", [r["row"] for r in buckets["rejected"]])

    ledger = {
        "counts": {k: len(v) for k, v in buckets.items()},
        "duplicates_merged": duplicates,
        "ranked": [
            {"dedupe_key": r["dedupe_key"], "bucket": "ranked", "score": r["gate"]["score"], "data": r["data"], "gate": r["gate"], "row": r["row"]}
            for r in buckets["ranked"]
        ],
        "greenfield": [
            {"dedupe_key": r["dedupe_key"], "bucket": "greenfield", "score": 0, "data": r["data"], "gate": r["gate"], "row": r["row"]}
            for r in buckets["greenfield"]
        ],
        "partial": [
            {"dedupe_key": r["dedupe_key"], "bucket": "partial", "score": 0, "data": r["data"], "gate": r["gate"], "row": r["row"]}
            for r in buckets["partial"]
        ],
        "rejected": [
            {"dedupe_key": r["dedupe_key"], "bucket": "rejected", "score": 0, "data": r["data"], "gate": r["gate"], "row": r["row"]}
            for r in buckets["rejected"]
        ],
    }
    ledger_path = output_dir / "ledger.json"
    ledger_path.write_text(json.dumps(ledger, indent=2, ensure_ascii=False), encoding="utf-8")
    return ledger


def main() -> int:
    parser = argparse.ArgumentParser(description="Score and validate L0 labs prospect batch")
    parser.add_argument("--input-dir", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()

    ledger = score_batch(args.input_dir, args.output_dir)
    print(json.dumps({"counts": ledger["counts"], "duplicates": len(ledger["duplicates_merged"])}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
