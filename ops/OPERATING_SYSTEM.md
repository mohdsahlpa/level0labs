# L⁰ Labs — Solo Principal Operating System

> Designed so **one engineer manages discovery, briefing, delivery, verification, and R&D alone** without operational chaos or burnout.

---

## 00 / The 5-Stage Solo Loop

```text
00 SIGNAL & DISCOVERY  →  01 BRIEFING & DIAGNOSTIC  →  02 FIXED-SCOPE BUILD  →  03 VERIFICATION HANDOFF  →  04 FIELD LOG PROOF
```

### Stage 00 — Signal & Discovery (Automated + Low Noise)
- **Outbound (Track A & Track B — Local & Global):** Run targeted batches via the `l0-track-a` (industrial & manufacturing B2B) and `l0-track-b` (design & marketing studio offload) skills in `.agents/skills/`, backed by deterministic HTTP/TLS/DOM probing (`scripts/intel/probe_site.py`) and remote Firecrawl Cloud extraction (`scripts/intel/firecrawl_client.py` with `FIRECRAWL_API_KEY` in gitignored `.env`, falling back automatically to stdlib HTML extraction and `browser` inspection). Reach out only with **observable, verified facts**—never cold spam.
- **Inbound (High-Signal Mystique):** Publish **1 deep technical Field Note per month** (architecture teardown, industrial UX study, security baseline breakdown, or browser-local WASM tool release). Skip daily social media churn.

### Stage 01 — Briefing & Diagnostic (Filter Fast)
- Every qualified lead enters via one door: **`initiate a briefing`** (`https://level0labs.dev/#briefing` with optional tier pre-selection, clickable scope chips, direct `/api/brief` delivery, WhatsApp `+91 9562684814`, or `sahl@level0labs.dev` with one-click copy).
- **Principal SLA:** Direct reply from `sahl` within **48 hours** (managed via `ops/CAPACITY.json`).
- Generate a numbered Archival Chalk proposal in under 15 minutes using:
  ```powershell
  .\l0.ps1 brief --client "acme forgings" --discipline 00 --scope "custom order automation system"
  ```
- Export `brief.html` to PDF (`Ctrl+P` → Save as PDF) and send as `brief // L⁰-xxx`.
- **Rule:** Never build custom software for free during pre-sales. If discovery requires real technical investigation, sell **`L⁰ / diagnostic`** first.

### Stage 02 — Fixed-Scope Build (Zero Scope Creep)
- Cap concurrent projects strictly via `ops/CAPACITY.json` (max: **5 active project slots**, tracked live on the site and updated via `.\l0.ps1 slots --open N`).
- Enforce written **In-Scope / Out-of-Scope** boundaries before writing line one of code.
- Default to **zero-ops architectures** (Astro + `pnpm` + Cloudflare Pages for web; offline-first SQLite for field apps) so completed builds do not create 2 AM server maintenance debt.

### Stage 03 — Verification Handoff (Client-Owned Proof)
- Close every project by filling out `templates/verification-ledger.md` and exporting it alongside final credentials/repo access.
- Document: what changed, reproducible verification commands/checks, security headers/contrast/speed proofs, and maintenance boundaries.
- Hand over full ownership—no artificial vendor lock-in.

### Stage 04 — Field Log Compounding
- Extract an anonymized (or permissioned) technical summary using `templates/field-log-entry.md`.
- Add it to the public **Field Log** (`web/src/data/site.ts`, plus `web/public/llms.txt` and `llms-full.txt`) with its accurate lowercase lifecycle status (`deployed`, `field prototype`, `prototype`, `internal r&d`) and verifiable `liveUrl` / `repoUrl`.
- Every completed project automatically lowers acquisition friction for the next client.

---

## 01 / Weekly Solo Rhythm (Preventing Burnout)

| Block | Focus | Target Allocation |
| :--- | :--- | :--- |
| **Mon – Thu (Deep Core)** | Active client `L⁰ / build` & `L⁰ / diagnostic` execution | ~70% |
| **Friday AM (Pipeline & Ops)** | Run 1 `l0-track-a` or `l0-track-b` outreach wave, send `brief // L⁰-xxx` dossiers, update slots (`.\l0.ps1 slots --open N`), run `.\l0.ps1 check`, commit monolith changes | ~15% |
| **Friday PM / Weekend Lab** | `01 / L⁰ research` original product IP, local-first prototypes, or monthly Field Note | ~15% |
