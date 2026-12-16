# OSINT Pipeline — MacGyver Reuse Scan
**Generated:** 2026-08-12  
**Scope:** 24 tool wrappers in `C:\North_Star_Projects\osint-pipeline\tools\`  
**Purpose:** Before rewriting anything broken, identify what npm packages, APIs, or existing patterns can replace or supplement the current wrappers.

---

## The Short Answer First

> **Highest-leverage single reuse opportunity:**  
> **Add the `hibp` npm package (or direct HIBP v3 API with key) as a drop-in for `breach-check.js`.**  
> But that's table stakes. The REAL highest-leverage move is this:  
> **The entire Python CLI tier (sherlock, holehe, maigret, social-analyzer, theharvester) shares one failure mode: the `.venv` Python environment.** If the venv is broken, missing, or pip-outdated, all 5 tools fail simultaneously. Installing `username-checker` (npm) gives you a native Node alternative for the username trio without any Python dependency — and `deep-email-validator` (npm) gives you the holehe email-registration equivalent in pure Node. That one swap eliminates the Python venv as a single point of failure for ~20% of the pipeline.

---

## Tool-by-Tool Analysis

### 1. `eva.js`
| Field | Detail |
|-------|--------|
| **What it does** | Email validation: format check, DNS/MX lookup, disposable detection, free-provider flagging |
| **API/CLI** | HTTP API: Disify (free, no auth) + Cloudflare DNS-over-HTTPS (backup MX lookup) |
| **Paid API?** | No — 100% free |
| **Implementation quality** | **Clean and solid.** Well-structured, dual-source with graceful fallback, proper timeouts, good result schema. This is one of the better tools. |
| **npm alternative** | `deep-email-validator` (npm, active 2026) — does format + MX + disposable + SMTP check natively in Node. `email-validator-node` (zero deps, TypeScript) for lighter format+MX. |
| **Recommendation** | **Keep.** Current implementation is good. Could optionally supplement with `deep-email-validator` for the SMTP probe layer, but it's not broken. |

---

### 2. `google-dorks.js`
| Field | Detail |
|-------|--------|
| **What it does** | Multi-category Brave Search dork queries (13 categories: identity, social, professional, legal, corporate, financial, government, reputation, news, documents, contact, property, AZ contractor) |
| **API/CLI** | Brave Search API (`BRAVE_API_KEY` required) |
| **Paid API?** | Yes — `BRAVE_API_KEY` from .env. Brave Data for Search API has a free tier (2000 queries/month) and paid tiers. |
| **Implementation quality** | **Excellent.** One of the most sophisticated tools. Has disambiguation context builder (2026-06-16 bugfix for common-name collision), parallel rate-limited execution, 13 category generators, sanitized logging. This is the backbone of the pipeline. |
| **npm alternative** | None needed. Brave Search doesn't have an official Node SDK. Current raw fetch pattern is correct. |
| **Recommendation** | **Keep as-is.** Consider caching results by query hash to reduce API spend on repeat targets. |

---

### 3. `wayback.js`
| Field | Detail |
|-------|--------|
| **What it does** | Wayback Machine CDX API — searches Internet Archive for snapshots of a target's email domain and email string |
| **API/CLI** | HTTP: `web.archive.org/cdx/search/cdx` (free, no auth) |
| **Paid API?** | No |
| **Implementation quality** | **Clean, but blocked.** Has a known network-block detection fix (2026 patch). The code is correct; the problem is the network environment. Timeout reduced to 8s to fail fast. |
| **npm alternative** | No useful npm package. The CDX API is simple enough that raw fetch is correct. The `wayback-machine` npm package (0.2.1, 9 years old) is dead. |
| **Recommendation** | **Keep.** Network block is an infrastructure problem, not a code problem. If firewall is ever resolved, this tool will work. Could try routing through a proxy env variable. |

---

### 4. `thatsthem.js`
| Field | Detail |
|-------|--------|
| **What it does** | People search — finds addresses, phones, associated records for an email/name. Was originally ThatsThem.com scraper; **fully rewritten** to use Brave Search + Epieos API + Gravatar |
| **API/CLI** | Brave Search API (paid key) + Epieos (free, no auth) + Gravatar (free, no auth) |
| **Paid API?** | Brave key required. Epieos + Gravatar are free. |
| **Implementation quality** | **Good.** The original ThatsThem scrape is dead (bot challenge). New implementation is a multi-source aggregator. Epieos is the real gem here — it maps email → Google ID → linked accounts. |
| **npm alternative** | No npm equivalent for people-search aggregation. Epieos doesn't have a Node SDK. |
| **Recommendation** | **Keep.** The rename to `peopleSearch` internally is fine but consider renaming the file to `people-search.js` to match its actual function. Consider adding Hunter.io free tier for email-to-name resolution. |

---

### 5. `breach-check.js`
| Field | Detail |
|-------|--------|
| **What it does** | Checks email against breach databases. Currently uses Cybernews free API + Leak-Lookup. Also generates a HIBP hash + manual URL as a fallback. |
| **API/CLI** | HTTP: Cybernews free API, Leak-Lookup free API. HIBP is NOT called (manual URL only). |
| **Paid API?** | No currently active paid call. HIBP v3 requires a paid key ($3.50/mo). |
| **Implementation quality** | **Partially working / degraded.** Cybernews and Leak-Lookup APIs are unreliable free tiers. The Cybernews API endpoint format may have changed. HIBP is the gold standard but is explicitly skipped due to no key. |
| **npm alternative** | **`hibp`** (npm, v15.2.1, published Jan 2026, active TypeScript SDK) — the best unofficial HIBP client. Wraps all v3 endpoints. Requires `HIBP_API_KEY`. |
| **Recommendation** | **Supplement with `hibp` npm package.** Add `HIBP_API_KEY` to .env. HIBP v3 breached account endpoint is $3.50/month and is the most authoritative breach source. This is the highest-confidence single upgrade for this tool. |

---

### 6. `social-scan.js`
| Field | Detail |
|-------|--------|
| **What it does** | Checks if an email is registered on platforms: GitHub (API), Gravatar (API), WordPress (signup probe), Discord (blocked), Pinterest (API probe). Also generates username-based URL list. |
| **API/CLI** | Mix of public APIs and sign-up probes. GitHub API (no auth, rate-limited), Gravatar API (free). WordPress/Pinterest probes are fragile scrapes. |
| **Paid API?** | No |
| **Implementation quality** | **Partially working / fragile.** GitHub + Gravatar sections are solid. WordPress and Pinterest probes are fragile and likely broken. Discord section explicitly returns `null`. |
| **npm alternative** | No npm package provides this exact email-to-platform mapping. The `holehe.js` tool (Python CLI) does this much better across 120+ sites. |
| **Recommendation** | **Keep GitHub + Gravatar checks, delete/stub WordPress/Pinterest probes.** The overlap with `holehe.js` is significant — social-scan.js could be a fast Node-native pre-check before firing holehe. |

---

### 7. `whois.js`
| Field | Detail |
|-------|--------|
| **What it does** | Domain intelligence: RDAP lookup (registration dates, registrar, registrant), DNS MX/TXT/A records via Cloudflare DoH, web presence fingerprinting (platform detection, title), domain age + trust scoring |
| **API/CLI** | RDAP (free, no auth), Cloudflare DNS-over-HTTPS (free), `nslookup` system binary, direct HTTPS probe |
| **Paid API?** | No |
| **Implementation quality** | **Excellent.** One of the most thorough tools in the pipeline. Multi-method with proper fallbacks. RDAP is the modern replacement for WHOIS and is used correctly. SPF/MX/TXT parsing is solid. |
| **npm alternative** | `@cleandns/whois-rdap` (npm, v1.0.52, updated Aug 2025) exists but the current custom implementation is better — it adds DNS probing, web fingerprinting, and trust scoring that no npm package does. |
| **Recommendation** | **Keep as-is.** This is a high-quality custom implementation that outperforms any available npm package. |

---

### 8. `sherlock.js`
| Field | Detail |
|-------|--------|
| **What it does** | Username enumeration across 400+ social networks by spawning the **Sherlock Python CLI** from `.venv/Scripts/sherlock.exe` |
| **API/CLI** | Python CLI: `.venv/Scripts/sherlock.exe` (must be installed in venv) |
| **Paid API?** | No — Sherlock is open source |
| **Implementation quality** | **Clean wrapper, brittle dependency.** The Node.js wrapper is well-written (stdout parsing, multi-username, timeout handling). The brittle part is the venv dependency. If sherlock isn't installed or the venv is broken, this returns nothing. |
| **npm alternative** | **`username-checker`** (npm, v0.2.1, Dec 2024, TypeScript-first, inspired by Sherlock) — native Node, no Python needed. Also `sherlock-js` on GitHub (170+ sites, pure JS). Neither covers as many sites as the real Sherlock (400+). |
| **Recommendation** | **Keep + Supplement.** Keep the Python CLI wrapper for thoroughness. Add `username-checker` as a fast Node-native fallback that runs when venv is unavailable. |

---

### 9. `holehe.js`
| Field | Detail |
|-------|--------|
| **What it does** | Checks if an email is registered on 120+ services using password-reset fingerprinting. Spawns **holehe Python CLI** from `.venv/Scripts/holehe.exe`. Does NOT alert the target. |
| **API/CLI** | Python CLI: `.venv/Scripts/holehe.exe` |
| **Paid API?** | No — holehe is open source |
| **Implementation quality** | **Clean wrapper, Python venv dependency.** The wrapper is correct. Holehe's output parsing handles registered/not-registered/rate-limited states. The `--only-used` flag support is a nice touch. 3-minute timeout is appropriate. |
| **npm alternative** | No direct npm equivalent for email → account registration probing across 120 sites. `social-scan.js` covers ~5 platforms natively. Epieos API covers some of this. |
| **Recommendation** | **Keep.** No npm replacement. The Python venv dependency is the only risk. Ensure `pip install holehe` is in the venv setup script. |

---

### 10. `phoneinfoga.js`
| Field | Detail |
|-------|--------|
| **What it does** | Phone number OSINT: carrier, country, line type (VoIP/mobile/landline), timezone, web footprint. Spawns **PhoneInfoga Go binary** from `tools/bin/phoneinfoga.exe` |
| **API/CLI** | Go binary: `tools/bin/phoneinfoga.exe`. The binary itself calls Numverify API internally (needs a key in PhoneInfoga config). |
| **Paid API?** | PhoneInfoga itself is free/OSS. Numverify scanner requires `NUMVERIFY_API_KEY` in PhoneInfoga's config. |
| **Implementation quality** | **Clean wrapper, binary dependency.** Wrapper is correct. The Go binary path is well-isolated (`tools/bin/`). Output parsing is basic — relies on text parsing of stdout. |
| **npm alternative** | No npm package matches PhoneInfoga's scope. `phone` (npm) does basic E.164 parsing. `libphonenumber-js` does country/carrier detection but no OSINT web footprint. |
| **Recommendation** | **Keep.** No npm equivalent. Ensure `phoneinfoga.exe` is present in `tools/bin/`. Consider switching to PhoneInfoga's HTTP API mode (`phoneinfoga serve`) for more reliable output than stdout parsing. |

---

### 11. `maigret.js`
| Field | Detail |
|-------|--------|
| **What it does** | Username OSINT across 3000+ sites. More thorough than Sherlock. Spawns **Maigret Python module** via `python -m maigret`. Capped to top 250 sites to avoid timeout. |
| **API/CLI** | Python module: `.venv/Scripts/python.exe -m maigret` |
| **Paid API?** | No — open source |
| **Implementation quality** | **Good wrapper with multiple bugfixes.** Has fixes for: argparse `-o` flag rejection (2026-07-14), Unicode crash on Windows cp1252, alive-progress control code stripping, PYTHONUTF8 env fix. Stdout parsing fallback is smart. |
| **npm alternative** | `username-checker` (npm) covers fewer sites but is native Node. No npm equivalent for 3000-site coverage. |
| **Recommendation** | **Keep + Supplement with `username-checker` as Node-native fast path.** The Python venv is the single point of failure for both maigret and sherlock — worth adding a native Node fallback. |

---

### 12. `theharvester.js`
| Field | Detail |
|-------|--------|
| **What it does** | Domain/company RECON: emails, subdomains, hosts, IPs from dozens of sources (bing, brave, crtsh, duckduckgo, hackertarget, etc.). Spawns theHarvester Python script from `tools/theHarvester-repo/theHarvester.py` |
| **API/CLI** | Python script: `.venv/Scripts/python.exe tools/theHarvester-repo/theHarvester.py` |
| **Paid API?** | Free sources are used by default. Some sources (binaryedge, fullhunt, etc.) require their own API keys in theHarvester config. |
| **Implementation quality** | **Functional but brittle.** Depends on a repo checkout inside `tools/` (`theHarvester-repo/`). Output parsing from stdout is regex-based. JSON output file is read as backup. |
| **npm alternative** | No npm equivalent for subdomain/email harvesting at this scale. `crt.sh` can be queried directly via fetch for cert transparency records (free). |
| **Recommendation** | **Keep + add direct crt.sh fetch.** The `crtsh` source in theHarvester is often the most valuable. A 20-line native Node fetch to `https://crt.sh/?q=%25.domain.com&output=json` gives the same data without Python. |

---

### 13. `social-analyzer.js`
| Field | Detail |
|-------|--------|
| **What it does** | Social media profile detection across 1000+ sites by username. Spawns **social-analyzer Python console-script** from `.venv/Scripts/social-analyzer`. |
| **API/CLI** | Python: `.venv/Scripts/social-analyzer` (console-script shim, not importable as module) |
| **Paid API?** | No — open source |
| **Implementation quality** | **Good wrapper with bugfixes.** Has fix for hyphenated module name issue (2026-07-14), PYTHONUTF8 fix, timeout handler. JSON output parsed from stdout. Has overlap with sherlock + maigret (all do username enumeration). |
| **npm alternative** | `social-analyzer` npm package exists (v1.0.0, 4 years old — effectively dead). The Python version is the active one. |
| **Recommendation** | **Keep but reconsider overlap.** sherlock + maigret + social-analyzer all do username enumeration. Consider running only 1-2 of these per investigation. social-analyzer's 1000-site claim vs. maigret's 3000+ makes maigret the better choice if you have to pick one Python tool. |

---

### 14. `shodan-api.js`
| Field | Detail |
|-------|--------|
| **What it does** | Internet-wide device/service reconnaissance: host info by IP, search by query, DNS resolve/reverse. Uses **direct Shodan API calls** (not CLI, specifically because the Python CLI has a `pkg_resources` bug on Python 3.12). |
| **API/CLI** | REST API: `api.shodan.io` — requires `SHODAN_API_KEY` |
| **Paid API?** | **Yes.** Shodan free API is heavily limited (no search filters, 1 result/query). Useful Shodan requires a paid plan (~$69/year). |
| **Implementation quality** | **Clean.** Well-structured direct API calls, proper error handling, result saving. The decision to skip the CLI and use direct API calls is correct. |
| **npm alternative** | **`shodan-client`** (npm, v3.2.0) — but it's 6 years old and may not cover recent API changes. The current direct HTTPS implementation is more maintainable and doesn't add a dependency. |
| **Recommendation** | **Keep as-is.** The custom implementation is better than the stale npm package. Ensure `SHODAN_API_KEY` is in .env. |

---

### 15. `sec-edgar.js`
| Field | Detail |
|-------|--------|
| **What it does** | SEC EDGAR filings: company search, filing history, financial facts (XBRL), insider trading (Form 4), executive compensation (DEF 14A), comprehensive investigation mode |
| **API/CLI** | REST APIs: `efts.sec.gov` and `data.sec.gov` — **free, no auth required** (uses User-Agent header for identification) |
| **Paid API?** | No — SEC EDGAR is a public government API |
| **Implementation quality** | **Excellent.** Rate limiting, retry logic, CIK padding, comprehensive filing coverage, file saving. This is one of the most complete tools in the pipeline. |
| **npm alternative** | **`sec-edgar-toolkit`** (npm, v1.0.0, Aug 2025) or **`sec-api`** (npm, paid service) — but the current implementation directly hits the free EDGAR API without any 3rd-party dependency or cost. `sec-edgar-toolkit` could simplify some code but isn't worth the swap since the current tool works well. |
| **Recommendation** | **Keep as-is.** A government API with no auth requirements and a clean implementation — this is textbook MacGyver: using what exists rather than paying for a wrapper. |

---

### 16. `hudsonrock.js`
| Field | Detail |
|-------|--------|
| **What it does** | Infostealer compromise check: checks if email/username/domain/IP appears in known stealer logs (credential theft malware data). Uses HudsonRock Cavalier API. |
| **API/CLI** | REST API: `cavalier.hudsonrock.com/api/json/v2/osint-tools/` |
| **Paid API?** | **Partially.** The `/osint-tools/` endpoint (used here) is a free unauthenticated tier — 50 req/10s. The full Cavalier platform requires a paid subscription. |
| **Implementation quality** | **Clean and well-structured.** Multi-identifier support (email, username, domain, IP), proper risk level calculation, good error handling. Uses the correct free endpoint. |
| **npm alternative** | No npm package. No official HudsonRock SDK. The direct REST API call pattern used here is the correct approach. |
| **Recommendation** | **Keep.** The free tier at the `/osint-tools/` endpoint is legitimate and functional. Monitor if HudsonRock restricts this endpoint. |

---

### 17. `dehashed.js`
| Field | Detail |
|-------|--------|
| **What it does** | Breach database search with actual credential data: leaked emails, usernames, passwords, hashed passwords, names, phones, addresses. The most comprehensive breach source. |
| **API/CLI** | REST API: `api.dehashed.com` — requires `DEHASHED_API_KEY` + `DEHASHED_EMAIL` (Basic auth) |
| **Paid API?** | **Yes.** DeHashed requires a paid subscription. Plans start at ~$5.49/month. Each query has a per-query cost model. |
| **Implementation quality** | **Clean.** Standard HTTPS request with Basic auth, proper response parsing, breach de-duplication, file saving. |
| **npm alternative** | No official npm package. No unofficial one worth using. The direct API call pattern is correct. |
| **Recommendation** | **Keep.** Requires paid key. If `DEHASHED_API_KEY` is not in .env, this tool silently fails at initialization but doesn't crash. |

---

### 18. `searchbug.js`
| Field | Detail |
|-------|--------|
| **What it does** | Professional people search / skip tracing: name + location → addresses, phones. Reverse phone lookup. Real data from professional databases used by PIs and collection agencies. |
| **API/CLI** | REST API: `data.searchbug.com/api/search.aspx` — requires `SEARCHBUG_API_KEY` + `SEARCHBUG_UID` |
| **Paid API?** | **Yes.** Pay-per-query: $0.05/query. Requires prepaid balance ($10–$5000). Account ID `12731744` is hardcoded as default. This is a professional-grade paid data API. |
| **Implementation quality** | **Clean.** POST with form-encoded params, XML/JSON response parsing, query variant builder. Properly handles Searchbug's unusual API format. |
| **npm alternative** | No npm equivalent for paid professional people-search APIs. Whitepages Pro, BeenVerified, and Spokeo all have similar APIs but no npm packages. |
| **Recommendation** | **Keep.** This is the highest-quality people-search data source in the pipeline (professional PI/skip-tracing tier). Requires funded account. |

---

### 19. `az-roc.js`
| Field | Detail |
|-------|--------|
| **What it does** | Arizona Registrar of Contractors license lookup. Downloads official ROC CSV datasets directly, caches them 7 days, searches by company name, person name (qualifying party), or license number. Includes disciplinary actions and pending applications. |
| **API/CLI** | Direct CSV download from `roc.az.gov` via `curl.exe` with `https` fallback. No API key required. |
| **Paid API?** | No — official state government data |
| **Implementation quality** | **Excellent.** Sophisticated CSV parsing (RFC-4180 compliant), 7-day caching, curl-first with https fallback (to bypass Cloudflare TLS fingerprinting), full-field normalization with legacy aliases. One of the most robust tools. |
| **npm alternative** | No npm package for Arizona contractor data. This is a custom government-data scraper. |
| **Recommendation** | **Keep as-is.** This is a MacGyver masterpiece — uses the official CSV instead of scraping the Cloudflare-protected website. |

---

### 20. `courtrecords.js`
| Field | Detail |
|-------|--------|
| **What it does** | Civil/criminal litigation lookup by party name. PRIMARY: CourtListener REST API v4 (federal RECAP dockets). FALLBACK scaffold: UniCourt for state-trial (Maricopa/Pima Superior) — marked as scaffold/unimplemented. |
| **API/CLI** | REST API: `courtlistener.com/api/rest/v4/search/` — optional `COURTLISTENER_API_TOKEN` (anonymous works at ~5 req/min). UniCourt requires `UNICOURT_API_KEY`. |
| **Paid API?** | CourtListener: free with optional token. UniCourt: paid (enterprise API agreement). |
| **Implementation quality** | **Clean and honest.** CourtListener section is complete and working. UniCourt section is explicitly a scaffold with comments showing exactly what to implement at onboarding. Good normalized output shape. |
| **npm alternative** | **`@us-legal-tools/courtlistener-sdk`** (npm, published Aug 2025) — a proper TypeScript SDK wrapping the same API. Could replace the custom fetch implementation for less code. |
| **Recommendation** | **Keep CourtListener section. Consider `@us-legal-tools/courtlistener-sdk` to simplify.** The SDK is newer and more complete. The UniCourt scaffold is fine as-is until a key is procured. |

---

### 21. `reddit-search.js`
| Field | Detail |
|-------|--------|
| **What it does** | Search Reddit posts by query (email, username, name, company). Uses Reddit's public JSON search API. |
| **API/CLI** | HTTP: `reddit.com/search.json` and `old.reddit.com/search.json` — no auth |
| **Paid API?** | No — but Reddit actively blocks server IPs with 403. Reddit's official API (OAuth2) now requires registration. |
| **Implementation quality** | **Functional with known blocker.** Has dual-endpoint fallback. The `blocked` flag in the error result is the right design. The fix comment accurately describes why it fails: Reddit blocks server/datacenter IPs. |
| **npm alternative** | **`snoowrap`** (npm) — the most complete Reddit API wrapper, requires OAuth2 credentials. `reddit-fetch` (npm) — simpler. Neither help with the IP block; OAuth2 credentials would be needed. |
| **Recommendation** | **Keep + add `REDDIT_CLIENT_ID`/`REDDIT_CLIENT_SECRET` to .env.** OAuth2 Reddit API uses different endpoints that don't get IP-blocked the same way. `snoowrap` would be the right npm supplement here. |

---

### 22. `usps.js`
| Field | Detail |
|-------|--------|
| **What it does** | USPS address validation using the new OAuth2 v3 Addresses API (legacy XML API was retired Jan 2026). Returns DPV confirmation (Y/D/S = deliverable, N = not deliverable). Degrades gracefully when no credentials. |
| **API/CLI** | REST API: `apis.usps.com/addresses/v3/address` — requires `USPS_CLIENT_ID` + `USPS_CLIENT_SECRET` (USPS Developer Portal app) |
| **Paid API?** | Free — USPS Developer Portal is free to register |
| **Implementation quality** | **Excellent.** Proper OAuth2 token caching with expiry, smart address parser (handles city/state-only fragments gracefully), DPV status mapping, correct v3 API endpoints. Recently updated from the dead legacy XML API. |
| **npm alternative** | No npm package for USPS v3 API. The legacy npm packages all target the deprecated XML API. |
| **Recommendation** | **Keep as-is.** Well-written and uses the current API version. Ensure `USPS_CLIENT_ID`/`USPS_CLIENT_SECRET` are in .env. |

---

### 23. `az-corporation-commission.js`
| Field | Detail |
|-------|--------|
| **What it does** | Arizona Corporation Commission entity/officer lookup. PRIMARY: OpenCorporates REST API (with token). FALLBACK: Brave Search dorks against bizapedia, opencorporates, ecorp.azcc.gov. Direct AZCC site is dead (Salesforce 403). |
| **API/CLI** | OpenCorporates API (`OPENCORPORATES_API_TOKEN`) + Brave Search API (`BRAVE_API_KEY`). Falls back gracefully when token absent. |
| **Paid API?** | OpenCorporates requires API token (paid for production use). Brave API key required for fallback. |
| **Implementation quality** | **Excellent.** One of the most architecturally sophisticated tools. Dual-path with clean fallback, entity/officer deduplication, legacy-shape back-compat, SERP entity parser is remarkably capable. |
| **npm alternative** | `opencorporates` npm package (v3.0.3, 7 years old, unmaintained) — the current custom implementation is far superior. |
| **Recommendation** | **Keep as-is.** The custom implementation is better than any available npm package. Add `OPENCORPORATES_API_TOKEN` to .env for full data quality. |

---

## Summary Table

| Tool | What it does | npm alternative | API/CLI | Status | Keep/Replace/Supplement |
|------|-------------|-----------------|---------|--------|------------------------|
| `eva.js` | Email validation (format, MX, disposable) | `deep-email-validator` | Disify API + CloudFlare DoH (free) | ✅ Clean & working | **Keep** |
| `google-dorks.js` | 13-category Brave Search dorks | None needed | Brave Search API (paid key) | ✅ Excellent | **Keep** |
| `wayback.js` | Wayback Machine CDX archive search | None useful | web.archive.org CDX (free) | ⚠️ Network-blocked | **Keep** (infra fix needed) |
| `thatsthem.js` | People search (Brave + Epieos + Gravatar) | None | Brave API + Epieos (free) + Gravatar (free) | ✅ Working | **Keep** (consider renaming file) |
| `breach-check.js` | Email breach lookup (Cybernews + Leak-Lookup) | **`hibp`** (npm) | Cybernews (free, unreliable) | ⚠️ Degraded | **Supplement with `hibp` + HIBP_API_KEY** |
| `social-scan.js` | Email → platform presence (GH, Gravatar, etc.) | None (holehe is better) | Public APIs + probes | ⚠️ Partially broken | **Keep GH/Gravatar, drop WP/Pinterest probes** |
| `whois.js` | Domain RDAP + DNS + web fingerprint | `@cleandns/whois-rdap` (inferior) | RDAP + Cloudflare DoH (free) | ✅ Excellent | **Keep** |
| `sherlock.js` | Username search across 400+ sites | **`username-checker`** (npm) | Python CLI `.venv/sherlock.exe` | ⚠️ venv-dependent | **Keep + Supplement with `username-checker`** |
| `holehe.js` | Email → account registration on 120+ sites | None | Python CLI `.venv/holehe.exe` | ⚠️ venv-dependent | **Keep** (no Node equivalent) |
| `phoneinfoga.js` | Phone OSINT (carrier, type, web footprint) | None | Go binary `tools/bin/phoneinfoga.exe` | ⚠️ Binary-dependent | **Keep** |
| `maigret.js` | Username search across 3000+ sites | **`username-checker`** (npm, partial) | Python module `.venv/python -m maigret` | ⚠️ venv-dependent | **Keep + Supplement** |
| `theharvester.js` | Domain email/subdomain/host recon | None (add crt.sh fetch) | Python script `theHarvester-repo/` | ⚠️ Repo-dependent | **Keep + add crt.sh native fetch** |
| `social-analyzer.js` | Username → 1000+ site presence | `social-analyzer` npm (dead) | Python console-script `.venv/` | ⚠️ venv-dependent, overlaps sherlock | **Keep but deprioritize** |
| `shodan-api.js` | IP/service reconnaissance | `shodan-client` npm (stale) | Shodan REST API (paid key) | ✅ Clean | **Keep** |
| `sec-edgar.js` | SEC filings, insider trading, financials | `sec-edgar-toolkit` (npm, unnecessary) | SEC EDGAR REST (free, no auth) | ✅ Excellent | **Keep** |
| `hudsonrock.js` | Infostealer compromise check | None | HudsonRock Cavalier free tier | ✅ Clean | **Keep** |
| `dehashed.js` | Comprehensive breach credentials lookup | None | DeHashed API (paid key) | ✅ Clean | **Keep** |
| `searchbug.js` | Professional people search / skip tracing | None | Searchbug API (paid, $0.05/query) | ✅ Clean | **Keep** |
| `az-roc.js` | AZ contractor license lookup (official CSV) | None | roc.az.gov CSV download (free) | ✅ Excellent | **Keep** |
| `courtrecords.js` | Court/litigation records by party name | **`@us-legal-tools/courtlistener-sdk`** | CourtListener API (free) | ✅ Working | **Keep + Consider SDK** |
| `reddit-search.js` | Reddit post search | **`snoowrap`** (npm, needs OAuth2) | reddit.com JSON API (IP-blocked) | ❌ Blocked | **Supplement with `snoowrap` + OAuth2 creds** |
| `usps.js` | USPS address validation (DPV) | None (legacy npm packages dead) | USPS API v3 OAuth2 (free) | ✅ Excellent | **Keep** |
| `az-corporation-commission.js` | AZ corp entity/officer lookup | `opencorporates` npm (dead) | OpenCorporates API + Brave fallback | ✅ Excellent | **Keep** |

---

## npm Packages Worth Adding

| Package | Version | Use Case | Cost |
|---------|---------|----------|------|
| **`hibp`** | 15.2.1 (Jan 2026) | HIBP v3 API client for `breach-check.js` | $3.50/mo API key |
| **`username-checker`** | 0.2.1 (Dec 2024) | Node-native Sherlock alternative / fallback for maigret+sherlock | Free |
| **`deep-email-validator`** | latest (2026) | SMTP-level email validation supplement for `eva.js` | Free |
| **`snoowrap`** | latest | Reddit OAuth2 API (bypass IP block in `reddit-search.js`) | Free (needs Reddit app registration) |
| **`@us-legal-tools/courtlistener-sdk`** | latest (Aug 2025) | Typed SDK for `courtrecords.js` | Free |

---

## The Python venv as Single Point of Failure

Five tools depend on the Python venv at `../.venv/`:

```
sherlock.js     → .venv/Scripts/sherlock.exe
holehe.js       → .venv/Scripts/holehe.exe
maigret.js      → .venv/Scripts/python.exe -m maigret
theharvester.js → .venv/Scripts/python.exe tools/theHarvester-repo/theHarvester.py
social-analyzer.js → .venv/Scripts/social-analyzer
```

If the venv is absent, broken, or pip-outdated, **all 5 tools fail simultaneously** with cryptic spawn errors. No single tool has a venv health check before it tries to spawn.

**Recommended fix:** Add a `venvCheck()` helper that verifies `.venv/Scripts/python.exe` exists and is executable before any Python spawn. Return a structured `{ error: 'venv_missing', tool: '...' }` result rather than an unhandled process error.

---

## Key Env Variables Required by This Pipeline

| Variable | Tool | Cost |
|----------|------|------|
| `BRAVE_API_KEY` | google-dorks, thatsthem, az-corporation-commission | Free tier: 2000 req/mo |
| `SHODAN_API_KEY` | shodan-api | ~$69/year |
| `DEHASHED_API_KEY` + `DEHASHED_EMAIL` | dehashed | ~$5.49/mo |
| `SEARCHBUG_API_KEY` + `SEARCHBUG_UID` | searchbug | $0.05/query prepaid |
| `HIBP_API_KEY` | (not yet wired) breach-check | $3.50/mo |
| `USPS_CLIENT_ID` + `USPS_CLIENT_SECRET` | usps | Free (USPS Developer Portal) |
| `OPENCORPORATES_API_TOKEN` | az-corporation-commission | Paid |
| `COURTLISTENER_API_TOKEN` | courtrecords | Free (optional) |
| `UNICOURT_API_KEY` + `UNICOURT_API_BASE` | courtrecords (scaffold only) | Paid enterprise |

---

## Top 5 Action Items (Priority Order)

1. **Add `hibp` npm + `HIBP_API_KEY`** — `breach-check.js` is the most-called tool and its current free sources are unreliable. HIBP v3 is $3.50/mo and is the authoritative breach source.

2. **Add `username-checker` npm as Node-native fallback** for the sherlock/maigret Python CLI pair. When venv fails, this keeps username enumeration alive.

3. **Add `snoowrap` + Reddit OAuth2 credentials** — reddit-search.js is fully blocked without these. The tool returns zero results on every investigation.

4. **Add a venv health check wrapper** — one function that validates `.venv/Scripts/python.exe` exists and returns a clean error for all 5 Python tools rather than a process spawn crash.

5. **Add direct crt.sh native fetch to `theharvester.js`** — `fetch('https://crt.sh/?q=%25.${domain}&output=json')` gives subdomain/cert data without any Python dependency. Run it in parallel with theHarvester.

---

*Scan completed 2026-08-12. Tools directory: `C:\North_Star_Projects\osint-pipeline\tools\`. Package.json has 4 deps: crypto, dotenv, express, node-fetch.*
