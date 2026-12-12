---
id: "L⁰-001"
title: "offline-first steel forging qr traceability"
discipline: "00 / L⁰ engineering" # 00 / L⁰ engineering | 01 / L⁰ research | 02 / L⁰ cybersecurity | 03 / L⁰ intelligence
status: "field prototype" # allowed: deployed | field prototype | prototype | internal r&d
date: "2026-12-09"
client_attribution: "industrial forging floor pilot"
stack:
  - flutter
  - sqlite
  - crockford base32 qr
  - thermal print (tsc / zebra)
verification_method: "field barcode scan reliability & offline sqlite persistence test on shop-floor hardware"
---

## 00 // problem & physical constraints
describe the real operational bottleneck: plain english first, technical reality right beneath it.

## 01 // level 0 architecture
explain the structural decisions made (why offline-first, why crockford base32, why 56dp gloved-hand touch targets).

## 02 // honest status & verified evidence
- **current maturity:** `[field prototype]`
- **what was verified:** list exact tested outcomes.
- **what remains unvalidated / out of scope:** state honestly what has not yet been tested in full production.
