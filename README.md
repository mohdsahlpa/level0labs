# L⁰ labs — company monolith

> **zero layers. pure signal.**  
> *diagnose the core. engineer the system. verify the proof.*

Independent, solo-principal software and systems engineering lab operated under the **signed architecture** model by **sahl · principal & founder, L⁰ labs**.

This repository is the unified **company monolith** — structured with clean top-level boundaries so any subsystem (`web/`, `lab/`, `tokens/`) can be extracted into a standalone repository via `git subtree split`.

---

## 00 / repository map

```text
level0labs/
├── AGENTS.md                 # Binding AI workspace contract for future sessions
├── DESIGN.md                 # Canonical machine-readable design specification (v3.2)
├── .agents/memory/           # Persistent cross-session memory index & topic files
├── brand/
│   ├── BRAND_BIBLE.md        # Brand identity spec (ADR-0002 lowercase, ADR-0003 taxonomy)
│   ├── VOICE_AND_MESSAGING.md# Motto system, copywriting rules, outreach templates
│   └── assets/               # Optical L⁰ SVG marks, favicon, & brand-sheet.html
├── tokens/
│   ├── tokens.json           # W3C/Figma-ready token export
│   └── tokens.css            # Canonical CSS custom properties (imported by web/)
├── ops/
│   ├── OPERATING_SYSTEM.md   # 5-stage solo principal loop & weekly cadence
│   ├── OFFERS_AND_SCOPE.md   # Productized 3-tier offer ladder & scope boundaries
│   ├── CAPACITY.json         # Single source of truth for live slot availability
│   ├── GIT_WORKFLOW.md       # Monolith branching, Conventional Commits & subtree split guide
│   ├── decisions/            # ADRs (ADR-0001 through ADR-0004)
│   └── briefs/               # Private numbered client dossiers (gitignored)
├── templates/
│   ├── brief-dossier.html    # Print-ready Archival Chalk client proposal (zero external fonts)
│   ├── brief-dossier.md      # Markdown source template
│   ├── verification-ledger.md# Client-owned post-build proof ledger
│   └── field-log-entry.md    # Honest Field Log / case study schema
├── web/                      # Astro 5 + Tailwind v4 4-route edge site (/, /field-log, /security, /intelligence) + /404 & /api/brief
│   ├── README.md             # Local dev, Cloudflare Pages & Resend env setup guide
│   ├── SITE_ARCHITECTURE.md  # Route, JSON-LD & modular client runtime overview
│   ├── functions/api/        # Cloudflare Pages Function (/api/brief)
│   ├── public/               # _headers, robots.txt, llms.txt, llms-full.txt, og-image.png, icons, webmanifest
│   └── src/                  # Astro pages, components, data/site.ts, modular scripts/
├── lab/
│   └── README.md             # Internal R&D archive of browser-local WASM / engineering instruments
└── scripts/
    ├── verify_monolith.py    # Monolith QA: inventory, DESIGN.md, WCAG 2.2 AA contrast, JSON, SVGs
    ├── verify_web.py         # 4-route Web QA: SEO/AEO/GEO, JSON-LD, CSP, a11y, ADR-0002 casing, icons & 404
    ├── generate_og.py        # Generates 1200x630 OpenGraph PNG + apple-touch-icon, PNG & ICO favicons
    └── new_brief.py          # CLI generator for numbered client briefs (brief // L⁰-xxx)
```

---

## 01 / core commands

Use the zero-dependency PowerShell runner (`.\l0.ps1`) on Windows — or `just` (`justfile`) on any OS:

```powershell
.\l0.ps1 dev                 # Astro dev server on http://localhost:4321
.\l0.ps1 check               # Biome + Ruff + astro check/build + verify_monolith + verify_web
.\l0.ps1 edge                # Build + local Cloudflare Pages runtime (tests /api/brief & _headers)
.\l0.ps1 format              # Auto-format TS/JSON (Biome) & Python (Ruff)
.\l0.ps1 slots --open 2      # Update ops/CAPACITY.json slots/SLA/quarter cleanly
.\l0.ps1 og                  # Regenerate og-image.png & icons via uv
.\l0.ps1 hooks               # Sync Lefthook pre-commit & pre-push git hooks
```

### Generate a Numbered Archival Client Brief (`brief // L⁰-xxx`)
```powershell
.\l0.ps1 brief --client "acme forgings" --discipline 00 --scope "custom order automation system" --tier "L⁰ / build" --timeline "2–3 weeks"
```
Open the generated `ops/briefs/L0-001-acme-forgings/brief.html` in a browser and press `Ctrl+P` → **Save as PDF**.

### Preview the Brand Specimen
Open `brand/assets/brand-sheet.html` in a browser and click **`[ inspect L⁰ ]`**.
