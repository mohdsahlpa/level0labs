# Track A Verification, ICP & Audit Standard

## 00 // ICP Classification

Assign exactly one `icp`:
- **`A1` — Domestic B2B Manufacturer:** Supplies OEMs, contractors, or industrial buyers (machining, switchgear, casting, packaging, fabrication, polymers).
- **`A2` — Dealer / B2C Manufacturer:** Consumer or trade-branded goods sold via dealers/showrooms (furniture, fittings, rubber/footwear, building finishes).
- **`A3` — Export-Ready Manufacturer:** Actively exporting or seeking overseas buyers. Must assign `track_a.export_evidence_level` using the ladder:
  - `none` (cannot be `A3`)
  - `claim` (self-declared only)
  - `directory` (FIEO/EPC/international trade-fair exhibitor)
  - `independent` (public trade/customs records, CE/FDA/GOTS certs, foreign distributors)
  - `demand` (active international distributor-wanted / multi-country RFQ demand + `directory` or `independent`)

## 01 // Deterministic Probe + Live Audit

1. Read the pre-computed `probe_telemetry` JSON and extracted Markdown (`scrapes/<slug>.json`) attached to your candidate prompt. Do not contradict measured probe values (`status_code`, `http_redirects_to_https`, `tls`, `auto_deficiencies`).
2. If `needs_browser_fallback` is `true` (JS-only or WAF-blocked) or you need visual/catalogue confirmation, inspect the live website via `browser` (`Model: "flash"`). Record `[manual]` deficiencies alongside `[probe]` deficiencies.
3. If the verified manufacturer has no official domain, set `website: null`, `website_audit.status: "none"`, `inspected_live: false`.

## 02 // Google Business Profile (`track_a.gbp_*`)

- For `market = "local"` (or physical walk-in factories): delegate to `browser` (`Model: "flash"`) on Google Maps. Never treat a search snippet as a GBP check. If Maps blocks or shows a CAPTCHA, stop and set `gbp_status: "blocked"` and `gbp_eligibility: "Uncertain — needs manual policy verification"`.
- Apply Google's in-person customer-contact policy strictly; never assume a gated plant is eligible without owner confirmation.
- For `market = "global"` remote/export plants where GBP is out of scope, set `gbp_applicable: false`, `gbp_status: "not_applicable"`, `gbp_eligibility: "Not applicable"`.

## 03 // Decision-Maker & Published Contact Rules

- Search official contact/leadership pages, PDF catalogues, MCA/corporate registries, EPC directories, and public LinkedIn snippets (never log in).
- Record `contact_phone` (`direct_business`, `whatsapp_business`, or `company_office`) and/or `contact_email` ONLY when published with a verifiable `contact_source_url`. Never guess emails or scrape private personal numbers.
- If no published phone or business email is found, set both to `null` (scored and capped at `3/10` automatically by `score.py`).

## 04 // Standardized Outcome (`outreach_ready`)

- `recommended_tier`: `"L⁰ / build"` for clear website/store/GBP rebuilds; `"L⁰ / diagnostic"` when custom software, CAD, ERP, or shop-floor QR/IoT automation is needed.
- `recommended_channel`: `"whatsapp_call"` for `market = "local"`; `"email_linkedin"` for `market = "global"`.
- `observed_facts`: 2–3 concise lowercase verified facts (no hype, no guarantees).
- `opening_angle`: plain-spoken, lowercase hook referencing the observed facts.
- `brief_seed`: `{ "client": "<lowercase name>", "discipline": "00", "scope": "<concise scope>" }`.
