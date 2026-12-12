#!/usr/bin/env python3
"""Deterministic HTTP, TLS, and HTML defect prober for L0 labs prospect intelligence.

Uses Python standard library only. Measures transport security, response latency,
indexability files, mobile viewport, broken forms, mixed content, and template
placeholder artifacts so audits are grounded in reproducible telemetry.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import socket
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

USER_AGENT = "L0Labs-TelemetryProbe/1.0 (+https://level0labs.dev)"
SHORTCODE_RE = re.compile(
    r"\[(?:rev_slider|rev_slider_vc|vc_row|tek_contactform|contact-form-7|wpforms)[^\]]*\]",
    re.IGNORECASE,
)
PLACEHOLDER_RE = re.compile(
    r"\b(lorem ipsum|dummy description|this is another dummy|coming soon template)\b",
    re.IGNORECASE,
)


class _SignalHTMLParser(HTMLParser):
    """Extract structural, SEO, asset, and conversion signals from HTML."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.has_viewport = False
        self.meta_description = ""
        self.in_title = False
        self.title_parts: list[str] = []
        self.in_h1 = False
        self.h1_parts: list[str] = []
        self.h1_texts: list[str] = []
        self.img_count = 0
        self.img_missing_alt = 0
        self.mixed_content_urls: list[str] = []
        self.form_count = 0
        self.unactioned_forms = 0
        self.tel_links = 0
        self.mailto_links = 0
        self.whatsapp_links = 0
        self.html_lang = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag_l = tag.lower()
        attr_map = {k.lower(): (v or "") for k, v in attrs}

        if tag_l == "html":
            self.html_lang = attr_map.get("lang", "").strip()
        elif tag_l == "meta":
            name = attr_map.get("name", "").lower().strip()
            if name == "viewport":
                self.has_viewport = True
            elif name == "description" and not self.meta_description:
                self.meta_description = attr_map.get("content", "").strip()
        elif tag_l == "title":
            self.in_title = True
        elif tag_l == "h1":
            self.in_h1 = True
            self.h1_parts = []
        elif tag_l == "img":
            self.img_count += 1
            if not attr_map.get("alt", "").strip():
                self.img_missing_alt += 1
            self._check_mixed_url(attr_map.get("src", ""))
        elif tag_l in {"script", "iframe", "source"}:
            self._check_mixed_url(attr_map.get("src", ""))
        elif tag_l == "link":
            self._check_mixed_url(attr_map.get("href", ""))
        elif tag_l == "form":
            self.form_count += 1
            action = attr_map.get("action", "").strip()
            if not action or action == "#":
                self.unactioned_forms += 1
        elif tag_l == "a":
            href = attr_map.get("href", "").strip().lower()
            if href.startswith("tel:"):
                self.tel_links += 1
            elif href.startswith("mailto:"):
                self.mailto_links += 1
            elif "wa.me/" in href or "api.whatsapp.com" in href:
                self.whatsapp_links += 1

    def handle_endtag(self, tag: str) -> None:
        tag_l = tag.lower()
        if tag_l == "title":
            self.in_title = False
        elif tag_l == "h1" and self.in_h1:
            self.in_h1 = False
            text = " ".join("".join(self.h1_parts).split())
            if text:
                self.h1_texts.append(text[:160])

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)

    def _check_mixed_url(self, raw_url: str) -> None:
        url = raw_url.strip()
        if url.lower().startswith("http://") and len(self.mixed_content_urls) < 10:
            self.mixed_content_urls.append(url[:160])


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req: Any, fp: Any, code: int, msg: str, headers: Any, newurl: str) -> None:
        return None


def normalize_url(url: str) -> str:
    raw = url.strip()
    if "://" not in raw:
        raw = f"https://{raw}"
    return raw


def check_tls_cert(host: str, port: int = 443, timeout: float = 6.0) -> dict[str, Any]:
    ctx = ssl.create_default_context()
    try:
        with (
            socket.create_connection((host, port), timeout=timeout) as sock,
            ctx.wrap_socket(sock, server_hostname=host) as ssock,
        ):
            cert = ssock.getpeercert()
            not_after = cert.get("notAfter") if cert else None
            days_rem = None
            if not_after:
                expires = dt.datetime.strptime(not_after, "%b %d %H:%M:%S %Y %Z").replace(
                    tzinfo=dt.UTC
                )
                days_rem = (expires - dt.datetime.now(dt.UTC)).days
            return {"valid": True, "expires_at": not_after, "days_remaining": days_rem, "error": None}
    except (OSError, ssl.SSLError, ValueError) as exc:
        return {"valid": False, "expires_at": None, "days_remaining": None, "error": str(exc)[:180]}


def _fetch_once(url: str, timeout: float = 10.0, follow_redirects: bool = True) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    opener = (
        urllib.request.build_opener()
        if follow_redirects
        else urllib.request.build_opener(_NoRedirectHandler())
    )
    t0 = time.monotonic()
    try:
        with opener.open(req, timeout=timeout) as resp:
            raw_bytes = resp.read(512_000)
            elapsed_ms = int((time.monotonic() - t0) * 1000)
            return {
                "ok": True,
                "status_code": resp.status,
                "final_url": resp.geturl(),
                "location": resp.headers.get("Location"),
                "ttfb_ms": elapsed_ms,
                "body": raw_bytes.decode("utf-8", errors="replace"),
                "bytes": len(raw_bytes),
                "error": None,
            }
    except urllib.error.HTTPError as err:
        elapsed_ms = int((time.monotonic() - t0) * 1000)
        return {
            "ok": False,
            "status_code": err.code,
            "final_url": url,
            "location": err.headers.get("Location") if err.headers else None,
            "ttfb_ms": elapsed_ms,
            "body": "",
            "bytes": 0,
            "error": f"HTTP {err.code}",
        }
    except (urllib.error.URLError, OSError, ValueError) as exc:
        elapsed_ms = int((time.monotonic() - t0) * 1000)
        return {
            "ok": False,
            "status_code": 0,
            "final_url": url,
            "location": None,
            "ttfb_ms": elapsed_ms,
            "body": "",
            "bytes": 0,
            "error": str(exc)[:180],
        }


def analyze_html(html_text: str, final_url: str, status_code: int) -> dict[str, Any]:
    """Parse HTML text into structured telemetry and deterministic defect flags."""
    parser = _SignalHTMLParser()
    parser.feed(html_text)
    parser.close()

    title = " ".join("".join(parser.title_parts).split())
    shortcodes = sorted(set(SHORTCODE_RE.findall(html_text)))[:10]
    placeholders = sorted({m.lower() for m in PLACEHOLDER_RE.findall(html_text)})[:10]

    signals = {
        "html_lang": parser.html_lang,
        "has_viewport": parser.has_viewport,
        "title": title[:160],
        "title_length": len(title),
        "meta_description_length": len(parser.meta_description),
        "h1_count": len(parser.h1_texts),
        "h1_texts": parser.h1_texts[:5],
        "img_count": parser.img_count,
        "img_missing_alt": parser.img_missing_alt,
        "mixed_content_urls": parser.mixed_content_urls if final_url.startswith("https://") else [],
        "form_count": parser.form_count,
        "unactioned_forms": parser.unactioned_forms,
        "tel_links": parser.tel_links,
        "mailto_links": parser.mailto_links,
        "whatsapp_links": parser.whatsapp_links,
        "unrendered_shortcodes": shortcodes,
        "placeholder_hits": placeholders,
    }

    deficiencies: list[dict[str, str]] = []

    def add_defect(issue: str) -> None:
        deficiencies.append({"issue": issue, "observed_at": final_url, "source": "probe"})

    if status_code >= 400 or status_code == 0:
        add_defect(f"Homepage unreachable or returned error status ({status_code}).")
        return {"html_signals": signals, "auto_deficiencies": deficiencies}

    if not parser.has_viewport:
        add_defect("Missing <meta name='viewport'> tag; layout is non-responsive on mobile.")
    if not title:
        add_defect("Empty or missing <title> tag.")
    if len(parser.meta_description) == 0:
        add_defect("Missing <meta name='description'> tag on homepage.")
    if len(parser.h1_texts) == 0:
        add_defect("Missing <h1> heading on homepage.")
    if final_url.startswith("https://") and parser.mixed_content_urls:
        add_defect(
            f"HTTPS page loads {len(parser.mixed_content_urls)} insecure http:// asset(s)."
        )
    if parser.unactioned_forms > 0:
        add_defect(
            f"Detected {parser.unactioned_forms} HTML <form> element(s) with empty or '#' action attribute."
        )
    if shortcodes:
        add_defect(f"Unrendered CMS shortcodes visible in HTML: {', '.join(shortcodes[:3])}.")
    if placeholders:
        add_defect(f"Template placeholder copy detected in live HTML: {', '.join(placeholders[:3])}.")
    if parser.img_count >= 4 and parser.img_missing_alt >= max(3, parser.img_count // 2):
        add_defect(
            f"{parser.img_missing_alt} of {parser.img_count} homepage images are missing alt attributes."
        )

    return {"html_signals": signals, "auto_deficiencies": deficiencies}


def probe_url(raw_url: str, timeout: float = 10.0) -> dict[str, Any]:
    """Run live transport, TLS, indexability, and HTML defect probes for a URL."""
    target = normalize_url(raw_url)
    parsed = urllib.parse.urlparse(target)
    host = parsed.hostname or ""

    http_url = f"http://{host}{parsed.path or '/'}"
    http_check = _fetch_once(http_url, timeout=timeout, follow_redirects=False)
    http_redirects_https = bool(
        http_check["status_code"] in {301, 302, 307, 308}
        and (http_check.get("location") or "").lower().startswith("https://")
    )

    tls_info = check_tls_cert(host, timeout=min(timeout, 6.0)) if host else {"valid": False, "error": "no host"}
    main_res = _fetch_once(target, timeout=timeout, follow_redirects=True)
    final_url = main_res["final_url"]
    parsed_final = urllib.parse.urlparse(final_url)
    base_origin = f"{parsed_final.scheme}://{parsed_final.netloc}"

    robots_res = _fetch_once(f"{base_origin}/robots.txt", timeout=min(timeout, 6.0))
    sitemap_res = _fetch_once(f"{base_origin}/sitemap.xml", timeout=min(timeout, 6.0))

    analyzed = analyze_html(main_res["body"], final_url, main_res["status_code"])
    deficiencies = list(analyzed["auto_deficiencies"])

    if main_res["status_code"] in {200, 201} and not http_redirects_https and http_check["status_code"] == 200:
        deficiencies.append(
            {
                "issue": "Plain HTTP (http://) returns 200 directly without redirecting to HTTPS.",
                "observed_at": http_url,
                "source": "probe",
            }
        )
    if not tls_info.get("valid"):
        deficiencies.append(
            {
                "issue": f"TLS certificate check failed: {tls_info.get('error')}",
                "observed_at": f"https://{host}/",
                "source": "probe",
            }
        )
    if main_res["status_code"] == 200 and robots_res["status_code"] == 404:
        deficiencies.append(
            {
                "issue": "/robots.txt returns HTTP 404.",
                "observed_at": f"{base_origin}/robots.txt",
                "source": "probe",
            }
        )
    if main_res["status_code"] == 200 and sitemap_res["status_code"] == 404:
        deficiencies.append(
            {
                "issue": "/sitemap.xml returns HTTP 404.",
                "observed_at": f"{base_origin}/sitemap.xml",
                "source": "probe",
            }
        )

    return {
        "probed_at": dt.datetime.now(dt.UTC).isoformat(timespec="seconds"),
        "input_url": target,
        "final_url": final_url,
        "status_code": main_res["status_code"],
        "ttfb_ms": main_res["ttfb_ms"],
        "html_bytes": main_res["bytes"],
        "http_redirects_to_https": http_redirects_https,
        "tls": tls_info,
        "robots_status": robots_res["status_code"],
        "sitemap_status": sitemap_res["status_code"],
        "html_signals": analyzed["html_signals"],
        "auto_deficiencies": deficiencies,
        "error": main_res["error"],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic site telemetry prober")
    parser.add_argument("url", nargs="?", help="Single URL to probe")
    parser.add_argument("--batch-in", type=Path, help="checked_discovery.json to batch-probe")
    parser.add_argument("--out-dir", type=Path, help="Directory for per-candidate probe JSON files")
    parser.add_argument("--timeout", type=float, default=10.0, help="HTTP timeout seconds")
    args = parser.parse_args()

    if args.batch_in:
        payload = json.loads(args.batch_in.read_text(encoding="utf-8"))
        candidates = payload.get("to_verify", [])
        out_dir = args.out_dir or args.batch_in.parent / "probes"
        out_dir.mkdir(parents=True, exist_ok=True)
        summary: dict[str, Any] = {}
        for cand in candidates:
            website = cand.get("website")
            slug = re.sub(r"[^a-z0-9]+", "-", str(cand.get("company", "")).lower()).strip("-")[:50] or "item"
            if website:
                result = probe_url(str(website), timeout=args.timeout)
                (out_dir / f"{slug}.probe.json").write_text(
                    json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8"
                )
                summary[slug] = {
                    "status_code": result["status_code"],
                    "defects": len(result["auto_deficiencies"]),
                }
            else:
                summary[slug] = {"status_code": None, "defects": 0}
        print(json.dumps({"probed": len(summary), "results": summary}, indent=2))
        return 0

    if not args.url:
        parser.error("Provide a URL or --batch-in.")
    result = probe_url(args.url, timeout=args.timeout)
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
