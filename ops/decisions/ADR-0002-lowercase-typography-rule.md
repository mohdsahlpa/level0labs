# ADR-0002: Strict Lowercase Brand Typography (L-Mark Exclusive Uppercase)

- **Status:** Accepted
- **Date:** 2026-12-09
- **Decider:** sahl (principal & founder, L⁰ labs)

---

## Context

Nearly every modern engineering, cybersecurity, and industrial design agency relies heavily on `ALL-CAPS TRACKED MONOSPACE` headers, eyebrows, badges, and CTAs. This creates visual uniformity and competes with the primary geometric `L⁰` mark.

## Decision

1. **Reserve Uppercase Exclusively for the `L` Mark:** Only the `L` in `L⁰` (`L⁰`, `L⁰ labs`, `L⁰-001`) uses an uppercase glyph across all brand surfaces.
2. **Enforce Lowercase Everywhere Else:** All wordmarks (`level0 labs`), mottos (`zero layers. pure signal.`), navigation, headings, buttons (`initiate a briefing`), badges (`[deployed]`), dossier titles (`brief // L⁰-001`), and UI copy stay lowercase.
3. **Ban CSS Uppercase Transforms:** Remove `text-transform: uppercase` and Tailwind `uppercase` utilities across `web/`, `brand/`, and `templates/`, enforced by `scripts/verify_web.py`.
4. **Preserve Protocol Syntax:** Machine-parsed protocol tokens (HTTP header names, Schema.org `@type` identifiers such as `ProfessionalService` / `FAQPage`) keep spec-required casing while user-visible brand strings remain lowercase.

## Consequences

- **Positive:** Creates an unmistakable quiet, subterranean visual signature; elevates the monumental uppercase `L` in `L⁰` as the sole vertical anchor; eliminates generic AI-template eyebrow clichés.
- **Watch Item:** Monitor readability in long-form B2B proposals for traditional manufacturing MDs; if scanning fatigue ever appears in multi-page print prose, optionally allow sentence-case inside long client paragraphs while keeping 100% of brand chrome, wordmarks, headings, badges, and UI lowercase.
