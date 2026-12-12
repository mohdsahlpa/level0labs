---
type: project
created: 2026-12-09
updated: 2026-12-12
---

# Technical & Git Monolith Standards

## Web & Client Delivery Stack
- **Primary Web Stack:** Astro 5 (`ClientRouter` View Transitions, `inlineStylesheets: 'always'`) + Tailwind CSS v4 (importing `tokens/tokens.css`) + self-hosted `@fontsource` fonts + `pnpm 12` (explicit `sharp` + `allowBuilds`) + Cloudflare Pages + Pages Functions (`_middleware.ts` `Accept: text/markdown` negotiation + `/api/brief`).
- **Built Routes:** `/` (edge-to-edge 5-beat monolith), `/field-log` (5-record `6/6` filterable archive), `/security` (`02 L⁰ cybersecurity` upcoming notice), `/intelligence` (`03 L⁰ intelligence` upcoming notice), `/404`, plus `/index.md`, `/field-log.md`, `/security.md`, `/intelligence.md`.
- **Performance, Accessibility & Agentic Baseline:** Verified Lighthouse **100 / 100 / 100 / 100 / 100** (Performance, Accessibility, Best Practices, SEO, Agentic Browsing), zero cookies, zero third-party trackers, and registered `navigator.modelContext` WebMCP tools (`l0_get_lab_profile`, `l0_get_live_capacity`, `l0_list_field_log`).
- **Unified Shell & Signature Tactile Mechanics:** Zero sticky header navbar across all 5 routes (`ScrollChrome.astro` `2px` scroll vernier + floating utility dock, `SubpageTopBar.astro` canonical `<BrandMark />` + `level0 labs` lockup), Sculpted Obsidian spring-damped Hero curve (`hero-orbital.ts`), Radial Liquid Polarity Wash (`Void Graphite` default ⇄ `Archival Chalk`, `Shift+P`), `#disciplines` 4-division `tablist` (`.nav-pill` directional grain bloom), milled `.btn-hardware` CTAs, contained hairline `.link-draw` buttons, specular `.proof-plate` studio reflection, flush `.rail-row` oxide rails (tracks, tier rows, FAQ accordions), and `⌘k` / `/` command palette.

## Monolith, Tooling & Verification Standards (ADR-0005)
- **Repository Model:** single git monolith (`brand/`, `tokens/`, `ops/`, `templates/`, `web/`, `lab/`, `scripts/`) with clean boundaries for future `git subtree split`.
- **Package Manager:** `pnpm@12.4.1` (`web/pnpm-lock.yaml`, `web/pnpm-workspace.yaml` explicit `allowBuilds: { esbuild, sharp, lefthook, workerd }`).
- **Unified Task Runners:** `.\l0.ps1` (zero-dependency Windows PowerShell runner) and `justfile` (`dev`, `build`, `edge`, `lint`, `format`, `check`, `slots`, `brief`, `og`, `hooks`).
- **Sub-Second Quality Tooling:** `Biome` (`web/biome.json`) for TS/JSON, `Ruff` via `uvx` for Python scripts, PEP 723 inline `uv` metadata on `scripts/generate_og.py` (`@fontsource` `.woff2` → `109 kb` Sculpted Obsidian OG card + favicons), and `Wrangler` (`web/wrangler.jsonc`) for real local Cloudflare Pages & `/api/brief` runtime previews.
- **Automated Gates:** `Lefthook` (`lefthook.yml`) enforces `biome`, `ruff`, and `verify_monolith.py` on `pre-commit` and `pnpm --dir web run build && python scripts/verify_web.py` on `pre-push`; `.github/workflows/verify.yml` enforces the full suite in CI.
- **Commit Convention:** Conventional Commits (`feat(web): ...`, `fix(web): ...`, `chore(tooling): ...`, `docs(ops): ...`).
- **Confidentiality Rule:** `ops/briefs/*` is gitignored (except `.gitkeep`).
