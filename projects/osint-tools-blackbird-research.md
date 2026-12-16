# OSINT Tools Research — Blackbird & New Tool Evaluation
**Generated:** 2026-08-13  
**Purpose:** Evaluate Blackbird and other notable OSINT tools for addition to the Client Intelligence Pipeline  
**Researcher:** Aristotle subagent (osint-tools-research session)

---

## Current Pipeline (Baseline Reference)
Sherlock (400+ sites), Holehe, Maigret (~300 sites per Aaron's count — **note: actual Maigret is 3,000+ sites**, see below), theHarvester, social-analyzer, breach-check (Cybernews/Leak-Lookup), HIBP (coming), SearchBug, Shodan, Hunter.io, EVA email validator, Google Dorks, Wayback Machine, Whois, ThatsThem, SEC EDGAR, HudsonRock, DeHashed, AZ-ROC, court records

> ⚠️ **IMPORTANT CORRECTION:** Maigret is currently 3,000+ sites (not ~300). If Aaron's pipeline is running an old version, it should be updated immediately — this is a 10x coverage gap.

---

## TOOL #1: BLACKBIRD (Primary Research Target)

### Identity
- **GitHub:** https://github.com/p1ngul1n0/blackbird  
- **Author:** Lucas Antoniaci (p1ngul1n0) — Brazilian developer  
- **Note:** Aaron mentioned "Lucas Antonlaci" / "lukasgr" — the correct GitHub handle is **p1ngul1n0**, confirmed as the authoritative Blackbird OSINT repo. "lukasgr" and "lukas-gr" are not found — p1ngul1n0 is the right one.

### Q1: GitHub URL and Stars?
- **URL:** https://github.com/p1ngul1n0/blackbird  
- **Stars:** ~7,000 ⭐ (confirmed via watchers page: "Star 7k")  
- **Forks:** ~792  
- **Listed in:** Bellingcat's Online Investigation Toolkit (July 2026 update)

### Q2: Is it Actively Maintained?
- **Yes, actively maintained.** Latest main-branch commit per Bellingcat: **2025-07-13** (last checked June 2026)
- Open issues filed as recently as Jan 2026, bugs filed Dec 2025
- No formal GitHub releases/tags — ships via main branch rolling updates
- GitBook docs last updated July 2025
- **Verdict: Maintained, but no release cadence. Rolling HEAD deployments.**

### Q3: Exactly How Many Sites? vs Sherlock/Maigret?

| Tool | Sites Checked | Method |
|------|---------------|--------|
| **Blackbird** | **700–731** (Bellingcat screenshot shows 731 in one run) | WhatsMyName dataset (community-maintained, grows over time) |
| **Sherlock** | ~479–500 | Sherlock's own hardcoded list |
| **Maigret** | **3,000+** | Maigret's own database + profile parsing |
| **WhatsMyName (dataset)** | 700+ | The dataset Blackbird consumes |

**Key insight:** Blackbird is essentially a wrapper/consumer of the WhatsMyName dataset (600–731 sites) with added AI, PDF/CSV export, and metadata extraction on top. It does NOT maintain its own site database — it depends on the WhatsMyName community project.

### Q4: What Does `--ai` Flag Do? What Model/API?
- Sends **only the list of discovered site names** (not usernames, emails, or personal data) to Blackbird's own proprietary AI API
- Returns: **behavioral and technical profile summary** — e.g., "This user appears active on gaming, developer, and privacy-focused communities. Behavioral indicators suggest technical background."
- **API key:** Generated via `python blackbird.py --setup-ai` — this registers your IP for API key management and abuse prevention (noted by Bellingcat)
- **Model/Provider:** NOT disclosed publicly. It is Blackbird's own hosted API — not OpenAI, Anthropic, or a user-supplied key. Free with **daily usage limits** (unspecified limit)
- **No personal data transmitted** — only site names go to the AI
- AI results are included in `--pdf` exports
- **Limitation:** Proprietary black box API with unknown rate limits and no SLA. Could go offline.

### Q5: JSON/Structured Output for Pipeline Integration?
- **YES** — exports to: **JSON, CSV, PDF** (and HTTP response format)
- From OSINT Library: "exporting results in JSON, CSV, or PDF"
- Bellingcat confirms JSON and CSV output flags
- **Pipeline-friendly:** Run `python blackbird.py --username target --csv` or JSON flag; parse output

### Q6 & Q7: Python API or Just CLI?
- **CLI only** — no installable Python library API (not on PyPI)
- No importable Python module for programmatic use
- **Workaround for pipeline:** Subprocess call to `python blackbird.py`, parse JSON/CSV output
- Also has `--web` flag that launches a local web server (GUI at http://127.0.0.1:5000) — REST-queryable in theory
- **MailAccess** (see below) has actually integrated Blackbird's engine, so it can be called indirectly

### Q8: Rate Limiting Handling?
- Uses **parallel async requests** (Python async HTTP)
- Has `--proxy` flag for routing through proxy (for anonymity or regional bypass)
- No documented built-in per-site rate limiting or delay controls
- Since it checks 700+ sites in ~44 seconds (per Bellingcat demo), it hits them fast — may trigger rate limits on some sites
- **No explicit retry/backoff documented**

### Q9: Overlap with Sherlock/Maigret?
- **Substantial structural overlap with Sherlock** — both check site lists for username existence
- **Different dataset:** Blackbird uses WhatsMyName; Sherlock has its own list. Overlap is partial, NOT complete.
- **Blackbird's differentiators vs Sherlock:**
  - Broader NSFW/alternative platform coverage (Gab, Truth Social, fringe forums)
  - Email search capability (Sherlock is username-only)
  - AI behavioral profiling
  - Better metadata extraction (names, locations, avatars from discovered profiles)
  - PDF/structured exports with richer data
- **Sherlock's differentiators vs Blackbird:**
  - Better mainstream social network coverage (LinkedIn, ICQ, 9Gag, Letterboxd)
  - More mature false-positive filtering on mainstream sites
- **vs Maigret:** Maigret crushes both on raw site count (3,000+) and adds recursive identity expansion (finds new usernames from profiles and re-searches). Blackbird doesn't do this.
- **Conclusion:** Blackbird ≠ Sherlock substitute. They have complementary coverage. Blackbird ≈ Sherlock + WhatsMyName + AI layer.

### Q10: VERDICT — Add / Skip / Replace?

> **✅ ADD IT — Complementary layer to Sherlock, do NOT replace either**

**Justification:** Blackbird's WhatsMyName-backed NSFW/alternative platform coverage and email search fills a genuine gap vs Sherlock, while the AI behavioral profiling adds unique automated analysis; run all three (Sherlock + Blackbird + Maigret) for maximum coverage.

**Integration note:** Call via subprocess, parse `--csv` or JSON output; the `--ai` flag is a nice-to-have for reports but don't depend on it for pipeline automation (proprietary API with unknown limits).

---

## TOOL #2: MAIGRET — PIPELINE STATUS CHECK

### Current Status in Aaron's Pipeline
Aaron listed Maigret as "~300 sites." **This is outdated data.**

| Version | Sites |
|---------|-------|
| Old Maigret | ~300 |
| **Current Maigret** | **3,000+** |

- GitHub: https://github.com/soxoj/maigret  
- Stars: ~23,000 ⭐ (as of May 2026)  
- **Actively maintained by soxoj**, recent updates in 2025-2026  
- **Unique features not in pipeline:** Recursive identity mapping (finds linked usernames and searches those too), deep profile parsing (extracts real names, locations, linked accounts from profile pages), structured report output (JSON, TXT, PDF, HTML)  
- **Available via pip:** `pip install maigret` — can be called programmatically as a Python library

> ✅ **ACTION ITEM:** If the pipeline is running old Maigret, update it immediately. If it's current, no action needed — just update internal documentation.

---

## TOOL #3: MailAccess

### Identity
- **GitHub:** https://github.com/KatrielMoses/MailAccess  
- **Install:** `pip install mailaccess` (on PyPI)  
- **Updated:** Within last week (as of Aug 2026)

### What It Does
Email-first OSINT platform that fans out an email address across 2,500+ platforms and breach databases, returning a unified **identity graph** with confidence scoring.

### Key Capabilities
- **2,500+ platform coverage** (native Maigret + Sherlock + Nexfil + Blackbird + WhatsMyName + Holehe + user-scanner engines all integrated)
- **Identity graph** — correlates accounts, usernames, names, avatars, and breach data into a linked graph
- **Name Consensus Engine** — synthesizes name signals into CONFIRMED/PROBABLE/POSSIBLE/UNKNOWN bands with source citations
- **Credential Risk Score** — 0-100 exposure band with top drivers
- **Defender's Brief** — security-manager-ready risk summary
- **Domain email harvesting** — `mailaccess harvest-emails --domain company.com` discovers org emails via Common Crawl, GitHub, CT logs, keyservers, dorks
- **64 modules total**
- **Export formats:** JSON, CSV, PDF, Markdown, **STIX 2.1**, **Maltego XML** — exceptional for pipeline integration
- **API:** `pip install mailaccess` → Python-importable AND REST API via `mailaccess serve`
- **HIBP integration** with API key, HudsonRock integration built in
- **JSONL + CI/CD support** documented in integrations.md
- **No mandatory API keys** — runs without keys, optional keys expand coverage

### Pipeline Fit
- **Extremely high** — the most pipeline-ready email OSINT tool found
- `mailaccess investigate email@example.com -o report.json` → structured JSON directly
- Can replace Holehe entirely and meaningfully augments HIBP, HudsonRock, DeHashed workflow
- The domain email harvesting replaces part of theHarvester's role

### VERDICT
> **✅ STRONG ADD — Highest-value new tool found. Email-first, identity graph, 2500+ platforms, JSON/STIX output, pip installable.**

---

## TOOL #4: PRISM

### Identity
- **GitHub:** https://github.com/NovaCode37/Prism-platform  
- **Live demo:** https://getprism.su  
- **Deploy:** `docker compose up --build`

### What It Does
Self-hosted OSINT platform with 22+ modules, real-time web dashboard, AI analysis, OPSEC scoring.

### Key Capabilities
- Scans: domain, IP, email, phone, username
- **Modules include:** WHOIS, DNS, crt.sh, Wayback Machine, Shodan, VirusTotal, AbuseIPDB, Censys, dark web (Ahmia + DarkSearch), email reputation, SMTP verify, breach lookup, Blackbird (50+ sites), Maigret (3,000+ sites), Telegram, phone HLR, email headers, file metadata
- **AI analysis:** OpenRouter (Nvidia Nemotron) or Groq (Llama-3) — user-configurable, actual known models
- **OPSEC Score** — 0-100 aggregate exposure score
- **Webhook callbacks** with HMAC-signed payloads — Slack/Discord formatters
- **Standalone CLI:** `python cli.py scan example.com --json`
- **Scan history & comparison** — compare two scans side by side
- **Scheduled re-scans** via watchlist
- **Zero mandatory API keys** — 14/22 modules keyless
- **Stack:** FastAPI backend, Next.js frontend, Docker

### Pipeline Fit
- More of an **orchestration platform** than a single tool
- The CLI `--json` flag makes it scriptable
- **Problem:** Blackbird integration is limited to 50+ sites (not the full 700+); Maigret at 3,000+ is included
- **Overlap:** Combines Shodan, Wayback, Whois, breach lookup — would duplicate many existing pipeline tools
- Best value as a **standalone investigation dashboard**, not a pipeline component

### VERDICT
> **⚠️ CONDITIONAL — Skip as a pipeline tool; consider as a standalone investigation dashboard for Aaron to use interactively on cases.**

---

## TOOL #5: user-scanner (kaifcodec)

### Identity
- **GitHub:** https://github.com/kaifcodec/user-scanner  
- **Updated:** Aug 12, 2026 (yesterday — actively developed)  
- **Version:** 1.4.3.1

### What It Does
2-in-1 Email + Username OSINT suite, 375+ scan vectors (150+ email / 225+ username).

### Key Capabilities
- **Rich metadata scraping:** avatars, bios, follower counts, UIDs, seller statuses, account attributes
- **Cross-scan pivot engine:** mines handles, profile links, exposed emails from initial scans → auto-pivots to secondary targets
- **HudsonRock infostealer breach intel** via `--hudson` flag
- **High-throughput parallel engine** with `httpx` and `curl_cffi` + TLS fingerprint impersonation
- **Permutation & alias generation**
- JSON and TXT report output
- Updated very actively (daily commits visible)

### vs Pipeline
- Email scan coverage (150+ email vectors) partially overlaps Holehe but different platform set
- Username scan (225+ platforms) — smaller than Sherlock (479+), Blackbird (700+), Maigret (3,000+)
- The **pivot engine** (auto-expand to discovered usernames/emails) is unique and valuable
- HudsonRock is already in pipeline; this duplicates it

### VERDICT
> **⚠️ SKIP FOR NOW — Coverage is narrower than existing tools; pivot engine is interesting but MailAccess does this better with its identity graph. Revisit if pivot capability becomes a priority.**

---

## TOOL #6: EPIEOS (Reference — Not Open Source)

### What It Is
Web-based email/phone OSINT lookup service — submits email or phone, returns linked social accounts, Google profile data, carrier info.

### Key Capabilities  
- **Google account linkage** — uniquely surfaces Google profile data (maps contributions, reviews, etc.) from an email
- Phone reverse lookup
- Paid tiers: free (limited), Osinter €29.99/mo (30 full requests + API access)

### vs Pipeline
- The Google account data extraction is genuinely unique — not replicated by Holehe or MailAccess well
- API access is paid tier only
- Would complement, not replace, existing breach/email tools

### VERDICT
> **💰 OPTIONAL PAID ADD — If the pipeline handles investigations needing Google account linkage; evaluate for paid tier when budget allows. Skip for now.**

---

## SUMMARY TABLE

| Tool | Category | Coverage | Pipeline Fit | Output | Verdict |
|------|----------|----------|--------------|--------|---------|
| **Blackbird** | Username + Email | 700–731 sites | High | JSON/CSV/PDF | ✅ **ADD** |
| **Maigret (update check)** | Username | 3,000+ sites | High | JSON/TXT/PDF | ✅ **UPDATE if stale** |
| **MailAccess** | Email-first identity | 2,500+ platforms | Very High | JSON/CSV/STIX/Maltego | ✅ **STRONG ADD** |
| **PRISM** | All-in-one platform | 22+ modules | Low (pipeline) | JSON (CLI) | ⚠️ **Dashboard use only** |
| **user-scanner** | Email + Username | 375+ vectors | Medium | JSON/TXT | ⚠️ **SKIP for now** |
| **Epieos** | Email/Phone | Google linkage | Low (paid) | Web/API | 💰 **Paid optional** |

---

## PRIORITY RECOMMENDATIONS FOR PIPELINE

### Immediate Actions (this sprint)
1. **Add Blackbird** — `git clone https://github.com/p1ngul1n0/blackbird` → call via subprocess, parse JSON output. Run alongside Sherlock for complementary NSFW/alternative platform coverage. Add `--ai` flag to reports for behavioral summaries.
2. **Verify Maigret version** — if running <0.4.x (old, ~300 sites), update to current (3,000+ sites). This is potentially the highest-ROI fix with zero new tool cost.
3. **Add MailAccess** — `pip install mailaccess` is the single best new email OSINT integration. Provides identity graph, STIX output, domain harvesting, and integrates Holehe/HIBP/HudsonRock automatically. Could simplify pipeline architecture.

### Future Consideration
4. **PRISM** — Set up as an interactive investigation dashboard for Aaron (Docker, one command). Not a pipeline component — a standalone tool for case work.
5. **Epieos paid tier** — only if Google account linkage becomes a recurring need.

---

## NOTES ON AI ANALYSIS IN OSINT TOOLS

Both Blackbird and PRISM include AI analysis, but with important differences:

| Tool | AI Provider | Data Sent | Model | Cost |
|------|-------------|-----------|-------|------|
| **Blackbird `--ai`** | Blackbird's own API (opaque) | Site names only | Unknown/proprietary | Free (daily limit) |
| **PRISM** | OpenRouter (Nemotron) or Groq (Llama-3) | Full scan context | Named, open models | User-pays via API key |
| **MailAccess `[ml]`** | spaCy (local, NLP) | Local inference | spaCy NER models | Free, runs locally |

**Pipeline guidance:** Don't rely on Blackbird's AI API for automated pipelines — it's a black box with unspecified daily limits. PRISM's AI is better for interactive investigation. MailAccess's spaCy NER is the only one suitable for unattended batch processing.

---

*Report generated by Aristotle subagent. Sources: GitHub repos, Bellingcat toolkit (July 2026), dev.to, OSINT Bay, AlternativeTo, multiple community OSINT comparison guides. All data current as of 2026-08-13.*
