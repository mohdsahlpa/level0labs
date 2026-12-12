# `lab/` — L⁰ Applied Lab Instruments

> Standalone, zero-login, browser-local utilities engineered to run entirely on the client (WASM / Web Workers / Pure JS) with zero backend tracking.
> Structured as a clean top-level module so individual tools can graduate into standalone open-source or commercial repositories via `git subtree split`.

---

## Planned Initial Instruments

| Index | Instrument | Origin / DNA | Purpose |
| :--- | :--- | :--- | :--- |
| `lab-01` | **crockford-32 industrial qr & print sheet generator** | derived from `00 / L⁰ engineering` | standalone generator for error-resistant crockford base32 serial tags with mod-37 check digits and downloadable 2x2 thermal svg labels offline. |
| `lab-02` | **local-first csv / manufacturing spec inspector** | derived from `01 / L⁰ research` | client-side duckdb-wasm / opfs table validator & profiler with zero server upload. |
| `lab-03` | **http security header & baseline decoder** | derived from `02 / L⁰ cybersecurity` *(upcoming)* | paste raw http response headers locally to generate a plain-english csp/hsts audit summary. |

## Engineering Rules for `lab/` Tools
1. **100% Client-Side Privacy:** User data never leaves the browser.
2. **Design Token Compliance:** Inherit surfaces and typography directly from `../tokens/tokens.css`.
3. **Honest Status Tag:** Every tool declares `internal r&d`, `prototype`, or `deployed` clearly in its header.
