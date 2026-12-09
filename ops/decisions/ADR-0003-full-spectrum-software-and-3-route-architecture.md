# ADR-0003: Full-Spectrum Software Positioning, Unboxed 3-Route Web Architecture & Clean Font Stack

- **Status:** Accepted *(supersedes discipline taxonomy and `Instrument Serif` note in ADR-0001)*
- **Date:** 2026-12-09
- **Decider:** sahl (principal & founder, L⁰ labs)

---

## Context

Initial v3.0–v3.1 builds leaned too heavily toward "website & GBP agency" copy, wrapped sections in repetitive bordered card containers, and retained unused `Instrument Serif` font tokens. Primary visitors arrive via shared profile links (founders, agencies, industrial buyers) and organic/AI search and need immediate clarity that L⁰ labs builds any serious software or automation quickly via AI-assisted workflows.

## Decision

1. **Canonical Zero-Indexed Disciplines (All `active`):**
   - `00 / software & automation`
   - `01 / industrial & field systems`
   - `02 / security & hardening`
   - `03 / digital platforms & lab`
2. **Unboxed 3-Route Astro Architecture (`/` + `/field-log` + `/lab`):**
   - Keep `/` to 5 calm, unboxed beats (`VISUAL_DENSITY: 2`) with Astro `<ClientRouter />` View Transitions to `/field-log` and `/lab`.
   - Use a scroll-aware indexed desktop header and a full-viewport animated obsidian mobile curtain drawer.
3. **Retire `Instrument Serif`:**
   - Standardize exclusively on self-hosted `Instrument Sans` + `IBM Plex Mono` (`tnum`) under ADR-0002 strict lowercase rules.

## Consequences

- **Positive:** Eliminates boxy visual fatigue, aligns web/CLI/brand docs under one taxonomy, strengthens multi-route SEO/AEO/GEO (`CollectionPage`, `WebApplication`, `BreadcrumbList`), and keeps client runtime modular and lightweight.
