---
version: "3.0"
name: L⁰ labs industrial monolith
description: dual-surface visual design system for L⁰ labs — void graphite outer digital presence paired with archival chalk technical dossiers, forged oxide signals, instrument sans + ibm plex mono typography, and strict lowercase casing (uppercase reserved solely for the L mark).
colors:
  surface-void: "#0E1012"
  surface-graphite: "#17191C"
  surface-elevated: "#1F2227"
  surface-chalk: "#EFECE4"
  surface-paper: "#F7F5EF"
  ink-on-dark: "#EFECE4"
  ink-on-dark-muted: "#969A94"
  ink-on-light: "#111315"
  ink-on-light-muted: "#525651"
  accent-oxide: "#D06B4D"
  accent-oxide-hover: "#DE7E60"
  accent-oxide-light: "#A8482B"
  border-dark: "#2A2E35"
  border-dark-strong: "#3E434C"
  border-light: "#D8D4C9"
  border-light-strong: "#B9B4A7"
  status-deployed-dark: "#52B088"
  status-deployed-light: "#236348"
  status-prototype-dark: "#D8A14F"
  status-prototype-light: "#85540F"
  status-rd-dark: "#8CA6C2"
  status-rd-light: "#365678"
  status-critical-dark: "#E26D6D"
  status-critical-light: "#A32A2A"
typography:
  display-hero:
    fontFamily: Instrument Sans
    fontSize: 64px
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Instrument Sans
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.025em
  headline-md:
    fontFamily: Instrument Sans
    fontSize: 28px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Instrument Sans
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Instrument Sans
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  body-md:
    fontFamily: Instrument Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  body-sm:
    fontFamily: Instrument Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0em
  mono-index:
    fontFamily: IBM Plex Mono
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.08em
    fontFeature: tnum
  mono-badge:
    fontFamily: IBM Plex Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.06em
    fontFeature: tnum
  mono-code:
    fontFamily: IBM Plex Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0em
    fontFeature: tnum
rounded:
  none: 0px
  xs: 2px
  sm: 4px
  md: 6px
spacing:
  2xs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  4xl: 96px
components:
  button-primary-dark:
    backgroundColor: "{colors.accent-oxide}"
    textColor: "{colors.ink-on-light}"
    typography: "{typography.mono-index}"
    rounded: "{rounded.xs}"
    padding: 14px
  button-primary-dark-hover:
    backgroundColor: "{colors.accent-oxide-hover}"
    textColor: "{colors.ink-on-light}"
    typography: "{typography.mono-index}"
    rounded: "{rounded.xs}"
    padding: 14px
  button-secondary-dark:
    backgroundColor: "{colors.surface-graphite}"
    textColor: "{colors.ink-on-dark}"
    typography: "{typography.mono-index}"
    rounded: "{rounded.xs}"
    padding: 14px
  button-primary-light:
    backgroundColor: "{colors.ink-on-light}"
    textColor: "{colors.surface-chalk}"
    typography: "{typography.mono-index}"
    rounded: "{rounded.xs}"
    padding: 14px
  dossier-card-dark:
    backgroundColor: "{colors.surface-graphite}"
    textColor: "{colors.ink-on-dark}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 24px
  dossier-sheet-light:
    backgroundColor: "{colors.surface-chalk}"
    textColor: "{colors.ink-on-light}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: 32px
  status-badge-deployed:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.status-deployed-dark}"
    typography: "{typography.mono-badge}"
    rounded: "{rounded.xs}"
    padding: 6px
  status-badge-prototype:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.status-prototype-dark}"
    typography: "{typography.mono-badge}"
    rounded: "{rounded.xs}"
    padding: 6px
  telemetry-strip:
    backgroundColor: "{colors.surface-void}"
    textColor: "{colors.ink-on-dark-muted}"
    typography: "{typography.mono-badge}"
    rounded: "{rounded.none}"
    padding: 12px
---

# L⁰ labs — industrial monolith design specification

## Overview

**L⁰ labs** is an independent, solo-principal software and systems engineering lab operating under the **signed architecture** model (*zero layers. pure signal.*). Its aesthetic unites two physical references: a **dark, precision-machined instrument enclosure** (void graphite) for its digital presence, and **archival engineering dossiers** (archival chalk) for technical briefs, audits, and print artifacts.

The visual system is deliberately quiet, subterranean, and exact. It communicates technical mastery through restraint, hairline geometry, honest telemetry, and readable structure—never through neon cyber tropes, marketing bloat, or decorative gradients.

## Colors

### Dual-Surface Polarity
- **Void Graphite (`surface-void`, `#0E1012`):** Primary dark canvas for the website, hero monolith, and navigation. Never pure `#000000`.
- **Machined Graphite (`surface-graphite`, `#17191C`):** Secondary dark surface for dossier cards, lab instruments, and drawers.
- **Elevated Graphite (`surface-elevated`, `#1F2227`):** Subtle stepped surface for badges, code wells, and interactive hover states.
- **Archival Chalk (`surface-chalk`, `#EFECE4`):** Primary light surface for client proposals (`brief // L⁰-xxx`), verification ledgers, business card reverse, and reading-heavy documentation.
- **Spec Paper (`surface-paper`, `#F7F5EF`):** Clean card/table infill inside Archival Chalk documents.

### Ink & Accent Discipline
- **Ink on Dark (`ink-on-dark`, `#EFECE4`) & Muted Ash (`ink-on-dark-muted`, `#969A94`):** Tuned to pass WCAG 2.2 AA comfortably on both Void and Machined Graphite.
- **Ink on Light (`ink-on-light`, `#111315`) & Slate Ink (`ink-on-light-muted`, `#525651`):** Crisp archival contrast on Chalk and Paper.
- **Forged Oxide (`accent-oxide`, `#D06B4D`):** Heated-steel industrial orange-terracotta used exclusively on dark surfaces for primary CTAs (with dark `#111315` ink for high contrast), live capacity dots, and key callouts.
- **Deep Oxide (`accent-oxide-light`, `#A8482B`):** Darkened oxide variant specifically calibrated for WCAG AA text contrast on Archival Chalk documents.

### Semantic Maturity & Status Tokens
Status colors communicate lifecycle reality only—never decoration:
- **Deployed (`status-deployed-dark` / `status-deployed-light`):** Live production systems and verified outcomes.
- **Field Prototype (`status-prototype-dark` / `status-prototype-light`):** Working prototypes, active pilots, and pending verification.
- **Internal R&D (`status-rd-dark` / `status-rd-light`):** Experimental lab builds and research tools.
- **Critical (`status-critical-dark` / `status-critical-light`):** Security findings, destructive actions, and error states.

## Typography

Typography pairs crisp architectural sans-serif clarity with monospace instrument precision under a **strict lowercase casing rule**:
- **Strict Lowercase Rule (Signature Brand Mechanic):** Uppercase is reserved **exclusively** for the `L` in the `L⁰` mark (`L⁰`, `L⁰ labs`). Every wordmark, headline, nav item, button, badge, dossier index, and label stays lowercase. CSS `text-transform: uppercase` and Tailwind `uppercase` are banned across the brand system.
- **Display & UI (`Instrument Sans`):** Tight tracking (`-0.03em` on hero) for clean, authoritative lowercase headlines and body copy without developer-template clichés.
- **Telemetry & Indexing (`IBM Plex Mono`):** Always rendered with `font-variant-numeric: tabular-nums` (`tnum`) for zero-indexed headers (`00 / software & automation`), dossier IDs (`brief // L⁰-001`), status tags (`[deployed]`), coordinates, and payload readouts.

## Layout

- **Desktop Grid:** Edge-to-edge full-width monolithic canvas (`w-full`, `40px`–`48px` horizontal padding) built on 12-column (`6/6` and `5/7`) asymmetrical splits inside five clean vertical beats (`hero`, `disciplines`, `projects`, `direct to sahl + briefing`, `questions + colophon`).
- **Mobile Grid:** Full-width single-column stack with `20px` horizontal margins and generous vertical rhythm.
- **Zero-Indexed Sections:** Major divisions and coordinates begin at `00` (`00`–`03`) to reinforce the Level 0 identity structurally.
- **Spacing Rhythm:** Strict 4px/8px geometric progression (`4, 8, 12, 16, 24, 32, 48, 64, 96px`). Whitespace is treated as an intentional acoustic buffer that amplifies signal.

## Elevation & Depth

**Zero drop-shadow bloat.** Depth is established solely through:
1. **Tonal stepping** (`#0E1012` → `#17191C` → `#1F2227` on dark; `#EFECE4` → `#F7F5EF` on light).
2. **1px structural hairlines** (`border-dark` `#2A2E35` / `border-light` `#D8D4C9`) animated left-to-right on reveal (`[data-rule-draw]`).
3. **Sculpted Obsidian Surface:** Subtle diagonal curved facet with damped cursor sheen and `1.25px` beveled oxide rim in the hero and brand icons.

## Shapes

- **Precision Chamfer / Near-Sharp Geometry:** `0px` (hairline rules, full-bleed archival sheets), `2px` (utility badges, archival inputs), `4px` (`.btn-hardware`, `.link-draw`, `.nav-pill` controls, `favicon.svg`), and `6px` maximum (`.proof-plate`, `#briefing` container, `⌘k` palette, floating `ScrollChrome` utility dock).
- **Never use pill-shaped generic SaaS buttons (`9999px`)** except on the `13px` polarity orb toggle.

## Components

- **Primary Action (Dark):** `.btn-hardware` with Forged Oxide (`#D06B4D`) fill, deep Graphite (`#111315`) monospace lowercase label, `4px` radius, micro-grain overlay, one-shot hover sheen, minimum `44px` height, visible `2px` focus ring. One dominant primary action per viewport.
- **Secondary Action (`.link-draw`):** Contained hairline action buttons (`4px` radius, subtle `elevated` tint, directional arrow glide `→`, `↗`, `←`) with zero underlines.
- **Segmented Tabs & Filters (`.nav-pill`):** Bordered monospace tab/filter controls with feathered directional oxide bloom (`data-flow="left|right"`).
- **Rail Rows (`.rail-row`):** Flush `2px` left Forged Oxide rail + matte surface wash on hover, expanded FAQ questions (`aria-expanded="true"`), and selected engagement tiers (`aria-pressed="true"`).
- **Specular Proof Plate (`.proof-plate`):** `6px` dark graphite frame with pointer-tracked radial light sheen (`--px/--py`) and subtle `1.016×` media scale.
- **Scroll Chrome (`ScrollChrome` & `SubpageTopBar`):** `2px` fixed top scroll vernier + floating utility dock (`← L⁰`, polarity orb, `⌘k`, `↑`) paired on subpages with the canonical `BrandMark` + `level0 labs` lockup (no sticky header bar).

## Do's and Don'ts

- **Do** preserve the dark-digital / chalk-dossier duality so every touchpoint feels intentional.
- **Do** verify every new text/background pair against WCAG 2.2 AA (`>= 4.5:1` body, `>= 3.0:1` large text/UI) via `scripts/verify_monolith.py`.
- **Do** enforce strict lowercase across all brand typography, reserving uppercase solely for the `L` in `L⁰`.
- **Don't** apply `text-transform: uppercase` or write all-caps headers, badges, or buttons anywhere in the brand system.
- **Don't** place `#D06B4D` (Forged Oxide) as small body text on Archival Chalk (`#EFECE4`); always use `#A8482B` (Deep Oxide) on light surfaces.
- **Don't** use glowing neon borders, frosted glassmorphism blobs, purple/cyan AI gradients, sticky boxy nav bars, or stock photography of fake teams or hooded hackers.
- **Don't** bake taglines into the `L⁰` logo mark or let the superscript zero resemble a degree symbol (`L°`).
