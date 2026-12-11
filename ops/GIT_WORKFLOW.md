# L⁰ Labs — Git Monolith & Separation Workflow

> Track the entire company cleanly in one repository today; split out any product, website, or lab instrument with zero friction tomorrow.

---

## 00 / Repository Philosophy

While L⁰ Labs is solo-led, a **single company monolith** beats 8 scattered half-maintained repos:
- One history of company evolution (brand, tokens, offers, ADRs, website, tools).
- Atomic cross-cutting commits (e.g., update a color in `DESIGN.md` → sync `tokens/tokens.css` → update `web/` in one commit).
- Clean directory isolation so any subsystem can graduate into its own repository whenever needed.

---

## 01 / Branching, Hooks & Commit Rules

- **`main`:** Always verified, clean, and deployable. Run `.\l0.ps1 check` (or `just check`) before shipping significant changes.
- **Automated Local Git Hooks (`lefthook.yml`):**
  - `pre-commit` (parallel, ~500ms): runs `Biome` (`pnpm --dir web run lint`), `Ruff` (`uvx ruff check scripts`), and `python scripts/verify_monolith.py`.
  - `pre-push`: runs `pnpm --dir web run build && python scripts/verify_web.py`.
  - Re-sync hooks on a fresh clone with `.\l0.ps1 hooks` (`pnpm --dir web exec lefthook install`).
- **Automated CI Gate (`.github/workflows/verify.yml`):** Runs `pnpm install --frozen-lockfile`, `Biome`, `Ruff`, `astro check && astro build`, `verify_monolith.py`, and `verify_web.py` on every push and pull request targeting `main`.
- **Feature Branches:** Use short-lived branches for significant work:
  - `brand/<slug>` — identity, SVGs, messaging changes
  - `web/<slug>` — Astro site builds, pages, components
  - `lab/<slug>` — new WASM/browser instruments
  - `ops/<slug>` — offers, templates, scripts, ADRs
- **Conventional Commits (Mandatory):**
  ```text
  feat(web): integrate serahgold.in live proof into field log
  fix(tokens): raise chalk oxide contrast to WCAG AA 5.2:1
  docs(ops): add ADR-0005 pnpm and solo dev automation workflow
  chore(capacity): update open project slots to 2 of 5
  ```

---

## 02 / Confidentiality Guardrail

- **Private client briefs** generated into `ops/briefs/` are **gitignored by default** (only `ops/briefs/.gitkeep` is tracked).
- **Never commit** client credentials, `.env` files, personal phone lists, or unredacted security audit findings into the monolith. Store client-specific deliverables either in local encrypted storage or per-client private repositories.

---

## 03 / How to Separate a Subsystem Into Its Own Repo Later

Because `web/` and `lab/` are self-contained top-level directories, you can extract any folder with its complete Git history in two commands using `git subtree split`:

### Example: Extracting `web/` into `level0labs-web`
```powershell
# 1. Create a clean branch containing ONLY the history of web/
git subtree split --prefix=web -b split-web

# 2. Push that branch to a new standalone repository
git push https://github.com/<your-org>/level0labs-web.git split-web:main

# 3. Clean up the temporary local split branch
git branch -D split-web
```

The exact same pattern works for `lab/`, `tokens/`, or individual tools (`lab/qr-generator`).
