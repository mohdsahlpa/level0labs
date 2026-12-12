# Track B Verification, ICP & Offload Audit Standard

## 00 // ICP Classification

Assign exactly one `icp`:
- **`B1` — Branding & Visual Design Studio:** Strong brand/Figma/editorial craft, weak technical implementation or missing custom web/calculator/app delivery.
- **`B2` — B2B / Industrial Marketing Agency:** Needs fast campaign landing pages, interactive ROI/spec calculators, technical SEO/AEO sites, or AI/API workflow integrations for clients.
- **`B3` — Shopify / E-Commerce Boutique:** Designs storefronts and brands, needs custom theme engineering, speed hardening, bilingual/estimator features, or custom integrations.

## 01 // Deterministic Probe + Portfolio Offload Audit

1. Read the pre-computed `probe_telemetry` JSON and extracted studio Markdown (`scrapes/<slug>.json`) attached to your candidate prompt. Record `[probe]` deficiencies alongside `[manual]` observations.
2. Inspect the studio's own site (especially if `needs_browser_fallback` is `true`) AND `1–2` recent portfolio client sites via `browser` (`Model: "flash"`), recording inspected client URLs in `track_b.portfolio_urls_probed`.
3. Verify concrete offload signals in `track_b.offload_signals` (use concise identifiers such as `figma_design_only`, `hiring_contract_dev`, `slow_portfolio_builds`, `no_custom_engineering_case_studies`, `template_bloat`, `missing_calculator_or_custom_flow`).
4. Verify team size band (`2-5`, `6-15`, `16-30`) via LinkedIn/About/Clutch so enterprise agencies (`30+`) or solo freelancers are filtered out accurately (`entity_qualified: false` if disqualified).

## 02 // Decision-Maker & Published Contact Rules

- Target **Founder, Managing Partner, Creative Director, or Head of Production**.
- Search the studio's About/Contact/Team pages, Clutch/Behance/LinkedIn public snippets (never log in), and company registry filings.
- Record `contact_email` and/or `contact_phone` ONLY when published with an exact `contact_source_url`. Never guess `firstname@domain` emails if not published.
- If no published business email or phone exists, set both to `null` (automatically marked `Unverified decision maker` and capped at `3/10` by `score.py`).

## 03 // Standardized Outcome (`outreach_ready`)

- `recommended_tier`: `"L⁰ / build"` for clear white-label landing page, storefront, or client build offload; `"L⁰ / diagnostic"` when an agency needs architecture/scoping on a complex client software or automation backlog.
- `recommended_channel`: `"email_linkedin"`.
- `observed_facts`: 2–3 strictly verified, lowercase facts (e.g., citing a specific portfolio build, design-only stack, or live probe metric).
- `opening_angle`: lowercase, restrained, peer-level note offering direct principal offload (`5 days – 4 weeks`, clean client-owned repo + verification ledger). Zero banned hype words.
- `brief_seed`: `{ "client": "<lowercase studio name>", "discipline": "00", "scope": "<concise partner offload scope>" }`.
