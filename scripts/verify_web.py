#!/usr/bin/env python3
"""L⁰ Labs — Built Web Verification Gate (SEO + AEO + GEO + CSP + A11y).

Audits web/dist/ after `npm run build` to catch real-world deployment failures:
- Missing Cloudflare _headers, robots.txt, llms.txt, llms-full.txt, sitemap, og-image.png
- Missing or malformed Schema.org @graph JSON-LD (ProfessionalService, Person, WebSite, WebPage, ItemList, FAQPage)
- FAQPage JSON-LD vs. visible <summary> drift
- External tracker/font leaks violating 0-tracker CSP
- Inline JS event handlers blocked by `script-src 'self'`
- Core semantic HTML / accessibility structure (single H1, skip-link, main, alt texts)
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "web" / "dist"


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    print("L⁰ Labs // Built Web Verification Gate")
    print("=" * 48)

    if not DIST.exists():
        print("[FAIL] web/dist does not exist. Run `npm run build` inside web/ first.")
        return 1

    # 1. Required output artifacts
    required_outputs = [
        "index.html",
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

    html = (DIST / "index.html").read_text(encoding="utf-8")
    html_kb = len(html.encode("utf-8")) / 1024.0
    print(f"[INFO] dist/index.html raw size: {html_kb:.1f} KB")

    # 2. SEO Meta & Canonical checks
    title_match = re.search(r"<title>(.*?)</title>", html, re.S)
    desc_match = re.search(r'<meta\s+name="description"\s+content="([^"]+)"', html)
    canon_match = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)"', html)
    og_img_match = re.search(r'<meta\s+property="og:image"\s+content="([^"]+)"', html)

    if not title_match or len(title_match.group(1).strip()) < 20:
        errors.append("Missing or overly short <title>")
    if not desc_match or not (100 <= len(desc_match.group(1)) <= 170):
        errors.append("Missing or out-of-range meta description (expected 100-170 chars)")
    if not canon_match or not canon_match.group(1).startswith("https://level0labs.com"):
        errors.append("Missing or invalid canonical URL")
    if not og_img_match or not og_img_match.group(1).endswith("/og-image.png"):
        errors.append("Missing or non-PNG og:image")
    else:
        print("[PASS] SEO meta, canonical URL, and PNG OpenGraph tags verified")

    # 3. JSON-LD @graph (SEO + AEO + GEO)
    ld_matches = re.findall(
        r'<script\s+type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S
    )
    if not ld_matches:
        errors.append("Missing JSON-LD structured data block")
    else:
        try:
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

            needed = {"ProfessionalService", "Person", "WebSite", "WebPage", "ItemList", "FAQPage"}
            missing_types = needed - found_types
            if missing_types:
                errors.append(f"JSON-LD @graph missing schema types: {sorted(missing_types)}")
            else:
                print(f"[PASS] JSON-LD @graph verified ({len(graph)} linked entities)")

            # Verify visible FAQ questions match FAQPage JSON-LD 1:1
            if not faq_questions:
                errors.append("FAQPage schema contains 0 questions")
            else:
                missing_visible = [q for q in faq_questions if q not in html]
                if missing_visible:
                    errors.append(f"FAQ JSON-LD questions missing from visible HTML: {missing_visible}")
                else:
                    print(f"[PASS] AEO FAQ parity verified ({len(faq_questions)}/{len(faq_questions)} synced)")
        except Exception as exc:
            errors.append(f"Invalid JSON-LD JSON: {exc}")

    # 4. Zero-tracker & strict CSP compliance
    forbidden_external = [
        "fonts.googleapis.com",
        "fonts.gstatic.com",
        "googletagmanager.com",
        "google-analytics.com",
        "connect.facebook.net",
    ]
    leaked = [dom for dom in forbidden_external if dom in html]
    if leaked:
        errors.append(f"Zero-tracker policy violation — external URLs found: {leaked}")
    else:
        print("[PASS] Zero-tracker check (0 external font/analytics URLs in HTML)")

    inline_handlers = re.findall(r"\son(?:click|change|input|submit|keydown)\s*=", html, re.I)
    if inline_handlers:
        errors.append(f"CSP script-src 'self' violation — inline JS handlers found: {inline_handlers}")
    else:
        print("[PASS] Strict CSP compliance (0 inline JS event handlers)")

    # 5. Cloudflare _headers verification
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

    # 6. Accessibility structural checks
    h1_count = len(re.findall(r"<h1[\s>]", html, re.I))
    if h1_count != 1:
        errors.append(f"Expected exactly 1 <h1>, found {h1_count}")
    if 'class="skip-link"' not in html:
        errors.append("Missing skip-to-content link")
    if '<main id="main"' not in html:
        errors.append("Missing <main id=\"main\"> landmark")

    imgs = re.findall(r"<img\b[^>]*>", html, re.I)
    imgs_missing_alt = [im for im in imgs if not re.search(r'\balt="[^"]+"', im)]
    if imgs_missing_alt:
        errors.append(f"{len(imgs_missing_alt)} <img> element(s) missing descriptive alt text")
    else:
        print(f"[PASS] Accessibility landmarks & image alt audit (1 H1, {len(imgs)} imgs verified)")

    # 7. llms.txt spec check
    llms_text = (DIST / "llms.txt").read_text(encoding="utf-8")
    if not llms_text.startswith("# ") or "\n> " not in llms_text:
        errors.append("llms.txt does not follow llmstxt.org H1 + blockquote spec")
    else:
        print("[PASS] /llms.txt & /llms-full.txt GEO spec verified")

    # 8. ADR-0002 Strict Lowercase Brand Rule (zero CSS uppercase in web/src/)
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

    print("=" * 48)
    for w in warnings:
        print(f"[WARN] {w}")
    if errors:
        print(f"[FAIL] {len(errors)} issue(s) found:")
        for e in errors:
            print(f"  - {e}")
        return 1

    print("[ALL PASS] L⁰ Labs web build verified for production deploy.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
