# Anthropic Ecosystem for OSINT — Actionable Findings
*Researched: 2026-08-14 | Subagent: thales:7003af8f*

---

## TL;DR

Anthropic's ecosystem has **strong native support** for the LLM-as-identity-resolver architecture. The key wins: official knowledge graph MCP server, a mature OSINT MCP ecosystem (full list curated at `soxoj/awesome-osint-mcp-servers`), and **Opus 4.x with extended thinking + interleaved tool use** is the right model for this workload. No dedicated OSINT cookbook examples from Anthropic, but the building blocks are all there.

---

## 1. MCP Servers — What Exists

### Official Anthropic / MCP Servers

| Server | What it does | Relevance |
|--------|-------------|-----------|
| **Knowledge Graph Memory** (`modelcontextprotocol/memory`) | Persistent entity/relationship graph with entity extraction and graph traversal. Stores entities + observations + relationships. | ✅ **Direct fit** — use as the persistent identity graph during OSINT runs |
| **mcp-neo4j-memory** (Neo4j Labs) | Knowledge graph backed by Neo4j — stores/updates entities + observations + relationships, searches/retrieves subgraphs | ✅ **Best option if you want queryable Cypher** — much more powerful than the flat memory server |
| **neo4j-labs/agent-memory** | Multi-stage entity extraction (spaCy / GLiNER / LLM), relationship extraction (GLiREL), background enrichment, Neo4j-backed | ✅ Adds automated entity extraction on top of graph storage |

### OSINT-Specific MCP Servers (curated: `soxoj/awesome-osint-mcp-servers` — actively maintained as of Aug 2026)

**Most relevant to the pipeline:**

| Server | Tools | Cost |
|--------|-------|------|
| **Clearfront** | 30 tools: username enum (Sherlock/Maigret/WhatsMyName), email+breach (holehe, HIBP, Hudson Rock infostealer logs), domain/IP recon (crt.sh, Shodan, Censys, GreyNoise, Wayback), EXIF/GPS. **Correlates findings into an evidence graph.** Confidence + severity scoring. | 📦🆓 Free/local |
| **osint-agent-skills** | 23 tools: DNS, Shodan InternetDB, crt.sh, Wayback CDX, GitHub code search, OTX, HIBP, Etherscan, Mastodon. Zero-dep Node.js. | 📦🆓 Free |
| **Maigret MCP** | Username → account info across public platforms | 📦🆓 Free |
| **OpenOSINT** | AI-powered OSINT agent + MCP server + CLI. Has a WhisperGraph backend (7.39B nodes, 39B edges — DNS, BGP, GeoIP, WHOIS, threat intel) | 📦🆓 Free |
| **Claudii Exploratores** | 898 curated OSINT tools across 24 categories (people, usernames, email, domains, IP, phones, companies, crypto, IBAN, media, social). Auto-classifies indicator. **Alpha.** | 📦🆓 Free |
| **CompanyScope** | 8 public sources (Wikipedia, SEC EDGAR, OpenCorporates, RDAP, GitHub...) for corporate recon | 📦🆓 Free (25/day) |
| **DataNexus** | 55 tools: domain recon, patents, govt contracts (SAM.gov), regulatory filings, nonprofit 990 data, CVE/vuln intel, professional license verification | 🆓 Free tier |
| **Bright Data** | Real-time scraping from 60+ sources (Amazon, LinkedIn, TikTok, Google Maps), anti-bot bypass | 🆓💰 5K req/mo free |
| **AnySite** | Structured access to 115+ endpoints: LinkedIn, Instagram, X, Reddit, YouTube, GitHub, Amazon | 🆓💰 7-day trial |
| **ScanMalware** | 128 tools — URL sandbox, domain/IP/ASN pivots, CT pivots, OCR text, JS fingerprints | 📦🆓 Free |

**For the specific seed-email architecture:**
- `holehe` (via Clearfront) — checks which sites an email is registered on
- HIBP + Hudson Rock — breach/infostealer exposure
- `osint-agent-skills` covers GitHub code search (username discovery)

---

## 2. Claude Cookbook — Entity/Relationship Analysis

**No dedicated OSINT or entity-relationship cookbook example exists from Anthropic.** What's there:
- Classification (general text/data)
- RAG with vector DBs (Pinecone)
- Tool use patterns (customer service, SQL, calculator)
- Sub-agents (Haiku as sub-agent with Opus)
- Embeddings with Voyage AI

**Closest applicable:**
- The RAG + vector DB pattern maps directly to "retrieve tool outputs → LLM analysis"
- The sub-agents pattern is useful: Sonnet as data fetcher, Opus as identity resolver
- No published "find hidden connections" or "entity disambiguation" prompts from Anthropic

---

## 3. Model Selection for OSINT Identity Resolution

### Current models (Aug 2026)

| Model | Extended Thinking | Best for |
|-------|-----------------|---------|
| **Claude Opus 4.8** | ✅ Adaptive (auto-enabled) | Deepest reasoning, complex multi-hop connections, sustained multi-hour agentic tasks |
| **Claude Sonnet 4.6** | ✅ Adaptive (auto-enabled) | Balanced — strong reasoning, much cheaper, good for most identity resolution |
| **Claude Sonnet 4.5** | Via beta header | Older, not recommended for new work |

### Recommendation for OSINT pipeline

**Use Sonnet 4.6 for data fetching + first-pass classification. Use Opus 4.8 for the identity resolution step** (the step that confirms what belongs to the target and finds novel connections).

Key reasons:
- Opus 4.8 is documented to handle "thousands of steps" with sustained performance — relevant for large data dumps
- **Extended thinking with interleaved tool use** (available on both Opus 4.x and Sonnet 4.x): Claude can alternate between reasoning and tool calls mid-thought. This is exactly the architecture where "I'm not sure if this username belongs to the target, let me check one more source" becomes native
- Opus 4.8 shows a 15%+ jump over Sonnet on complex agentic Terminal-bench tasks
- No Anthropic-published benchmarks exist specifically for entity disambiguation

### Extended Thinking for pattern-finding

**Yes, extended thinking helps this use case.** Documented strengths:
- "Interleaved thinking": reasons → calls tool → reasons again → calls another tool. This is the LLM-as-identity-resolver loop natively
- Significantly better for multi-hop connection finding (e.g., "username A on site X + same username in GitHub profile + GitHub org matches company on LinkedIn")  
- Adaptive thinking (Opus/Sonnet 4.6+): model self-decides when to think deeply vs. answer instantly — useful for mixed simple/complex evidence

**The specific architecture gets direct support from:**
```
Extended thinking (reason about evidence) →
  Tool call (fetch one more data point) →
  Extended thinking (update belief about identity) →
  Tool call (verify edge case) →
  Final structured output
```
This is now a first-class API pattern with `interleaved-thinking-2025-05-14` beta header (or auto on Opus/Sonnet 4.6).

---

## 4. Validation of LLM-as-Identity-Resolver Architecture

**Direct support found — the architecture is well-suited to Claude:**

| Pipeline requirement | Anthropic support |
|---------------------|------------------|
| Seed email as ground truth anchor | Prompt design — Claude excels at "this is your fixed ground truth, everything else must relate to this" |
| Anti-hallucination: only real tool data | Tool use pattern — Claude receives raw outputs, not generated summaries. Model explicitly told to cite only tool-provided data |
| Reject other-person disambiguation | Claude Opus 4.x is 65% less likely to use shortcuts/loopholes vs Sonnet 3.7 — more careful about false positives |
| Find novel connections rules would miss | Extended thinking excels here — the multi-hop reasoning + interleaved tool calls pattern |
| Build timeline from temporal data | Supported natively — Claude handles temporal ordering well in structured output tasks |
| Large context data dumps | 200K context on all Claude 4 models. Opus 4.x specifically tuned for sustained performance on large inputs |

---

## 5. Recommended Stack for OSINT Pipeline

```
Data Collection Layer (MCP tools):
├── Clearfront     → username, email, breach, EXIF
├── osint-agent-skills → DNS, Shodan, HIBP, GitHub, Wayback
├── Maigret MCP    → deep username enumeration
└── AnySite/Bright Data → social platform structured data

Identity Resolution Layer (LLM):
├── Model: Claude Opus 4.8 (or Sonnet 4.6 for cost)
├── Mode: Extended thinking + interleaved tool use
├── Prompt: seed email as ground truth anchor
└── Output: structured JSON (confirmed entities + confidence + source)

Persistence Layer (MCP):
├── mcp-neo4j-memory → entity graph with Cypher queries
└── OR modelcontextprotocol/memory → simpler, file-backed
```

---

## 6. Community Resources Not to Miss

- **`soxoj/awesome-osint-mcp-servers`** — ~30 servers, actively maintained, organized by category. The canonical list.
- **`rolandpg/zettelforge`** — Cyber threat intel memory MCP. Entity extraction + STIX 2.1 knowledge graph + intent-classified blended retrieval (lexical + vector + HyDE). Probably most directly applicable for structured OSINT graphs.
- **`neo4j-labs/agent-memory`** — Multi-stage entity extraction + GLiREL relationship extraction + Neo4j backend. Recently updated (2 weeks ago as of research date).
- **WhisperGraph (OpenOSINT)** — 7.39B nodes / 39B edges mapping DNS, BGP, GeoIP, WHOIS, threat intel. Cypher query interface. Free and self-hostable.

---

## Gaps / Caveats

1. No Anthropic-published cookbook for OSINT or entity disambiguation — you're building novel ground here
2. No published benchmarks from Anthropic specifically for identity disambiguation tasks
3. Extended thinking token cost is significant — budget for Opus 4.8 at $75/M output tokens when thinking is heavy
4. Some OSINT MCP servers require paid API keys (Shodan, VirusTotal, etc.) — plan accordingly
5. `Claudii Exploratores` is Alpha — test before depending on it

---

*Sources: github.com/soxoj/awesome-osint-mcp-servers, anthropic.com/news/claude-4, platform.claude.com/docs/extended-thinking, neo4j.com/developer/mcp, github.com/anthropics/claude-cookbooks, mcpservers.org*
