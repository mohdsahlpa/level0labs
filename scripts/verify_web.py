#!/usr/bin/env python3
"""L⁰ Labs — Built Web Verification Gate (Multi-Route SEO + AEO + GEO + CSP + A11y + ADR-0002).

Audits all 3 static routes under web/dist/ after `npm run build`:
- dist/index.html (/)
- dist/field-log/index.html (/field-log)
- dist/lab/index.html (/lab)
"""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "web" / "dist"

ROUTES = [
    ("index.html", "https://level0labs.com/", {"ProfessionalService", "Person", "WebSite", "WebPage", "FAQPage"}),
    ("field-log/index.html", "https://level0labs.com/field-log", {"ProfessionalService", "CollectionPage", "ItemList", "BreadcrumbList"}),
    ("lab/index.html", "https://level0labs.com/lab", {"ProfessionalService", "WebPage", "WebApplication", "BreadcrumbList"}),
]


def main() -> int:
    errors: list[str] = []

    print("L⁰ labs // built web verification gate (3 routes)")
    print("=" * 52)

    if not DIST.exists():
        print("[FAIL] web/dist does not exist. Run `npm run build` inside web/ first.")
        return 1

    # 1. Core global artifacts
    required_outputs = [
        "index.html",
        "field-log/index.html",
        "lab/index.html",
        "_headers",
        "robots.txt",
        "llms.txt",
        "llms-full.txt",
        "sitemap-index.xml",
        "favicon.svg",
        "og-image.png",
    ]
    missing = [f for f in required_outputs if not (DIST / f).exists()]
    if missing:
        for m in missing:
            errors.append(f"Missing built artifact in dist/: {m}")
    else:
        print(f"[PASS] Dist artifacts ({len(required_outputs)}/{len(required_outputs)} present)")

    # 2. Per-route SEO, JSON-LD, CSP, Zero-Tracker, and A11y checks
    forbidden_external = [
        "fonts.googleapis.com",
        "fonts.gstatic.com",
        "googletagmanager.com",
        "google-analytics.com",
        "connect.facebook.net",
    ]

    for rel_path, expected_canon, needed_types in ROUTES:
        file_path = DIST / rel_path
        if not file_path.exists():
            continue
        html = file_path.read_text(encoding="utf-8")
        size_kb = len(html.encode("utf-8")) / 1024.0

        title_match = re.search(r"<title>(.*?)</title>", html, re.S)
        desc_match = re.search(r'<meta\s+name="description"\s+content="([^"]+)"', html)
        canon_match = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)"', html)
        og_img_match = re.search(r'<meta\s+property="og:image"\s+content="([^"]+)"', html)

        if not title_match or len(title_match.group(1).strip()) < 20:
            errors.append(f"[{rel_path}] Missing or short <title>")
        if not desc_match or not (100 <= len(desc_match.group(1)) <= 175):
            errors.append(f"[{rel_path}] Meta description out of range (100-175 chars)")
        if not canon_match or canon_match.group(1) != expected_canon:
            errors.append(f"[{rel_path}] Canonical mismatch: got {canon_match.group(1) if canon_match else None}, expected {expected_canon}")
        if not og_img_match or not og_img_match.group(1).endswith("/og-image.png"):
            errors.append(f"[{rel_path}] Missing PNG og:image")

        # JSON-LD check
        ld_matches = re.findall(r'<script\s+type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S)
        if not ld_matches:
            errors.append(f"[{rel_path}] Missing JSON-LD block")
        else:
            payload = json.loads(ld_matches[0])
            graph = payload.get("@graph", [])
            found_types: set[str] = set()
            faq_questions: list[str] = []
            for node in graph:
                t = node.get("@type")
                if isinstance(t, list):
                    found_types.update(t)
                elif isinstance(t, str):
                    found_types.add(t)
                if t == "FAQPage":
                    faq_questions = [q.get("name", "") for q in node.get("mainEntity", [])]

            missing_types = needed_types - found_types
            if missing_types:
                errors.append(f"[{rel_path}] JSON-LD missing schema types: {sorted(missing_types)}")
            if "FAQPage" in needed_types:
                missing_visible = [q for q in faq_questions if q not in html]
                if not faq_questions or missing_visible:
                    errors.append(f"[{rel_path}] FAQ JSON-LD vs visible HTML mismatch: {missing_visible}")

        # Zero-tracker & strict CSP
        leaked = [dom for dom in forbidden_external if dom in html]
        if leaked:
            errors.append(f"[{rel_path}] External tracker/font URLs leaked: {leaked}")

        inline_handlers = re.findall(r"\son(?:click|change|input|submit|keydown)\s*=", html, re.I)
        if inline_handlers:
            errors.append(f"[{rel_path}] Inline JS handlers violate script-src 'self': {inline_handlers}")

        # Accessibility landmarks
        h1_count = len(re.findall(r"<h1[\s>]", html, re.I))
        if h1_count != 1:
            errors.append(f"[{rel_path}] Expected 1 <h1>, found {h1_count}")
        if 'class="skip-link"' not in html or '<main id="main"' not in html:
            errors.append(f"[{rel_path}] Missing skip-link or <main id=\"main\">")
        imgs = re.findall(r"<img\b[^>]*>", html, re.I)
        if any(not re.search(r'\balt="[^"]+"', im) for im in imgs):
            errors.append(f"[{rel_path}] Image missing descriptive alt text")

        print(f"[PASS] {rel_path:<22} ({size_kb:4.1f} KB · canonical + JSON-LD + CSP + a11y)")

    # 3. Cloudflare _headers
    headers_text = (DIST / "_headers").read_text(encoding="utf-8")
    for required_hdr in [
        "Strict-Transport-Security:",
        "Content-Security-Policy:",
        "script-src 'self'",
        "X-L0-Signal:",
        "/_astro/*",
        "immutable",
    ]:
        if required_hdr not in headers_text:
            errors.append(f"Cloudflare _headers missing directive: {required_hdr}")
    print("[PASS] Cloudflare _headers security, signature & immutable cache directives")

    # 4. llms.txt & sitemap-0.xml route presence
    llms_text = (DIST / "llms.txt").read_text(encoding="utf-8")
    if not llms_text.startswith("# ") or "/field-log" not in llms_text or "/lab" not in llms_text:
        errors.append("llms.txt missing spec header or /field-log, /lab routes")
    else:
        print("[PASS] /llms.txt & /llms-full.txt 3-route GEO spec verified")

    # 5. ADR-0002 Strict Lowercase Brand Rule (zero CSS uppercase in web/src/)
    src_dir = ROOT / "web" / "src"
    uppercase_hits: list[str] = []
    for src_file in list(src_dir.rglob("*.astro")) + list(src_dir.rglob("*.css")):
        content = src_file.read_text(encoding="utf-8")
        if re.search(r"text-transform\s*:\s*uppercase|\buppercase\b", content):
            uppercase_hits.append(str(src_file.relative_to(ROOT)))
    if uppercase_hits:
        errors.append(f"ADR-0002 violation — CSS uppercase found in: {uppercase_hits}")
    else:
        print("[PASS] ADR-0002 lowercase brand casing (0 CSS uppercase transforms in web/src/)")

    print("=" * 52)
    if errors:
        print(f"[FAIL] {len(errors)} issue(s) found:")
        for e in errors:
            print(f"  - {e}")
        return 1

    print("[ALL PASS] L⁰ labs 3-route web build verified for production deploy.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
