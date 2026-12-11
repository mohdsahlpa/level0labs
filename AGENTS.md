# AGENTS.md — L⁰ labs company monolith contract

> Binding operational contract for all AI agents and contributors working inside the `level0labs` monolith.
> Read `.agents/memory/MEMORY.md` and `DESIGN.md` before modifying brand, copy, UI, or operational artifacts.

---

## 00 / Identity & Archetype

- **Brand Name:** `L⁰ labs` (full name: `level0 labs`)
- **Primary Motto:** `zero layers. pure signal.`
- **Operational Cadence:** `diagnose the core. engineer the system. verify the proof.`
- **Secondary Statement:** `quiet systems. undeniable proof.`
- **Archetype:** **signed architecture** — one-principal independent engineering lab.
  - Front door (`web/`, public collateral): monolithic, restrained, work-first `L⁰ labs`.
  - Direct trust layer (`/#about`, `brief // L⁰-xxx` dossiers, verification ledgers, client calls/whatsapp): signed personally as **`sahl — principal & founder, L⁰ labs`**.
- **Solo Reality Rule:** Everything is operated by one principal backed by custom automation. Never invent fake teams, fake offices, fake client logos, or inflated scale ("our global team of specialists").

---

## 01 / Zero-Indexed Divisions

Always use zero-indexed taxonomy across docs, web routes, briefs, and internal systems:

| Index | Division | Status | Scope |
| :--- | :--- | :--- | :--- |
| `00` | **`L⁰ engineering`** | `active` | Client services & systems delivery: websites, landing pages, online stores (Shopify & custom), custom software, workflow automations, offline industrial/field apps, CAD plugins, agency offload |
| `01` | **`L⁰ research`** | `active` | Applied AI, browser-local WASM/OPFS engines, local ONNX voice agents, experimental systems, original product & IP development |
| `02` | **`L⁰ cybersecurity`** | `upcoming division` | Scheduled to become functional in a later phase (`/security` displays minimal upcoming notice only) |
| `03` | **`L⁰ intelligence`** | `upcoming division` | Scheduled to become functional in a later phase (`/intelligence` displays minimal upcoming notice only) |

---

## 02 / Visual & Design Mandates

1. **Source of Truth:** `DESIGN.md` is authoritative. Never scatter raw hex codes in UI components—use semantic tokens from `tokens/tokens.css` or `tokens/tokens.json`.
2. **Dual-Surface Polarity:**
   - **Outer Digital Surface:** Void Graphite (`#0E1012`) & Machined Graphite (`#17191C`) with Forged Oxide (`#D06B4D`) signal accents.
   - **Inner Client Artifacts (Dossiers, Briefs, Print, Reports):** Archival Chalk (`#EFECE4`) with Graphite Ink (`#111315`) and Deep Oxide (`#A8482B`) accents.
3. **Typography & Casing Rule (MANDATORY):** `Instrument Sans` (display/UI) + `IBM Plex Mono` (`tabular-nums` for indices, coordinates, specs, and status badges). **Strict Lowercase Rule:** Never use uppercase anywhere in brand copy, wordmarks, headings, buttons, badges, or UI labels — uppercase is reserved **exclusively** for the `L` in the `L⁰` mark (`L⁰`, `L⁰ labs`). Never apply CSS `text-transform: uppercase` or Tailwind `uppercase`.
4. **Hard Visual Bans:** No neon cyber-glow, no purple/violet gradients, no hooded hackers, no glowing padlocks, no decorative circuit boards, no drop-shadow bloat, no fake dashboards.
5. **Accessibility:** WCAG 2.2 AA minimum (4.5:1 normal text, 3.0:1 large text/UI). Every color pair must pass `scripts/verify_monolith.py`.

---

## 03 / Copywriting & Epistemic Integrity

- **Voice:** Quiet, declarative, technically precise, commercially clear. Sound like a principal systems engineer who understands business constraints—never a marketing hype agency.
- **Radical Honesty:** Label every project with its true maturity: `[deployed]`, `[field prototype]`, `[prototype]`, `[internal r&d]`.
- **No Unverified Guarantees:** Never promise guaranteed search rankings, guaranteed lead counts, or formal third-party compliance certifications unless substantiated.
- **No AI Slop:** Ban "delve", "leverage", "game-changer", "seamless", "cutting-edge", "empower", "unlock your potential", "in today's fast-paced world".

---

## 04 / Monolith Structure & Extraction Discipline

This repository is a **single company monolith** designed so major subsystems can be cleanly extracted into standalone repositories later (e.g., via `git subtree split`):

- `brand/` — Identity spec, messaging, SVG vector marks, visual specimen
- `tokens/` — Design tokens (`tokens.json`, `tokens.css`) derived from `DESIGN.md`
- `ops/` — Solo OS, offers, live `CAPACITY.json` (5 slots max, 48h SLA), ADRs (`ADR-0001`–`ADR-0005`), Git workflow, client briefs (gitignored)
- `templates/` — Reusable proposal dossiers, verification ledgers, field log schemas
- `web/` — Astro 5 + Tailwind v4 + `pnpm 12` + Cloudflare Pages site & `/api/brief` function (separable)
- `lab/` — Standalone browser-local WASM / engineering instruments (separable)
- `scripts/` — Deterministic QA (`verify_monolith.py`, `verify_web.py`) and operational CLIs (`new_brief.py`, `set_capacity.py`, `generate_og.py`)
- Root automation — `l0.ps1` (Windows PowerShell runner), `justfile`, `lefthook.yml` (local git hooks), and `.github/workflows/verify.yml` (CI)

**Rule:** Keep `web/` and `lab/` decoupled from `ops/` private client files. Never commit client credentials, private keys, or unredacted sensitive client data.

---

## 05 / Verification Gate

Before committing changes to brand tokens, capacity config, SVGs, scripts, or `web/`, run the unified gate from the monolith root:

```powershell
.\l0.ps1 check
```

(Or manually: `pnpm --dir web run lint`, `uvx ruff check scripts`, `pnpm --dir web run build`, `python scripts/verify_monolith.py`, `python scripts/verify_web.py`.)

Lefthook automatically enforces `biome`, `ruff`, and `verify_monolith.py` on `pre-commit`, and `pnpm --dir web run build && python scripts/verify_web.py` on `pre-push`. All checks must pass with exit code `0`.
