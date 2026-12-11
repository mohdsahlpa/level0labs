---
type: project
created: 2026-12-09
updated: 2026-12-11
---

# Technical & Git Monolith Standards

## Web & Client Delivery Stack
- **Primary Web Stack:** Astro 5 (`ClientRouter` View Transitions, `inlineStylesheets: 'always'`) + Tailwind CSS v4 (importing `tokens/tokens.css`) + self-hosted `@fontsource` fonts + `pnpm 12` (explicit `sharp` + `allowBuilds`) + Cloudflare Pages + Pages Functions (`/api/brief`).
- **Built Routes:** `/` (unboxed monolithic flow), `/field-log` (5-dossier filterable archive with live/GitHub proofs), `/security` (`02 L⁰ cybersecurity` upcoming notice), `/intelligence` (`03 L⁰ intelligence` upcoming notice), plus custom `/404`.
- **Performance & Zero-Ops Rule:** Verified Lighthouse 100/100/100/100 across all 4 routes, static-edge delivery, zero cookies, and zero third-party trackers.
- **Signature Tactile Mechanics:** Full-bleed 25-node Liquid Titanium Filaments, Radial Liquid Polarity Wash (`Void Graphite ⇄ Archival Chalk`, `Shift+P`), compact anodized matte nav pills with zero-flash feathered directional sweep & hash/scroll-synced `04 about` ⇄ `00 index`, milled `.btn-hardware` CTAs, contained hairline `.link-draw` action chips (zero underlines), cursor-tracked specular `.proof-plate` studio reflection, flush `.rail-row` oxide rails, vintage-machine `steps(1, end)` LED capacity bar flicker, damped hero reticle lerp (`0.14`), `⌘k` / `/` command palette, Archival Chalk `brief // L⁰-000` modal, and animated mobile curtain drawer.

## Monolith, Tooling & Verification Standards (ADR-0005)
- **Repository Model:** single git monolith (`brand/`, `tokens/`, `ops/`, `templates/`, `web/`, `lab/`, `scripts/`) with clean boundaries for future `git subtree split`.
- **Package Manager:** `pnpm@12.4.1` (`web/pnpm-lock.yaml`, `web/pnpm-workspace.yaml` explicit `allowBuilds: { esbuild, sharp, lefthook, workerd }`).
- **Unified Task Runners:** `.\l0.ps1` (zero-dependency Windows PowerShell runner) and `justfile` (`dev`, `build`, `edge`, `lint`, `format`, `check`, `slots`, `brief`, `og`, `hooks`).
- **Sub-Second Quality Tooling:** `Biome` (`web/biome.json`) for TS/JSON, `Ruff` via `uvx` for Python scripts, PEP 723 inline `uv` metadata on `scripts/generate_og.py`, and `Wrangler` (`web/wrangler.jsonc`) for real local Cloudflare Pages & `/api/brief` runtime previews.
- **Automated Gates:** `Lefthook` (`lefthook.yml`) enforces `biome`, `ruff`, and `verify_monolith.py` on `pre-commit` (~500ms) and `pnpm --dir web run build && python scripts/verify_web.py` on `pre-push`; `.github/workflows/verify.yml` enforces the full suite in CI.
- **Commit Convention:** Conventional Commits (`feat(web): ...`, `fix(web): ...`, `chore(tooling): ...`, `docs(ops): ...`).
- **Confidentiality Rule:** `ops/briefs/*` is gitignored (except `.gitkeep`).
