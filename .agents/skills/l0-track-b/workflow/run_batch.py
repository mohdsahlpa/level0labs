"""L0 labs Track B (Design, Branding & Marketing Agency Offload) batch workflow."""

import datetime as dt
import json
import os
import re
import subprocess
import sys
from pathlib import Path

SUBPROCESS_ENV = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}
REPO_ROOT = Path(WORKSPACES[0]) if "WORKSPACES" in globals() and WORKSPACES else Path.cwd()
SKILL_DIR = REPO_ROOT / ".agents" / "skills" / "l0-track-b"
INTEL_DIR = REPO_ROOT / "scripts" / "intel"
REFS_DIR = SKILL_DIR / "references"
SCHEMA_PATH = INTEL_DIR / "prospect.schema.json"

market = str(args.get("market") or "global").strip().lower()
if market not in {"local", "global"}:
    raise ValueError("args['market'] must be 'local' or 'global'.")

region = str(args.get("region") or "").strip()
if not region:
    raise ValueError("args['region'] is required (e.g. 'UK', 'UAE', or 'Bengaluru').")

segment = str(args.get("segment") or "Branding and web design studios").strip()
target = int(args.get("target") or 10)
max_candidates = int(args.get("max_candidates") or 25)
max_credits = int(args.get("max_credits") or 90)
concurrency = max(1, min(int(args.get("concurrency") or 5), 8))
output_root = Path(
    args.get("output_root") or (Path.home() / "Documents" / "level0-prospects")
).expanduser()

today_str = dt.date.today().isoformat()


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:50] or "item"


batch_slug = f"{today_str}-track-b-{market}-{slugify(region)}-{slugify(segment)}"
batch_dir = output_root / "batches" / batch_slug
candidates_dir = batch_dir / "candidates"
probes_dir = batch_dir / "probes"
scrapes_dir = batch_dir / "scrapes"
candidates_dir.mkdir(parents=True, exist_ok=True)
probes_dir.mkdir(parents=True, exist_ok=True)
scrapes_dir.mkdir(parents=True, exist_ok=True)
master_csv = output_root / "master.csv"
top30_csv = output_root / "top30.csv"

prospect_schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))

log(f"Starting L0 Track B batch: market={market} | region={region} | segment={segment}")
phase("Stage 1 — Agency Discovery & 90-Day Deduplication")

discovery_schema = {
    "type": "object",
    "required": ["candidates", "sources_consulted"],
    "properties": {
        "candidates": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["company", "city", "region", "country", "segment", "offerings_brief", "discovery_sources"],
                "properties": {
                    "company": {"type": "string"},
                    "website": {"type": ["string", "null"]},
                    "city": {"type": "string"},
                    "region": {"type": "string"},
                    "country": {"type": "string"},
                    "segment": {"type": "string"},
                    "offerings_brief": {"type": "string"},
                    "discovery_sources": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "required": ["publisher", "url"],
                            "properties": {
                                "publisher": {"type": "string"},
                                "url": {"type": "string"},
                            },
                        },
                    },
                },
            },
        },
        "sources_consulted": {"type": "array", "items": {"type": "string"}},
    },
}

discovery_prompt = f"""Discover Track B (design, branding, Shopify, or B2B marketing studio) partners for L0 labs.

Market: {market}
Region: {region}
Target segment: {segment}
Discovery target: up to {max_candidates} distinct studios (2-25 headcount, to yield ~{target} verified prospects).

First read: {REFS_DIR / 'discovery-sources.md'}

Rules:
- Use >= 2-3 independent source categories appropriate for market={market}.
- Target independent studios likely to need technical/engineering offload; skip mega holding agencies (>50 staff), solo hobbyists, and pure custom-software dev shops.
- Record exact source URLs. Never fabricate studio names or URLs.
- Return JSON matching the schema via `finish`.
"""

discovery_path = batch_dir / "discovery.json"
reuse_discovery = args.get("reuse_discovery")
if reuse_discovery and Path(reuse_discovery).exists():
    discovery_res = json.loads(Path(reuse_discovery).read_text(encoding="utf-8"))
    if Path(reuse_discovery).resolve() != discovery_path.resolve():
        discovery_path.write_text(json.dumps(discovery_res, indent=2, ensure_ascii=False), encoding="utf-8")
else:
    discovery_res = await agent(discovery_prompt, schema=discovery_schema, role=f"Discover Track B ({region})")
    discovery_path.write_text(json.dumps(discovery_res, indent=2, ensure_ascii=False), encoding="utf-8")

checked_path = batch_dir / "checked_discovery.json"
subprocess.run(
    [
        sys.executable,
        str(INTEL_DIR / "master.py"),
        "check",
        "--master",
        str(master_csv),
        "--candidates",
        str(discovery_path),
        "--days",
        "90",
        "--out",
        str(checked_path),
    ],
    check=True,
    env=SUBPROCESS_ENV,
)
checked = json.loads(checked_path.read_text(encoding="utf-8"))
to_verify = checked["to_verify"][:max_candidates]
skipped_master_count = checked["skipped_count"]
log(f"Master check: {len(to_verify)} to verify, {skipped_master_count} skipped.")

phase("Stage 2 — Deterministic Probe & Remote Firecrawl Extraction")
subprocess.run(
    [
        sys.executable,
        str(INTEL_DIR / "probe_site.py"),
        "--batch-in",
        str(checked_path),
        "--out-dir",
        str(probes_dir),
    ],
    check=True,
    env=SUBPROCESS_ENV,
)
subprocess.run(
    [
        sys.executable,
        str(INTEL_DIR / "firecrawl_client.py"),
        "--track",
        "B",
        "--batch-in",
        str(checked_path),
        "--out-dir",
        str(scrapes_dir),
        "--max-pages",
        "3",
        "--max-credits",
        str(max_credits),
    ],
    check=True,
    env=SUBPROCESS_ENV,
)

phase("Stage 3 — Parallel Studio Verification, Portfolio Audit & Contact Research")
failed = []


async def verify_one(cand):
    company = cand["company"]
    slug = slugify(f"{company}-{cand.get('city', region)}")
    probe_file = probes_dir / f"{slugify(company)}.probe.json"
    probe_data = json.loads(probe_file.read_text(encoding="utf-8")) if probe_file.exists() else None
    scrape_file = scrapes_dir / f"{slugify(company)}.json"
    scrape_data = json.loads(scrape_file.read_text(encoding="utf-8")) if scrape_file.exists() else None
    scrape_summary = None
    if scrape_data:
        scrape_summary = {
            "extraction_source": scrape_data.get("extraction_source"),
            "fallback_reason": scrape_data.get("fallback_reason"),
            "needs_browser_fallback": scrape_data.get("needs_browser_fallback"),
            "pages": [
                {"url": p.get("url"), "status_code": p.get("status_code"), "markdown": (p.get("markdown") or "")[:4500]}
                for p in (scrape_data.get("pages") or [])
            ],
        }

    prompt = f"""Verify, audit portfolio/offload signals, classify, and research Founder/CD contacts for one Track B studio.

Track: "B"
Market: "{market}"
Date verified: "{today_str}"
Candidate ID slug: "{slug}"

Candidate lead:
{json.dumps(cand, indent=2, ensure_ascii=False)}

Deterministic HTTP/TLS/HTML probe telemetry:
{json.dumps(probe_data, indent=2, ensure_ascii=False)}

Extracted studio Markdown (Firecrawl remote or stdlib fallback):
{json.dumps(scrape_summary, indent=2, ensure_ascii=False)}

Read before finalizing:
- {REFS_DIR / 'icp-and-offload.md'}

Requirements:
1. Enforce two-source verification (>= 2 distinct sources, >= 1 independent) and separate facts vs inferences.
2. Embed probe_telemetry into website_audit.probe_telemetry; inspect 1-2 live portfolio client sites via `browser` (Model: "flash") or if `needs_browser_fallback` is true.
3. Capture published Founder / Creative Director / Ops Head email or phone with exact contact_source_url. Never guess emails.
4. Output strictly lowercase, anti-slop `outreach_ready` (`observed_facts`, `opening_angle`, `brief_seed`, `recommended_tier`, `recommended_channel: "email_linkedin"`). Never promise client rankings or leads.

Return JSON matching the schema via `finish`.
"""
    try:
        res = await agent(prompt, schema=prospect_schema, role=f"Verify B: {company[:24]}")
        res["id"] = slug
        res["track"] = "B"
        res["market"] = market
        res["date_verified"] = today_str
        (candidates_dir / f"{slug}.json").write_text(
            json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8"
        )
        return {"slug": slug, "ok": True}
    except Exception as exc:
        log(f"ERROR verifying {company}: {exc}")
        failed.append({"company": company, "error": str(exc)})
        return {"slug": slug, "ok": False}


for i in range(0, len(to_verify), concurrency):
    await parallel(to_verify[i : i + concurrency], verify_one)

phase("Stage 4 — Deterministic Scoring, Report & Master Merge")
subprocess.run(
    [sys.executable, str(INTEL_DIR / "score.py"), "--input-dir", str(candidates_dir), "--output-dir", str(batch_dir)],
    check=True,
    env=SUBPROCESS_ENV,
)
subprocess.run(
    [
        sys.executable,
        str(INTEL_DIR / "render_report.py"),
        "--batch-dir",
        str(batch_dir),
        "--track",
        "B",
        "--market",
        market,
        "--region",
        region,
        "--segment",
        segment,
        "--batch-date",
        today_str,
        "--skipped-master-count",
        str(skipped_master_count),
    ],
    check=True,
    env=SUBPROCESS_ENV,
)
subprocess.run(
    [
        sys.executable,
        str(INTEL_DIR / "master.py"),
        "merge",
        "--master",
        str(master_csv),
        "--batch-ledger",
        str(batch_dir / "ledger.json"),
        "--top30-out",
        str(top30_csv),
    ],
    check=True,
    env=SUBPROCESS_ENV,
)

print(
    json.dumps(
        {
            "track": "B",
            "market": market,
            "batch_dir": str(batch_dir),
            "report_md": str(batch_dir / "report.md"),
            "ranked_csv": str(batch_dir / "ranked.csv"),
            "master_csv": str(master_csv),
            "top30_csv": str(top30_csv),
            "failed": failed,
        },
        indent=2,
    )
)
