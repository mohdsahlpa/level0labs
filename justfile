# L⁰ labs — unified monolith task runner (requires `just`: winget install Casey.Just)
set windows-shell := ["pwsh.exe", "-NoLogo", "-Command"]

default:
    @just --list

# Start Astro dev server on http://localhost:4321
dev:
    pnpm --dir web dev --port 4321

# Build and run real Cloudflare Pages runtime locally (tests /api/brief & _headers)
edge: build
    pnpm --dir web run preview:edge

# Typecheck and build production static bundle
build:
    pnpm --dir web run build

# Lint TypeScript/JSON (Biome) and Python scripts (Ruff via uvx)
lint:
    pnpm --dir web run lint
    uvx ruff check scripts

# Format TypeScript/JSON (Biome) and Python scripts (Ruff via uvx)
format:
    pnpm --dir web run format
    uvx ruff format scripts

# Full verification gate: lint + build + monolith QA + built web QA
check: lint build
    python scripts/verify_monolith.py
    python scripts/verify_web.py

# Inspect or update live project capacity slots (e.g. `just slots --open 2`)
slots *args:
    python scripts/set_capacity.py {{args}}

# Generate numbered archival client brief (e.g. `just brief --client "acme" ...`)
brief *args:
    python scripts/new_brief.py {{args}}

# Regenerate 1200x630 OpenGraph PNG and favicons via uv
og:
    uv run scripts/generate_og.py

# Install Lefthook git hooks (pre-commit & pre-push)
hooks:
    pnpm --dir web exec lefthook install
