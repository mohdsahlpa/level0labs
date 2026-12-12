#!/usr/bin/env python3
"""Unit tests for L0 labs shared prospect intelligence core."""

from __future__ import annotations

import datetime as dt
import json
import sys
import tempfile
import unittest
from pathlib import Path

INTEL_DIR = Path(__file__).resolve().parent
if str(INTEL_DIR) not in sys.path:
    sys.path.insert(0, str(INTEL_DIR))

from unittest.mock import patch

from firecrawl_client import (
    fetch_site_intel,
    html_to_markdown_text,
    load_firecrawl_key,
    select_target_urls,
)
from master import check_candidates, merge_ledger
from probe_site import analyze_html
from render_report import render_report
from score import evaluate_gates, score_batch, validate_candidate


def _base_candidate(track: str = "A", market: str = "local") -> dict:
    payload = {
        "id": "acme-test",
        "track": track,
        "market": market,
        "company": "Acme Forgings Pvt Ltd",
        "website": "https://acmeforgings.example.com",
        "city": "Thrissur",
        "region": "Kerala",
        "country": "IN",
        "segment": "Industrial components",
        "offerings": ["CNC turned components"],
        "entity_qualified": True,
        "rejection_reason": None,
        "icp": "A1" if track == "A" else "B1",
        "evidence": [
            {
                "claim": "operations",
                "statement": "Operates CNC shop in Thrissur.",
                "publisher": "Official Website",
                "url": "https://acmeforgings.example.com/about",
                "accessed": "2026-12-12",
                "confidence": "high",
                "independent": False,
                "contradiction": None,
            },
            {
                "claim": "operations",
                "statement": "Listed as GST-verified manufacturer.",
                "publisher": "IndiaMART",
                "url": "https://www.indiamart.com/acme-test/",
                "accessed": "2026-12-12",
                "confidence": "high",
                "independent": True,
                "contradiction": None,
            },
            {
                "claim": "location",
                "statement": "Verified plant pin in Thrissur.",
                "publisher": "Google Maps",
                "url": "https://www.google.com/maps/place/acme",
                "accessed": "2026-12-12",
                "confidence": "high",
                "independent": True,
                "contradiction": None,
            },
        ],
        "website_audit": {
            "status": "weak",
            "inspected_live": True,
            "probe_telemetry": {"status_code": 200, "ttfb_ms": 420, "http_redirects_to_https": False},
            "summary": "Unactioned contact form and missing mobile viewport.",
            "deficiencies": [
                {
                    "issue": "Missing <meta name='viewport'> tag.",
                    "observed_at": "https://acmeforgings.example.com/",
                    "source": "probe",
                }
            ],
        },
        "decision_makers": [
            {
                "name": "Ravi Menon",
                "title": "Managing Director",
                "profile_url": None,
                "confidence": "high",
                "contact_phone": "+91 98470 12345",
                "contact_phone_type": "whatsapp_business",
                "contact_email": None,
                "contact_source_url": "https://acmeforgings.example.com/contact",
            }
        ],
        "subscores": {
            "entity_legitimacy": {"rating": 14, "why": "Two-source confirmed."},
            "offering_clarity": {"rating": 13, "why": "Clear CNC part line."},
            "technical_opportunity": {"rating": 22, "why": "Probe found missing viewport."},
            "conversion_or_offload_gap": {"rating": 12, "why": "Broken enquiry form."},
            "activity_and_growth": {"rating": 8, "why": "Active 2026 reviews."},
            "decision_maker_reachability": {"rating": 9, "why": "Published WhatsApp Business."},
            "offer_fit": {"rating": 9, "why": "Clean fit for fixed-scope build."},
        },
        "facts": ["Missing viewport tag on homepage."],
        "inferences": ["Mobile B2B buyers struggle to submit RFQs."],
        "unresolved": [],
        "outreach_ready": {
            "recommended_tier": "L⁰ / build",
            "recommended_channel": "whatsapp_call" if market == "local" else "email_linkedin",
            "observed_facts": [
                "homepage has no mobile viewport meta tag",
                "contact form lacks a working submission handler",
            ],
            "why_worth_contacting": "Active plant losing mobile RFQ submissions.",
            "opening_angle": "noted two concrete issues on your site affecting buyer inquiries.",
            "brief_seed": {
                "client": "acme forgings",
                "discipline": "00",
                "scope": "b2b manufacturing website and rfq rebuild",
            },
        },
        "date_verified": "2026-12-12",
    }
    if track == "A":
        payload["track_a"] = {
            "export_evidence_level": "none",
            "export_evidence_summary": None,
            "gbp_applicable": True,
            "gbp_url": "https://www.google.com/maps/place/acme",
            "gbp_status": "found",
            "gbp_eligibility": "Likely eligible — requires owner confirmation",
            "gbp_notes": None,
            "gbp_phone": "+91 98470 12345",
        }
    else:
        payload["track_b"] = {
            "team_size_band": "6-15",
            "primary_stack": ["Figma", "Webflow"],
            "offload_signals": ["no_custom_engineering_case_studies"],
            "portfolio_urls_probed": ["https://acmeforgings.example.com/work"],
        }
    return payload


class TestIntelCore(unittest.TestCase):
    def test_probe_analyze_html_detects_defects(self) -> None:
        html = (
            "<html><head><title></title></head><body>"
            "<form action='#'><input type='text'></form>"
            "<p>Lorem ipsum dolor sit amet [rev_slider alias='hero']</p>"
            "<img src='http://cdn.example.com/a.jpg'>"
            "</body></html>"
        )
        res = analyze_html(html, "https://example.com/", 200)
        issues = " ".join(d["issue"] for d in res["auto_deficiencies"])
        self.assertIn("viewport", issues)
        self.assertIn("action attribute", issues)
        self.assertIn("shortcodes", issues)
        self.assertIn("http:// asset", issues)

    def test_validate_rejects_banned_copy_and_icp_mismatch(self) -> None:
        cand = _base_candidate(track="A")
        cand["icp"] = "B1"
        cand["outreach_ready"]["opening_angle"] = "We guarantee #1 rankings seamlessly."
        errs = validate_candidate(cand)
        self.assertTrue(any("does not match track" in e for e in errs))
        self.assertTrue(any("Banned hype/guarantee copy" in e for e in errs))

    def test_evaluate_gates_caps_unverified_dm(self) -> None:
        cand = _base_candidate(track="B", market="global")
        cand["decision_makers"][0]["contact_phone"] = None
        cand["decision_makers"][0]["contact_email"] = None
        gate = evaluate_gates(cand)
        self.assertEqual(gate["bucket"], "ranked")
        self.assertEqual(gate["dm_status"], "Unverified decision maker")
        # 14 + 13 + 22 + 12 + 8 + min(9,3) + 9 = 81
        self.assertEqual(gate["score"], 81)

    def test_two_source_gate_routes_to_partial(self) -> None:
        cand = _base_candidate(track="A")
        cand["evidence"] = [e for e in cand["evidence"] if not (e["claim"] == "operations" and e["independent"])]
        gate = evaluate_gates(cand)
        self.assertEqual(gate["bucket"], "partial")
        self.assertEqual(gate["verification_status"], "Partially verified")

    def test_end_to_end_score_merge_check_render(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            batch_dir = root / "batch"
            cdir = batch_dir / "candidates"
            cdir.mkdir(parents=True)

            cand_a = _base_candidate("A", "local")
            cand_b = _base_candidate("B", "global")
            cand_b["id"] = "nordic-studio"
            cand_b["company"] = "Nordic Brand Studio"
            cand_b["website"] = "https://nordicstudio.example.co.uk"
            cand_b["city"] = "London"
            cand_b["region"] = "England"
            cand_b["country"] = "UK"
            cand_b["decision_makers"][0]["contact_phone"] = None
            cand_b["decision_makers"][0]["contact_email"] = "founder@nordicstudio.example.co.uk"

            (cdir / "acme.json").write_text(json.dumps(cand_a), encoding="utf-8")
            (cdir / "nordic.json").write_text(json.dumps(cand_b), encoding="utf-8")

            ledger = score_batch(cdir, batch_dir)
            self.assertEqual(ledger["counts"]["ranked"], 2)

            report = render_report(batch_dir, "B", "global", "UK", "Design studios", "2026-12-12")
            self.assertTrue(report.exists())
            self.assertIn("Nordic Brand Studio", report.read_text(encoding="utf-8"))

            master_csv = root / "master.csv"
            top30_csv = root / "top30.csv"
            merge_summary = merge_ledger(master_csv, batch_dir / "ledger.json", top30_csv)
            self.assertEqual(merge_summary["master_total"], 2)
            self.assertTrue(top30_csv.exists())

            check_res = check_candidates(
                master_csv,
                [
                    {"company": "Nordic Brand Studio", "website": "https://nordicstudio.example.co.uk", "city": "London"},
                    {"company": "Fresh Studio", "website": "https://fresh.example.com", "city": "Berlin"},
                ],
                fresh_days=90,
                today=dt.date(2026, 12, 12),
            )
            self.assertEqual(check_res["skipped_count"], 1)
            self.assertEqual(check_res["to_verify_count"], 1)

    def test_firecrawl_select_urls_and_remote_happy_path(self) -> None:
        mapped = [
            {"url": "https://studio.example.com/assets/logo.png"},
            {"url": "https://external.example.org/contact"},
            {"url": "https://studio.example.com/blog/2026/news"},
            {"url": "https://studio.example.com/work"},
            {"url": "https://studio.example.com/contact"},
        ]
        chosen = select_target_urls("https://studio.example.com", mapped, track="B", max_pages=3)
        self.assertEqual(
            chosen,
            [
                "https://studio.example.com",
                "https://studio.example.com/contact",
                "https://studio.example.com/work",
            ],
        )

        def fake_post(endpoint: str, payload: dict, api_key: str) -> dict:
            if endpoint == "/v2/map":
                return {"ok": True, "status": 200, "body": {"success": True, "links": mapped}, "error": None}
            return {
                "ok": True,
                "status": 200,
                "body": {
                    "success": True,
                    "data": {
                        "markdown": "Studio work and contact desk: hello@studio.example.com " * 8,
                        "metadata": {"sourceURL": payload["url"], "statusCode": 200},
                    },
                },
                "error": None,
            }

        res = fetch_site_intel(
            "https://studio.example.com",
            track="B",
            api_key="fc-test-key",
            max_pages=3,
            budget_remaining=10,
            post_fn=fake_post,
        )
        self.assertEqual(res["extraction_source"], "firecrawl_remote")
        self.assertEqual(res["credits_used"], 4)
        self.assertFalse(res["needs_browser_fallback"])
        self.assertEqual(len(res["pages"]), 3)

    def test_firecrawl_402_and_missing_key_fallback(self) -> None:
        def fake_402(endpoint: str, payload: dict, api_key: str) -> dict:
            return {"ok": False, "status": 402, "body": None, "error": "HTTP 402: Payment Required"}

        with patch(
            "firecrawl_client._fetch_stdlib_page",
            return_value={
                "url": "https://acme.example.com",
                "status_code": 200,
                "markdown": html_to_markdown_text("<p>Short</p>"),
                "error": None,
            },
        ):
            res_402 = fetch_site_intel(
                "https://acme.example.com",
                track="A",
                api_key="fc-test-key",
                post_fn=fake_402,
            )
            self.assertEqual(res_402["extraction_source"], "stdlib_fallback")
            self.assertTrue(res_402["needs_browser_fallback"])

            res_nokey = fetch_site_intel("https://acme.example.com", track="A", api_key=None)
            self.assertEqual(res_nokey["extraction_source"], "stdlib_fallback")
            self.assertEqual(res_nokey["credits_used"], 0)

    def test_load_firecrawl_key_reads_dotenv(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / ".env").write_text("# comment\nFIRECRAWL_API_KEY='fc-dotenv-123'\n", encoding="utf-8")
            with patch.dict("os.environ", {"FIRECRAWL_API_KEY": ""}, clear=False):
                self.assertEqual(load_firecrawl_key(root), "fc-dotenv-123")


if __name__ == "__main__":
    unittest.main()
