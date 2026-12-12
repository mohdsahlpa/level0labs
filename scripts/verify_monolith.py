#!/usr/bin/env python3
"""L⁰ labs — monolith verification & WCAG 2.2 AA contrast gate (stdlib only)."""

from __future__ import annotations

import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WCAG_LINEAR_THRESHOLD = 0.04045

REQUIRED_FILES = [
    "AGENTS.md",
    "DESIGN.md",
    "README.md",
    ".gitattributes",
    "l0.ps1",
    "justfile",
    "lefthook.yml",
    ".github/workflows/verify.yml",
    ".agents/memory/MEMORY.md",
    ".agents/memory/brand-identity.md",
    ".agents/memory/solo-operations.md",
    ".agents/memory/tech-standards.md",
    "brand/BRAND_BIBLE.md",
    "brand/VOICE_AND_MESSAGING.md",
    "brand/assets/l0-mark.svg",
    "brand/assets/l0-mark-light.svg",
    "brand/assets/l0-wordmark-dark.svg",
    "brand/assets/l0-wordmark-light.svg",
    "brand/assets/favicon.svg",
    "brand/assets/brand-sheet.html",
    "tokens/tokens.json",
    "tokens/tokens.css",
    "ops/OPERATING_SYSTEM.md",
    "ops/OFFERS_AND_SCOPE.md",
    "ops/CAPACITY.json",
    "ops/GIT_WORKFLOW.md",
    "ops/decisions/ADR-0001-signed-architecture-and-monolith.md",
    "ops/decisions/ADR-0002-lowercase-typography-rule.md",
    "ops/decisions/ADR-0003-full-spectrum-software-and-3-route-architecture.md",
    "ops/decisions/ADR-0004-four-divisions-and-services-products-model.md",
    "ops/decisions/ADR-0005-pnpm-tactile-craft-and-solo-dev-automation.md",
    "templates/brief-dossier.html",
    "templates/brief-dossier.md",
    "templates/verification-ledger.md",
    "templates/field-log-entry.md",
    "web/README.md",
    "web/SITE_ARCHITECTURE.md",
    "web/.node-version",
    "web/.dev.vars.example",
    "web/package.json",
    "web/pnpm-lock.yaml",
    "web/pnpm-workspace.yaml",
    "web/biome.json",
    "web/wrangler.jsonc",
    "web/astro.config.mjs",
    "web/public/_headers",
    "web/public/_routes.json",
    "web/public/robots.txt",
    "web/public/polarity-init.js",
    "web/public/llms.txt",
    "web/public/llms-full.txt",
    "web/public/og-image.png",
    "web/public/apple-touch-icon.png",
    "web/public/favicon-16x16.png",
    "web/public/favicon-32x32.png",
    "web/public/favicon-48x48.png",
    "web/public/favicon.svg",
    "web/public/favicon.ico",
    "web/public/icon-192.png",
    "web/public/icon-512.png",
    "web/public/icon-512-maskable.png",
    "web/public/site.webmanifest",
    "web/functions/_middleware.ts",
    "web/functions/api/brief.ts",
    "web/src/lib/markdown.ts",
    "web/src/components/ScrollChrome.astro",
    "web/src/components/SubpageTopBar.astro",
    "web/src/pages/index.astro",
    "web/src/pages/index.md.ts",
    "web/src/pages/field-log.astro",
    "web/src/pages/field-log.md.ts",
    "web/src/pages/security.astro",
    "web/src/pages/security.md.ts",
    "web/src/pages/intelligence.astro",
    "web/src/pages/intelligence.md.ts",
    "web/src/pages/404.astro",
    "lab/README.md",
    "scripts/new_brief.py",
    "scripts/set_capacity.py",
    "scripts/generate_og.py",
    "scripts/verify_web.py",
]

CONTRAST_CHECKS = [
    ("ink-on-dark on surface-void", "ink-on-dark", "surface-void", 4.5),
    ("ink-on-dark on surface-graphite", "ink-on-dark", "surface-graphite", 4.5),
    ("ink-on-dark-muted on surface-void", "ink-on-dark-muted", "surface-void", 4.5),
    (
        "ink-on-dark-muted on surface-graphite",
        "ink-on-dark-muted",
        "surface-graphite",
        4.5,
    ),
    ("accent-oxide on surface-void", "accent-oxide", "surface-void", 4.5),
    ("accent-oxide on surface-graphite", "accent-oxide", "surface-graphite", 4.5),
    ("ink-on-light on accent-oxide", "ink-on-light", "accent-oxide", 4.5),
    ("ink-on-light on surface-chalk", "ink-on-light", "surface-chalk", 4.5),
    ("ink-on-light-muted on surface-chalk", "ink-on-light-muted", "surface-chalk", 4.5),
    ("accent-oxide-light on surface-chalk", "accent-oxide-light", "surface-chalk", 4.5),
    ("accent-oxide-light on surface-paper", "accent-oxide-light", "surface-paper", 4.5),
    (
        "status-deployed-dark on surface-elevated",
        "status-deployed-dark",
        "surface-elevated",
        4.5,
    ),
    (
        "status-prototype-dark on surface-elevated",
        "status-prototype-dark",
        "surface-elevated",
        4.5,
    ),
    ("status-rd-dark on surface-elevated", "status-rd-dark", "surface-elevated", 4.5),
    (
        "status-critical-dark on surface-elevated",
        "status-critical-dark",
        "surface-elevated",
        4.5,
    ),
    (
        "status-deployed-light on surface-chalk",
        "status-deployed-light",
        "surface-chalk",
        4.5,
    ),
    (
        "status-prototype-light on surface-chalk",
        "status-prototype-light",
        "surface-chalk",
        4.5,
    ),
    ("status-rd-light on surface-chalk", "status-rd-light", "surface-chalk", 4.5),
    (
        "status-critical-light on surface-chalk",
        "status-critical-light",
        "surface-chalk",
        4.5,
    ),
]


def hex_to_rgb(hex_color: str) -> tuple[float, float, float]:
    h = hex_color.lstrip("#")
    if len(h) != 6:
        raise ValueError(f"Invalid hex color: {hex_color}")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0)


def relative_luminance(hex_color: str) -> float:
    def channel(c: float) -> float:
        return c / 12.92 if c <= WCAG_LINEAR_THRESHOLD else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = hex_to_rgb(hex_color)
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)


def contrast_ratio(fg: str, bg: str) -> float:
    l1, l2 = relative_luminance(fg), relative_luminance(bg)
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)


def parse_design_md(
    path: Path,
) -> tuple[dict[str, dict[str, str]], list[str], list[str]]:
    text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    if not text.startswith("---\n"):
        raise ValueError("DESIGN.md must start with '---'")
    parts = text.split("\n---\n", 1)
    if len(parts) != 2:
        raise ValueError("DESIGN.md missing closing '---'")

    sections: dict[str, dict[str, str]] = {}
    refs: list[str] = []
    current_section: str | None = None
    current_item: str | None = None

    for raw in parts[0].splitlines()[1:]:
        if not raw.strip() or raw.strip().startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        line = raw.strip()
        if ":" not in line:
            continue
        key, raw_val = line.split(":", 1)
        val = raw_val.strip().strip('"')
        if indent == 0:
            current_section = key.strip()
            current_item = None
            sections.setdefault(current_section, {})
            if val:
                sections[current_section]["_value"] = val
        elif indent == 2 and current_section:
            current_item = key.strip()
            sections[current_section][current_item] = val
            refs.extend(re.findall(r"\{([a-zA-Z0-9_.-]+)\}", val))
        elif indent >= 4 and current_section and current_item:
            refs.extend(re.findall(r"\{([a-zA-Z0-9_.-]+)\}", val))

    headings = re.findall(r"^##\s+(.+)$", parts[1], flags=re.MULTILINE)
    return sections, refs, headings


def check_inventory(errors: list[str]) -> None:
    missing = [rel for rel in REQUIRED_FILES if not (ROOT / rel).exists()]
    if missing:
        errors.extend(f"missing required file: {m}" for m in missing)
    else:
        print(
            f"[PASS] file inventory ({len(REQUIRED_FILES)}/{len(REQUIRED_FILES)} files present)"
        )


def check_design_md(errors: list[str]) -> dict[str, str]:
    try:
        sections, refs, headings = parse_design_md(ROOT / "DESIGN.md")
    except (OSError, ValueError) as exc:
        errors.append(f"DESIGN.md parse failure: {exc}")
        return {}

    seen: set[str] = set()
    dupes: list[str] = []
    for heading in headings:
        if heading in seen:
            dupes.append(heading)
        seen.add(heading)
    if dupes:
        errors.append(f"duplicate ## headings in DESIGN.md: {dupes}")

    unresolved = [
        ref
        for ref in refs
        if "." not in ref
        or ref.split(".", 1)[0] not in sections
        or ref.split(".", 1)[1] not in sections[ref.split(".", 1)[0]]
    ]
    if unresolved:
        errors.append(f"unresolved DESIGN.md token references: {unresolved}")
    elif not dupes:
        print(
            f"[PASS] DESIGN.md schema ({len(headings)} sections, {len(refs)} token refs resolved)"
        )
    return sections.get("colors", {})


def check_contrast(colors: dict[str, str], errors: list[str]) -> None:
    passed = 0
    for label, fg_key, bg_key, threshold in CONTRAST_CHECKS:
        if fg_key not in colors or bg_key not in colors:
            errors.append(f"contrast check missing token: {fg_key} or {bg_key}")
            continue
        ratio = contrast_ratio(colors[fg_key], colors[bg_key])
        if ratio < threshold:
            errors.append(
                f"WCAG AA fail: {label} ({colors[fg_key]} on {colors[bg_key]}) = {ratio:.2f}:1"
            )
        else:
            passed += 1
    if passed == len(CONTRAST_CHECKS):
        print(
            f"[PASS] WCAG 2.2 AA contrast audit ({passed}/{len(CONTRAST_CHECKS)} pairs >= 4.5:1)"
        )


def check_json_files(errors: list[str]) -> None:
    for rel in ["tokens/tokens.json", "ops/CAPACITY.json"]:
        try:
            data = json.loads((ROOT / rel).read_text(encoding="utf-8"))
            if rel == "ops/CAPACITY.json":
                missing_fields = [
                    f
                    for f in ("brand", "principal", "status", "slots", "display_string")
                    if f not in data
                ]
                if missing_fields:
                    errors.append(f"ops/CAPACITY.json missing fields: {missing_fields}")
                    continue
            print(f"[PASS] json valid: {rel}")
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"invalid json in {rel}: {exc}")


def check_svgs(errors: list[str]) -> None:
    svg_files = sorted((ROOT / "brand" / "assets").glob("*.svg"))
    ok = 0
    for svg in svg_files:
        try:
            ET.parse(svg)
            ok += 1
        except (OSError, ET.ParseError) as exc:
            errors.append(f"invalid svg xml in {svg.name}: {exc}")
    if ok == len(svg_files) and ok > 0:
        print(f"[PASS] svg vector integrity ({ok}/{len(svg_files)} valid xml)")


def main() -> int:
    errors: list[str] = []
    print("L⁰ labs // monolith verification gate")
    print("=" * 48)

    check_inventory(errors)
    colors = check_design_md(errors)
    check_contrast(colors, errors)
    check_json_files(errors)
    check_svgs(errors)

    print("=" * 48)
    if errors:
        print(f"[FAIL] {len(errors)} issue(s) found:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print("[ALL PASS] L⁰ labs monolith verified cleanly.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
