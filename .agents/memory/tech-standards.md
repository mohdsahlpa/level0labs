---
type: project
created: 2026-12-09
updated: 2026-12-09
---

# Technical & Git Monolith Standards

## Web & Client Delivery Stack
- **Primary Web Stack:** Astro + Tailwind CSS v4 (semantic tokens from `tokens/tokens.css`) + Lucide icons + Cloudflare Pages.
- **Zero-Ops Rule:** Prefer static/edge delivery so one principal never maintains fragile WordPress/VPS fleets.
- **Privacy Posture:** Zero cookies, zero third-party ad/analytics trackers on `L⁰ Labs` properties; sub-50KB initial HTML/CSS payload target.
- **Signature Site Mechanics:** `[INSPECT L⁰]` X-ray blueprint overlay toggle + `/lab` zero-login browser-local WASM/JS instruments.

## Monolith & Version Control Rules
- **Repository Model:** Single git monolith tracking company brand, design tokens, ops, templates, web, and lab.
- **Extraction Readiness:** Keep top-level directories (`web/`, `lab/`, `brand/`, `ops/`) cleanly decoupled so any directory can be split into a standalone repository via `git subtree split` when needed.
- **Commit Convention:** Conventional Commits (`feat(brand): ...`, `docs(ops): ...`, `fix(tokens): ...`).
- **Confidentiality Rule:** Client-specific briefs under `ops/briefs/` are gitignored by default (except `.gitkeep`) so private prospect/client records never accidentally leak to a public remote.
- **Automated Verification:** Always run `python scripts/verify_monolith.py` before committing.
