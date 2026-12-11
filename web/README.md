# `web/` — L⁰ labs edge site & briefing intake

> Static-first **Astro 5 + Tailwind CSS v4** 4-route site (`/`, `/field-log`, `/security`, `/intelligence`, plus custom `/404`) engineered for **Cloudflare Pages** with zero cookies, zero third-party trackers, full SEO/AEO/GEO metadata, WCAG 2.2 AA accessibility, dual-polarity radial wash, liquid spring filaments, and a Cloudflare Pages `/api/brief` endpoint.

## Local Development
```powershell
cd web
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # astro check (0 errors) + production static build -> dist/
pnpm preview  # preview production dist/ locally
```

## Production Verification
Run from the monolith root after `pnpm --dir web build`:
```powershell
python scripts/verify_monolith.py
python scripts/verify_web.py
```

## Cloudflare Pages Deployment Settings
- **Build command:** `pnpm run build`
- **Build output directory:** `dist`
- **Root directory:** `web`
- **Package manager:** `pnpm` (auto-detected via `pnpm-lock.yaml` & `packageManager` field)
- **Node version:** `20+`
- **Edge headers:** Applied from `public/_headers` (strict `CSP`, `HSTS`, `COOP`, `CORP`, immutable `/_astro/*` caching, and `X-L0-Signal` headers).
- **Briefing intake function (`functions/api/brief.ts`):**
  - Optional environment secrets in Cloudflare Pages: `RESEND_API_KEY` (required for direct email delivery), plus optional `RESEND_TO_EMAIL` (defaults to `brief@level0labs.com`) and `RESEND_FROM_EMAIL`.
  - If `RESEND_API_KEY` is unset (or running locally), `#briefing` gracefully surfaces pre-filled direct WhatsApp (`+91 9562684814`) and `mailto:` links so zero inquiries are lost.

## Updating Live Capacity & Contact
- Edit `../ops/CAPACITY.json` (up to 5 concurrent project slots) and rebuild to update live capacity across the Hero, Mobile Drawer, Briefing section, Command Palette, JSON-LD `dateModified`, and sitemap `lastmod`.
- Verified contact & social profiles live in `src/data/site.ts` and `public/llms-full.txt`.
