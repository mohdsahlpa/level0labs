# L⁰ Labs — Website Architecture Blueprint (`web/`)

> Separable Astro + Tailwind CSS v4 + Cloudflare Pages specification for `level0labs.com`.
> Designed to prove engineering mastery **before a visitor reads a single sales sentence**.

---

## 00 / Technical & Privacy Mandate

- **Framework:** Astro (static-first, zero JS shipped unless an island explicitly needs it).
- **Styling:** Tailwind CSS v4 mapped 1:1 to `../tokens/tokens.css`.
- **Icons:** Lucide (1.5px stroke, strictly functional).
- **Hosting:** Cloudflare Pages with strict security `_headers` (`CSP`, `HSTS`, `X-Content-Type-Options`, `Referrer-Policy`).
- **Zero-Tracker Rule:** **0 cookies, 0 third-party ad/analytics scripts**, sub-50KB initial payload on `/`.

---

## 01 / Route Architecture (Zero-Indexed)

| Route | Nav Label | Purpose |
| :--- | :--- | :--- |
| `/` | `00 / INDEX` | Dark monolith hero (*"Zero layers. Pure signal."*), live telemetry strip from `ops/CAPACITY.json`, 4 zero-indexed disciplines, 3 real Field Log entries, single primary CTA (`INITIATE A BRIEFING`). |
| `/field-log` | `01 / FIELD LOG` | Filterable archive of real builds & prototypes (`L⁰-001` Industrial Forging QR Traceability, `L⁰-002` Bullion Conversion Architecture, `L⁰-003` AutoCAD AI Plugin, `L⁰-004` Local-First WASM & Voice Engines). |
| `/services` | `02 / CAPABILITIES` | Plain-English breakdown of `L⁰ / DIAGNOSTIC`, `L⁰ / BUILD`, and `L⁰ / RETAINER` with explicit In-Scope / Out-of-Scope tables and a sample Archival Chalk `BRIEF // L⁰-000` preview. |
| `/lab` | `03 / LAB` | Working, zero-login browser-local utilities (Industrial Crockford QR Generator, Website Header/Baseline Inspector) demonstrating real engineering depth. |
| `/about` | `04 / PRINCIPAL` | **Signed Architecture** disclosure: who runs L⁰ Labs (**Sahl — Principal & Founder**), why one-principal zero-layer execution beats bloated agencies, and what L⁰ Labs refuses to do. |
| `/briefing` | `INITIATE BRIEFING` | Stark 4-field technical intake + honest live capacity readout + direct WhatsApp/call escalation for fast SMB inquiries. |

---

## 02 / Signature Interactive Mechanic: `[ INSPECT L⁰ ]`

A tiny 2KB vanilla JS island bound to a top-right telemetry button `[ INSPECT L⁰ ]`:
1. Toggles a structural CSS blueprint grid overlay (`.l0-xray`) revealing the 12-column container and component boundaries.
2. Opens a compact bottom-right readout displaying **real, non-faked browser telemetry**:
   - Transfer size (`performance.getEntriesByType('navigation')[0].transferSize`)
   - DOM interactive time (`ms`)
   - Active cookies (`document.cookie.length === 0 → 0 COOKIES`)
   - Third-party tracker count (`0 TRACKERS`)

---

## 03 / Build-Time Honesty Schema (Astro Content Collections)

When scaffolding `web/src/content/config.ts`, enforce strict Zod validation so unverified or improperly badged claims **fail the build**:

```ts
import { defineCollection, z } from 'astro:content';

const fieldLog = defineCollection({
  type: 'content',
  schema: z.object({
    id: z.string().regex(/^L0-\d{3}$/),
    title: z.string().min(5),
    discipline: z.enum([
      '00 / DIGITAL INFRASTRUCTURE',
      '01 / SECURITY',
      '02 / INDUSTRIAL SYSTEMS',
      '03 / APPLIED LAB',
    ]),
    status: z.enum(['DEPLOYED', 'FIELD PROTOTYPE', 'PROTOTYPE', 'INTERNAL R&D']),
    date: z.string(),
    client_attribution: z.string(),
    stack: z.array(z.string()).min(1),
    verification_method: z.string().min(10),
  }),
});

export const collections = { 'field-log': fieldLog };
```

---

## 04 / Launch Field Log Seed (Day-1 Real Proof)

| ID | Title | Discipline | Honest Status |
| :--- | :--- | :--- | :--- |
| `L0-001` | Offline-First Steel Forging QR Traceability & Thermal Print | `02 / INDUSTRIAL SYSTEMS` | `[FIELD PROTOTYPE]` |
| `L0-002` | Live Bullion Rate & Bilingual Conversion Architecture | `00 / DIGITAL INFRASTRUCTURE` | `[DEPLOYED]` |
| `L0-003` | Generative Floor-Plan AutoCAD `.NET` Plugin | `02 / INDUSTRIAL SYSTEMS` | `[PROTOTYPE]` |
| `L0-004` | Browser-Native WASM Data & Local ONNX Voice Engines | `03 / APPLIED LAB` | `[INTERNAL R&D]` |
