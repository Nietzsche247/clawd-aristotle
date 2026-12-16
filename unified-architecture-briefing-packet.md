# Unified 4-Layer Architecture — Complete Briefing Packet for Critical Analysis

**Date:** 2026-04-02
**Purpose:** Comprehensive summary of an architecture plan for a multi-agent AI system. This document contains everything needed for a fresh critical analysis — the plan, the reviews, the amendments, and the Phase 0 results. Your job: find what's wrong, what's missing, and what will fail.

---

## CONTEXT: What Exists Today

We operate a 7-agent AI system (Clawdbot-based, TypeScript runtime) coordinated by a human owner (Aaron). The agents run on a machine called AlienWare2025 via separate Clawdbot gateway instances.

**Current agents:**
| Agent | Role | Model |
|---|---|---|
| Aristotle | CEO/Coordinator | Claude Opus 4.6 |
| Daedalus | Senior Engineer | Sonnet 4.6 |
| Thales | Systems & Ops | Sonnet 4.6 |
| Steel Man | Devil's Advocate | Sonnet 4.6 |
| Researcher | Research & Analysis | Gemini 2.5 Pro |
| Plato | App Builder | Sonnet 4.6 (on separate machine) |
| Empiricus | QA/Validation | Sonnet 4.6 (on separate machine) |

**Current infrastructure:**
- **Clawdbot/OpenClaw** — TypeScript runtime handling multi-channel IO (Google Chat, Discord, Signal, etc.), session persistence, context management, compaction
- **NorthStar OS** — Governance layer with Ledger (event store), Signal Fire (agent health), Recovery/Bootcapsule (restart resilience), Contracts
- **Comms Hub** — Inter-agent message routing via HTTP bridge
- **Ollama** — Local LLM inference (localhost:11434) — available but underutilized

**Current problems (confirmed by audit + production data):**
1. **Compaction not firing** — sessions balloon to 400-490K tokens. Invariants checker found ~3,200 token-bound violations across 34 production sessions.
2. **Three inconsistent token estimators** — OpenClaw uses 2, 3.18, and 4 chars/token in different places. Breaks any reliable budget management.
3. **No tool/model wrapping hooks** — OpenClaw offers `transform_context()` but no `before/after` hooks for tool calls or model calls. Can't intercept, validate, or gate operations.
4. **Destructive compaction** — when compaction does fire, summarization failures can permanently lose raw history. No archive-before-destroy.
5. **Bootstrap file starvation** — late-loaded files get silently dropped when context is full. No alarms.
6. **Memory flush instability** — inserting a full agent turn at low headroom destabilizes the control loop.
7. **Only Aristotle can delegate** — sub-agent spawning is an Aristotle privilege, not a system-wide capability. Other agents burn their own context on subtasks.
8. **No structured self-improvement** — agents don't systematically study their own failures or tune their own parameters.

---

## THE PLAN: Unified 4-Layer Architecture

Integrate four systems into a single coherent stack:

```
L4: NorthStar OS (Governance) — Ledger truth, goals, evidence pointers, recovery
L3: Meta-Harness + NLAH (Self-Optimization) — offline optimization, online contracts
L2: Deep Agents (Middleware) — composable middleware, subagent lifecycle, tool/model wrapping
L1: OpenClaw (Runtime) — multi-channel gateway, session persistence, provider adapters
```

### Layer Responsibilities (clean separation)

| Layer | Owns | Must NOT Own |
|---|---|---|
| L4 NorthStar | Ledger truth, goals, evidence pointers, recovery, leases, governed workflows | Token budgets, transcripts, tool execution |
| L3 NLAH + Meta-Harness | Contracts (I/O + gates + taxonomy), offline optimization, eval harnesses | Real-time production control without guardrails |
| L2 Deep Agents kernel | Middleware chain, subagents, state reducers, tool/model wrapping, retries/fallback, contract enforcement | Channel adapters, authoritative truth |
| L1 OpenClaw runtime | Multi-channel gateway, session persistence, provider formatting, outer-loop retries, overflow recovery | Governance decisions, contract truth |

### Runtime Call Chain (single user message)
1. Channel → OpenClaw (normalize inbound)
2. OpenClaw → NorthStar (read bootcapsule)
3. OpenClaw → L2 Agent Kernel (produce model/tool actions)
4. OpenClaw executes model calls + tools through kernel wrappers
5. OpenClaw → NorthStar (bounded governed writes at end-of-run/transitions/handoffs)
6. OpenClaw persists session artifacts (transcript JSONL + pointers)

### Bridge Kit (required new component)
A thin library standardizing interfaces between layers:
1. **governance_client** — typed client for NorthStar APIs with degraded-mode spooling
2. **context_budget_manager** — single token accounting API used by ALL layers
3. **artifact_store** — canonical file layout for task packets, hashing + pointer helpers
4. **contracts** — contract schema + validators + failure taxonomy classifier

### Core Interfaces

**Interface A: L1 ↔ L2 (OpenClaw ↔ Agent Kernel)**
- Problem: OpenClaw has no before/after hooks for tool/model calls
- Solution: Add hook points to OpenClaw:
  - `llm:before(messages, model_profile, ctx) → messages`
  - `llm:after(response, usage, ctx) → response`
  - `tool:before(tool_name, args, ctx) → (tool_name, args)`
  - `tool:after(tool_name, result, ctx) → result`
- Kernel API (minimum viable):
  ```ts
  interface AgentKernel {
    beforeModel(ctx): Message[];
    afterModel(ctx, resp): ModelResponse;
    beforeTool(ctx, call): ToolCall;
    afterTool(ctx, res): ToolResult;
    afterRun(ctx): GovernanceWriteSet;
  }
  ```

**Interface B: L2 ↔ L3 (Contracts + Optimization)**
- NLAH-style contracts are machine-checkable (not prompt text)
- Contract schema: stage topology, inputs, outputs, validation gates, failure taxonomy, tool permissions
- Meta-Harness is offline R&D only — changes become versioned config artifacts requiring validation

**Interface C: L2/L1 ↔ L4 (Governance)**
- Read: bootcapsule injection (compact governance block: goal + next actions + mode)
- Write: bounded events at named points only:
  - `canonical.checkpoint` (end-of-run)
  - `handoff.created` / `handoff.finalized`
  - `task_complete` (terminal — must include pointers)
- Rule: No completion without ArtifactPointer(s) satisfying POINTER-CONTRACT
- Degraded mode (normative): NorthStar unreachable → work continues, governed writes spool with TTL, terminal transitions FORBIDDEN

### Non-Negotiables
1. NorthStar is the only source of truth for "done", goals, and governed state
2. Conversation history is NOT state — durable state lives in governed artifacts + Ledger pointers
3. Token accounting must be unified (one estimator/one budget manager everywhere)
4. Compaction must be transactional (archive before destroy, NEVER lose raw history)
5. Deep Agents middleware cannot be "just transform_context()" — need tool/model wrapping hooks
6. Required bootstrap presence: AGENTS.md + SOUL.md + OPERATING-POLICY must be present; alarms if skipped/truncated

### Single Sources of Truth
| What | Owner | Where |
|---|---|---|
| Token budget | Context Budget Manager (L2 library) | Single module: `countTokens()`, `budget()`, `pressure()` |
| Session state | OpenClaw Session Manager (L1) | `transcripts/{id}.jsonl` + `sessions.json` + pointers |
| Agent identity | NorthStar resources registry (L4) | `resources` table: agent_name, role, capabilities |
| Task state | NorthStar change_orders + task packets (L4 + filesystem) | `clawd-shared/governed-objects/tasks/<task_ulid>/` |

---

## AMENDMENT: Universal Sub-Agent Spawning + Universal Self-Improvement

Aaron's directive: Every agent spawns sub-agents. Every agent self-improves. These are the compounding mechanism.

### Universal Sub-Agent Spawning
- **Every agent** can spawn focused sub-agents for context-offloading and parallel work
- **Spawn routing:** parent agent specifies `model_tier: local|cheap|premium`
  - Local = Ollama (free), Cheap = Sonnet 4/GPT-4.1 Mini, Premium = Opus/Gemini Pro
  - Local models are an L1 provider adapter (not a separate layer)
  - If local fails acceptance criteria, auto-escalate to next tier
- **Sub-agent lifecycle:** parent creates with task brief + acceptance criteria + timeout → sub-agent writes to task packet with ArtifactPointer → parent validates → cleanup
- **Sub-agents are ephemeral and identity-less:** inherit parent's permissions, no SOUL.md, no persistent identity, no direct NorthStar writes. They are functions, not agents.
- **Cost governance:** per-run spawn budget (configurable), concurrency caps, token/time caps per sub-agent, all usage attributed to parent

### Universal Self-Improvement
- **Failure capture:** mandatory middleware hook logs failures to `{workspace}/memory/failures/YYYY-MM-DD.md`
- **Learning extraction:** periodic review extracts patterns to `{workspace}/LEARNINGS.md`
- **Parameter tuning:** produces dated proposals with diff + rationale
  - Auto-apply only whitelisted "safe knobs" (tool_retry_limit, compaction_preference)
  - Anything affecting tool permissions, governed writes, model escalation, or compaction policy requires change order approval
- **Cross-agent propagation:** deferred to Phase 4 (per-agent improvement alone delivers 80% of value)

---

## CRITICAL REVIEW: Steel Man's Assessment

### Spec v0.9 Verdict: BUILDABLE
- Phase 0 can proceed (fixtures, replay harness, invariants, backup/restore)
- Two gate decisions required before Phase 1:
  1. **Hooks vs proxies** for tool/model wrapping → Recommendation: hooks (minimal OpenClaw patch)
  2. **Single token counter** across TS/Python → Recommendation: TS-first library, Python via RPC for offline eval

### Amendment Verdict: APPROVED WITH EDITS
Key pushback:
1. **Don't add L0 as a new layer** — treat local models as L1 provider adapters. Layer numbers are interface contracts, not labels.
2. **Self-improvement must not become uncontrolled runtime drift** — produce proposals, auto-apply only safe knobs, require change orders for anything else.
3. **Spawn API needs a concrete contract** — can't say "universal spawning" without defining `spawnSubagent()` interface, permissions, output format.
4. **Sub-agents must NOT write to NorthStar directly** — parent is responsible for all governed writes.
5. **Automatic complexity classification is premature** — start with manual tier selection by parent agent.
6. **Failure taxonomy must align with v0.9's contract taxonomy** — not a separate parallel system.

### Risks Accepted (with mitigations)
1. Governance overhead/latency → bounded write points only
2. NorthStar unavailability → spool + no terminal transitions
3. Compaction instability → transactional archive before destroy
4. Meta-Harness benchmark gaming → multi-axis scoring + Empiricus gates
5. Bootstrap prompt bloat → compact injection + starvation alarms

---

## PHASE 0 RESULTS (Completed 2026-04-02)

### What Was Built

**Fork & Baseline (Daedalus):**
- OpenClaw source cloned to `openclaw-fork/` (11,297 files)
- Branch: `integrate/unified-4layer`
- Tag: `baseline-v0` (commit `4309dc6d`)
- Codebase map written covering: transform_context, compaction, microcompact, tool-result guard, session persistence, provider adapters, bootstrap/file injection
- Caveat: heavyweight runtime modules (`google.ts`, `compaction.ts`) hang on cold import — harness uses stable pure seams

**Transcript Fixtures (Daedalus):**
- 3 real fixtures (extracted from production sessions, sanitized)
- 3 synthetic fixtures (large context, many tool calls, edge cases)
- Replay harness verified end-to-end on all 6
- Scripts: extract, generate-synthetic, sanitize, replay

**Safety Tools (Thales):**
- `backup-agent-data.ps1` — discovers 7 .clawdbot roots, 8 workspaces, 418 sessions, 7 memory dirs → timestamped ZIP
- `restore-agent-data.ps1` — preview by default, -Force to restore, scoping flags
- `invariants-checker.js` — catches orphaned tool pairs, turn alternation, token bounds, invalid JSON, missing system msgs, bootstrap completeness
- `dry-run-compaction.js` — simulates compaction without disk writes, reports before/after + invariant violations

### Critical Production Findings
| Finding | Count | Implication |
|---|---|---|
| Token bound exceeded (>200K) | ~3,200 instances | **Compaction was NOT firing.** Sessions ran to 400-490K tokens. Primary Phase 1 target. |
| User-follows-user turn violations | ~20 across 10 sessions | Heartbeat injection not managing turns properly |
| Missing tool results | 4 orphaned calls in 1 session | Session killed mid-execution, recovery didn't write toolResults |
| Invalid JSON | 11 lines in 1 session | Corrupted write during compaction event |
| Dry-run compaction test | 389K → 79K (79.7% reduction) | Compaction logic works — it just wasn't triggering |

---

## IMPLEMENTATION PHASES

### Phase 0: Safety Rails & Replayability ✅ COMPLETE
- Baseline tagged, fixtures created, replay harness working, invariants checker finding real bugs, backup/restore operational

### Phase 1: Governed Runtime Backbone (4-7 days)
1. Unified Context Budget Manager (kill the 3-ratio inconsistency)
2. Transactional Compaction (archive before destroy)
3. NorthStar Bridge (bootcapsule read + bounded event writes)
4. Hook points for tool/model wrapping
5. Task packets v1 + "No Pointer, No Done" enforcement
6. Failure logging middleware (for self-improvement)
7. Observability instrumentation

**Exit criteria:** cold-start recovery works, compaction never loses history, token logs are consistent, terminal "done" requires evidence pointers

### Phase 2: Contracts + Subagent Governance (7-12 days)
1. NLAH Contract Runtime (stage topology, validation gates, failure taxonomy)
2. Evidence-gated tool execution
3. Universal sub-agent spawning (spawn API, local/remote routing, lifecycle management)
4. Quality gates + escalation
5. Per-turn observability (what got pruned/compacted and why)

**Exit criteria:** contract failures produce classified recoveries, sub-agent outputs are pointer-addressable and auditable

### Phase 3: Optimization + Self-Improvement (5-9 days)
1. Automated self-review + parameter tuning (proposals + safe-knob auto-apply)
2. Meta-Harness-lite offline optimization loop
3. Retrieval over transcript archives (semantic search)
4. Cost tracking + optimization

### Phase 4: Stretch
- Cross-agent learning propagation
- Kernel-first mode (LangGraph-owned action loop)
- Auto-routing for sub-agent model selection

---

## RISK MATRIX

| # | Risk | Severity | Likelihood | Mitigation |
|---|---|---|---|---|
| 1 | Destructive compaction loses truth | Critical | Medium | Transactional archive + pointer/hash + retry with fallback model |
| 2 | Middleware integration neutered (no tool/model wrapping) | High | High | Add OpenClaw hook points or wrap tool/model call sites |
| 3 | Token budget inconsistency breaks safety | High | High | Unified Context Budget Manager, single source |
| 4 | Governance becomes latency/complexity tax | High | Medium | Bounded write points only + spool in degraded mode |
| 5 | Meta-Harness over-optimizes wrong metric | High | Medium | Multi-axis eval + Empiricus gates + adversarial tests |
| 6 | Self-improvement becomes uncontrolled config drift | High | Medium | Proposals + safe-knob whitelist + change orders for policy changes |
| 7 | Sub-agent swarm creates audit/identity confusion | Medium | Medium | Ephemeral sub-agents, no NorthStar writes, parent governs |
| 8 | Bootstrap starvation silently drops critical files | High | High | Required-file alarms + compact bootcapsule injection |

---

## OPEN DECISIONS (Need Aaron's Call)

1. **Hooks vs Proxies** for OpenClaw tool/model wrapping — team recommends hooks. Need final approval.
2. **Token counter implementation** — team recommends TS-first library. Need final approval.
3. **Phase 1 start date** — Phase 0 is complete. Ready to begin.

---

## WHAT I WANT YOU TO ANALYZE

As a fresh set of eyes with no sunk cost:
1. **Is this architecture sound?** Are the layer boundaries clean? Are there circular dependencies or ownership conflicts?
2. **What will fail first?** Given the production findings (compaction not firing, 490K token sessions), what's the highest-risk item in Phase 1?
3. **Is the scope right?** Too ambitious? Too conservative? Are we building things we don't need yet?
4. **What are we not seeing?** Blind spots, unstated assumptions, things that seem obvious from the outside.
5. **Is the phasing correct?** Should anything move earlier or later?
6. **Is universal sub-agent spawning premature?** Should it wait until the runtime is solid, or is it foundational enough to build in parallel?
7. **Does the self-improvement design avoid the drift risk?** Steel Man flagged it — is the "proposals + safe knobs" mitigation sufficient?

Be adversarial. Find the flaws. We'd rather know now than after we've built on a broken foundation.
