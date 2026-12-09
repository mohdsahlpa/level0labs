# L⁰ Labs — Company Monolith

> **Zero layers. Pure signal.**  
> *Diagnose the core. Engineer the system. Verify the proof.*

Independent, solo-principal engineering lab operated under the **Signed Architecture** model by **Sahl — Principal & Founder, L⁰ Labs**.

This repository is the unified **company monolith**: brand identity, design tokens, visual marks, solo operating system, proposal mechanics, website architecture, and applied lab registry—structured with clean top-level boundaries so any module (`web/`, `lab/`, `tokens/`) can be extracted into a standalone repository via `git subtree split` when needed.

---

## 00 / Repository Map

```text
level0labs/
├── AGENTS.md                 # Binding AI workspace contract for future sessions
├── DESIGN.md                 # Canonical machine-readable design specification (v3.0)
├── .agents/memory/           # Persistent cross-session memory index & topic files
├── brand/
│   ├── BRAND_BIBLE.md        # Complete Brand Identity Bible (Industrial Monolith)
│   ├── VOICE_AND_MESSAGING.md# Motto system, copywriting rules, outreach templates
│   └── assets/               # Optical L⁰ SVG marks, favicon, & interactive brand-sheet.html
├── tokens/
│   ├── tokens.json           # W3C/Figma-ready token export
│   └── tokens.css            # Production CSS custom properties & Tailwind v4 @theme
├── ops/
│   ├── OPERATING_SYSTEM.md   # 5-stage solo principal loop & weekly cadence
│   ├── OFFERS_AND_SCOPE.md   # Productized 3-tier offer ladder & scope boundaries
│   ├── CAPACITY.json         # Single source of truth for live build slot availability
│   ├── GIT_WORKFLOW.md       # Monolith branching, Conventional Commits & subtree split guide
│   ├── decisions/            # Architecture Decision Records (ADRs)
│   └── briefs/               # Private numbered client dossiers (gitignored)
├── templates/
│   ├── brief-dossier.html    # Print-ready Archival Chalk client proposal (BRIEF // L⁰-XXX)
│   ├── brief-dossier.md      # Markdown source template
│   ├── verification-ledger.md# Client-owned post-build proof ledger
│   └── field-log-entry.md    # Honest Field Log / case study schema
├── web/
│   └── SITE_ARCHITECTURE.md  # Astro + Cloudflare Pages site blueprint & [INSPECT L⁰] spec
├── lab/
│   └── README.md             # Registry of browser-local WASM / engineering instruments
└── scripts/
    ├── verify_monolith.py    # Deterministic QA: DESIGN.md schema, WCAG 2.2 AA contrast, JSON & SVGs
    └── new_brief.py          # CLI generator for numbered client briefs (BRIEF // L⁰-XXX)
```

---

## 01 / Core Commands

### Verify Monolith Integrity (Schema + WCAG 2.2 AA Contrast + SVGs)
```powershell
python scripts/verify_monolith.py
```

### Generate a Numbered Archival Client Brief (`BRIEF // L⁰-XXX`)
```powershell
python scripts/new_brief.py --client "Acme Forgings" --discipline 00 --scope "Manufacturing Website & GBP System" --tier "L⁰ / BUILD" --timeline "3 Weeks"
```
Open the generated `ops/briefs/L0-001-acme-forgings/brief.html` in any browser and press `Ctrl+P` → **Save as PDF** for a print-perfect Archival Chalk dossier.

### Preview the Brand Specimen & Business Card Proof
Open `brand/assets/brand-sheet.html` in a browser and click **`[ INSPECT L⁰ ]`** in the top-right telemetry bar to preview the signature X-ray blueprint mode.

---

## 02 / Extracting Modules Later

See [ops/GIT_WORKFLOW.md](ops/GIT_WORKFLOW.md) for `git subtree split` commands to graduate `web/` or `lab/` into independent repositories while keeping full commit history.
