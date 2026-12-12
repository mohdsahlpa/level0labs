# Memory Index — L⁰ labs monolith

## User
- [user] Solo principal & founder (sahl), Thrissur/Kerala base serving India & global remote B2B/agencies → brand-identity.md
- [user] Full-spectrum engineering: custom software, AI-assisted automation, security engineering, offline industrial Android/QR, AutoCAD .NET, WASM, local voice AI → brand-identity.md
- [user] Anti-hype, evidence-first, deterministic engineering taste; rejects boxy templates, underlines, marketing fluff, and AI slop → brand-identity.md

## Project
- [project] Brand archetype: signed architecture (monolithic L⁰ labs front door + personally signed by sahl) → brand-identity.md
- [project] Primary motto: "zero layers. pure signal." | Cadence: "diagnose the core. engineer the system. verify the proof." → brand-identity.md
- [project] Visual system: sculpted obsidian monolith (void graphite #0E1012 + forged oxide #D06B4D) x archival chalk (#EFECE4) dossiers → brand-identity.md
- [project] Strict lowercase casing rule (ADR-0002): uppercase reserved ONLY for the L in L⁰; zero CSS uppercase anywhere → brand-identity.md
- [project] Four zero-indexed divisions: 00 L⁰ engineering (active), 01 L⁰ research (active), 02 L⁰ cybersecurity (upcoming), 03 L⁰ intelligence (upcoming) → solo-operations.md
- [project] Dual Services + Products model: client builds (serahgold.in + upcoming landing pages/stores/software) + open-source lab products (s2c, phishy, local-vox, forging QR) → solo-operations.md
- [project] Web architecture: 4 static Astro 5 + Tailwind v4 + pnpm 12 routes (/, /field-log, /security, /intelligence) + /404 + .md negotiation + /api/brief, Lighthouse 100/100/100/100/100, zero trackers → tech-standards.md
- [project] Git & Dev Automation (ADR-0005): single company monolith, l0.ps1 / justfile task runners, Biome + Ruff/uv, Lefthook pre-commit/pre-push hooks, Wrangler Pages, GitHub Actions verify.yml → tech-standards.md

## Reference
- [reference] Live client capacity (5 slots max, 48h SLA) managed via `.\l0.ps1 slots` (`ops/CAPACITY.json`) → solo-operations.md
- [reference] Unified QA verification gate: `.\l0.ps1 check` (Biome + Ruff + pnpm build + verify_monolith.py + verify_web.py) → tech-standards.md
- [reference] Proposal generator CLI: `.\l0.ps1 brief` (`scripts/new_brief.py`) → solo-operations.md
