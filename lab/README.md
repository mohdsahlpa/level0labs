# `lab/` — L⁰ Applied Lab Instruments

> Standalone, zero-login, browser-local utilities engineered to run entirely on the client (WASM / Web Workers / Pure JS) with zero backend tracking.
> Structured as a clean top-level module so individual tools can graduate into standalone open-source or commercial repositories via `git subtree split`.

---

## Planned Initial Instruments

| Index | Instrument | Origin / DNA | Purpose |
| :--- | :--- | :--- | :--- |
| `LAB-01` | **Crockford-32 Industrial QR & Print Sheet Generator** | Derived from `sifl-qr` / `klna-track` | Generates error-resistant Crockford Base32 serial tags and print-ready thermal/A4 QR sheets with strict quiet zones for factories. |
| `LAB-02` | **Local-First CSV / Manufacturing Spec Inspector** | Derived from `local-data-wrangler` | Client-side WASM/OPFS table validator & profiler—zero file upload to external servers. |
| `LAB-03` | **SMB Site Baseline Checklist & Header Decoder** | Derived from `mfg-prospect-intel` + `01 / SECURITY` | Paste HTTP response headers or audit metrics to generate a clean Archival Chalk diagnostic summary. |

## Engineering Rules for `/lab` Tools
1. **100% Client-Side Privacy:** User data never leaves the browser.
2. **Design Token Compliance:** Inherit surfaces and typography directly from `../tokens/tokens.css`.
3. **Honest Status Tag:** Every tool declares `[INTERNAL R&D]`, `[PROTOTYPE]`, or `[DEPLOYED]` clearly in its header.
