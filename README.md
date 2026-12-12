# L⁰ labs

> **zero layers. pure signal.**  
> *diagnose the core. engineer the system. verify the proof.*  
> **quiet systems. undeniable proof.**

**L⁰ labs** (`level0 labs`) is an independent, solo-principal software, systems, and applied research lab founded by **sahl** in **thrissur, kerala** — working directly with businesses across india, remote teams worldwide, and agencies needing reliable engineering execution.

Most organizations get trapped between two broken defaults: noisy marketing agencies that wrap generic templates and outsource implementation, and bloated consultancies that spend weeks producing static slide decks nobody builds. **L⁰ labs works from level 0** — the principal who diagnoses the bottleneck on day one is the exact engineer who architects, builds, hardens, and verifies the system in production.

---

## why L⁰ labs is built differently

- **signed architecture:** no account managers, no junior handoffs, no theatrical scale. every engagement, technical brief (`brief // L⁰-xxx`), and closing verification ledger is signed personally by `sahl`.
- **honest dual engine (services + original r&d):** commercial client builds (`00 / L⁰ engineering`) stay sharp because they sit alongside original product research (`01 / L⁰ research`) in local-first AI, on-device security, CAD automation, and offline industrial systems.
- **100% client ownership:** every client receives full control of repositories, domains, cloud accounts, and deployment pipelines alongside repeatable before-and-after verification checks — zero vendor lock-in.
- **zero-bloat engineering by default:** static edge architectures (`level0labs.dev` ships with 0 cookies, 0 third-party trackers, and 100/100/100/100/100 Lighthouse scores), strict WCAG 2.2 AA dual-polarity contrast, and machine-readable agent endpoints (`llms.txt`, `Accept: text/markdown`, WebMCP).
- **capped capacity:** concurrent builds are strictly capped at `5` active project slots (`48h` direct reply SLA) so engineering quality never degrades into volume work.

---

## 00 / zero-indexed divisions

| index | division | status | scope |
| :--- | :--- | :--- | :--- |
| `00` | **L⁰ engineering** | `active` | **web & commerce** (landing pages, sites, shopify & custom stores), **software & automation** (web, mobile, desktop apps, cad plugins, ai workflows), **systems & infrastructure** (`l0sys.tech`, cloud, servers, networking), **iot & field systems**, and quiet fixed-scope **agency offload**. |
| `01` | **L⁰ research** | `active` | applied ai, browser-native webassembly/opfs tools, offline voice & llm microservices, on-device security prototypes, and original software ip. |
| `02` | **L⁰ cybersecurity** | `upcoming division` | scheduled for activation in a later phase (`/security`). |
| `03` | **L⁰ intelligence** | `upcoming division` | scheduled for activation in a later phase (`/intelligence`). |

---

## 01 / field log — documented proof

Every project in our [field log](https://level0labs.dev/field-log) carries an honest lifecycle status rather than marketing labels:

- **`L⁰-002` · serah gold** (`client build` · `deployed`) — live bullion & pledged-gold commerce platform solving mobile price ambiguity via instant english/malayalam rate estimators and structured whatsapp quote locks → [serahgold.in](https://serahgold.in/)
- **`L⁰-003` · sketch2cad (s2c)** (`lab product` · `prototype`) — dual-targeted c# `.net 8 / net48` autocad plugin + python rule engine converting closed site boundary polylines into native editable cad floor plans → [github.com/mohdsahlpa/s2c](https://github.com/mohdsahlpa/s2c)
- **`L⁰-005` · phishy** (`lab product` · `prototype`) — native kotlin android `vpnservice` phishing & adware filter inspecting traffic 100% on-device with zero remote proxy servers → [github.com/mohdsahlpa/phishy](https://github.com/mohdsahlpa/phishy)
- **`L⁰-004` · local-vox** (`lab product` · `internal r&d`) — self-hosted 4-service docker/redis/fastapi voice-ai pipeline running local ollama, whisper, and piper tts with zero per-minute cloud fees → [github.com/mohdsahlpa/voice-agent](https://github.com/mohdsahlpa/voice-agent)
- **`L⁰-001` · steel forging qr traceability** (`lab product` · `field prototype`) — offline-first sqlite shop-floor app with `56dp` gloved targets and crockford base32 labels printed direct to 2×2 thermal hardware.

---

## 02 / engagement discipline & direct contact

All work is scoped into three fixed containers (details in [offers & scope](ops/OFFERS_AND_SCOPE.md)):

1. **`L⁰ / diagnostic` (`3–5 days · fixed fee`):** measured teardown, system blueprint, and archival chalk dossier before committing to implementation.
2. **`L⁰ / build` (`5 days – 4 weeks · fixed scope`):** end-to-end delivery shipped directly by the principal and closed with a signed verification ledger.
3. **`L⁰ / retainer` (`monthly · max 2–3 clients`):** ongoing principal engineering, store/site updates, workflow automation, and infrastructure upkeep.

- **web:** [level0labs.dev](https://level0labs.dev) (agent-ready via `Accept: text/markdown` and `/llms.txt`)
- **infrastructure & lab domain:** `l0sys.tech`
- **direct email:** `sahl@level0labs.dev`
- **whatsapp:** `+91 9562684814`
- **github / linkedin:** [github.com/mohdsahlpa](https://github.com/mohdsahlpa) · [linkedin.com/in/mohdsahl](https://www.linkedin.com/in/mohdsahl/)

---

## 03 / monolith architecture & commands

This repository is structured as a unified **company monolith** where every subsystem can be extracted independently via `git subtree split`:

```text
level0labs/
├── AGENTS.md                 # Binding principal/agent engineering & brand contract
├── DESIGN.md                 # Dual-surface design specification (Void Graphite × Archival Chalk)
├── brand/                    # Identity bible, voice calibration, optical L⁰ SVGs & specimen
├── tokens/                   # Canonical CSS & W3C JSON tokens
├── ops/                      # Solo OS, fixed offers, live CAPACITY.json, ADRs & private briefs
├── templates/                # Print-ready Archival Chalk client briefs & verification ledgers
├── web/                      # Astro 5 + Tailwind v4 + pnpm 12 edge site & /api/brief
├── lab/                      # Browser-local WASM / engineering instruments
├── scripts/                  # QA gates (verify_monolith.py, verify_web.py), brief/slot/OG CLIs
└── l0.ps1 / justfile         # Unified task runners (+ Lefthook hooks & GitHub Actions CI)
```

```powershell
.\l0.ps1 dev                 # Astro dev server on http://localhost:4321
.\l0.ps1 check               # Biome + Ruff + astro check/build + verify_monolith + verify_web
.\l0.ps1 edge                # Build + local Cloudflare Pages runtime (tests /api/brief & _headers)
.\l0.ps1 format              # Auto-format TS/JSON (Biome) & Python (Ruff)
.\l0.ps1 slots --open 2      # Update ops/CAPACITY.json slots, quarter, or SLA cleanly
.\l0.ps1 og                  # Regenerate sculpted 1200x630 OG PNG & icons via uv
.\l0.ps1 brief --client "acme forgings" --discipline 00 --scope "order workflow" --tier "L⁰ / build"
```

Open `brand/assets/brand-sheet.html` in a browser to inspect the visual specimen, or read [web/SITE_ARCHITECTURE.md](web/SITE_ARCHITECTURE.md) for the technical runtime specification.
