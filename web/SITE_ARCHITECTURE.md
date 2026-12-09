# `web/` — L⁰ labs website architecture

> Production **Astro 5 + Tailwind CSS v4** 3-route static-edge site deployed on **Cloudflare Pages**.
> Implements ADR-0002 (strict lowercase, `L⁰` exclusive uppercase) and ADR-0003 (unboxed monolith, full-spectrum software & automation positioning).

---

## 00 / technical & privacy baseline

- **Framework:** Astro 5 (`output: 'static'`, `trailingSlash: 'never'`, `<ClientRouter />` View Transitions).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) importing `../tokens/tokens.css`, self-hosted `@fontsource/instrument-sans` and `@fontsource/ibm-plex-mono`.
- **Edge Security (`public/_headers`):** `HSTS`, strict `script-src 'self'` CSP, `COOP`, `CORP`, `Permissions-Policy`, immutable `/_astro/*` caching, and `X-L0-Signal` signature headers.
- **Privacy:** `0` cookies, `0` third-party analytics or font CDN requests.

---

## 01 / built routes (3 static pages)

| Route | Nav Label | Purpose | Structured Data (`@graph`) |
| :--- | :--- | :--- | :--- |
| `/` | `00 index` | 5 unboxed beats: Hero Monolith, `00`–`03` Spotlight Disciplines, 2 Selected Proofs, Signed Architecture & Offers + Chalk `brief // L⁰-000` modal, Underline Briefing Intake & AEO FAQ. | `ProfessionalService`, `Person`, `WebSite`, `WebPage`, `FAQPage` |
| `/field-log` | `01 field log` | Full 4-dossier technical archive (`L⁰-001`–`L⁰-004`) with honest lifecycle tags, schematics, constraints, and verification proofs. | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| `/lab` | `02 applied lab` | Browser-local Crockford-32 Serial Tag & 2×2 Thermal SVG Generator running 100% client-side + upcoming WASM instruments. | `WebApplication`, `BreadcrumbList` |

---

## 02 / client runtime modules (`src/scripts/`)

- `monolith-runtime.ts` — Thin Astro View Transition (`astro:page-load` / `astro:before-swap`) orchestrator, global keyboard shortcuts (`Ctrl+K`, `/`, `Shift+X`, `Shift+P`, `Escape`), and console dossier.
- `interactions.ts` — Desktop-only Lenis smooth scroll + parallax, scroll-restoration-safe aperture reveals, right-edge coordinate rail, hero crosshair, discipline accordion, timer-safe `[data-decode]`, and accessible briefing form.
- `overlays.ts` — `[ inspect L⁰ ]` Telemetry HUD, Archival Chalk Brief Modal, keyboard-navigable `⌘k` Command Palette, and animated full-viewport mobile curtain drawer.
- `crockford-lab.ts` — Pure client-side Crockford Base32 Mod-37 generator & safe `createElementNS` SVG matrix renderer.
