---
type: project
created: 2026-12-09
updated: 2026-12-09
---

# Technical & Git Monolith Standards

## Web & Client Delivery Stack
- **Primary Web Stack:** Astro 5 (`ClientRouter` View Transitions) + Tailwind CSS v4 (importing `tokens/tokens.css`) + self-hosted `@fontsource` fonts + Cloudflare Pages.
- **Built Routes:** `/` (5 unboxed beats), `/field-log` (4-dossier archive), `/lab` (live Crockford-32 thermal tag workbench).
- **Zero-Ops Rule:** static-edge delivery with zero cookies and zero third-party trackers.
- **Signature Mechanics:** `[ inspect L⁰ ]` X-ray HUD (`Shift+X`), `⌘k` / `/` command palette, Archival Chalk `brief // L⁰-000` modal (`Shift+P`), animated mobile curtain drawer, and browser-local `/lab` tools.

## Monolith & Version Control Rules
- **Repository Model:** single git monolith (`brand/`, `tokens/`, `ops/`, `templates/`, `web/`, `lab/`, `scripts/`) ready for future `git subtree split`.
- **Commit Convention:** Conventional Commits (`feat(web): ...`, `refactor(clean-code): ...`, `docs(ops): ...`).
- **Confidentiality Rule:** `ops/briefs/*` is gitignored (except `.gitkeep`).
- **Automated Verification:** run `python scripts/verify_monolith.py` and `python scripts/verify_web.py` before committing.
