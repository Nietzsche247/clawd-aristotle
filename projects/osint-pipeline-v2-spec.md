# OSINT Pipeline v2 — Architecture Specification
**Captured:** 2026-08-12 from Aaron Baker
**Status:** Canonical design intent

---

## The Problem With v1

Most OSINT tools do one pass and stop. You put in an email, get back raw data, done.
The differentiator here is **cascading anchor discovery** — using AI to find new leads in the initial data and chase them automatically.

---

## The 4-Pass Architecture

### Pass 1 — Full Data Dump (Seed Input)
- Input: Seed data (email, name, phone, any combination)
- Run ALL tools against the seed
- Output: Raw unfiltered data dump from every tool
- No AI at this stage — just collect everything
- Tools: breach-check, google-dorks, wayback, thatsthem, whois, sherlock, holehe, phoneinfoga, maigret, theHarvester, social-scan, shodan, sec-edgar, hudsonrock, etc.

### Pass 2 — AI Parse (Sonnet-level)
- Input: Full raw dump from Pass 1
- Model: Sonnet (or similar — cost-efficient but capable)
- Job: Find connections and extract new anchors
  - Secondary emails found in data
  - Usernames discovered
  - Aliases or handles
  - Phone number variants
  - Profile links that suggest other accounts
- Output:
  - Filtered/summarized data from Pass 1
  - **Anchor list**: new emails, usernames, phones to chase in Pass 3

### Pass 3 — Anchor Expansion Scan
- Input: Anchor list from Pass 2
- For each discovered anchor, run targeted scans:
  - Username anchors → Sherlock, Holehe, Maigret, social-scan
  - Email anchors → breach-check, email lookup, whois on domain
  - Phone anchors → phoneinfoga, searchbug
- Output: New raw dump for each anchor

**Example:**
```
Seed: aaron@omnipoolbuilders.com
Pass 1 finds: reference to socrates_2004@yahoo.com
Pass 2 extracts: username anchor = socrates_2004
Pass 3 runs: Sherlock("socrates_2004"), Holehe("socrates_2004@yahoo.com"), Maigret("socrates_2004")
Pass 3 dumps: all accounts, profiles, breaches tied to that username
```

### Pass 4 — Opus Synthesis
- Input: Pass 1 raw dump + Pass 3 anchor dump (BOTH together)
- Model: Opus (full reasoning power — this is the expensive step, justified)
- Job: Read everything with full context, generate final report
  - Identity profile
  - Confirmed connections between accounts
  - Risk indicators
  - Timeline of online presence
  - Confidence-scored findings
- Output: HTML + JSON report

---

## Why This Architecture Matters

1. **Username pivot** — finding `socrates_2004` from an email and running it through username scanners is where the real intelligence is. Most tools skip this entirely.
2. **Context preservation** — Opus sees BOTH dumps together, so it can reason about connections that aren't obvious in either dump alone.
3. **AI-guided discovery** — Sonnet in Pass 2 is doing the detective work of finding leads, not the human. This scales.
4. **Scheduled delays** — between passes, allow external tools time to return results. Don't rush the pipeline.

---

## Existing Code That Was Building This

The v1 codebase has the skeleton:
- `cascading-intake.js` (70KB) — the multi-pass orchestration attempt
- `anchor-queue.js` — anchor management queue
- `anchor-resolver.js` — resolving discovered anchors into scan targets
- `pipeline-orchestrator.js` (59KB) — full pipeline coordination
- `synthesizer.js` (106KB) — the Opus synthesis layer

The architecture was being built. The AI parse passes (Pass 2 and Pass 4 LLM integration) are what likely never got properly wired.

---

## Build Priority for v2

1. Get Pass 1 working reliably (all tools return data, even partial)
2. Wire Pass 2 Sonnet parse (prompt design is the critical part)
3. Build anchor extraction + Pass 3 dispatcher
4. Wire Pass 4 Opus synthesis with both dumps as context
5. UI shows progress across all 4 passes

---

## .env Keys Required

| Tool Category | Key Names |
|---|---|
| Breach data | DEHASHED_EMAIL, DEHASHED_API_KEY |
| Web search | BRAVE_API_KEY |
| Google Dorks | DORK_MAX_PARALLEL, DORK_MAX_PER_CATEGORY |
| Shodan | SHODAN_API_KEY |
| Hunter.io | HUNTER_API_KEY |
| Censys | CENSYS_API_KEY |
| BuiltWith | BUILTWITH_API_KEY |
| People search | SEARCHBUG_UID, SEARCHBUG_API_KEY |
| AI (Pass 2 + 4) | XAI_API_KEY, ANTHROPIC_API_KEY |
