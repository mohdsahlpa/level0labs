# ADR-0005 — `pnpm 12`, Tactile Surface Language & Solo Dev Automation Pipeline

- **Status:** Accepted
- **Date:** 2026-12-11
- **Owner:** sahl — principal & founder, L⁰ labs

---

## 00 / Context

Following ADR-0004 (four canonical divisions, Services + Products model, raised-exponent `L⁰` mark, `/api/brief` intake, and Lighthouse 100/100/100/100 verification), three operational and design refinements converged:

1. **Tactile Materiality & Conversion Craft:** Plain underlines and flat buttons clashed with the machined anodized aesthetic established on the navigation pills, while `/field-log` needed real verifiable live URLs (`serahgold.in`) and open-source repositories (`s2c`, `phishy`, `voice-agent` as `local-vox`).
2. **Package Manager Strictness:** `npm` allowed transitive phantom dependencies (e.g., implicit `sharp` hoisting) and slower installs across `web/`.
3. **Solo-Principal Dev Velocity Without Bloat:** Running separate `pnpm --dir web ...` and `python scripts/...` commands manually created friction, while `pnpm dev` could not test Cloudflare Pages Functions (`/api/brief`) or `_headers` locally.

---

## 01 / Decisions

### 1. Package Management (`pnpm 12` + Explicit Supply-Chain Allowlist)
- Migrated `web/` from `npm` (`package-lock.json`) to **`pnpm@12.4.1`** (`web/pnpm-lock.yaml`, pinned `packageManager` and `engines` in `web/package.json`).
- Declared `sharp` directly in `web/package.json` for strict `pnpm` isolation with Astro's WebP optimizer.
- Recorded explicit `allowBuilds` in `web/pnpm-workspace.yaml` strictly for `esbuild`, `sharp`, `lefthook`, and `workerd`.
- Kept `web/` fully self-contained so `git subtree split --prefix=web` remains zero-friction.

### 2. Lean Single-Binary Solo Automation Stack
- **Task Runners:** Added `l0.ps1` (zero-dependency native Windows PowerShell runner) and a matching `justfile` covering `dev`, `build`, `edge`, `lint`, `format`, `check`, `slots`, `brief`, `og`, and `hooks`.
- **Lint & Format:** Added `@biomejs/biome` (`web/biome.json`) for sub-20ms TS/JSON checks and `uvx ruff` for Python scripts, plus PEP 723 `# /// script` metadata on `scripts/generate_og.py`.
- **Real Edge Preview:** Added `wrangler` + `web/wrangler.jsonc` (`pages_build_output_dir: "./dist"`, `compatibility_date: "2026-12-07"`) so `.\l0.ps1 edge` tests `/api/brief` and `_headers` on local `workerd`.
- **Automated Local & CI Gates:** Added `lefthook.yml` (`pre-commit`: parallel `biome`, `ruff`, `verify_monolith.py`; `pre-push`: `pnpm build` + `verify_web.py`) and `.github/workflows/verify.yml`.
- **Capacity CLI:** Added `scripts/set_capacity.py` (`.\l0.ps1 slots --open N --sla 48`) to update `ops/CAPACITY.json` atomically.

### 3. Tactile Design & Proof Standardizations
- Replaced all `.link-draw` underlines with contained compact hairline/matte hover chips + axis-aware arrow glides (`→`, `↗`, `↓`, `←`) and removed `[data-reveal]` `clip-path` clipping.
- Extended `LiquidFilament` full-bleed edge-to-edge (`contained = false`, 25-node spring resolution) to eliminate mid-air endpoints.
- Upgraded primary `.btn-hardware` CTAs (micro-grain + one-shot hover sheen), `.proof-plate` visuals (pointer-tracked specular reflection + corner chip), `.rail-row` divisions/tiers (flush 2px left oxide rail), `#briefing` inputs (fluid focus lines, scope pre-selector chips, clearable tier banner, `[copy]` email), hero reticle (damped `0.14` lerp + corner brackets), and capacity slots (vintage `steps(1, end)` industrial LED bar flicker, no blinking dot).
- Standardized principal SLA to **48 hours** (`direct to principal · 48h response`, `ops/CAPACITY.json`).
- Made `00 index` ⇄ `04 about` nav active state hash-aware, click-intercepted on `/`, zero-flash across View Transitions, and scroll-synced.
- Wired verifiable live & GitHub proofs into `FIELD_LOG`: `L⁰-002` (`https://serahgold.in/`), `L⁰-003` (`s2c`), `L⁰-005` (`phishy`), and `L⁰-004` (`local-vox` / `voice-agent`), featuring `L⁰-002`, `L⁰-003`, and `L⁰-004` on `/`.
- Adopted a **dual-domain architecture**: **`level0labs.dev`** (HSTS-preloaded public brand, Cloudflare Pages site, SEO/GEO canonicals, and `brief@level0labs.dev`) cleanly isolated from **`l0sys.tech`** (infrastructure management, DNS resolution, WireGuard/Cloudflare tunnels, staging previews, and embedded/IoT endpoints).

---

## 02 / Consequences

- **Positive:** One command (`.\l0.ps1 check`) and automatic `pre-commit` (~500ms) / `pre-push` / GitHub Actions CI gates guarantee zero type errors, zero lint drift, zero WCAG contrast regressions, and zero ADR-0002 casing violations.
- **Positive:** Every featured proof on `/` now links to real live deployment or public GitHub source code.
- **Trade-off:** Adding new native build-script packages in `web/` requires explicitly approving them via `pnpm --dir web approve-builds` (desirable security trade-off).
