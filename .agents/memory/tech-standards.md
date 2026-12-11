---
type: project
created: 2026-12-09
updated: 2026-12-11
---

# Technical & Git Monolith Standards

## Web & Client Delivery Stack
- **Primary Web Stack:** Astro 5 (`ClientRouter` View Transitions) + Tailwind CSS v4 (importing `tokens/tokens.css`) + self-hosted `@fontsource` fonts + `pnpm` + Cloudflare Pages + Pages Functions (`/api/brief`).
- **Built Routes:** `/` (unboxed monolithic flow), `/field-log` (5-dossier filterable archive across client builds & lab products), `/security` (`02 L⁰ cybersecurity` upcoming notice), `/intelligence` (`03 L⁰ intelligence` upcoming notice), plus custom `/404`.
- **Zero-Ops Rule:** static-edge delivery with zero cookies and zero third-party trackers.
- **Signature Mechanics:** Full-bleed Liquid Titanium Filaments (25-node spring physics), Radial Liquid Polarity Wash (`Void Graphite ⇄ Archival Chalk`, `Shift+P`), compact anodized matte pills & buttons, vintage-machine capacity bar flicker, damped hero reticle, specular proof plates, `⌘k` / `/` command palette, Archival Chalk `brief // L⁰-000` modal, and animated mobile curtain drawer.

## Monolith & Version Control Rules
- **Repository Model:** single git monolith (`brand/`, `tokens/`, `ops/`, `templates/`, `web/`, `lab/`, `scripts/`) ready for future `git subtree split`.
- **Package Manager:** `pnpm` (`web/pnpm-lock.yaml`, `packageManager` pinned in `web/package.json`).
- **Commit Convention:** Conventional Commits (`feat(web): ...`, `refactor(clean-code): ...`, `docs(ops): ...`).
- **Confidentiality Rule:** `ops/briefs/*` is gitignored (except `.gitkeep`).
- **Automated Verification:** run `pnpm --dir web build`, `python scripts/verify_monolith.py`, and `python scripts/verify_web.py` before committing.
