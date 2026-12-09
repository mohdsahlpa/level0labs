# AGENTS.md — L⁰ Labs Company Monolith Contract

> Binding operational contract for all AI agents and contributors working inside the `level0labs` monolith.
> Read `.agents/memory/MEMORY.md` and `DESIGN.md` before modifying brand, copy, UI, or operational artifacts.

---

## 00 / Identity & Archetype

- **Brand Name:** `L⁰ Labs` (full name: `Level0 Labs`)
- **Primary Motto:** `Zero layers. Pure signal.`
- **Operational Cadence:** `Diagnose the core. Engineer the system. Verify the proof.`
- **Secondary Statement:** `Quiet systems. Undeniable proof.`
- **Archetype:** **Signed Architecture** — One-Principal Independent Engineering Lab.
  - Front door (`web/`, public collateral): Monolithic, restrained, work-first `L⁰ Labs`.
  - Direct trust layer (`/about`, `BRIEF // L⁰-XXX` dossiers, verification ledgers, client calls/WhatsApp): Signed personally as **`Sahl — Principal & Founder, L⁰ Labs`**.
- **Solo Reality Rule:** Everything is operated by one principal backed by custom automation. Never invent fake teams, fake offices, fake client logos, or inflated scale ("our global team of specialists").

---

## 01 / Zero-Indexed Disciplines

Always use zero-indexed taxonomy across docs, web routes, briefs, and internal systems:

| Index | Discipline | Status | Scope |
| :--- | :--- | :--- | :--- |
| `00` | **Digital Infrastructure** | `ACTIVE` | High-craft commercial websites, conversion systems, Cloudflare edge performance, SEO/GEO/AEO, GBP architecture |
| `01` | **Security** | `ACTIVE` | Infrastructure & application baselines, hardening sprints, threat-surface reduction, protocol reviews |
| `02` | **Industrial Systems** | `ACTIVE` | Offline-first field apps, Crockford QR traceability, thermal print integrations, CAD/workflow automation |
| `03` | **Applied Lab** | `R&D` | Browser-native WASM instruments, local-first AI agents, original intellectual property |

---

## 02 / Visual & Design Mandates

1. **Source of Truth:** `DESIGN.md` is authoritative. Never scatter raw hex codes in UI components—use semantic tokens from `tokens/tokens.css` or `tokens/tokens.json`.
2. **Dual-Surface Polarity:**
   - **Outer Digital Surface:** Void Graphite (`#0E1012`) & Machined Graphite (`#17191C`) with Forged Oxide (`#D06B4D`) signal accents.
   - **Inner Client Artifacts (Dossiers, Briefs, Print, Reports):** Archival Chalk (`#EFECE4`) with Graphite Ink (`#111315`) and Deep Oxide (`#A8482B`) accents.
3. **Typography:** `Instrument Sans` (display/UI) + restrained italic `Instrument Serif` (max 1–2 focal emphasis words in hero/manifesto lines) + `IBM Plex Mono` (`tabular-nums` for indices, coordinates, specs, and status badges).
4. **Hard Visual Bans:** No neon cyber-glow, no purple/violet gradients, no hooded hackers, no glowing padlocks, no decorative circuit boards, no drop-shadow bloat, no fake dashboards.
5. **Accessibility:** WCAG 2.2 AA minimum (4.5:1 normal text, 3.0:1 large text/UI). Every color pair must pass `scripts/verify_monolith.py`.

---

## 03 / Copywriting & Epistemic Integrity

- **Voice:** Quiet, declarative, technically precise, commercially clear. Sound like a principal systems engineer who understands business constraints—never a marketing hype agency.
- **Radical Honesty:** Label every project with its true maturity: `[DEPLOYED]`, `[FIELD PROTOTYPE]`, `[PROTOTYPE]`, `[INTERNAL R&D]`.
- **No Unverified Guarantees:** Never promise guaranteed search rankings, guaranteed lead counts, or formal third-party compliance certifications unless substantiated.
- **No AI Slop:** Ban "delve", "leverage", "game-changer", "seamless", "cutting-edge", "empower", "unlock your potential", "in today's fast-paced world".

---

## 04 / Monolith Structure & Extraction Discipline

This repository is a **single company monolith** designed so major subsystems can be cleanly extracted into standalone repositories later (e.g., via `git subtree split`):

- `brand/` — Identity spec, messaging, SVG vector marks, visual specimen
- `tokens/` — Design tokens (`tokens.json`, `tokens.css`) derived from `DESIGN.md`
- `ops/` — Solo OS, offers, live `CAPACITY.json`, ADRs, Git workflow, client briefs (ignored or private)
- `templates/` — Reusable proposal dossiers, verification ledgers, field log schemas
- `web/` — Astro + Cloudflare Pages site blueprint & source (separable)
- `lab/` — Standalone browser-local WASM / engineering instruments (separable)
- `scripts/` — Deterministic QA (`verify_monolith.py`) and operational CLIs (`new_brief.py`)

**Rule:** Keep `web/` and `lab/` decoupled from `ops/` private client files. Never commit client credentials, private keys, or unredacted sensitive client data.

---

## 05 / Verification Gate

Before committing changes to brand tokens, capacity config, or SVGs, run:

```powershell
python scripts/verify_monolith.py
```

All checks (YAML schema, token resolution, WCAG 2.2 AA contrast audit, SVG validity, JSON schemas) must pass with exit code `0`.
