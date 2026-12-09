#!/usr/bin/env python3
"""L⁰ Labs — Monolith Verification & WCAG 2.2 AA Contrast Gate.

Zero external dependencies required (uses Python stdlib only).
Validates:
1. Required monolith files exist.
2. DESIGN.md front-matter structure, zero duplicate ## headings, and valid {token} references.
3. WCAG 2.2 AA contrast ratios across all core dark & light color pairs.
4. Valid JSON syntax in tokens/tokens.json and ops/CAPACITY.json.
5. Well-formed XML in all brand/assets/*.svg vector files.
"""

from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "AGENTS.md",
    "DESIGN.md",
    "README.md",
    ".agents/memory/MEMORY.md",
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
    "templates/brief-dossier.html",
    "templates/brief-dossier.md",
    "templates/verification-ledger.md",
    "templates/field-log-entry.md",
    "web/SITE_ARCHITECTURE.md",
    "lab/README.md",
    "scripts/new_brief.py",
]


def hex_to_rgb(hex_color: str) -> tuple[float, float, float]:
    h = hex_color.lstrip("#")
    if len(h) != 6:
        raise ValueError(f"Invalid hex color: {hex_color}")
    return tuple(int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))


def relative_luminance(hex_color: str) -> float:
    def channel(c: float) -> float:
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4

    r, g, b = hex_to_rgb(hex_color)
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)


def contrast_ratio(fg: str, bg: str) -> float:
    l1 = relative_luminance(fg)
    l2 = relative_luminance(bg)
    lighter, darker = max(l1, l2), min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)


def parse_design_md(path: Path) -> tuple[dict[str, dict[str, str]], list[str], list[str]]:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        raise ValueError("DESIGN.md must start with YAML front-matter delimiter '---'")
    parts = text.split("\n---\n", 1)
    if len(parts) != 2:
        raise ValueError("DESIGN.md missing closing front-matter delimiter '---'")

    fm_lines = parts[0].splitlines()[1:]
    body = parts[1]

    # Lightweight deterministic parser for DESIGN.md top-level sections & keys
    sections: dict[str, dict[str, str]] = {}
    refs: list[str] = []
    current_section: str | None = None
    current_item: str | None = None

    for raw in fm_lines:
        if not raw.strip() or raw.strip().startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        line = raw.strip()
        if indent == 0 and ":" in line:
            k, v = line.split(":", 1)
            current_section = k.strip()
            current_item = None
            sections.setdefault(current_section, {})
            if v.strip():
                sections[current_section]["_value"] = v.strip().strip('"')
        elif indent == 2 and ":" in line and current_section:
            k, v = line.split(":", 1)
            current_item = k.strip()
            val = v.strip().strip('"')
            sections[current_section][current_item] = val
            refs.extend(re.findall(r"\{([a-zA-Z0-9_.-]+)\}", val))
        elif indent >= 4 and ":" in line and current_section and current_item:
            _, v = line.split(":", 1)
            val = v.strip().strip('"')
            refs.extend(re.findall(r"\{([a-zA-Z0-9_.-]+)\}", val))

    headings = re.findall(r"^##\s+(.+)$", body, flags=re.MULTILINE)
    return sections, refs, headings


def main() -> int:
    errors: list[str] = []

    print("L⁰ Labs // Monolith Verification Gate")
    print("=" * 48)

    # 1. Required files
    missing = [rel for rel in REQUIRED_FILES if not (ROOT / rel).exists()]
    if missing:
        for m in missing:
            errors.append(f"Missing required file: {m}")
    else:
        print(f"[PASS] File inventory ({len(REQUIRED_FILES)}/{len(REQUIRED_FILES)} files present)")

    # 2. DESIGN.md schema, duplicate headings & token references
    design_sections: dict[str, dict[str, str]] = {}
    try:
        design_sections, refs, headings = parse_design_md(ROOT / "DESIGN.md")
        seen: set[str] = set()
        dupes = [h for h in headings if h in seen or seen.add(h)]
        if dupes:
            errors.append(f"Duplicate ## headings in DESIGN.md: {dupes}")
        unresolved = []
        for ref in refs:
            if "." not in ref:
                unresolved.append(ref)
                continue
            grp, key = ref.split(".", 1)
            if grp not in design_sections or key not in design_sections[grp]:
                unresolved.append(ref)
        if unresolved:
            errors.append(f"Unresolved DESIGN.md token references: {unresolved}")
        else:
            print(f"[PASS] DESIGN.md schema ({len(headings)} sections, {len(refs)} token refs resolved)")
    except Exception as exc:
        errors.append(f"DESIGN.md parse failure: {exc}")

    # 3. WCAG 2.2 AA Contrast Audit
    colors = design_sections.get("colors", {})
    contrast_checks = [
        ("ink-on-dark on surface-void", "ink-on-dark", "surface-void", 4.5),
        ("ink-on-dark on surface-graphite", "ink-on-dark", "surface-graphite", 4.5),
        ("ink-on-dark-muted on surface-void", "ink-on-dark-muted", "surface-void", 4.5),
        ("ink-on-dark-muted on surface-graphite", "ink-on-dark-muted", "surface-graphite", 4.5),
        ("accent-oxide on surface-void", "accent-oxide", "surface-void", 4.5),
        ("accent-oxide on surface-graphite", "accent-oxide", "surface-graphite", 4.5),
        ("ink-on-light on accent-oxide (primary btn)", "ink-on-light", "accent-oxide", 4.5),
        ("ink-on-light on surface-chalk", "ink-on-light", "surface-chalk", 4.5),
        ("ink-on-light-muted on surface-chalk", "ink-on-light-muted", "surface-chalk", 4.5),
        ("accent-oxide-light on surface-chalk", "accent-oxide-light", "surface-chalk", 4.5),
        ("accent-oxide-light on surface-paper", "accent-oxide-light", "surface-paper", 4.5),
        ("status-deployed-dark on surface-elevated", "status-deployed-dark", "surface-elevated", 4.5),
        ("status-prototype-dark on surface-elevated", "status-prototype-dark", "surface-elevated", 4.5),
        ("status-rd-dark on surface-elevated", "status-rd-dark", "surface-elevated", 4.5),
        ("status-critical-dark on surface-elevated", "status-critical-dark", "surface-elevated", 4.5),
        ("status-deployed-light on surface-chalk", "status-deployed-light", "surface-chalk", 4.5),
        ("status-prototype-light on surface-chalk", "status-prototype-light", "surface-chalk", 4.5),
        ("status-rd-light on surface-chalk", "status-rd-light", "surface-chalk", 4.5),
        ("status-critical-light on surface-chalk", "status-critical-light", "surface-chalk", 4.5),
    ]

    passed_contrast = 0
    for label, fg_key, bg_key, threshold in contrast_checks:
        if fg_key not in colors or bg_key not in colors:
            errors.append(f"Contrast check missing token: {fg_key} or {bg_key}")
            continue
        ratio = contrast_ratio(colors[fg_key], colors[bg_key])
        if ratio < threshold:
            errors.append(f"WCAG AA FAIL: {label} ({colors[fg_key]} on {colors[bg_key]}) = {ratio:.2f}:1 < {threshold}:1")
        else:
            passed_contrast += 1
    if passed_contrast == len(contrast_checks):
        print(f"[PASS] WCAG 2.2 AA contrast audit ({passed_contrast}/{len(contrast_checks)} pairs >= 4.5:1)")

    # 4. JSON files
    for rel in ["tokens/tokens.json", "ops/CAPACITY.json"]:
        try:
            data = json.loads((ROOT / rel).read_text(encoding="utf-8"))
            if rel == "ops/CAPACITY.json":
                for field in ("brand", "principal", "status", "slots", "display_string"):
                    if field not in data:
                        errors.append(f"ops/CAPACITY.json missing field: {field}")
            print(f"[PASS] JSON valid: {rel}")
        except Exception as exc:
            errors.append(f"Invalid JSON in {rel}: {exc}")

    # 5. SVG XML validity
    svg_files = sorted((ROOT / "brand" / "assets").glob("*.svg"))
    svg_ok = 0
    for svg in svg_files:
        try:
            ET.parse(svg)
            svg_ok += 1
        except Exception as exc:
            errors.append(f"Invalid SVG XML in {svg.name}: {exc}")
    if svg_ok == len(svg_files) and svg_ok > 0:
        print(f"[PASS] SVG vector integrity ({svg_ok}/{len(svg_files)} valid XML)")

    print("=" * 48)
    if errors:
        print(f"[FAIL] {len(errors)} issue(s) found:")
        for e in errors:
            print(f"  - {e}")
        return 1

    print("[ALL PASS] L⁰ Labs monolith verified cleanly.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
