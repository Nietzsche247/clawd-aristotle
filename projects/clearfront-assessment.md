# Clearfront MCP — OSINT Pipeline Assessment
**Date:** 2026-08-14  
**Assessed by:** Aristotle (subagent)  
**Repo:** https://github.com/scottmartinanderson/clearfront  
**Version:** 2.7.3  
**License:** MIT  

---

## TL;DR Verdict

**SUPPLEMENT** — Do not replace the existing stack. Add Clearfront's evidence graph layer and the 4–5 tools it offers that we don't currently have. The overlap on username/email enumeration is high, but the BFS auto-pivot engine and exportable entity graph (GraphML/Mermaid/D3 JSON) are genuinely new capabilities worth ~2 days of integration work.

---

## 1. What Clearfront Actually Is

Clearfront is a Python OSINT agent (v2.7.3, MIT) with five interfaces:
- **Interactive REPL** (AI-driven)
- **Direct CLI** (no AI, subprocess tool calls)
- **Web console** (local, port 8080)
- **MCP server** (30 tools exposed over stdio to any MCP-compatible client)
- **Agent Skill** (agentskills.io standard)

The core value proposition is **not** the 30 individual tools (most wrap tools we already have) — it's the **auto-pivot BFS engine** and **EntityGraph correlation layer** that links findings across tools automatically.

---

## 2. The 30 Tools — Complete List

| Tool | Backend | New to us? |
|------|---------|-----------|
| `search_email` | holehe | ❌ We have holehe |
| `search_username` | Sherlock (300+ sites) | ❌ We have Sherlock |
| `search_maigret` | Maigret (3,400+ sites) | ❌ We have Maigret |
| `search_breach` | HIBP v3 | ❌ We have HIBP |
| `search_whois` | python-whois | ❌ We have WHOIS |
| `search_ip` | ipinfo.io | ❌ We have this class of tool |
| `search_domain` | sublist3r | ⚠️ We use theHarvester for overlap |
| `search_crt` | crt.sh (keyless) | ✅ **New** — CT log subdomain lookup |
| `search_wayback` | Internet Archive (keyless) | ❌ We have Wayback |
| `search_greynoise` | GreyNoise Community (free, 50/wk) | ✅ **New** — mass-scan vs. targeted actor classification |
| `generate_dorks` | Built-in | ❌ We have Google Dorks |
| `search_dorks_live` | Bright Data SERP / DuckDuckGo | ⚠️ We have dork gen, not live execution at scale |
| `search_paste` | psbdmp.ws | ✅ **New** — Pastebin dump search |
| `search_phone` | phoneinfoga | ⚠️ We don't have dedicated phone intel |
| `search_shodan` | Shodan API | ❌ We have Shodan |
| `search_virustotal` | VirusTotal v3 | ❌ We don't use VT currently but could |
| `search_ip2location` | IP2Location.io | ✅ **New** — VPN/Proxy/Tor/datacenter flags |
| `search_censys` | Censys API | ✅ **New** — internet-facing infra & certs |
| `search_abuseipdb` | AbuseIPDB v2 | ✅ **New** — IP abuse reputation/confidence score |
| `search_github` | GitHub REST API | ✅ **New** — commit-discovered emails, secret exposure |
| `search_dns` | dnspython (keyless) | ⚠️ We do DNS but not SPF/DMARC/DKIM analysis |
| `search_footprint` | SERP (Serper/BrightData/DDG) | ✅ **New** — entity-type-aware SERP footprint |
| `scrape_url` | Bright Data Web Unlocker | ✅ **New** — CAPTCHA-bypassing URL fetch |
| `search_gravatar` | Gravatar API (keyless) | ✅ **New** — linked accounts from email avatar |
| `search_emailrep` | EmailRep.io | ✅ **New** — email reputation/footprint summary |
| `search_hudsonrock` | Hudson Rock Cavalier (free) | ❌ We have HudsonRock |
| `search_exif` | exiftool | ✅ **New** — EXIF/GPS/XMP extraction |
| `search_crypto` | Public chain APIs | ✅ **New** — BTC/ETH balance & tx count |
| `search_harvester` | theHarvester | ❌ We have theHarvester |
| `search_exposure` | Composite (built-in) | ✅ **New** — composite IP risk report |

**Net new to our stack: ~11 tools** (crt.sh, GreyNoise, Pastebin, phone intel, IP2Location, Censys, AbuseIPDB, GitHub OSINT, EmailRep, Gravatar, EXIF, crypto, exposure composite)

---

## 3. The Evidence Graph — How It Actually Works

This is Clearfront's most differentiating feature and it's real, not marketing copy. Three source files implement it:

### `correlation.py` — Data Structures
- **`EntityType`** enum: EMAIL, USERNAME, DOMAIN, IP, PHONE, HASH, URL, PERSON, ORG, ASN
- **`Entity`** nodes: type + value + normalized value + **confidence float** + source_tools set
- **`Relationship`** edges: directed, typed (semantic kind label), with tool attribution and confidence
- **`EntityGraph`**: deduplicated directed graph with merge-on-duplicate logic (keeps highest confidence, unions source_tools)
- **Exports**: D3 JSON (node-link), GraphML (Gephi/yEd/Maltego-importable), Mermaid diagram

### `pivot.py` — Auto-Pivot BFS Engine
- Detects entity type from seed value (email/URL/IP/hash/phone/domain/username)
- Routes each entity to appropriate tools via a routing table
- Runs tools **concurrently** within each BFS depth layer via `asyncio.gather()`
- Extracts new entities from results via `EXTRACTOR_REGISTRY` (regex-based extractors)
- Enqueues newly found entities at confidence ≥ 0.6 for next BFS hop
- Budget caps: max_depth (default 2), max_entities (default 40), max_tool_calls (default 60)
- Graceful degradation: missing API keys skip tools, errors return empty string

### `corroboration.py` — Cross-Tool Signal
- **`CorroborationLedger`**: per-run tracker that annotates when multiple independent tools report the same profile URL
- Additive-only (never removes/merges what the model sees), appends `[corroboration]` note
- Treats same `host/handle` found by 2+ different tools as higher-confidence signal

### Exports
```
clearfront graph <target> --format all
# → target.graphml  (Gephi/yEd/Maltego)
# → target.json     (D3 node-link, machine-readable)
# → target.mmd      (Mermaid diagram)
```

**Confidence scoring**: Each entity has a float 0.0–1.0. Seed entities start at 1.0. Extracted entities get assigned confidence by extractors. When duplicate entities are merged, the higher confidence wins and source_tools union.

---

## 4. Overlap Assessment vs. Our Stack

### High Overlap (Tools We Already Have)
| Clearfront Tool | Our Tool | Delta |
|-----------------|----------|-------|
| search_email (holehe) | holehe | Zero delta |
| search_username (Sherlock) | Sherlock | Zero delta |
| search_maigret | Maigret 3221 sites | Our Maigret has slightly more sites |
| search_breach (HIBP) | HIBP | Zero delta |
| search_whois | WHOIS | Zero delta |
| search_hudsonrock | HudsonRock | Zero delta |
| search_harvester | theHarvester | Zero delta |
| search_shodan | Shodan | Zero delta |
| search_wayback | Wayback | Zero delta |
| generate_dorks | Google Dorks | Clearfront generates 12 dork URLs, we run them live |

### What Clearfront ADDS (Not in Our Stack)
1. **GreyNoise** — Is this IP a mass-scanner or targeted attacker? (50 free/week)
2. **Censys** — Certificate transparency + internet-facing infra search  
3. **AbuseIPDB** — IP abuse confidence score with report history
4. **crt.sh CT logs** — Keyless subdomain discovery from certificate transparency
5. **GitHub OSINT** — Commit-discovered emails, repo exposure, secret scanning
6. **Gravatar** — Linked accounts discoverable from email hash
7. **EmailRep.io** — Email reputation/footprint (complements HIBP)
8. **psbdmp.ws** — Pastebin dump search (we miss paste leaks currently)
9. **IP2Location** — VPN/Proxy/Tor/datacenter classification
10. **phoneinfoga** — Phone carrier, country, line type
11. **EXIF/GPS extraction** — Metadata from uploaded images/PDFs
12. **Crypto lookups** — BTC/ETH address reconnaissance
13. **Auto-pivot BFS** — Automated entity-to-entity chaining (we do this manually)
14. **EntityGraph exports** — Machine-readable GraphML/JSON/Mermaid correlation graphs
15. **Search footprint** — Entity-type-aware SERP footprinting (name/handle)
16. **Web Unlocker scraping** — CAPTCHA-bypassing page fetch (via Bright Data)

### What Clearfront Does NOT Replace
- **Blackbird** (700+ sites, different DB than Sherlock/Maigret)
- **SearchBug** ($0.05/query — people-search data aggregator, Clearfront has nothing like this)
- **EVA** (email verification/validation)
- **DeHashed** (breach data with plaintext)
- **AZ-ROC** (AZ-specific court/records lookup)
- **SEC EDGAR** (we have CompanyScope MCP; Clearfront doesn't touch this)
- **Court Records** (no equivalent)

---

## 5. Installation & Setup

### Python (Primary)
```bash
pip install clearfront

# Optional extras
pip install holehe sherlock-project sublist3r
# phoneinfoga requires separate binary download

# For web UI
pip install "clearfront[web]"
```

**Dependencies**: Python 3.10+. External binaries must be in PATH (holehe, sherlock, sublist3r, theHarvester, phoneinfoga). If a binary is absent, that tool returns an error string — all others still work.

### Docker
```bash
docker compose up --build
docker compose run --rm clearfront email target@example.com --json
```

### API Keys Required
- `ANTHROPIC_API_KEY` — Required only if using the AI REPL/agent; NOT needed for direct CLI or MCP tool calls
- `HIBP_API_KEY` — For breach search
- `SHODAN_API_KEY` — For Shodan
- `VIRUSTOTAL_API_KEY` — For VT
- `CENSYS_PAT` + `CENSYS_ORG_ID` — For Censys
- `ABUSEIPDB_API_KEY` — For AbuseIPDB
- `GITHUB_TOKEN` — Raises rate limit from 60 → 5000 req/h

**Keyless tools** (work without any API key): holehe, sherlock, maigret, python-whois, ipinfo.io (basic), crt.sh, Wayback Machine, GreyNoise (free tier), Gravatar, dnspython, psbdmp, phoneinfoga (basic), crypto chain APIs

---

## 6. Node.js Pipeline Integration

### Can Clearfront be called programmatically from our Node.js pipeline?

**Yes, via subprocess (recommended pattern):**

```javascript
const { spawn } = require('child_process');

// Direct CLI call — returns JSON
const result = await new Promise((resolve, reject) => {
  const proc = spawn('clearfront', ['email', 'target@example.com', '--json'], {
    env: { ...process.env, HIBP_API_KEY: 'xxx' }
  });
  let stdout = '';
  proc.stdout.on('data', d => stdout += d);
  proc.on('close', code => resolve(JSON.parse(stdout)));
  proc.on('error', reject);
});

// Graph export — auto-pivot from seed, outputs JSON
const graphProc = spawn('clearfront', [
  'graph', 'target@example.com',
  '--format', 'json',
  '--max-depth', '2',
  '--max-entities', '40',
  '--json'
]);
```

**Via MCP protocol (requires MCP client library):**
- Clearfront exposes all 30 tools over stdio MCP
- Node.js MCP client: `@modelcontextprotocol/sdk` 
- Start process: `python /path/to/clearfront/mcp_server.py`
- Call tools via JSON-RPC over stdio

**NOT a REST API** — no HTTP server, no socket. Must use subprocess or MCP stdio protocol.

### Subprocess Call Pattern Summary
```javascript
// Individual tool (fast, focused)
clearfront email <target> --json [-t 120]

// Auto-pivot graph (comprehensive, slower)
clearfront graph <target> --format json --max-depth 2

// Multi-target parallel (up to 10 targets)
clearfront multi target1,target2,target3

// All output supports: --json, -o <file>, --timeout N
```

---

## 7. What Clearfront REPLACES vs. ADDS

### REPLACES (Can Decommission)
**Nothing from our current stack** — every Clearfront tool that overlaps with ours either duplicates exact functionality (holehe, Sherlock, Maigret) or is inferior (Maigret: Clearfront wraps the same binary we already run). We'd be running duplicates, not replacements.

### ADDS (Net New Capability)
1. **Auto-pivot BFS engine** — Currently we manually chain leads; this automates entity-to-entity chaining with budget controls
2. **EntityGraph** — Machine-readable GraphML/D3/Mermaid correlation graph that links all findings — exportable to Gephi, Maltego, or visualized in D3
3. **GreyNoise** — IP actor classification (scanner vs targeted) — unique signal
4. **Censys** — CT log + infrastructure search — different angle than Shodan
5. **AbuseIPDB** — IP reputation with crowd-sourced abuse reports
6. **GitHub OSINT** — Commit-discovered emails + secret exposure scanning
7. **Gravatar** — Email → linked accounts (quick passive hit)
8. **EmailRep.io** — Email reputation summary
9. **psbdmp Paste search** — We're blind to paste leaks currently
10. **EXIF/GPS** — Image metadata (useful for photo evidence on profiles)
11. **Corroboration layer** — Cross-tool signal when 2+ tools independently find same profile (increases confidence automatically)

### SUPPLEMENTS (Better Together)
- **SearchBug + Clearfront**: SearchBug for people-search data ($0.05/query), Clearfront for digital footprint correlation
- **Blackbird + Clearfront**: Blackbird's 700+ sites (different DB) feeds into same investigation; Clearfront's graph connects the dots
- **DeHashed + Clearfront**: DeHashed for plaintext breach data, Clearfront's HIBP for breach existence check

---

## 8. Integration Effort Estimate

### Option A: Add as CLI subprocess tool (2–4 hours)
- `pip install clearfront` on the pipeline machine
- Install external binaries (holehe, sherlock, maigret, sublist3r)
- Add Node.js wrapper to call `clearfront graph <target> --format json`
- Parse JSON output, ingest into existing report structure
- **Risk:** Low. Clearfront's --json flag outputs structured data. Tool timeouts configurable.

### Option B: Wrap specific new tools only (1 day)
- Only call the tools we DON'T already have (GreyNoise, AbuseIPDB, crt.sh, GitHub OSINT, Gravatar, EmailRep, paste search)
- Bypass Clearfront's AI layer entirely — use direct CLI subcommands
- Integrate EntityGraph only for graph export, not the auto-pivot engine
- **Risk:** Very low. Pure subprocess.

### Option C: Full MCP integration (2–3 days)
- Install `@modelcontextprotocol/sdk` in Node.js
- Spawn Clearfront MCP server as subprocess
- Call tools via JSON-RPC over stdio
- Integrate auto-pivot graph into our report pipeline
- Map Clearfront's entity types to our schema
- **Risk:** Medium. MCP stdio protocol is well-documented but adds a layer.

### Option D: Docker sidecar (1 day setup + maintenance overhead)
- Run Clearfront as Docker container alongside the pipeline
- Expose via internal API or shared volume for JSON output
- **Risk:** Low technically, higher operationally.

**Recommended:** Option B + selectively adopt the EntityGraph for output. Wire up the 5–6 net-new keyless tools (crt.sh, GreyNoise, Gravatar, paste, GitHub OSINT) and the graph export command. Skip the AI REPL layer — we have our own orchestration.

---

## 9. Architecture Notes

### What the "Evidence Graph with Confidence Scoring" Really Means
- **Confidence** is a float on each entity node (0.0–1.0)
- Seed entities: confidence = 1.0 (directly provided)
- Extracted entities: assigned by regex extractors in `extractors.py`
- When the same entity is found by multiple tools, confidence takes the MAX of all observations and source_tools unions
- The confidence threshold for BFS pivot is 0.6 (configurable)
- **Severity** is in the D3/web node schema but appears to be LLM-assigned in the web console (not the programmatic graph)

### Limitations
1. **Python async only** — All 30 tools are async Python. No REST API. Must use subprocess or MCP stdio.
2. **LLM dependency for REPL/agent mode** — The AI-driven analysis requires an Anthropic/Ollama/OpenAI API key. Direct CLI and MCP tool calls do NOT require an LLM key.
3. **External binary dependency** — holehe, sherlock, sublist3r, theHarvester, phoneinfoga must be on PATH. Clean installs need setup.
4. **Rate limits on free tools** — GreyNoise 50/week, Gravatar keyless, crt.sh no stated limit, psbdmp undocumented
5. **Confidence scoring is simple** — Not Bayesian inference. It's max-of-sources + extractor assignment. Good enough for pivot decisions, not a calibrated probability.
6. **New project** — v2.7.3 but young (11 GitHub stars as of assessment). Not battle-hardened for production pipeline use.

---

## 10. Final Verdict

### **SUPPLEMENT** ✅

**Adopt the following from Clearfront:**
1. `clearfront graph <target> --format json` — EntityGraph auto-pivot for visualizations and link analysis
2. Individual CLI calls for net-new tools: GreyNoise, AbuseIPDB, crt.sh, GitHub OSINT, Gravatar, EmailRep, paste search
3. The corroboration signal concept (multi-tool independent confirmation = higher confidence)

**Do NOT adopt:**
- The AI REPL/agent mode (we have our own orchestration)
- The web console (for our pipeline use case)
- Any Clearfront tool that duplicates what we already have (holehe, Sherlock, Maigret, HIBP, WHOIS, Shodan, Wayback, theHarvester, HudsonRock)

**Do NOT replace:**
- SearchBug ($0.05/query people-search data — no equivalent in Clearfront)
- Blackbird (different username DB)
- DeHashed (plaintext breach data)
- EVA (email validation)
- AZ-ROC, Court Records, SEC EDGAR (no equivalent)

### Integration Timeline
- **Quick win (2–4 hours):** Add `clearfront graph` subprocess call, parse JSON, add to report
- **Full integration (1–2 days):** Wire up all net-new tools via subprocess CLI, integrate graph export

### Risk Profile
- **Low risk** — MIT license, pure Python, no external service dependencies for keyless tools, clean subprocess interface, graceful degradation when keys are absent
- **Watch:** Project maturity (11 stars), potential rate limit issues on free-tier tools at scale

---

## References
- Repo: https://github.com/scottmartinanderson/clearfront
- Awesome OSINT MCP list: https://github.com/soxoj/awesome-osint-mcp-servers
- Source analyzed: `correlation.py`, `pivot.py`, `corroboration.py`, `cli.py`, `mcp_server.py`
