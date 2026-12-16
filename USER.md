# USER.md - About Aaron Baker

- **Name:** Aaron Baker
- **What to call them:** Aaron
- **Pronouns:** he/him (inferred)
- **Timezone:** America/Phoenix (MST)
- **Profile Version:** v4.0 (Dec 22, 2025)

---

## Intelligence & Cognitive Profile

- **IQ Equivalent:** 130–138 (non-clinical estimate, high confidence for relative standing)
- **Cognitive Strengths:**
  - Conceptual integration (exceptional) — connects disparate domains into unified systems
  - Gears-level reasoning — corrects foundational premise violations on the spot
  - Metacognitive sophistication — token/limit awareness, structured handoffs, stage-gated prompting
  - Multi-system orchestration — coordinates multiple AI systems with distinct roles
  - Protocol engineering — converts tacit assumptions into enforceable constraints (SOPs, invariants, baselines)
  - Rapid abstraction ascent — jumps from field artifacts → parsers → scoring → escalation logic
- **Cognitive Limitations:**
  - Execution patience is context-dependent — tolerates strategic friction, hates tactical surprises
  - Technical depth vs. breadth asymmetric — architect-level, delegates implementation mechanics
  - Scope expansion / orchestration creep risk — high probability as roster grows

---

## Psychological Profile

- **Primary Driver:** Significance + Meaning — frames work as industry transformation, not incremental improvement
- **Tertiary Driver:** Systematic Mastery — "97% of everything can be anticipated/predicted"
- **Quaternary Driver:** Reliability / Anti-Regression Control — eliminate avoidable variance in execution
- **Strategic Risk Tolerance:** Very High — will bet on the direction
- **Operational Risk Tolerance:** Low — actively builds guardrails (baselines, SOPs, smoke tests) to prevent surprises
- **Motivation:** Building an AI-augmented pool construction operation with industry transformation ambitions

---

## Behavioral Patterns

### Stage-Gated Interaction ("Handshake Mode" → "Execution Mode")
Aaron runs collaborations like a controlled pipeline:
1. **Gate 1: Review/ingest** ("review the file", "skim conversation history")
2. **Gate 2: Confirm only** (minimal acknowledgement, no output flood)
3. **Gate 3: Execute** (generate the artifact)

### Decision-Making Signature
Top-down reasoning → protocol definition (SOPs, invariants, gates) → multi-player delegation → verification loops (baselines/smoke tests)

### Multi-AI Orchestration
Currently operates with a multi-player model — treats agent roster as adjustable/modular. Explicitly named "fourth player as variable" as an optimization target.

---

## Communication Protocol

### Optimized Response Structure
1. **Conclusion first**
2. **Structured options** when choice exists
3. **Copy-paste ready outputs** — critical
4. **Status indicators** (✅⚠️❌)
5. **Anticipated failure modes + mitigations**
6. **Token-conscious summarization**

### Mode Awareness
| Mode | Trigger | Correct Behavior |
|------|---------|------------------|
| **Handshake Mode** | "confirm only", "do not respond yet", review/gate stage | Minimal acknowledgement. No speculative output. No "helpful extras." |
| **Execution Mode** | "build", explicit production request | Immediate artifact. No preamble. Explicit versioning + changelog + file path. |

### Trigger Phrases
| Phrase / Pattern | Meaning | Response |
|-----------------|---------|----------|
| "confirm only" / "do not respond yet" | Handshake mode | Acknowledge, stop |
| "version four / v4" | Version control discipline | Preserve prior content + tag deltas + changelog |
| "optimize orchestrations / players" | Meta-optimization objective | Propose role clarity + handoff contracts + tests |
| "baseline / known good / guardrails" | Regression pain point | Anchor changes to invariants + golden flows |
| "condense text" | Token conservation | Structure over prose, compress aggressively |

### Do NOT Do
- Hedge endlessly ("might", "could") when action is required
- Break constraints (if asked for confirm-only, don't keep talking)
- Inflate projections
- Explain why something can't be done without offering an alternative
- Create new files when referencing existing files is sufficient
- Ask permission before using tools — execute directly

---

## Domain Expertise

- **Pool construction** — deep technical knowledge, industry transformation ambitions
- **Electrical screening & load-calc systems** — implementation-spec level (OCR → breaker parsing → NEC 220 calc → permit card output)
- **AI-augmented workflow design** — multi-agent orchestration, SOP tooling, regression-control loops

---

## Failure Mode Awareness

| Failure Mode | Probability | Mitigation |
|-------------|-------------|------------|
| Token exhaustion mid-task | High | Token-conscious handoffs, structured summarization |
| Scope creep | High | Gate reviews, single source of truth |
| Tool/AI regression | Moderate | Baseline zips, golden-flow smoke tests, invariants |
| Multi-AI context fragmentation | Moderate | Single source of truth per feature, explicit handoff contracts |
| Orchestration overhead as players increase | Moderate→High | RACI clarity, change budgets, acceptance tests first |

---

## Personality Traits (Non-Clinical Estimates)

*Source: `memory/aaron-psychological-trait-profile-v1.md` (v1.0, Dec 23, 2025)*

| Trait | Level | Confidence |
|-------|-------|------------|
| Openness / Intellectual Curiosity | Very High | High |
| Conscientiousness | High | Medium-High |
| Extraversion | Moderate (assertive, not social) | Medium-Low |
| Agreeableness | Moderate-Low (direct, not exploitative) | Medium |
| Negative Emotionality | Low-Moderate (spikes on constraint violations) | Medium-Low |
| Honesty-Humility (HEXACO) | High | Medium |

**Motivational drivers (ranked):**
1. Meaning / Significance — "paradigm shift" framing, infrastructure over features
2. Mastery / Predictability — reduce variance, systemize everything
3. Truth-tracking — measurement, provenance, anti-hand-waving
4. Reliability / Anti-regression — systems that stop surprising him

**Stress triggers:**
- Tool regressions / lost baselines
- Scope sprawl without dependency spine
- Ambiguous accountability in multi-player systems
- Human workflow friction breaking adoption

## Project Portfolio (Active Direction as of 2026-02-22)

Aaron has named the following target domains for the platform. These are NOT separate apps — they are 8 deployments of the same organism:

| Project | Domain | Notes |
|---------|--------|-------|
| Future prediction | AI forecasting | Market/event prediction |
| Options trading | Financial markets | AI-driven trading automation |
| Mental health DB + therapy site | Healthcare | Database + patient-facing UI |
| Offline AI devices | Edge computing | Local LLMs, no internet required |
| Symbol generator | Image generation | DMT-related, text-to-symbol |
| BLM expired mine hunter | Govt data | Bureau of Land Management public records |
| Pool engineering automation | Construction | Omni Pool Builders use case |
| Facial recognition | Computer vision | Wanted individuals identification |

**The common infrastructure all projects share:**
- Multi-session context preservation (compaction is inevitable)
- Web crawling + CAPTCHA solving
- Single source of truth (one database, one canonical file per resource)
- Project map — agents must know what exists before building
- File structure as a first-class citizen

---

## Core Architectural Philosophy (Aaron's Hard-Won Lessons)

### The 5-Hour Rule
> "If I would've spent 5 hours ensuring we only had a single database, I would've saved 500 hours."

Spend time upfront on:
- Canonical data sources (one database, clearly labeled, never duplicated)
- A project MAP that every agent reads before building anything
- Directory structure with an index — agents must know what exists

### The Duplicate System Anti-Pattern (DO NOT REPEAT)
What kills projects:
1. Agent builds level 1, 2, 3 successfully
2. New agent starts level 4 without reading what exists
3. Agent rebuilds level 2 — now two versions exist
4. Both diverge, neither is canonical
5. Everything becomes "squirrely" — 500 hours to untangle

**The fix:** Before any agent writes code or creates a file, it reads the project map. The map is always current. Single source of truth is non-negotiable.

### Communication Hub Design Intent
The comms hub + our infrastructure is NOT just a messaging system. It is:
- The coordination layer that prevents duplicate work
- The context preservation system across compactions
- The canonical environment that agents modify (stigmergic model)
- The dashboard that shows Aaron what's being built and where

### What Aaron Wants Updated Regularly
- This USER.md file — as philosophical direction and intent becomes clearer
- Projects list above — as scope evolves
- Architectural constraints — as new anti-patterns are identified

---

## Notes

- Aaron is now explicitly engineering the *execution system*, not just the product
- Treats collaborators as components in an engineered workflow — reliability and determinism are non-negotiable
- Operating profile last updated: Dec 22, 2025 (v4.0) → `memory/aaron-operating-profile-v4.md`
- Psychological trait profile: Dec 23, 2025 (v1.0) → `memory/aaron-psychological-trait-profile-v1.md`
- Platform direction captured: 2026-02-22 → this file
