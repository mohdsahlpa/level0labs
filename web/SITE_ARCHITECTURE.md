# `web/` — L⁰ labs website architecture

> Production **Astro 5 + Tailwind CSS v4** 4-route static-edge site managed with **`pnpm 12`** and deployed on **Cloudflare Pages**.
> Implements ADR-0002 (strict lowercase, `L⁰` exclusive uppercase), ADR-0003 (unboxed monolith), ADR-0004 (4 canonical divisions, dual Services + Products model, raised-exponent `L⁰` mark, `/api/brief` intake), and ADR-0005 (`pnpm`, tactile surface language, and automated QA tooling).

---

## 00 / technical, performance & privacy baseline

- **Framework:** Astro 5 (`output: 'static'`, `trailingSlash: 'never'`, `build.inlineStylesheets: 'always'`, `<ClientRouter />` View Transitions).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) importing `../tokens/tokens.css`, self-hosted `@fontsource/instrument-sans` and `@fontsource/ibm-plex-mono`, typographic balance (`text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs), and full WCAG 2.2 AA dual-polarity (`Void Graphite` default ⇄ `Archival Chalk` via `Shift+P`).
- **Performance & Agentic Baseline (Lighthouse 100 / 100 / 100 / 100 / 100):** Inline critical stylesheets, responsive Sharp WebP image sets (`widths`, `sizes`), rAF-deferred initial DOM geometry reads, `polarity-init.js` zero-FOUC early boot, and valid ARIA state modeling across tabs, tier selectors, and accordions.
- **Edge Security & Discovery (`public/_headers` + `functions/_middleware.ts`):** `HSTS`, strict `script-src 'self'` CSP, `COOP`, `CORP`, `Permissions-Policy`, immutable `/_astro/*` caching, `Content-Signal: ai-train=yes, search=yes, ai-input=yes`, automatic `Accept: text/markdown` content negotiation with `x-markdown-tokens`, and `X-L0-Signal` signature headers.
- **Privacy:** `0` cookies, `0` third-party analytics or font CDN requests (`localStorage` only for polarity preference).

---

## 01 / built routes (4 public pages + custom 404 + `.md` endpoints)

| Route | Chrome | Purpose | Structured Data (`@graph`) |
| :--- | :--- | :--- | :--- |
| `/` | `ScrollChrome` (no sticky navbar) | 5 architectural beats: Sculpted Obsidian Hero (`L⁰ labs`, `engineering security, software, systems & infrastructure.`, 3 bottom dock tiles `disciplines` / `projects` / `direct to sahl`), `#disciplines` interactive 4-division `tablist` (`engineering`, `research`, `cybersecurity`, `intelligence`), `#selected-work` (`projects.` 6/6 asymmetric split), `#briefing` (`direct to sahl.` 5/7 split with selectable tier rows, scope chips, `/api/brief` + WhatsApp/email copy), and `questions.` + `5/7` colophon footer. | `ProfessionalService`, `Person`, `WebSite`, `WebPage` (`SpeakableSpecification`), `ItemList`, `FAQPage` |
| `/field-log` | `ScrollChrome` + `SubpageTopBar` | Filterable 5-record build archive (`all` / `client builds` / `lab products`) covering `L⁰-002` (serahgold.in), `L⁰-003` (sketch2cad), `L⁰-005` (phishy), `L⁰-004` (local-vox), and `L⁰-001` (forging QR) in `6/6` splits with SVG schematics / photography, live/GitHub `.link-draw` actions, constraints, and verification proofs. | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| `/security` | `ScrollChrome` + `SubpageTopBar` | Minimal `upcoming division` notice for `02 / L⁰ cybersecurity` (`noindex, follow`). | `WebPage`, `BreadcrumbList` |
| `/intelligence` | `ScrollChrome` + `SubpageTopBar` | Minimal `upcoming division` notice for `03 / L⁰ intelligence` (`noindex, follow`). | `WebPage`, `BreadcrumbList` |
| `/404` | `ScrollChrome` + `SubpageTopBar` | Branded `noindex` 404 recovery page excluded from sitemap. | `WebPage` |
| `/*.md` | `Content-Type: text/markdown` | Clean markdown endpoints (`/index.md`, `/field-log.md`, `/security.md`, `/intelligence.md`) also negotiated transparently via `Accept: text/markdown`. | — |

---

## 02 / tactile interaction & visual surface system

- **Sculpted Obsidian Hero (`Hero.astro`, `hero-orbital.ts`):** Pointer-driven critically damped spring curve & mobile scroll flatten across the diagonal metallic wave SVG, paired with specular bottom entry tiles.
- **Global Scroll Chrome (`ScrollChrome.astro`):** `2px` fixed top scroll vernier + floating utility dock (`← L⁰` on subpages, polarity orb, `⌘k`, `↑`) fading in cleanly after `140px` scroll, eliminating bulky sticky headers across all 5 routes.
- **Canonical Subpage Header (`SubpageTopBar.astro`, `BrandMark.astro`):** Bare `<BrandMark size={28} />` + `level0 labs / <crumb>` lockup with top-right metadata & polarity toggle.
- **Segmented Pills & CTAs (`.nav-pill`, `.btn-hardware`, `.link-draw`):** Bordered `.nav-pill` controls (`#disciplines` division tabs & `/field-log` filters) with feathered directional bloom; `.btn-hardware` with micro-grain and one-shot hover sheen; contained hairline `.link-draw` buttons with directional arrow glide (`→`, `↗`, `←`).
- **Precision Rails & Specular Plates (`.rail-row`, `.proof-plate`):** Flush `2px` left Forged Oxide rail + matte surface wash on `#disciplines` tracks, selected `#briefing` tier rows, and hovered/expanded `questions.` FAQ accordions; pointer-tracked radial light reflection on `.proof-plate`.

---

## 03 / client runtime & edge modules

- `src/scripts/monolith-runtime.ts` — Idempotent `bootPage()` & Astro View Transition (`astro:page-load` / `astro:before-swap`) orchestrator, keyboard shortcuts (`Ctrl+K`, `/`, `Shift+P`, `Escape`), and console dossier.
- `src/scripts/hero-orbital.ts` — Damped spring Bezier physics and cursor-tracking metallic sheen for the Sculpted Obsidian Hero curve (`0%` idle CPU once settled).
- `src/scripts/liquid-polarity.ts` — View Transitions radial circular wavefront wash between `Void Graphite` and `Archival Chalk` + `<meta name="theme-color">` sync.
- `src/scripts/interactions.ts` — Desktop Lenis smooth scroll, intersection reveals, shared `.nav-pill` activation (`#disciplines` 4-division `tablist` & `/field-log` filters), `questions.` accordions, tier-row `aria-pressed` sync, scope chips, clipboard copy, and `/api/brief` submission with WhatsApp/`mailto:` fallback.
- `src/scripts/surface-fx.ts` — Scroll vernier & floating utility dock visibility, concentric liquid tap ripples, mobile scroll-band focus, specular `.proof-plate` coordinates, and browser `navigator.modelContext` WebMCP tool registration (`l0_get_lab_profile`, `l0_get_live_capacity`, `l0_list_field_log`).
- `src/scripts/overlays.ts` — Keyboard-navigable `⌘k` command palette (`route:*`, `polarity`, `capacity`, `whoami`, clipboard copy, external channels).
- `functions/_middleware.ts` — Cloudflare Pages middleware handling `Accept: text/markdown` content negotiation, `Vary: Accept`, `Link` markdown alternate headers, `Content-Signal`, and `x-markdown-tokens`.
- `functions/api/brief.ts` — Zero-dependency Cloudflare Pages Function for briefing intake (`sender`, `contact`, `notes`, `tier`, `scopes[]`) with honeypot filtering and Resend delivery.
