# L⁰ Labs — Solo Principal Operating System

> Designed so **one engineer manages discovery, briefing, delivery, verification, and R&D alone** without operational chaos or burnout.

---

## 00 / The 5-Stage Solo Loop

```text
00 SIGNAL & DISCOVERY  →  01 BRIEFING & DIAGNOSTIC  →  02 FIXED-SCOPE BUILD  →  03 VERIFICATION HANDOFF  →  04 FIELD LOG PROOF
```

### Stage 00 — Signal & Discovery (Automated + Low Noise)
- **Outbound (Manufacturing & Regional B2B):** Run targeted batches via the `mfg-prospect-intel` skill (`Thrissur → Ernakulam → Palakkad → Kerala → Coimbatore → Chennai → Bengaluru`). Reach out only with **observable, verified facts**—never cold spam.
- **Inbound (High-Signal Mystique):** Publish **1 deep technical Field Note per month** (architecture teardown, industrial UX study, security baseline breakdown, or browser-local WASM tool release). Skip daily social media churn.

### Stage 01 — Briefing & Diagnostic (Filter Fast)
- Every qualified lead enters via one door: **`INITIATE A BRIEFING`** (short 4-field scoping form or direct WhatsApp escalation).
- Generate a numbered Archival Chalk proposal in under 15 minutes using:
  ```powershell
  python scripts/new_brief.py --client "Company Name" --discipline "00" --scope "Manufacturing Web & GBP System"
  ```
- Export `brief.html` to PDF (`Ctrl+P` → Save as PDF) and send as `BRIEF // L⁰-XXX`.
- **Rule:** Never write custom software or deep architectures for free during pre-sales. If discovery requires real technical investigation, sell **`L⁰ / DIAGNOSTIC`** first.

### Stage 02 — Fixed-Scope Build (Zero Scope Creep)
- Cap concurrent builds strictly via `ops/CAPACITY.json` (default max: **2 active builds**).
- Enforce written **In-Scope / Out-of-Scope** boundaries before writing line one of code.
- Default to **zero-ops architectures** (Astro + Cloudflare Pages for web; offline-first SQLite for field apps) so completed builds do not create 2 AM server maintenance debt.

### Stage 03 — Verification Handoff (Client-Owned Proof)
- Close every project by filling out `templates/verification-ledger.md` and exporting it alongside final credentials/repo access.
- Document: what changed, reproducible verification commands/checks, security headers/contrast/speed proofs, and maintenance boundaries.
- Hand over full ownership—no artificial vendor lock-in.

### Stage 04 — Field Log Compounding
- Extract an anonymized (or permissioned) technical summary using `templates/field-log-entry.md`.
- Add it to the public **Field Log** with its accurate status (`[DEPLOYED]`, `[FIELD PROTOTYPE]`, `[INTERNAL R&D]`).
- Every completed project automatically lowers acquisition friction for the next client.

---

## 01 / Weekly Solo Rhythm (Preventing Burnout)

| Block | Focus | Target Allocation |
| :--- | :--- | :--- |
| **Mon – Thu (Deep Core)** | Active client `L⁰ / BUILD` & `L⁰ / DIAGNOSTIC` execution | ~70% |
| **Friday AM (Pipeline & Ops)** | Run 1 `mfg-prospect-intel` outreach wave, send `BRIEF // L⁰-XXX` dossiers, update `ops/CAPACITY.json`, commit monolith changes | ~15% |
| **Friday PM / Weekend Lab** | `03 / APPLIED LAB` R&D, `/lab` WASM instruments, or monthly Field Note | ~15% |
