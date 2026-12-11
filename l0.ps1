#!/usr/bin/env pwsh
<#
.SYNOPSIS
  L⁰ labs zero-dependency PowerShell task runner (mirrors `justfile`).
.EXAMPLE
  .\l0.ps1 check
  .\l0.ps1 dev
  .\l0.ps1 edge
  .\l0.ps1 slots --open 2
#>

param(
  [Parameter(Position = 0)]
  [string]$Task = "help",

  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$Rest
)

$ErrorActionPreference = "Stop"

function Invoke-Step {
  param([string]$Label, [scriptblock]$Action)
  Write-Host "`n[L0] $Label" -ForegroundColor DarkYellow
  & $Action
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

switch ($Task.ToLowerInvariant()) {
  "dev" {
    pnpm --dir web dev --port 4321
  }
  "build" {
    Invoke-Step "astro check + build" { pnpm --dir web run build }
  }
  "edge" {
    Invoke-Step "astro check + build" { pnpm --dir web run build }
    Invoke-Step "cloudflare pages local runtime (wrangler)" { pnpm --dir web run preview:edge }
  }
  "lint" {
    Invoke-Step "biome lint (web)" { pnpm --dir web run lint }
    Invoke-Step "ruff lint (scripts)" { uvx ruff check scripts }
  }
  "format" {
    Invoke-Step "biome format (web)" { pnpm --dir web run format }
    Invoke-Step "ruff format (scripts)" { uvx ruff format scripts }
  }
  "check" {
    Invoke-Step "biome lint (web)" { pnpm --dir web run lint }
    Invoke-Step "ruff lint (scripts)" { uvx ruff check scripts }
    Invoke-Step "astro check + build" { pnpm --dir web run build }
    Invoke-Step "verify_monolith.py" { python scripts/verify_monolith.py }
    Invoke-Step "verify_web.py" { python scripts/verify_web.py }
  }
  "slots" {
    python scripts/set_capacity.py @Rest
  }
  "brief" {
    python scripts/new_brief.py @Rest
  }
  "og" {
    uv run scripts/generate_og.py
  }
  "hooks" {
    pnpm --dir web exec lefthook install
  }
  default {
    Write-Host @"
L0 labs // monolith task runner

  .\l0.ps1 dev              start astro dev server on :4321
  .\l0.ps1 build            astro check + production build
  .\l0.ps1 edge             build + run local cloudflare pages runtime (/api/brief + _headers)
  .\l0.ps1 lint             biome (ts/json) + ruff (python)
  .\l0.ps1 format           auto-format web ts/json + python scripts
  .\l0.ps1 check            full verification gate (lint + build + verify_monolith + verify_web)
  .\l0.ps1 slots [args]     inspect/update ops/CAPACITY.json (e.g. --open 2 --sla 48)
  .\l0.ps1 brief [args]     generate numbered archival client brief (L0-xxx)
  .\l0.ps1 og               regenerate og-image.png & icons via uv
  .\l0.ps1 hooks            install lefthook pre-commit & pre-push git hooks
"@
  }
}
