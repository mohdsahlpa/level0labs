# `web/` — L⁰ labs landing page & edge site

> Static-first **Astro 5 + Tailwind CSS v4** 3-route site (`/`, `/field-log`, `/lab`) engineered for **Cloudflare Pages** with zero cookies, zero third-party trackers, full SEO/AEO/GEO metadata, WCAG 2.2 AA accessibility, and modular TypeScript islands.

## Local Development
```powershell
cd web
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check (0 errors) + production static build -> dist/
npm run preview  # preview production dist/ locally
```

## Production Verification
Run from the monolith root after `npm run build`:
```powershell
python scripts/verify_monolith.py
python scripts/verify_web.py
```

## Cloudflare Pages Deployment Settings
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Root directory:** `web`
- **Node version:** `20+`
- **Edge headers:** Applied from `public/_headers` (strict `CSP`, `HSTS`, `COOP`, `CORP`, immutable `/_astro/*` caching, and `X-L0-Signal` headers).

## Updating Live Capacity & Contact
- Edit `../ops/CAPACITY.json` and rebuild to update live slot status across the Hero, Mobile Drawer, Briefing section, Command Palette, JSON-LD `dateModified`, and sitemap `lastmod`.
- Update `SITE.email` in `src/data/site.ts` and `public/llms-full.txt` before final production cutover.
