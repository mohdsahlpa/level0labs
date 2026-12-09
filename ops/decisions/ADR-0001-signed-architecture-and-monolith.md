# ADR-0001: Signed Architecture Brand Archetype & Monolith Repository Structure

- **Status:** Accepted
- **Date:** 2026-12-09
- **Decider:** Sahl (Principal & Founder, L⁰ Labs)

---

## Context

L⁰ Labs operates as a **solo-principal engineering agency** across two parallel realities:
1. Deep technical range (SS7/infrastructure security, offline-first industrial Flutter/SQLite systems, thermal QR printing, CAD AI plugins, browser-native WASM & local AI).
2. Practical regional & B2B commercial revenue (manufacturing websites, GBP setup, high-conversion retail interfaces in Kerala/South India and remotely).

Previous branding iterations created two tensions:
- **v1.0 (`Branding.pdf`)** had strong industrial bones (`L⁰`, Graphite/Chalk/Oxide), but sounded committee-written and assumed a multi-person agency structure ("our team", 4 separate departments).
- **v2.0 (Swiss Metrology)** leaned cool/corporate blue, losing the subterranean, mysterious industrial warmth that matches the founder's actual persona.

## Decision

1. **Adopt the "Signed Architecture" Archetype:**
   - Public surfaces present a calm, mysterious, dark-monolith engineering lab (`L⁰ Labs`) with zero personal hype or fake team claims.
   - High-trust touchpoints (`/about`, `BRIEF // L⁰-XXX` proposals, Verification Ledgers, business cards, WhatsApp/calls) are signed directly by **Sahl — Principal & Founder, L⁰ Labs**.
2. **Lock Dual-Surface Industrial Monolith Visual Identity (v3.0):**
   - Outer digital presence: **Void Graphite (`#0E1012`) + Machined Graphite (`#17191C`) + Forged Oxide (`#D06B4D`)**.
   - Inner client documents/print: **Archival Chalk (`#EFECE4`) + Graphite Ink (`#111315`) + Deep Oxide (`#A8482B`)** calibrated for WCAG 2.2 AA contrast.
   - Typography: `Instrument Sans` + restrained italic `Instrument Serif` + `IBM Plex Mono` (`tnum`).
3. **Adopt Zero-Indexed Disciplines (`00`–`03`):**
   - Explicitly anchor commercial web infrastructure at `00 / DIGITAL INFRASTRUCTURE` alongside `01 / SECURITY`, `02 / INDUSTRIAL SYSTEMS`, and `03 / APPLIED LAB` so immediate revenue aligns cleanly with long-term deep-tech positioning.
4. **Track Company Assets in a Single Separable Git Monolith:**
   - Keep `brand/`, `tokens/`, `ops/`, `templates/`, `web/`, `lab/`, and `scripts/` cleanly separated at top-level directories for future `git subtree split` extraction, while gitignoring private client dossiers under `ops/briefs/`.

## Consequences

- **Positive:** Single source of truth for brand, tokens, capacity, and proposals; zero fake-agency friction; fast solo execution; effortless future repo extraction.
- **Trade-off:** Requires discipline to keep `ops/CAPACITY.json` honest and maintain strict separation between public monolith assets and private client data.
