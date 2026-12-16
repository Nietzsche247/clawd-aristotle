# Persistent Cognitive Workspace: Architecture & Implementation Research

**Author:** Aristotle (Subagent Research Task)  
**Date:** 2026-12-16  
**Status:** Complete & Actionable  
**Target Output File:** `C:\Users\aaron\clawd-aristotle\memory\research-cognitive-workspace.md`

---

## Executive Summary

Aristotle's cognitive operations suffer from a fundamental discontinuity: context compactions prune active scratchpad state, and session resets (`/new`, crashes, process restarts) clear in-memory thread history. While Clawdbot provides **LCM** (Lossless Context Management) for summarization and **MemOS** for episodic/semantic retrieval, neither provides an **active, structured working scratchpad** that guarantees deterministic continuity across turns and reboots.

This research establishes:
1. **Industry Patterns**: Leading agent frameworks (OpenHands, LangGraph, AutoGPT, CrewAI) converge on a dual-layer memory pattern: *episodic/semantic archive* (MemOS-like) vs *working state blackboard/scratchpad* (file or structured state graph).
2. **The Gap in Aristotle's Stack**: LCM is a historical summary tree (lossy projection of the past). MemOS is associative recall (probabilistic search). What is missing is a **deterministic, always-projected Working State Scratchpad (WORKBENCH)**.
3. **Hook Analysis**: Clawdbot's hook system (via `docs/hooks.md`) natively supports `command:new`, `command:reset`, `command:stop`, and `agent:bootstrap`. However, **there is currently no pre-compaction hook** exposed to userspace. Compaction in Clawdbot/LCM runs internally inside the agent turn loop. Therefore, persistence must be **continuous/event-driven during the turn** or managed via bootstrap injection and explicit session boundary commands.
4. **Simplest 80/20 Solution**: A dual-plane architecture consisting of:
   - `WORKBENCH.md`: A live, structured Markdown blackboard in the workspace root, auto-injected or read on boot/turn.
   - `workbench-thread.js` (or an extension of `identity-thread.js`): An append-only JSONL log (`memory/workbench-log.jsonl`) tracking atomic state transitions (open task, subtask, blocker, artifact, close task).
5. **Reusing `identity-thread.js`**: The open/close/gap ledger pattern in `identity-thread.js` is ideally suited for task state. When applied to work sessions, it guarantees that unfinished tasks left open before an abrupt crash or compaction are detected as gaps and restored upon the next boot.

---

## 1. Persistent Working Memory Across AI Agent Frameworks

Modern autonomous agent frameworks have moved away from relying purely on the LLM context window. The dominant patterns are:

| Framework | Working Memory Mechanism | Persistence Store | Strengths | Failure Modes / Weaknesses |
| :--- | :--- | :--- | :--- | :--- |
| **OpenHands** (formerly OpenDevin) | Workspace Scratchpad / `workspace_mount` + Event Stream | Files on disk (`workspace/`) + SQLite/JSON event log | Transparent to shell tools; agent inspects own working files directly | Unstructured markdown can drift or become bloated if not pruned |
| **LangGraph** (LangChain) | StateGraph Checkpointing (`MemorySaver`, `SqliteSaver`, `PostgresSaver`) | Thread-scoped Key-Value / Relational State | Deterministic time-travel, exact checkpoint resume across turns | Tightly coupled to graph node schemas; rigid for open-ended CLI agents |
| **AutoGPT / Forge** | Working Memory Blocks (`MemoryBlock`, dynamic scratchpads) + Chroma/Local DB | Structured JSON/YAML in `.workspace` + Vector store | Modular slots (e.g. `current_task`, `subtasks`, `constraints`) | High token overhead if all blocks are injected every cycle |
| **CrewAI** | Short-Term Memory (RAG within execution) + Entity Memory + Task Output chaining | SQLite / Chroma DB / In-memory | Multi-agent context handoff is clean | Agent loses immediate execution scratchpad mid-task if interrupted |
| **MemGPT / Letta** | Hierarchical Memory (Core Memory: Persona + Human blocks; Archival; Recall) | PostgreSQL / SQLite + Explicit system prompt memory blocks | Agent autonomously edits its own core memory blocks via tool calls (`core_memory_append`, `core_memory_replace`) | Complex tool calling overhead; agents sometimes fail to self-manage blocks unless prompted |

### Proven Industry Patterns
1. **The Injected Blackboard (Scratchpad)**: A fixed-token, curated block injected into the prompt or loaded at turn 1. It answers: *What am I doing right now? What are the immediate constraints? What is done?*
2. **Append-Only Event Sourcing**: Writing discrete events (e.g., `TASK_START`, `CHECKPOINT`, `TASK_COMPLETE`) to an immutable log. State is reconstructed by folding over the log.
3. **Self-Governed State Edits**: Instead of passive reliance on LLM conversation history, the agent uses an explicit tool or file edit (`write`/`edit`) to update its working state before taking high-risk or long actions.

---

## 2. Clawdbot Context: LCM vs MemOS vs WORKBENCH.md

Aristotle currently has two memory tiers, but they leave a glaring operational gap.

```
+-----------------------------------------------------------------------------+
|                                    LLM                                      |
+-----------------------------------------------------------------------------+
       ^                                    ^                         ^
       | (Probabilistic Search)             | (Lossy Summarization)   | (Deterministic Working State)
       v                                    v                         v
+------------------+             +--------------------+            +--------------------+
|      MemOS       |             |        LCM         |            |   WORKBENCH.md     |
| (Long-Term RAG)  |             | (Compact History)  |            |  (Active Scratch)  |
+------------------+             +--------------------+            +--------------------+
| Semantic chunks  |             | Lossless summaries |            | Current task & goal|
| Historical recall|             | DAG parent/child   |            | Step checklist     |
| Cross-session KB |             | Needs search/expand|            | Active scratchpad  |
| 20,000+ chunks   |             | Transcript rescue  |            | Ephemeral pointers |
+------------------+             +--------------------+            +--------------------+
```

### The Three Tiers
1. **MemOS (Semantic / Long-Term)**:
   - *What it is*: Vector database and keyword index of 20,000+ chunks, skills, and past task summaries.
   - *Why it fails for working state*: Retrieval is **probabilistic** and **pull-based**. If Aristotle wakes up fresh, he must guess the right search terms to locate what he was doing 5 minutes ago. It does not provide an immediate snapshot of in-flight registers.
2. **LCM (Lossless Context Management / Conversation History)**:
   - *What it is*: A hierarchical summary tree of past conversation turns. When tokens exceed threshold, older turns are compacted into summary nodes (`sum_xxx`).
   - *Why it fails for working state*: LCM summarizes *dialogue and tool outputs*. Summaries inherently discard granular working variables (e.g. temporary tokens, exact step counters, PID numbers, transient blockers) unless explicitly captured in summary text. Furthermore, recovering state from LCM requires multi-step `lcm_grep` and `lcm_expand` traversals.
3. **WORKBENCH.md (The Missing Working Memory Tier)**:
   - *What it is*: An active, zero-search, deterministic working register file living in the workspace root.
   - *What it provides that LCM & MemOS do not*:
     - **Deterministic zero-shot recovery**: Always exists at a fixed file path (`./WORKBENCH.md` or `./STATE.md`).
     - **Execution Registers**: Pointers to open change orders, staging credentials, PID numbers, subprocess status, immediate next commands.
     - **Low token footprint**: Bounded to ~100–300 lines (under 1,500 tokens).

---

## 3. Clawdbot Hooks Deep-Dive & Pre-Compaction Investigation

We analyzed `C:\Users\aaron\AppData\Local\npm-cache\_npx\7b2dc9de63e22cae\node_modules\clawdbot\docs\hooks.md` and examined Clawdbot's core hook events.

### Findings on Hooks:
1. **Available Hook Events**:
   - `command:new`: Fires when `/new` command is issued.
   - `command:reset`: Fires when `/reset` command is issued.
   - `command:stop`: Fires when `/stop` command is issued.
   - `agent:bootstrap`: Fires before bootstrap files are injected into the agent session (allows modifying `context.bootstrapFiles`).
   - `gateway:startup`: Fires when the gateway starts.
   - `tool_result_persist` (Plugin API): Synchronously transforms tool outputs before persisting to transcript.
2. **Is there a Pre-Compaction Hook?**
   - **NO.** There is **no `context:pre-compact` or `compaction:before` hook** in Clawdbot's event system.
   - Context compaction is triggered internally inside the model turn loop when session token limits are reached. It is not surfaced as an external hook event.
3. **How to work around this limitation**:
   - **Strategy A: `agent:bootstrap` Hook**:
     We can use an `agent:bootstrap` hook to automatically read `WORKBENCH.md` or parse the latest state log and dynamically inject it into the prompt context on session start or turn initialization.
   - **Strategy B: Active Scratchpad Discipline (The Commit Pattern)**:
     Because compaction happens asynchronously when token limits hit, the agent cannot rely on a deathbed trigger. The state must be persisted **proactively upon every major step**, exactly as Aristotle already does with git commits (`The 3 Rules: Commit before you finish, Update STATE.md`).
   - **Strategy C: Heartbeat Maintenance**:
     The periodic heartbeat (every 30–60 min) already runs autonomously and can inspect the workbench, close stale periods, and flush state.

---

## 4. Architectural Tradeoffs: The 80/20 Solution

We evaluated four possible implementations:

| Option | Architecture | Token Cost | Complexity | Robustness | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Option 1** | **Single Markdown File (`WORKBENCH.md` / `STATE.md`)** | Low (~1k tokens) | Minimal (read/edit tools) | High for reading; vulnerable to overwrite bugs | **80% Value Winner** |
| **Option 2** | **Structured JSON (`workbench.json`)** | Very Low | Low | Strict schema, but harder for LLM to do partial surgical edits without full rewrites | Good for tooling, worse for model ergonomics |
| **Option 3** | **Local SQLite DB (`workbench.db`)** | Zero in prompt | Medium-High (requires custom CLI/script) | Extreme durability, but opaque to native workspace tools | Over-engineered for a single agent working state |
| **Option 4** | **Managed Skill + CLI Helper** | Low | Low-Medium | Modular, reusable across the fleet (Plato, Argos, etc.) | **Recommended Distribution** |

### The Winning 80/20 Implementation: The Dual-Plane Workspace
To get 100% durability with 20% effort, use a **Dual-Plane Pattern**:

1. **Human/Agent Plane (`WORKBENCH.md`)**:
   - A single, bounded Markdown file in the project workspace (or merging into/formalizing `STATE.md`).
   - Structured into 4 mandatory sections:
     ```markdown
     # WORKBENCH: Active Working State
     ## 1. Focus & Goal (What am I doing right now?)
     ## 2. Active Checklist & Step Counter (Where am I?)
     ## 3. Working Registers & Ephemerals (PIDs, tokens, file paths, temp notes)
     ## 4. Blockers & Next Action (What stops me? What happens next?)
     ```
   - Automatically loaded on session startup (via `AGENTS.md` instructions or `agent:bootstrap`).

2. **Machine/Ledger Plane (`workbench-log.jsonl`)**:
   - An append-only JSONL event log (identical to `identity-thread.js`).
   - Writes one-line events whenever a task starts, transitions, or completes.
   - Eliminates the risk of file truncation or clobbering.

---

## 5. Adapting `identity-thread.js` for Task State

Aristotle's `identity-thread.js` is an exceptional piece of resilient systems engineering:
- **Zero dependencies**, Node >= 18.
- **Append-only JSONL**: `fs.appendFileSync`. Never rewrites history.
- **Period Open/Close Semantics**: A period has an `open` event and must have a `close` event.
- **Gap Detection**: If an agent starts a new session and finds an open period without a close entry, it marks it as a `gap` ("system-written: period opened at ... has no closing entry").
- **Degraded Spool**: A retry queue with exponential backoff for deferred pointers.

### Applying This to Task Continuity (`task-thread.js`)

We can adapt this exact pattern for task state continuity across session crashes and compactions:

```
[Agent Turn]
     |
     +--> task-thread.js start --task "ATAK tile export" --goal "Export 8 tiles"
     |    (Appends { kind: "task_start", task_id: "...", state: "in_progress" })
     |
     +--> [Agent executes steps, runs commands, compactions may happen]
     |
     +--> task-thread.js checkpoint --task "ATAK tile export" --step "Tile 4/8 done"
     |    (Appends { kind: "checkpoint", step: 4, total: 8, note: "..." })
     |
     +--> task-thread.js complete --task "ATAK tile export" --result "All tiles done"
          (Appends { kind: "task_complete", state: "done" })
```

### Crash / Compaction Recovery:
When Aristotle boots up after a compaction or restart:
1. `node scripts/task-thread.js resume` runs (or is read during boot).
2. It scans `task-thread.jsonl` from the bottom up.
3. If it finds a `task_start` or `checkpoint` without a matching `task_complete`:
   - It outputs: `UNFINISHED TASK DETECTED: [Task Name] at [Step N]. Opened at [TS].`
   - It automatically generates the recovery prompt for Aristotle so he doesn't have to reconstruct his train of thought.

---

## Concrete Recommendations & Next Steps

1. **Create `WORKBENCH.md` in `C:\Users\aaron\clawd-aristotle\`**:
   - Establish a clean, standardized working state blackboard. Keep it under 100 lines.
   - Update `AGENTS.md` ("Every Session") to mandate reading `WORKBENCH.md` along with `SOUL.md` and `STATE.md`.
2. **Build `scripts/task-thread.js`**:
   - Port the robust open/close/gap logic from `identity-thread.js`.
   - Provide subcommands: `start`, `checkpoint`, `done`, `status`, `resume`.
   - Store events in `memory/task-thread.jsonl`.
3. **Register `agent:bootstrap` Hook (Clawdbot Gateway)**:
   - Create a workspace hook at `C:\Users\aaron\clawd-aristotle\hooks\workbench-inject\`.
   - In `handler.ts`, listen for `agent:bootstrap` and inject `WORKBENCH.md` into the active bootstrap files if present.
4. **Heartbeat Tie-in**:
   - In `HEARTBEAT.md`, add a 1-line check: run `node scripts/task-thread.js status`. If an open task has had no checkpoints for >2 hours, mark or flag it for review.

---
*End of Research Report.*
