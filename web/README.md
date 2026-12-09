# `web/` — L⁰ Labs Landing Page & Edge Site

> Static-first **Astro 5 + Tailwind CSS v4** site engineered for **Cloudflare Pages** with zero cookies, zero third-party trackers, full SEO/AEO/GEO metadata, WCAG 2.2 AA accessibility, and machined motion.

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
- **Node version:** `20+` (verified on Node `24.22.1`)
- **Edge headers:** Automatically applied from `public/_headers` (strict `CSP`, `HSTS`, immutable `/_astro/*` caching, and `X-L0-Signal` signature headers).

## Updating Live Capacity & Contact
- Edit `../ops/CAPACITY.json` and rebuild to update the live slot telemetry across the Hero, Briefing section, Command Palette, and JSON-LD `dateModified`.
- Update `SITE.email` / `SITE.whatsappNumber` in `src/data/site.ts` before final production cutover.
