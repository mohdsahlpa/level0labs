# `web/` — L⁰ labs website architecture

> Production **Astro 5 + Tailwind CSS v4** 4-route static-edge site deployed on **Cloudflare Pages**.
> Implements ADR-0002 (strict lowercase, `L⁰` exclusive uppercase), ADR-0003 (unboxed monolith), and ADR-0004 (4 canonical divisions, dual Services + Products model, raised-exponent `L⁰` mark, and `/api/brief` intake).

---

## 00 / technical & privacy baseline

- **Framework:** Astro 5 (`output: 'static'`, `trailingSlash: 'never'`, `<ClientRouter />` View Transitions).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) importing `../tokens/tokens.css`, self-hosted `@fontsource/instrument-sans` and `@fontsource/ibm-plex-mono`, with full WCAG 2.2 AA dual-polarity (`Void Graphite` ⇄ `Archival Chalk`).
- **Edge Security (`public/_headers`):** `HSTS`, strict `script-src 'self'` CSP, `COOP`, `CORP`, `Permissions-Policy`, immutable `/_astro/*` caching, and `X-L0-Signal` signature headers.
- **Privacy:** `0` cookies, `0` third-party analytics or font CDN requests (`sessionStorage` only for polarity preference).

---

## 01 / built routes (4 public pages + custom 404)

| Route | Nav Label | Purpose | Structured Data (`@graph`) |
| :--- | :--- | :--- | :--- |
| `/` | `00 index` | 5 unboxed beats separated by liquid spring filaments: Hero Monolith, 4 Divisions (`00 L⁰ engineering` + `01 L⁰ research` active, `02 L⁰ cybersecurity` + `03 L⁰ intelligence` upcoming), split Services & Lab Products proof, Signed Architecture & Offers, Briefing Intake (`/api/brief` + WhatsApp fallback) & AEO FAQ. | `ProfessionalService`, `Person`, `WebSite`, `WebPage`, `FAQPage` |
| `/field-log` | `01 field log` | Filterable 4-dossier archive (`all` / `client builds` / `lab products & prototypes`) with honest lifecycle tags, schematics, constraints, and verification proofs. | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| `/security` | `02 cybersecurity` | Minimal `upcoming division` notice for `L⁰ cybersecurity`. | `WebPage`, `BreadcrumbList` |
| `/intelligence` | `03 intelligence` | Minimal `upcoming division` notice for `L⁰ intelligence`. | `WebPage`, `BreadcrumbList` |
| `/404` | *(error)* | Branded `noindex` 404 recovery page excluded from sitemap. | `WebPage` |

---

## 02 / client runtime & edge modules

- `src/scripts/monolith-runtime.ts` — Astro View Transition (`astro:page-load` / `astro:before-swap`) orchestrator, polarity swap preservation, keyboard shortcuts (`Ctrl+K`, `/`, `Shift+P`, `Escape`), and console dossier.
- `src/scripts/liquid-polarity.ts` — View Transitions radial circular wavefront wash between `Void Graphite` and `Archival Chalk` + `<meta name="theme-color">` sync.
- `src/scripts/liquid-filaments.ts` — 17-node damped Hooke's-law wave-equation SVG splines plucked by desktop pointer velocity and mobile scroll momentum (`0%` idle CPU).
- `src/scripts/interactions.ts` — Desktop Lenis smooth scroll + parallax, aperture reveals, right-edge coordinate rail, hero crosshair, liquid-damped CSS grid accordions, `/field-log` track filter, and `/api/brief` form submission with pre-filled WhatsApp/email fallback.
- `src/scripts/surface-fx.ts` — `1px` scroll vernier, concentric liquid tap ripples, guarded Android micro-haptic, and mobile scroll-band spotlight.
- `src/scripts/overlays.ts` — Archival Chalk Brief Modal, keyboard-navigable `⌘k` Command Palette, polarity triggers, and animated mobile curtain drawer.
- `functions/api/brief.ts` — Zero-dependency Cloudflare Pages Function for briefing intake with honeypot filtering and Resend delivery.
