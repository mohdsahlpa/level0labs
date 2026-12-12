#!/usr/bin/env python3
"""L⁰ labs — 4-route built web verification gate (SEO + AEO + GEO + CSP + A11y + ADR-0002)."""

from __future__ import annotations

import html as html_lib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "web" / "dist"

ROUTES = [
    (
        "index.html",
        "https://level0labs.dev/",
        {
            "ProfessionalService",
            "Person",
            "WebSite",
            "WebPage",
            "ItemList",
            "FAQPage",
        },
    ),
    (
        "field-log/index.html",
        "https://level0labs.dev/field-log",
        {"ProfessionalService", "CollectionPage", "ItemList", "BreadcrumbList"},
    ),
    (
        "security/index.html",
        "https://level0labs.dev/security",
        {"ProfessionalService", "WebPage", "BreadcrumbList"},
    ),
    (
        "intelligence/index.html",
        "https://level0labs.dev/intelligence",
        {"ProfessionalService", "WebPage", "BreadcrumbList"},
    ),
]

REQUIRED_DIST_FILES = [
    "index.html",
    "field-log/index.html",
    "security/index.html",
    "intelligence/index.html",
    "404.html",
    "_headers",
    "_routes.json",
    "robots.txt",
    "polarity-init.js",
    "llms.txt",
    "llms-full.txt",
    "index.md",
    "field-log.md",
    "security.md",
    "intelligence.md",
    "sitemap-index.xml",
    "sitemap-0.xml",
    "favicon.svg",
    "favicon-16x16.png",
    "favicon-32x32.png",
    "favicon-48x48.png",
    "favicon.ico",
    "apple-touch-icon.png",
    "icon-192.png",
    "icon-512.png",
    "icon-512-maskable.png",
    "site.webmanifest",
    "og-image.png",
]

FORBIDDEN_EXTERNAL = [
    "fonts.googleapis.com",
    "fonts.gstatic.com",
    "googletagmanager.com",
    "google-analytics.com",
    "connect.facebook.net",
]

REQUIRED_HEADERS = [
    "Strict-Transport-Security:",
    "X-Frame-Options:",
    "X-Content-Type-Options:",
    "Cross-Origin-Opener-Policy:",
    "Cross-Origin-Resource-Policy:",
    "Content-Security-Policy:",
    "script-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    'Link: </llms.txt>; rel="describedby"; type="text/markdown"',
    "Vary: Accept",
    "X-L0-Signal:",
    "/_astro/*",
    "immutable",
]


def audit_route(
    rel_path: str, expected_canon: str, needed_types: set[str], errors: list[str]
) -> None:
    file_path = DIST / rel_path
    if not file_path.exists():
        return

    route_errors: list[str] = []
    raw_html = file_path.read_text(encoding="utf-8")
    unescaped_html = html_lib.unescape(raw_html)
    size_kb = len(raw_html.encode("utf-8")) / 1024.0

    title_m = re.search(r"<title>(.*?)</title>", raw_html, re.DOTALL)
    desc_m = re.search(r'<meta\s+name="description"\s+content="([^"]+)"', raw_html)
    canon_m = re.search(r'<link\s+rel="canonical"\s+href="([^"]+)"', raw_html)
    og_m = re.search(r'<meta\s+property="og:image"\s+content="([^"]+)"', raw_html)

    if not title_m or len(title_m.group(1).strip()) < 20:
        route_errors.append(f"[{rel_path}] missing or short <title>")
    if not desc_m or not (100 <= len(desc_m.group(1)) <= 175):
        route_errors.append(
            f"[{rel_path}] meta description out of range (100-175 chars)"
        )
    if not canon_m or canon_m.group(1) != expected_canon:
        route_errors.append(
            f"[{rel_path}] canonical mismatch: {canon_m.group(1) if canon_m else None}"
        )
    if not og_m or not og_m.group(1).endswith("/og-image.png"):
        route_errors.append(f"[{rel_path}] missing PNG og:image")

    ld_blocks = re.findall(
        r'<script\s+type="application/ld\+json"[^>]*>(.*?)</script>',
        raw_html,
        re.DOTALL,
    )
    if not ld_blocks:
        route_errors.append(f"[{rel_path}] missing JSON-LD block")
    else:
        payload = json.loads(ld_blocks[0])
        found_types: set[str] = set()
        faq_questions: list[str] = []
        for node in payload.get("@graph", []):
            node_type = node.get("@type")
            if isinstance(node_type, list):
                found_types.update(node_type)
            elif isinstance(node_type, str):
                found_types.add(node_type)
            if node_type == "FAQPage":
                faq_questions = [q.get("name", "") for q in node.get("mainEntity", [])]

        missing_types = needed_types - found_types
        if missing_types:
            route_errors.append(
                f"[{rel_path}] JSON-LD missing schema types: {sorted(missing_types)}"
            )
        if "FAQPage" in needed_types:
            visible_faq_html = re.sub(
                r"<sup\b[^>]*\bl0-exp\b[^>]*>.*?</sup>",
                "⁰",
                unescaped_html,
                flags=re.DOTALL,
            )
            missing_visible = [q for q in faq_questions if q not in visible_faq_html]
            if not faq_questions or missing_visible:
                route_errors.append(
                    f"[{rel_path}] FAQ JSON-LD vs visible HTML mismatch: {missing_visible}"
                )
        if rel_path == "index.html" and '"SpeakableSpecification"' not in raw_html:
            route_errors.append(
                f"[{rel_path}] missing SpeakableSpecification AEO markup"
            )

    leaked = [dom for dom in FORBIDDEN_EXTERNAL if dom in raw_html]
    if leaked:
        route_errors.append(f"[{rel_path}] external tracker/font URLs leaked: {leaked}")

    if re.search(
        r"\son(?:click|change|input|submit|keydown)\s*=", raw_html, re.IGNORECASE
    ):
        route_errors.append(
            f"[{rel_path}] inline JS event handler violates script-src 'self'"
        )
    if re.search(r'href\s*=\s*"javascript:', raw_html, re.IGNORECASE):
        route_errors.append(f"[{rel_path}] javascript: URI detected")

    inline_scripts = re.findall(
        r"<script\b([^>]*)>(.*?)</script>", raw_html, re.DOTALL | re.IGNORECASE
    )
    for attrs, body in inline_scripts:
        is_ld = "application/ld+json" in attrs
        has_src = bool(re.search(r"\bsrc=", attrs, re.IGNORECASE))
        if not is_ld and not has_src and body.strip():
            route_errors.append(
                f"[{rel_path}] unexpected inline executable <script> tag"
            )

    if len(re.findall(r"<h1[\s>]", raw_html, re.IGNORECASE)) != 1:
        route_errors.append(f"[{rel_path}] expected exactly 1 <h1>")
    if 'class="skip-link"' not in raw_html or '<main id="main"' not in raw_html:
        route_errors.append(f'[{rel_path}] missing skip-link or <main id="main">')
    imgs = re.findall(r"<img\b[^>]*>", raw_html, re.IGNORECASE)
    if any(not re.search(r'\balt="[^"]+"', im) for im in imgs):
        route_errors.append(f"[{rel_path}] image missing descriptive alt text")

    if route_errors:
        errors.extend(route_errors)
        print(f"[FAIL] {rel_path:<22} ({len(route_errors)} error(s))")
    else:
        print(
            f"[PASS] {rel_path:<22} ({size_kb:4.1f} kb · canonical + JSON-LD + CSP + a11y)"
        )


def check_headers(errors: list[str]) -> None:
    headers_text = (DIST / "_headers").read_text(encoding="utf-8")
    missing = [hdr for hdr in REQUIRED_HEADERS if hdr not in headers_text]
    if missing:
        errors.extend(f"Cloudflare _headers missing directive: {h}" for h in missing)
    else:
        print(
            "[PASS] cloudflare _headers security, signature & immutable cache directives"
        )


def check_geo_and_sitemap(errors: list[str]) -> None:
    llms = (DIST / "llms.txt").read_text(encoding="utf-8")
    llms_full = (DIST / "llms-full.txt").read_text(encoding="utf-8")
    robots = (DIST / "robots.txt").read_text(encoding="utf-8")
    sitemap = (DIST / "sitemap-0.xml").read_text(encoding="utf-8")

    geo_errors: list[str] = []
    if (
        "Content-Signal:" not in robots
        or "ai-train=" not in robots
        or "search=" not in robots
        or "ai-input=" not in robots
    ):
        geo_errors.append(
            "robots.txt missing Content-Signal directive (ai-train, search, ai-input)"
        )
    if (
        not llms.startswith("# ")
        or "/field-log" not in llms
        or "/security" not in llms
        or "/intelligence" not in llms
    ):
        geo_errors.append(
            "llms.txt missing spec header or /field-log, /security, /intelligence links"
        )
    for required_id in ("L⁰-001", "L⁰-002", "L⁰-003", "L⁰-004", "L⁰-005"):
        if required_id not in llms_full:
            geo_errors.append(f"llms-full.txt missing field log entry: {required_id}")
    for expected_url in (
        "https://level0labs.dev/",
        "https://level0labs.dev/field-log",
    ):
        if expected_url not in sitemap:
            geo_errors.append(f"sitemap-0.xml missing route: {expected_url}")
    for excluded_url in (
        "https://level0labs.dev/security",
        "https://level0labs.dev/intelligence",
        "https://level0labs.dev/404",
    ):
        if excluded_url in sitemap:
            geo_errors.append(
                f"sitemap-0.xml should exclude noindex route: {excluded_url}"
            )
    for noindex_rel in ("security/index.html", "intelligence/index.html"):
        noindex_html = (DIST / noindex_rel).read_text(encoding="utf-8")
        if 'content="noindex, follow"' not in noindex_html:
            geo_errors.append(
                f"[{noindex_rel}] upcoming division route missing noindex, follow"
            )

    if geo_errors:
        errors.extend(geo_errors)
    else:
        print(
            "[PASS] /llms.txt, /llms-full.txt (5 field log records) & sitemap-0.xml verified"
        )


def check_lowercase_rule(errors: list[str]) -> None:
    targets = (
        list((ROOT / "web" / "src").rglob("*.astro"))
        + list((ROOT / "web" / "src").rglob("*.css"))
        + list((ROOT / "web" / "src").rglob("*.ts"))
        + list((ROOT / "templates").glob("*.html"))
    )
    hits: list[str] = []
    for path in targets:
        text = path.read_text(encoding="utf-8")
        if re.search(
            r"text-transform\s*:\s*uppercase|class\s*=\s*\"[^\"]*\buppercase\b", text
        ):
            hits.append(str(path.relative_to(ROOT)))
    if hits:
        errors.append(f"ADR-0002 violation — CSS uppercase found in: {hits}")
    else:
        print("[PASS] ADR-0002 lowercase brand casing (0 CSS uppercase transforms)")


def main() -> int:
    errors: list[str] = []
    print("L⁰ labs // built web verification gate (4 routes)")
    print("=" * 52)

    if not DIST.exists():
        print("[FAIL] web/dist does not exist. Run `pnpm --dir web build` first.")
        return 1

    missing = [f for f in REQUIRED_DIST_FILES if not (DIST / f).exists()]
    if missing:
        errors.extend(f"missing built artifact in dist/: {m}" for m in missing)
    else:
        print(
            f"[PASS] dist artifacts ({len(REQUIRED_DIST_FILES)}/{len(REQUIRED_DIST_FILES)} present)"
        )

    for rel_path, expected_canon, needed_types in ROUTES:
        audit_route(rel_path, expected_canon, needed_types, errors)

    if (DIST / "_headers").exists():
        check_headers(errors)
    if (
        (DIST / "llms.txt").exists()
        and (DIST / "llms-full.txt").exists()
        and (DIST / "sitemap-0.xml").exists()
    ):
        check_geo_and_sitemap(errors)
    check_lowercase_rule(errors)

    print("=" * 52)
    if errors:
        print(f"[FAIL] {len(errors)} issue(s) found:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print("[ALL PASS] L⁰ labs 4-route web build verified for production deploy.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
