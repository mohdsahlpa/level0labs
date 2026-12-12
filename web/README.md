# `web/` — L⁰ labs edge site & briefing intake

> Static-first **Astro 5 + Tailwind CSS v4** 4-route site (`/`, `/field-log`, `/security`, `/intelligence`, plus `/404`) managed with **`pnpm 12`** and deployed on **Cloudflare Pages** with zero cookies, zero third-party trackers, Lighthouse **100/100/100/100/100** (including Agentic Browsing), WCAG 2.2 AA dual-polarity, `Accept: text/markdown` content negotiation, and a Cloudflare Pages `/api/brief` endpoint.

## Local Development
From the monolith root (recommended):
```powershell
.\l0.ps1 dev      # Astro dev server on http://localhost:4321
.\l0.ps1 edge     # Build + local Cloudflare Pages runtime on http://localhost:8788 (tests /api/brief & _headers)
.\l0.ps1 check    # Biome + Ruff + astro check/build + verify_monolith.py + verify_web.py
.\l0.ps1 format   # Auto-format TS/JSON (Biome) + Python scripts (Ruff)
```

Or directly inside `web/`:
```powershell
cd web
pnpm install
pnpm dev           # http://localhost:4321
pnpm lint          # Biome lint + format check (TS/JSON)
pnpm format        # Biome auto-fix & format
pnpm build         # astro check (0 errors) + production static build -> dist/
pnpm preview       # Vite static preview
pnpm preview:edge  # Wrangler local Cloudflare Pages runtime (dist/ + functions/ + _headers)
pnpm deploy:pages  # Direct Wrangler Pages deploy from dist/
```

## Production Verification
Run `.\l0.ps1 check` from the monolith root (automatically enforced by Lefthook on `pre-commit` / `pre-push` and `.github/workflows/verify.yml` in CI):
- **Linting:** `Biome` (`biome.json`) on `src/scripts`, `src/data`, `functions`, and config files; `Ruff` (`uvx ruff check scripts`) on Python scripts.
- **Type & Build Gate:** `astro check` (0 errors, 0 warnings, 0 hints) + static build + Sharp WebP optimization.
- **Monolith & Web QA:** `scripts/verify_monolith.py` (inventory, `DESIGN.md` tokens, 19/19 WCAG 2.2 AA contrast pairs, JSON, SVGs) and `scripts/verify_web.py` (4 routes, JSON-LD, CSP, a11y, `/llms.txt`, `/llms-full.txt`, sitemap, ADR-0002 lowercase check).

## Cloudflare Pages Deployment Settings
Connect the GitHub repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:

- **Production branch:** `main`
- **Root directory:** `web`
- **Build command:** `pnpm run build`
- **Build output directory:** `dist`
- **Build environment variables (Production & Preview):**
  - `NODE_VERSION` = `22` (also pinned in `web/.node-version`)
  - `PNPM_VERSION` = `12.4.1` (matches `web/package.json` `packageManager` & `lockfileVersion: '9.0'`)
- **Runtime secrets (Production — Encrypted):**
  - `RESEND_API_KEY` — Resend API key (required for direct email delivery from `/api/brief`)
  - `RESEND_TO_EMAIL` *(optional)* — defaults to `sahl@level0labs.dev`
  - `RESEND_FROM_EMAIL` *(optional)* — defaults to `L⁰ labs <sahl@level0labs.dev>`
  - For local edge testing (`.\l0.ps1 edge`), copy `web/.dev.vars.example` → `web/.dev.vars` (gitignored).
  - If `RESEND_API_KEY` is unset, `#briefing` gracefully surfaces pre-filled direct WhatsApp (`+91 9562684814`) and `mailto:` links carrying the selected tier and scope tags so zero inquiries are lost.
- **Custom domain & edge features:**
  - Attach **`level0labs.dev`** (and optional `www.level0labs.dev` redirect to apex `https://level0labs.dev`).
  - Keep **`l0sys.tech`** isolated for infra, DNS resolution, WireGuard/Cloudflare tunnels, staging, and IoT endpoints.
  - Toggle **Agent Readiness → Markdown for Agents** (`Accept: text/markdown`) on the `level0labs.dev` zone.
- **Wrangler config:** `wrangler.jsonc` (`compatibility_date: 2026-12-07`, `pages_build_output_dir: ./dist`).
- **Edge headers:** Applied from `public/_headers` (strict `CSP`, `HSTS`, `COOP`, `CORP`, `Link: </llms.txt>` discovery, UTF-8 `text/markdown` on `/llms*.txt`, immutable `/_astro/*` caching, and `X-L0-Signal` headers).

## Updating Live Capacity, Proofs & Contact
- **Capacity & SLA:** Run `.\l0.ps1 slots --open 2` (or `--sla 48`, `--quarter "q1 2027"`) to update `../ops/CAPACITY.json` cleanly across `#briefing`, Command Palette, Markdown endpoints, JSON-LD `dateModified`, and sitemap `lastmod`.
- **Field Log & Links:** Edit `src/data/site.ts` (`FIELD_LOG` supports `liveUrl` and `repoUrl` per record) and mirror changes in `public/llms.txt` and `public/llms-full.txt`.
