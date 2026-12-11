# ADR-0004: Four Canonical Divisions, Services + Products Model, Raised-Exponent Mark & Edge Briefing Intake

- **Status:** Accepted
- **Date:** 2026-12-11
- **Principal:** sahl · L⁰ labs

## Context
As L⁰ labs evolved from initial scaffolding into production launch readiness, four strategic refinements converged:
1. L⁰ labs is not purely a services agency; it operates both **client engineering services** and **original lab products/IP** under the 4 divisions defined in `Branding.pdf`.
2. Premature public tools on `/lab` and detailed service tracks on `/security` created premature commitments before those divisions are formally activated.
3. The initial `L⁰` mark aligned `0` flush with `L`'s capline (`y = 18 / 18`) instead of lifting it as a true mathematical exponent.
4. Relying solely on `mailto:` in `#briefing` risks silently dropping inquiries from desktop users without configured OS mail clients.

## Decision
1. **Four Zero-Indexed Divisions:**
   - `00 L⁰ engineering` (`active`): client websites, online stores, custom software, automations, offline industrial apps, agency offload.
   - `01 L⁰ research` (`active`): applied AI, local-first WASM/ONNX engines, original lab products & prototypes.
   - `02 L⁰ cybersecurity` (`upcoming division` at `/security`, minimal notice only).
   - `03 L⁰ intelligence` (`upcoming division` at `/intelligence`, minimal notice only).
   - Retire `/lab` from public routes while preserving `lab/` in the monolith for future release.
2. **Services + Products Presentation:** Split Selected Proof on `/` and filters on `/field-log` cleanly between `client builds` and `lab products & prototypes`, leading hero copy with custom software, security engineering, websites & online stores, and original lab products.
3. **Raised-Exponent `L⁰` Vector Standard:** Lift `0` `34.2%` above `L`'s capline (`y = 15..53` vs `L` `y = 28..108`) with a `4px` subtle horizontal kiss over `L`'s foot tip (`8.5px` stroke, centered at `60.0`), synchronized across all SVGs, `og-image.png`, `apple-touch-icon.png`, `favicon-32x32.png`, and `favicon.ico`.
4. **Liquid Craft & Edge Intake:** Replace boxy overlays with 17-node spring-physics Liquid Titanium Filaments, View Transitions radial `Void Graphite ⇄ Archival Chalk` polarity wash, liquid-damped CSS grid accordions, a custom `/404` page, verified `sameAs` entity links (`github.com/mohdsahlpa`, `linkedin.com/in/mohdsahl`), WhatsApp (`+91 9562684814`), and a Cloudflare Pages Function at `web/functions/api/brief.ts` with pre-filled WhatsApp/`mailto:` fallback.

## Consequences
- Every active route (`/`, `/field-log`, `/security`, `/intelligence`) and `/404` matches the true operating state of a solo-principal Services + Products lab with zero over-promising.
- Leads convert reliably via `/api/brief` (once `RESEND_API_KEY` is added in Cloudflare Pages) and never fail silently even before email API keys are provisioned.
