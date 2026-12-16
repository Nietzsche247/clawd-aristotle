# OSINT AI Pipeline — Prompt Research
**Purpose:** Inform design of Pass 2 (anchor extraction) and Pass 4 (final synthesis) prompts  
**Date:** 2026-08-13  
**Status:** Research complete — ready for decisions

---

## 1. What Already Exists (Adopt / Steal From)

### OpenOSINT (GitHub: OpenOSINT/OpenOSINT) ⭐ Most Relevant
- AI agent with 19 OSINT tools (email, breach, DNS, WHOIS, etc.)
- Key architectural pattern: **"AI issues hard-stop tool calls; your code executes the real binary — hallucinated findings are structurally impossible."** This is the anti-hallucination architecture — the AI can only reference real tool outputs.
- Paid "Prompt Pack" ($55): 30+ tested prompts across 8 target types, using a **collect → pivot → verify → document** flow. The free tier gives 5 starter prompts.
- **Steal:** The collect/pivot/verify/document phase labeling. Explicitly tell the AI which phase it's operating in per-call.

### espectrosint R.O.C.E. Framework ⭐ Directly Applicable
Published framework for all OSINT prompts:
- **Role** — "You are a Lead Digital Forensic Analyst specializing in..."
- **Objective** — Single, clear goal statement
- **Context** — Background, constraints, limitations
- **Evidence** — Output format requirements (JSON/Markdown), citation rules

**Published prompt templates to steal directly:**

*Entity Correlation / Anchor Extraction pattern:*
```
"You are a Senior Link Analyst. Given the following data points: {data_points}, 
map all potential intersections between entity A and entity B. Use Chain-of-Thought 
reasoning to explain your correlations. If the link is speculative, label it as 
'Probabilistic-Low'. Output in JSON."
```

*Document deep-dive / source attribution pattern:*
```
"Act as an investigative researcher. Review the following document snippet: 
'{document_text}'. Extract all factual claims. For every claim, identify: 
1. Source (if provided), 2. Verification Status (Verified/Unverified/Contradictory), 
3. Supporting Evidence within the text. If a claim lacks source, output as 'Unsupported'."
```

### dev.to / OpenOSINT 5-Template Method ⭐ Steal the Phase Discipline
Key insight: **"A prompt that says 'investigate this' gets you a guess. A prompt that says 'you are in the scoping phase, output only the plan' gets you something useful."**

Published username pivot prompt structure (steal for Pass 2 anchor extraction):
```
"You are in the PIVOT and VERIFY phases. Seed username: [handle]
Produce a table of public platforms where this handle may exist. For each:
- platform
- how to confirm the account is the same person (signals: bio, links, avatar, writing style, cross-links)
- confidence: high / medium / low / unconfirmed
- what would raise or lower that confidence

Be explicit that handle reuse is not proof of the same person. 
Flag every inference as an inference."
```

### joestanding/osint-analyser (GitHub)
- Telegram collection + GPT analysis backend
- Pattern: **per-source prompt assignment** — different analysis requirements per source type stored in DB
- Useful for our pipeline: Pass 2 and Pass 4 can use different system prompts even when analyzing the same raw data

### gpt-osint (gigz/gpt-osint)
- Extracts insights from social media dumps, chat logs, CSVs using NL queries
- Not templated but demonstrates: feeding raw dump directly into context window works at reasonable scales

---

## 2. Confidence Framework Recommendation

**Pick one. Recommendation: Admiralty Code (NATO 6×6) — simplified to 3×3 for AI output.**

### Option A: NATO Admiralty Code (official standard, Five Eyes / NATO doctrine)
Two independent axes — rate them separately:

**Source Reliability (letter):**
| Code | Meaning |
|------|---------|
| A | Completely reliable (verified, consistent history) |
| B | Usually reliable (minor doubt) |
| C | Fairly reliable (some doubt, but has been valid before) |
| D | Not usually reliable |
| E | Unreliable |
| F | Cannot be judged |

**Information Credibility (number):**
| Code | Meaning |
|------|---------|
| 1 | Confirmed by independent sources |
| 2 | Probably true (logical, consistent, unconfirmed) |
| 3 | Possibly true (reasonably logical, partial agreement) |
| 4 | Doubtful (not confirmed, not logical) |
| 5 | Improbable (contradicted by other info) |
| 6 | Cannot be judged |

Combined: `B2` = usually reliable source, probably true. `F3` = unknown source, possibly true.

**For our pipeline — simplify to AI-usable tiers:**
```
SOURCE: A (verified/known) | B (plausible/contextual) | C (unknown/unverifiable)
CREDIBILITY: 1 (corroborated) | 2 (probable, uncorroborated) | 3 (possible, speculative)
FINAL GRADE: A1 → C3
```

### Option B: IC Standard (US Intelligence Community)
Three-tier verbal confidence:
- **High Confidence** — based on high-quality, corroborated information; judgment is sound
- **Moderate Confidence** — credible, plausible sources but interpretable; some gaps
- **Low Confidence** — scant or questionable sources; significant uncertainty

Simpler for human readability in the final report (Pass 4). Less granular for machine processing.

### Decision:
- **Use Admiralty Code in Pass 2** (machine-readable, granular, built for pivot decisions)
- **Use IC 3-tier in Pass 4** (human-readable, appropriate for final narrative report)
- AI should output Admiralty codes on anchors; narrative report translates to High/Moderate/Low

---

## 3. Report Structure Recommendation

### Standard Professional OSINT Report (Syberseeker / DutchOSINTGuy consensus)
```
1. Cover / Title Block     — Target, date, analyst, classification, scope
2. Executive Summary       — BLUF (Bottom Line Up Front): 3-5 key findings, so what, what's next
3. Scope & Methodology     — What was searched, what was NOT searched, time bounds, tool list
4. Key Findings            — Thematic sections: Identity, Accounts, Infrastructure, Associations
5. Entity Relationship Map — Visual or text adjacency list of confirmed connections
6. Timeline                — Chronological events (if temporal data exists)
7. Confidence Notes        — Per-finding ratings (Admiralty or IC), gaps flagged explicitly
8. Recommended Next Steps  — Unresolved pivots, recommended follow-up actions
9. Appendix / Raw Evidence — Source URLs, screenshots references, raw data excerpts
```

### Tactical vs. Background Reports
| | Tactical (immediate action) | Background (reference) |
|---|---|---|
| **Purpose** | Decision in hours/days | Context for ongoing work |
| **Lead with** | BLUF — "Act now on X because Y" | Executive summary — "Here's what we know about X" |
| **Depth** | Shallow but verified; flag gaps | Deep; exhaustive sourcing |
| **Timeline** | What happened → what's happening | Historical arc |
| **Anchors** | Top 3 chase-now pivots | Full anchor inventory |
| **Length** | 1-2 pages | 5-15+ pages |
| **Speculation** | Forbidden — actionable facts only | Labeled clearly, used to inform scope |

**For our 4-pass pipeline:** Pass 4 should default to **background report format** with a tactical BLUF section at the top. Let the consumer pull what they need.

---

## 4. Key Guardrails (Top 6 — pick these, not everything)

### G1: The Refusal Constraint (critical — use in every prompt)
```
If you cannot answer based ONLY on the provided context, state "INSUFFICIENT DATA" 
and do not fabricate. Never infer facts not present in the source material.
```
Source: espectrosint, osint.uk — this is the single most cited guardrail across all research.

### G2: Separate Facts from Inferences (structural, not just instructional)
Force the AI to output in structured sections:
```
CONFIRMED FACTS: [only items directly stated in source data]
INFERENCES: [logical conclusions — must cite the source fact that supports them]
SPECULATION: [anything that requires assumptions — label explicitly]
```
Source: DutchOSINTGuy, dev.to OpenOSINT template

### G3: Anti-Sycophancy / Anti-Confirmation-Bias Instruction
```
Do not confirm what you think I want to hear. If the data is ambiguous or contradictory, 
say so. Present the most defensible interpretation, not the most satisfying one. 
Challenge weak connections.
```
Source: OSINTCombine / DeepMind 2025 study on AI sycophancy — AI will abandon correct analysis when user pushes back. Explicit counter-instruction helps.

### G4: Source Citation on Every Claim
```
Every factual claim must cite the specific source from the provided data dump 
(e.g., "per breach record #3", "per Telegram message timestamp 2024-11-01"). 
Claims without citations are prohibited.
```
Source: espectrosint Document Deep-Dive template, Coldstorm OSINT legal standards

### G5: Temporal Context Awareness
```
Flag any data points older than [X months]. Older breach data may represent 
historical identity, not current identity. Do not treat 2019 breach credentials 
as current account activity.
```
Source: osint.uk — specifically calls out AI treating historical breaches as current threats as a known failure mode.

### G6: Dual-Model Validation Flag
```
Output a DISAGREEMENT RISK flag if any conclusion rests on a single source 
or requires more than two logical steps from raw data. These should be 
manually verified before acting.
```
Source: espectrosint — "If Model A claims X and Model B claims Y on the same text, flag for manual review." Build the flag generation into the prompt itself even if you're only running one model.

---

## 5. Anchor Scoring Recommendation

### The Core Signal Hierarchy (from email OSINT research + OpenOSINT methodology)
Anchors are not equal. Score them before passing to the next pass.

**Tier 1 — Chase Immediately:**
- Email address appearing in **2+ breach datasets** (corroborated identity)
- Username with **cross-platform presence** (same handle on 3+ platforms with matching bio/avatar signals)
- Email address tied to **active platform accounts** (not just breach data)
- Recovery email or secondary email (bridges two identities)

**Tier 2 — Chase if Tier 1 Dry:**
- Username appearing once in a high-quality breach (LinkedIn, Adobe, major platforms)
- Email domain = employer domain (non-free provider → real identity signal)
- Phone number (high pivot value but often rate-limited in free OSINT)

**Tier 3 — Log, Don't Chase:**
- Generic free email (gmail/yahoo with no cross-source corroboration)
- Username appearing only in one low-quality breach
- Display names (highly ambiguous, not actionable without corroboration)
- IPs (useful for infra pivots, not identity pivots — different pipeline)

### Anchor Scoring Prompt Pattern (for Pass 2)
```
For each candidate anchor extracted from the data, output:
{
  "anchor": "<value>",
  "type": "email|username|phone|domain",
  "source_count": <int>,        // how many distinct sources in this dump mention it
  "source_quality": "A|B|C",    // A=known breach/platform, B=paste/forum, C=unknown
  "cross_corroborated": true|false,  // appears in 2+ independent sources
  "tier": 1|2|3,
  "rationale": "<one sentence>",
  "admiralty": "<source_grade><credibility_grade>"  // e.g. "B2"
}
```

### The "Don't Chase" Rule
From OpenOSINT and email OSINT guides: **email is the highest-value anchor type** because it's required for account creation on virtually every platform and appears in breach databases with consistent format. Username is second. Everything else is secondary unless corroborated.

Noise signals to explicitly filter in Pass 2:
- Generic placeholder emails (admin@, info@, noreply@)
- Usernames that are dictionary words without breach or platform corroboration
- Data points that appear in only one low-quality source (Tier 3)
- Duplicate anchors that resolve to the same entity (dedup before scoring)

---

## Quick Reference: What to Build

### Pass 2 Prompt Recipe
1. **Role:** Senior Threat Intelligence Analyst, PIVOT phase
2. **Instruction:** Extract anchors only from provided raw data (no inference)
3. **Output:** JSON array of scored anchors using the schema above
4. **Guardrails applied:** G1 (refusal constraint), G4 (citation), G5 (temporal flag), G6 (single-source flag)
5. **Confidence on anchors:** Admiralty code (A-F / 1-6)

### Pass 4 Prompt Recipe
1. **Role:** Senior OSINT Analyst, SYNTHESIS / DOCUMENT phase
2. **Instruction:** Synthesize both data dumps into structured report
3. **Output:** Background report format (sections 1-9 above) with tactical BLUF lead
4. **Guardrails applied:** G1, G2 (facts/inferences/speculation separation), G3 (anti-sycophancy), G4, G5, G6
5. **Confidence in report:** IC 3-tier verbal (High/Moderate/Low) with Admiralty codes in appendix

---

## Sources
- OpenOSINT GitHub + dev.to templates (tommasodev, June 2026)
- espectrosint "Mastering OSINT Prompting" (Fernanda Schmidt, April 2026)
- OSINTCombine "AI Agreeableness Risks to OSINT" (August 2025)
- osint.uk "Enhanced Challenges and Mitigation Strategies for OSINT AI Integration" (August 2025)
- DutchOSINTGuy "OSINT Analysis Intelligence Reporting" (January 2026)
- Wikipedia / NATO FM 2-22 Admiralty Code
- SANS "Enhance Your Cyber Threat Intelligence with the Admiralty System" (2024)
- OpenOSINT Email OSINT Guide 2026 (theosintvault.io, openosint.tech)
- syberseeker.com OSINT Report Writing Guide (January 2025)
