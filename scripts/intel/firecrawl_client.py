#!/usr/bin/env python3
"""Remote Firecrawl v2 client with deterministic stdlib & browser-escalation fallbacks.

Strictly uses Firecrawl Cloud (https://api.firecrawl.dev) with zero-cost budget
guards (Markdown-only scrapes, max 3 pages/site, batch credit cap, disk cache)
and falls back cleanly to stdlib HTML extraction if credentials, credits, or
rate limits fail.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

REMOTE_API_BASE = "https://api.firecrawl.dev"
USER_AGENT = "L0Labs-IntelFetcher/1.0 (+https://level0labs.dev)"
SKIP_EXT_RE = re.compile(
    r"\.(?:jpg|jpeg|png|gif|webp|svg|ico|css|js|woff2?|ttf|eot|mp4|mp3|zip|rar)(\?|$)",
    re.IGNORECASE,
)

PRIORITY_KEYWORDS: dict[str, tuple[str, ...]] = {
    "A": ("contact", "about", "product", "capabilit", "machin", "facility", "quality", "iso"),
    "B": ("contact", "about", "team", "work", "portfolio", "case-stud", "service", "studio"),
}

COMMON_SUBPATHS: dict[str, tuple[str, ...]] = {
    "A": ("/contact", "/contact-us", "/about", "/about-us", "/products"),
    "B": ("/contact", "/about", "/work", "/team", "/services"),
}


class _VisibleTextParser(HTMLParser):
    """Extract readable text plus explicit tel/mailto/WhatsApp links from HTML."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self._skip_depth = 0
        self.chunks: list[str] = []
        self.links: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag_l = tag.lower()
        if tag_l in {"script", "style", "noscript", "svg"}:
            self._skip_depth += 1
            return
        if tag_l == "a":
            href = dict(attrs).get("href") or ""
            href_s = href.strip()
            low = href_s.lower()
            if low.startswith(("tel:", "mailto:")) or "wa.me/" in low or "api.whatsapp.com" in low:
                self.links.append(href_s)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() in {"script", "style", "noscript", "svg"} and self._skip_depth > 0:
            self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0:
            cleaned = " ".join(data.split())
            if cleaned:
                self.chunks.append(cleaned)


def html_to_markdown_text(html_text: str) -> str:
    """Convert raw HTML into concise plain text with extracted contact links."""
    parser = _VisibleTextParser()
    parser.feed(html_text)
    parser.close()
    body = "\n".join(parser.chunks)
    if parser.links:
        unique_links = list(dict.fromkeys(parser.links))[:20]
        body += "\n\n## Extracted Contact Links\n" + "\n".join(f"- {u}" for u in unique_links)
    return body[:16_000]


def load_firecrawl_key(repo_root: Path | None = None) -> str | None:
    """Resolve FIRECRAWL_API_KEY from env or gitignored .env without logging it."""
    env_val = os.environ.get("FIRECRAWL_API_KEY", "").strip()
    if env_val:
        return env_val

    root = repo_root or Path(__file__).resolve().parent.parent.parent
    env_file = root / ".env"
    if not env_file.is_file():
        return None

    for line in env_file.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        k, v = stripped.split("=", 1)
        if k.strip() == "FIRECRAWL_API_KEY":
            cleaned = v.strip().strip('"').strip("'")
            return cleaned or None
    return None


def _normalize_url(raw_url: str) -> str:
    url = raw_url.strip()
    if "://" not in url:
        url = f"https://{url}"
    return url


def _host_key(url: str) -> str:
    host = (urllib.parse.urlparse(_normalize_url(url)).hostname or "").lower()
    return host.removeprefix("www.")


def select_target_urls(
    base_url: str,
    mapped_links: list[Any],
    track: str = "A",
    max_pages: int = 3,
) -> list[str]:
    """Pick homepage + highest-signal contact/about/offerings subpages up to max_pages."""
    norm_base = _normalize_url(base_url)
    base_host = _host_key(norm_base)
    keywords = PRIORITY_KEYWORDS.get(track, PRIORITY_KEYWORDS["A"])

    scored: list[tuple[int, str]] = []
    seen: set[str] = {norm_base.rstrip("/")}

    for item in mapped_links:
        raw = item.get("url") if isinstance(item, dict) else str(item or "")
        raw = raw.strip()
        if not raw or SKIP_EXT_RE.search(raw):
            continue
        parsed = urllib.parse.urlparse(raw)
        if parsed.scheme not in {"http", "https"} or _host_key(raw) != base_host:
            continue
        canonical = raw.rstrip("/")
        if canonical in seen:
            continue
        seen.add(canonical)

        path_l = (parsed.path or "").lower()
        score = 0
        for idx, kw in enumerate(keywords):
            if kw in path_l:
                score += (len(keywords) - idx) * 10
        if len(path_l.strip("/").split("/")) <= 2:
            score += 3
        if score > 0:
            scored.append((score, raw))

    scored.sort(key=lambda pair: (-pair[0], len(pair[1])))
    selected = [norm_base] + [url for _, url in scored[: max(0, max_pages - 1)]]
    return selected[:max_pages]


def _post_firecrawl(
    endpoint: str,
    payload: dict[str, Any],
    api_key: str,
    timeout: float = 20.0,
) -> dict[str, Any]:
    url = f"{REMOTE_API_BASE}{endpoint}"
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "User-Agent": USER_AGENT,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            parsed = json.loads(resp.read().decode("utf-8", errors="replace"))
            return {"ok": True, "status": resp.status, "body": parsed, "error": None}
    except urllib.error.HTTPError as err:
        err_text = err.read().decode("utf-8", errors="replace")[:240]
        return {"ok": False, "status": err.code, "body": None, "error": f"HTTP {err.code}: {err_text}"}
    except (urllib.error.URLError, OSError, TimeoutError, json.JSONDecodeError) as exc:
        return {"ok": False, "status": 0, "body": None, "error": str(exc)[:180]}


def _fetch_stdlib_page(url: str, timeout: float = 10.0) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read(384_000).decode("utf-8", errors="replace")
            return {
                "url": resp.geturl(),
                "status_code": resp.status,
                "markdown": html_to_markdown_text(raw),
                "error": None,
            }
    except urllib.error.HTTPError as err:
        return {"url": url, "status_code": err.code, "markdown": "", "error": f"HTTP {err.code}"}
    except (urllib.error.URLError, OSError, TimeoutError) as exc:
        return {"url": url, "status_code": 0, "markdown": "", "error": str(exc)[:180]}


def _stdlib_fallback(base_url: str, track: str, max_pages: int, reason: str) -> dict[str, Any]:
    norm_base = _normalize_url(base_url)
    parsed = urllib.parse.urlparse(norm_base)
    origin = f"{parsed.scheme}://{parsed.netloc}"

    pages: list[dict[str, Any]] = [_fetch_stdlib_page(norm_base)]
    for subpath in COMMON_SUBPATHS.get(track, COMMON_SUBPATHS["A"]):
        if len(pages) >= max_pages:
            break
        res = _fetch_stdlib_page(f"{origin}{subpath}")
        if res["status_code"] == 200 and len(res["markdown"]) >= 120:
            pages.append(res)

    total_chars = sum(len(p["markdown"]) for p in pages)
    home_code = pages[0]["status_code"] if pages else 0
    needs_browser = total_chars < 250 or home_code in {0, 403, 429, 503}

    return {
        "fetched_at": dt.datetime.now(dt.UTC).isoformat(timespec="seconds"),
        "input_url": norm_base,
        "extraction_source": "stdlib_fallback",
        "fallback_reason": reason,
        "credits_used": 0,
        "mapped_urls": [p["url"] for p in pages],
        "pages": pages,
        "needs_browser_fallback": needs_browser,
    }


def fetch_site_intel(
    raw_url: str,
    track: str = "A",
    api_key: str | None = None,
    max_pages: int = 3,
    budget_remaining: int = 10,
    post_fn: Any = _post_firecrawl,
) -> dict[str, Any]:
    """Fetch clean Markdown via remote Firecrawl v2, with automatic stdlib/browser fallback."""
    norm_url = _normalize_url(raw_url)
    if not api_key:
        return _stdlib_fallback(norm_url, track, max_pages, reason="FIRECRAWL_API_KEY not configured")
    if budget_remaining < 2:
        return _stdlib_fallback(norm_url, track, max_pages, reason="Per-batch Firecrawl credit cap reached")

    credits_used = 0
    map_res = post_fn("/v2/map", {"url": norm_url, "limit": 25}, api_key)
    if map_res["status"] == 429:
        time.sleep(2.0)
        map_res = post_fn("/v2/map", {"url": norm_url, "limit": 25}, api_key)

    if map_res["status"] in {401, 402, 429} or (not map_res["ok"] and map_res["status"] >= 500):
        return _stdlib_fallback(norm_url, track, max_pages, reason=f"Firecrawl map fallback ({map_res['error']})")

    if map_res["status"] > 0:
        credits_used += 1

    mapped_links = (map_res.get("body") or {}).get("links") or []
    target_urls = select_target_urls(norm_url, mapped_links, track=track, max_pages=max_pages)

    pages: list[dict[str, Any]] = []
    quota_exhausted = False
    for page_url in target_urls:
        if credits_used >= budget_remaining:
            break
        scrape_res = post_fn(
            "/v2/scrape",
            {"url": page_url, "formats": ["markdown"], "onlyMainContent": False},
            api_key,
        )
        if scrape_res["status"] == 429:
            time.sleep(2.0)
            scrape_res = post_fn(
                "/v2/scrape",
                {"url": page_url, "formats": ["markdown"], "onlyMainContent": False},
                api_key,
            )

        if scrape_res["status"] in {401, 402}:
            quota_exhausted = True
            fallback = _stdlib_fallback(
                norm_url, track, max_pages, reason=f"Firecrawl credit/auth limit ({scrape_res['error']})"
            )
            fallback["credits_used"] = credits_used
            return fallback

        if scrape_res["status"] > 0:
            credits_used += 1

        if scrape_res["ok"]:
            data = (scrape_res.get("body") or {}).get("data") or {}
            meta = data.get("metadata") or {}
            pages.append(
                {
                    "url": meta.get("sourceURL") or page_url,
                    "status_code": int(meta.get("statusCode") or 200),
                    "markdown": str(data.get("markdown") or "")[:16_000],
                    "error": None,
                }
            )
        else:
            pages.append(
                {
                    "url": page_url,
                    "status_code": int(scrape_res["status"] or 0),
                    "markdown": "",
                    "error": scrape_res["error"],
                }
            )

    if not pages and not quota_exhausted:
        fallback = _stdlib_fallback(norm_url, track, max_pages, reason="Firecrawl returned 0 pages")
        fallback["credits_used"] = credits_used
        return fallback

    total_chars = sum(len(p["markdown"]) for p in pages)
    needs_browser = total_chars < 250
    return {
        "fetched_at": dt.datetime.now(dt.UTC).isoformat(timespec="seconds"),
        "input_url": norm_url,
        "extraction_source": "firecrawl_remote",
        "fallback_reason": None,
        "credits_used": credits_used,
        "mapped_urls": [u for u in target_urls],
        "pages": pages,
        "needs_browser_fallback": needs_browser,
    }


def _slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:50] or "item"


def main() -> int:
    parser = argparse.ArgumentParser(description="Remote Firecrawl v2 + fallback fetcher")
    parser.add_argument("url", nargs="?", help="Single URL to fetch")
    parser.add_argument("--track", choices=["A", "B"], default="A")
    parser.add_argument("--batch-in", type=Path, help="checked_discovery.json to batch-fetch")
    parser.add_argument("--out-dir", type=Path, help="Directory for cached scrape JSON files")
    parser.add_argument("--max-pages", type=int, default=3)
    parser.add_argument("--max-credits", type=int, default=90)
    args = parser.parse_args()

    api_key = load_firecrawl_key()

    if args.batch_in:
        payload = json.loads(args.batch_in.read_text(encoding="utf-8"))
        candidates = payload.get("to_verify", [])
        out_dir = args.out_dir or args.batch_in.parent / "scrapes"
        out_dir.mkdir(parents=True, exist_ok=True)

        credits_spent = 0
        results: dict[str, Any] = {}
        for idx, cand in enumerate(candidates):
            website = cand.get("website")
            slug = _slugify(str(cand.get("company", "")))
            out_file = out_dir / f"{slug}.json"
            if not website:
                results[slug] = {"source": "none", "credits_used": 0}
                continue
            if out_file.exists():
                cached = json.loads(out_file.read_text(encoding="utf-8"))
                results[slug] = {
                    "source": cached.get("extraction_source", "cached"),
                    "credits_used": 0,
                    "cached": True,
                }
                continue

            budget_left = max(0, args.max_credits - credits_spent)
            fetched = fetch_site_intel(
                str(website),
                track=args.track,
                api_key=api_key,
                max_pages=args.max_pages,
                budget_remaining=budget_left,
            )
            credits_spent += int(fetched.get("credits_used") or 0)
            out_file.write_text(json.dumps(fetched, indent=2, ensure_ascii=False), encoding="utf-8")
            results[slug] = {
                "source": fetched["extraction_source"],
                "pages": len(fetched["pages"]),
                "credits_used": fetched["credits_used"],
                "needs_browser_fallback": fetched["needs_browser_fallback"],
            }
            if api_key and idx + 1 < len(candidates) and fetched["extraction_source"] == "firecrawl_remote":
                time.sleep(0.6)

        print(
            json.dumps(
                {
                    "remote_key_configured": bool(api_key),
                    "credits_spent": credits_spent,
                    "max_credits": args.max_credits,
                    "candidates": results,
                },
                indent=2,
            )
        )
        return 0

    if not args.url:
        parser.error("Provide a URL or --batch-in.")
    res = fetch_site_intel(args.url, track=args.track, api_key=api_key, max_pages=args.max_pages)
    print(json.dumps(res, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
