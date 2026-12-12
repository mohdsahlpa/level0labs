---
name: l0-track-a
description: >-
  L0 labs Track A prospect intelligence for industrial, manufacturing, and
  high-friction B2B engineering buyers across local (India) and global markets.
  Use when discovering, deterministically probing, verifying, scoring, or
  generating outreach-ready briefs for Track A companies.
---

# L⁰ labs — Track A (Industrial & Manufacturing B2B)

Discovers, deterministically probes, verifies via the two-source gate, and
scores Track A prospects into the standardized `~/Documents/level0-prospects/`
ledger (`L⁰ / diagnostic` or `L⁰ / build`).

> **Brand & Epistemic Guardrail:** Never promise SEO rankings, guaranteed lead
> volumes, or unverified export activity. Keep all `outreach_ready` copy
> lowercase (except `L⁰`), plain-spoken, and strictly backed by probe/source facts.

## Parameters

| Arg | Default | Notes |
| :--- | :--- | :--- |
| `market` | `"local"` | `"local"` (India) or `"global"` (US/UK/EU/GCC/APAC) |
| `region` | Required | e.g. `"Thrissur"`, `"Coimbatore"`, `"Sharjah"`, `"Midlands UK"` |
| `segment` | `"Industrial components and engineering"` | 1–2 manufacturing/engineering verticals |
| `target` | `10` | Target verified prospects (`max_candidates` defaults to `25`) |
| `max_credits` | `90` | Max remote Firecrawl credits per batch (capped at 3 pages/site) |
| `concurrency` | `5` | Parallel Stage 2 verifier agents (1–8) |
| `mode` | `"standard"` | `"standard"` or `"greenfield_only"` (no-website manufacturers) |

## Pipeline

1. **Discovery & 90-Day Dedupe:** Agent discovers up to `max_candidates` using [discovery-sources.md](./references/discovery-sources.md), then runs `scripts/intel/master.py check` against `~/Documents/level0-prospects/master.csv`.
2. **Deterministic Probe & Remote Firecrawl Extraction:** `scripts/intel/probe_site.py` captures transport, TLS, viewport, unactioned `<form>` tags, mixed content, and template placeholders; `scripts/intel/firecrawl_client.py` calls remote `https://api.firecrawl.dev` (`/v2/map` + Markdown `/v2/scrape`, max 3 pages/site) with automatic fallback to stdlib HTML extraction (`stdlib_fallback`) and `needs_browser_fallback` escalation if credits/key are missing or blocked.
3. **Parallel Verification & Contact Research:** Each candidate is verified against [icp-and-audit.md](./references/icp-and-audit.md) (`>= 2` distinct sources, `>= 1` independent, live site + GBP check when `gbp_applicable`, published DM contact, unified 100-pt subscores, and `brief_seed`).
4. **Deterministic Gate, Report & Merge:** `scripts/intel/score.py`, `scripts/intel/render_report.py`, and `scripts/intel/master.py merge` emit `ranked.csv`, `greenfield.csv`, `partial.csv`, `rejected.csv`, `ledger.json`, `report.md`, and update `master.csv` / `top30.csv`.

## Invocation

Run via `run_workflow` with `ScriptPath` set to `<workspace>/.agents/skills/l0-track-a/workflow/run_batch.py`:

```json
{
  "market": "local",
  "region": "Thrissur",
  "segment": "Industrial components and engineering",
  "target": 10,
  "max_candidates": 25,
  "concurrency": 5,
  "mode": "standard"
}
```

## Verification

- Confirm `ledger.json` and `report.md` exist in the returned `batch_dir`.
- Verify unit tests pass with `python -m unittest scripts/intel/test_intel.py -v`.
