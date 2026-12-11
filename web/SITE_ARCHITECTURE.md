# `web/` — L⁰ labs website architecture

> Production **Astro 5 + Tailwind CSS v4** 4-route static-edge site managed with **`pnpm 12`** and deployed on **Cloudflare Pages**.
> Implements ADR-0002 (strict lowercase, `L⁰` exclusive uppercase), ADR-0003 (unboxed monolith), ADR-0004 (4 canonical divisions, dual Services + Products model, raised-exponent `L⁰` mark, `/api/brief` intake), and ADR-0005 (`pnpm`, tactile surface language, and automated QA tooling).

---

## 00 / technical, performance & privacy baseline

- **Framework:** Astro 5 (`output: 'static'`, `trailingSlash: 'never'`, `build.inlineStylesheets: 'always'`, `<ClientRouter />` View Transitions).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) importing `../tokens/tokens.css`, self-hosted `@fontsource/instrument-sans` and `@fontsource/ibm-plex-mono`, typographic balance (`text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs), and full WCAG 2.2 AA dual-polarity (`Void Graphite` ⇄ `Archival Chalk`).
- **Performance (Lighthouse 100 / 100 / 100 / 100):** Inlined critical stylesheets (zero render-blocking CSS), responsive Sharp WebP image sets (`widths`, `sizes`), rAF-deferred initial DOM geometry reads (zero forced reflow), and idempotent `bootPage()` initialization eliminating `<ClientRouter />` race conditions.
- **Edge Security (`public/_headers`):** `HSTS`, strict `script-src 'self'` CSP, `COOP`, `CORP`, `Permissions-Policy`, immutable `/_astro/*` caching, and `X-L0-Signal` signature headers.
- **Privacy:** `0` cookies, `0` third-party analytics or font CDN requests (`sessionStorage` only for polarity preference).

---

## 01 / built routes (4 public pages + custom 404)

| Route | Nav Label | Purpose | Structured Data (`@graph`) |
| :--- | :--- | :--- | :--- |
| `/` | `00 index` / `04 about` | 5 unboxed beats separated by full-bleed liquid spring filaments: Hero Monolith (vintage capacity bars, damped reticle, `direct to principal · 48h response`), 4 Divisions (`00 L⁰ engineering` expanded by default, `01 L⁰ research` active, `02 L⁰ cybersecurity` + `03 L⁰ intelligence` upcoming), 3 clickable proofs (`L⁰-002` serahgold.in, `L⁰-003` s2c, `L⁰-004` local-vox), Signed Architecture & one-click Offer Tiers, Briefing Intake (scope chips, tier banner, `/api/brief` + WhatsApp/`[copy]` email) & AEO FAQ. | `ProfessionalService`, `Person`, `WebSite`, `WebPage`, `FAQPage` |
| `/field-log` | `01 field log` | Filterable 5-dossier archive (`all` / `client builds` / `lab products & prototypes`) covering `L⁰-002` (serahgold.in), `L⁰-003` (sketch2cad), `L⁰-005` (phishy), `L⁰-004` (local-vox), and `L⁰-001` (forging QR) with bespoke schematics, live/GitHub links, constraints, and verification proofs. | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| `/security` | `02 cybersecurity` | Minimal `upcoming division` notice for `L⁰ cybersecurity`. | `WebPage`, `BreadcrumbList` |
| `/intelligence` | `03 intelligence` | Minimal `upcoming division` notice for `L⁰ intelligence`. | `WebPage`, `BreadcrumbList` |
| `/404` | *(error)* | Branded `noindex` 404 recovery page excluded from sitemap. | `WebPage` |

---

## 02 / tactile interaction & visual surface system

- **Nav Active Pills (`.nav-pill`):** Compact (`px-2.5 py-1`) anodized matte highlights with whisper-fine `5.5%` micro-grain and zero-flash feathered directional sweep (`applyPendingNavFlowToSwap` inside `astro:before-swap`), plus hash-aware and scroll-synced `00 index` ⇄ `04 about` state.
- **Hardware CTAs & Action Chips (`.btn-hardware`, `.link-draw`):** Primary buttons feature fine micro-grain, milled top highlight, one-shot hover sheen, and trailing arrow glide; secondary `.link-draw` chips use clean contained hairline framing (zero underlines, zero clipping) with axis-aware arrow glide (`→`, `↗`, `↓`, `←`).
- **Specular Proof Plates (`.proof-plate`):** Pointer-tracked radial studio reflection (`--px/--py`), oxide hairline framing, gentle `1.016×` zoom, and frosted bottom-right `inspect L⁰-xxx →` chip on `/`.
- **Precision Rails & Form Lines (`.rail-row`, `.field-line-wrap`):** Flush 2px left oxide rail (`scaleY`) + subtle matte row wash on open divisions, hovered tiers, and selected engagement tiers; smooth left-to-right oxide focus lines and label highlights in `#briefing`.
- **Vintage Industrial Capacity Bars (`CapacityLine.astro`):** 5-slot hardware meter using `steps(1, end)` analog relay dips (desynchronized subtle bus sag on inner bars, strategic asymmetric double-dip flicker on the leading-edge active bar).
- **Damped Hero Reticle (`Hero.astro`):** Hairline corner registration marks that catch oxide on hover paired with smoothly lerped (`0.14`) crosshair lines and live coordinate readout (`0%` idle CPU once settled).

---

## 03 / client runtime & edge modules

- `src/scripts/monolith-runtime.ts` — Idempotent `bootPage()` & Astro View Transition (`astro:page-load` / `astro:before-swap`) orchestrator, polarity & nav-flow swap preservation, keyboard shortcuts (`Ctrl+K`, `/`, `Shift+P`, `Escape`), and console dossier.
- `src/scripts/liquid-polarity.ts` — View Transitions radial circular wavefront wash between `Void Graphite` and `Archival Chalk` + `<meta name="theme-color">` sync.
- `src/scripts/liquid-filaments.ts` — Full-bleed 25-node damped Hooke's-law wave-equation SVG splines plucked by desktop pointer velocity and mobile scroll momentum (`0%` idle CPU).
- `src/scripts/interactions.ts` — Desktop Lenis smooth scroll + parallax, opacity/translate reveals, damped hero crosshair lerp, liquid-damped CSS grid accordions, `/field-log` track filter, tier-row selection sync, scope-chip multi-select, one-click email clipboard copy, and `/api/brief` submission with WhatsApp/email fallback.
- `src/scripts/surface-fx.ts` — `1px` scroll vernier, concentric liquid tap ripples, guarded Android micro-haptic, mobile scroll-band spotlight, hash-aware/scroll-synced directional nav pills, and cursor-tracked specular proof plates.
- `src/scripts/overlays.ts` — Archival Chalk Brief Modal, keyboard-navigable `⌘k` Command Palette, polarity triggers, and animated mobile curtain drawer.
- `functions/api/brief.ts` — Zero-dependency Cloudflare Pages Function for briefing intake (`sender`, `contact`, `notes`, `tier`, `scopes[]`) with honeypot filtering and Resend delivery.
