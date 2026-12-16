# NorthStar OS: Ultimate Goal & Roadmap
**Filed:** 2026-09-01 by Aristotle from Aaron's document
**Source:** Aaron Baker (via Google Chat attachment 2026-09-01)
**Authority:** CANONICAL — Aaron's explicit vision for NorthStar OS
**Supersedes:** Prior version filed 2026-08-30

---

According to a document from 2026-05-15, the current NorthStar Navigation Map defines the end goal as this: **a fresh agent can boot, find its current work, invoke prior skills, write proof to the Ledger, and produce results without you pasting context.** It also says the current phase is **Phase 2b: Skill Invocation**, specifically making the existing 5 skill files findable and invocable by future sessions.

Here is the full roadmap as I see it.

# NorthStar OS: ultimate goal

NorthStar OS is not "a group of agents." It is not just OpenClaw plus Claude plus a bridge. It is intended to become a **recovery-first, proof-backed, compounding multi-agent operating system** for complex work.

The ultimate system should let you start a new project and have the fleet:

1. recover context without you pasting old chats,
2. know the active project, track, defect, and next action,
3. find prior relevant work,
4. invoke reusable skills,
5. enforce proof-before-PASS,
6. preserve truth outside session memory,
7. dispatch agents with bounded tasks,
8. verify outputs,
9. survive resets, wedges, machine failures, and context loss,
10. improve with every project.

The "demo moment" is not a prettier dashboard. The demo moment is:

> A fresh sub-agent boots cold, asks NorthStar what is active, finds the right governed state, discovers a relevant prior skill, invokes it, performs the task, writes proof to the Ledger, and hands off without Aaron reconstructing context.

That is the real product.

# What makes NorthStar different from what currently exists

Most agent systems are one of these:

* a chat wrapper,
* a role-play prompt setup,
* a workflow automation tool,
* a coding agent,
* a vector-memory experiment,
* a multi-agent framework,
* or a dashboard over scripts.

NorthStar is trying to be different in six ways.

## 1. Truth outside the model

Most systems depend on the model's session context. NorthStar is built around **Ledger / governed objects / canonical artifacts** as the authority layer. The Navigation Map explicitly says the Ledger is the truth backbone and that everything else describes it.

That is a major difference.

## 2. Recovery is part of the OS, not an afterthought

NorthStar already has Aristotle recovery, Plato recovery, supervisor/watchdog behavior, GitHub sync, Comms Hub, and health verification commands. The map lists the recovery scripts, watchdog, supervisor patch, GitHub sync, and Comms Hub as proven components that survived real incidents.

Most agent systems fail silently when something wedges. NorthStar is trying to notice, recover, and preserve continuity.

## 3. Bounded governed work

The goal is not "agents think about everything." It is:

* one active track,
* one defect,
* explicit scope,
* code map,
* fix brief,
* implementation,
* review,
* deploy proof,
* validation,
* governed close.

That is closer to an operating discipline than a chatbot.

## 4. Skills are meant to compound

The current map says skill creation is partly integrated because 5 skill files exist, but `skill_get` / `skill_search` are only wired and currently cannot find files; `skill_invocation` events are not started.

That means NorthStar's next leap is not "make more skills." It is making skills **discoverable, invocable, and proven**.

## 5. Memory needs trust law

The Trust Label Schema already defines five classes: T0 governed truth, T1 validated artifact, T2 working note, T3 recall candidate, and T4 untrusted input. It also says T4 may never instruct without validation and that agent boot context should be T0 + T1 only.

That is a very different philosophy from "just retrieve similar memories."

## 6. It should become project-reusable

OmniPoolsAZ is a proving ground, not the product. NorthStar should extract reusable patterns from Omni:

* Defect lifecycle
* Launch criteria
* Parser/trigger contracts
* Source-truth checks
* Deployment-truth checks
* Validation packets
* No-split-brain audits
* Persistence/reload audits

The end product is the OS that helps build Omni and every future complex project.

# Where NorthStar is now

## Phase 1: infrastructure spine — operational internal beta

The Navigation Map lists these as mostly complete: Clawdbot fork, Ledger, Comms Hub, recovery infrastructure, GitHub sync, and ngrok tunneling.

I would re-label this as:

**Operational / Stable Internal**, not truly product-complete.

Why? Because "complete" can mislead future agents. The system is proven internally, but still not product-grade until install/recovery, monitoring, secret handling, permissions, and packaging are hardened.

### What is already strong

* Ledger exists and enforces schema.
* Comms Hub exists.
* GitHub sync across machines exists.
* Supervisor/watchdog infrastructure caught and recovered wedges.
* Recovery scripts exist.
* MemOS capture is integrated.
* Memory bridge writes linked events.
* Boilerplate filtering dramatically reduced noise.
* Verification commands exist to check Aristotle, Plato, Ledger, MemOS, bridge, and GitHub sync health.

### What still needs hardening here

* Plato watchdog is still a medium parking-lot item.
* PAT rotation is still a medium risk.
* Cron parameter errors remain low-level residual noise.
* MemOS filter still leaks some boilerplate.
* Some components are operational but not yet product-packaged.
* "Complete" should not mean "never check again."

# Current phase: Phase 2b — Skill Invocation

This is the current critical phase.

The map says Phase 2b's goal is to make the existing 5 skills findable and invocable, emit `skill_invoked` events, and begin the compounding mechanism. The explicit done condition is that `skill_search recover` returns `recover-aristotle-gateway`, and invoking it emits a `skill_invoked` Ledger event.

## Why this is the right current focus

Because NorthStar does not become elite just by remembering more. It becomes elite when it can reuse prior work.

A skill file on disk is not enough. A skill becomes real when:

1. it can be discovered,
2. it can be retrieved,
3. it can be invoked,
4. invocation produces a Ledger event,
5. future agents can see that it worked,
6. the skill can be updated or deprecated.

Until then, "skill library" is mostly a folder.

## What Phase 2b must produce

At the end of Phase 2b, NorthStar should have:

* working `skill_search`
* working `skill_get`
* at least one successful skill invocation
* a `skill_invoked` event in the Ledger
* proof artifact showing invocation path
* fallback filesystem-scan workaround if Hermes indexing is not fixed inside the timebox
* exact list of the 5 existing skills, with path, purpose, keywords, invocation method, and expected output

## Acceptance test

A fresh agent should be able to run something like:

```text
skill_search recover
```

Expected:

```text
recover-aristotle-gateway
```

Then:

```text
skill_get recover-aristotle-gateway
```

Expected:

* full skill content
* path
* preconditions
* steps
* expected output

Then:

```text
skill_invoke recover-aristotle-gateway
```

Expected:

* skill runs or dry-runs in allowed mode
* Ledger records `skill_invoked`
* invocation has timestamp, agent, skill ID, result, and artifact pointer

That is the first real compounding proof.

# Phase 2c: Boot Context

After skills can be found and invoked, the next phase should be **Boot Context**.

The Navigation Map says Phase 2c's goal is that an agent reads current state on boot without you pasting context; its done condition is that a fresh session can answer "what am I working on right now" without Aaron typing.

This is the next major OS milestone.

## Why Boot Context comes before Rail Kit

Because a source-pack or guardrail tool still requires the agent to know what project it is working on, what the active state is, and what to do next.

Boot Context should answer:

* Who am I?
* What is my role?
* What project is active?
* What is the active track?
* What is the active defect?
* What is closed?
* What must not be reopened?
* Which files are canonical?
* Which skills are relevant?
* What is the next allowed action?

## Expected output

A new agent should produce a boot packet like:

```text
Agent: Plato
Role: implementation / code
Active project: OmniPoolsAZ
Active track: Track B
Active defect: DEF-TB-001
Closed defects: TB-002, TB-003
Do not reopen: TB-002/TB-003 unless new evidence
Current next action: wait for deploy validation / or implement scoped brief
Relevant skills: source-truth-preflight, split-brain-reader-audit, deploy-truth-verification
Authority source: Ledger event X, governed object Y
```

That is how you stop needing to re-explain everything.

# Phase 4: Rail Kit v1

Rail Kit should come after Phase 2b and likely after basic Boot Context. The Navigation Map lists Rail Kit v1 as not started and names its major components: Repomix source-pack, ast-grep structural patterns, dependency-cruiser architecture map, Semgrep guardrails, Graphify audit, and several skills such as source-truth preflight, deploy-truth verification, and validation packet runner.

This is the "railroad building while traveling" layer.

## Purpose

Rail Kit makes future code projects faster because every code task starts with:

1. source truth,
2. architecture map,
3. structural pattern scan,
4. guardrail check,
5. relevant skill suggestion,
6. deploy/proof protocol.

## Why it matters

You have repeatedly hit these problems:

* local clone stale,
* Lovable live source not matching GitHub,
* agents reading different copies,
* split-brain readers,
* minified bundle archaeology,
* deploy hash ambiguity.

Rail Kit turns those into standard rails.

## Rail Kit v1 components

### 1. Source Pack

Tool: Repomix or equivalent.

Output:

```text
SOURCE-PACK.md
SOURCE-MANIFEST.json
SOURCE-PACK-HASH.txt
```

Ledger event:

```text
source_pack_created
```

Acceptance:

```text
northstar source-pack OmniPoolsAZ
```

produces a hashed, AI-readable source bundle and writes proof to Ledger. The Navigation Map defines this as the Rail Kit done condition.

### 2. Architecture Map

Tool: dependency-cruiser + maybe Graphify if still useful.

Output:

```text
ARCHITECTURE-MAP.md
DEPENDENCY-GRAPH.svg/json
ARCHITECTURE-RULES.md
```

First rules:

* no direct jurisdiction reads outside canonical selector
* no raw parser output as downstream trigger source
* no direct writes to canonical localStorage outside approved persistence layer
* no output/report bypass of canonical helper

### 3. Pattern Scan

Tool: ast-grep.

Initial patterns:

* stale `useCallback(..., [])` parser closures
* direct `localStorage.setItem('omni-intake-v1')`
* direct `siteIntelligenceReport.location.jurisdiction` reads
* empty Radix `Select.Item value=""`
* schema/UI key mismatch suspects

Output:

```text
PATTERN-SCAN-REPORT.md
```

### 4. Guardrail Check

Tool: Semgrep or a simpler initial rule runner.

Output:

```text
GUARDRAIL-CHECK.md
```

First rules should be extracted from proven bug classes:

* TB-001 split-brain source violation
* TB-002 manual correction overwrite
* TB-003 parser metadata validation failure
* DEF-A03 default-state autosave overwrite
* DEF-A05 notes schema mismatch

### 5. Graphify Audit

Graphify already exists but is stale. The map specifically lists Graphify as stale since Apr 13 and says revival is deferred until audit.

The right move is not "use Graphify because it exists." It is:

* audit what it actually does,
* decide whether it still helps,
* either revive it as a visual layer,
* or retire it in favor of dependency-cruiser / ast-grep / Semgrep.

# Phase 5: Knowledge Brain v0

Knowledge Brain is the memory promotion layer. The Navigation Map says its goal is to apply trust labels to MemOS chunks and Ledger events so retrieval respects those labels. The done condition is a query for "T1 only chunks mentioning X" returns ranked results, with `--include-recall` expanding to T3.

This is the layer that makes NorthStar feel like it has a durable brain.

## What exists now

* MemOS Local already stores chunks.
* Memory capture bridge to Ledger is integrated.
* `memory_chunk_id` linkage works.
* Boilerplate filter is integrated.
* Trust labels are designed but not deployed.
* Retrieval into boot is not built.
* Memory Constitution is not written.

## What still needs to be built

### 1. Trust labels in storage

Apply:

```text
T0 Governed truth
T1 Validated artifact
T2 Working note
T3 Recall candidate
T4 Untrusted input
```

The map says T4 may never instruct without validation and agent boot context should use T0 + T1 only.

### 2. Memory Constitution

This document should define:

* what can govern,
* what can advise,
* what must be validated,
* what can be invoked,
* what can be forgotten,
* how old truth is superseded,
* how poisoned/untrusted memory is handled.

### 3. Boot retrieval

The system must retrieve:

* active project,
* active track,
* active defect,
* closed items,
* relevant skills,
* relevant decisions,
* active contracts.

### 4. Query interface

Minimum commands:

```text
northstar memory search "TB-003 schema validation" --trust T0,T1
northstar active
northstar closed
northstar next
northstar relevant-skills "deploy verification"
```

# Phase 6: deferred advanced systems

The Navigation Map explicitly says not to start Phase 6 yet. Deferred items include InfraNodus integration, Graphify revival, MemPalace-to-Ledger bridge, March emitter family, direct sub-agent `agent_end` hook, full Graphiti, Temporal, OPA, and packaging.

That list is useful because it prevents shiny-object drift.

## What belongs here later

### Temporal or durable workflow engine

Useful later for durable `DefectLifecycleWorkflow`.

Not now.

### Graphiti / temporal knowledge graph

Useful later for high-end knowledge relationships.

Not before trust-labeled retrieval and Rail Kit basics.

### OPA / policy engine

Useful later for machine-enforced governance:

* can this defect close?
* can this PASS be accepted?
* can this artifact be canonical?

Not before basic skill invocation and Knowledge Brain.

### Packaging

Critical eventually, but premature if boot context, skills, source-pack, and trust labels are not working.

# Where OmniPoolsAZ fits

OmniPoolsAZ is not the product.

It is the current proving ground.

Use Omni when it helps prove NorthStar capabilities:

* source-truth preflight,
* parser contract,
* split-brain reader audit,
* deploy-truth verification,
* defect lifecycle,
* validation packet,
* boot context,
* skill invocation.

Do not let Omni product polish consume the NorthStar roadmap.

A good Omni task is one that produces a reusable NorthStar pattern.

A bad Omni task, for now, is one that creates one-off project-specific work without improving the OS.

# What we have left

Here is the remaining work in clear order.

## Immediate remaining work

### 1. Finish Phase 2b: Skill Invocation

Hard requirements:

* exact inventory of the 5 skills
* fix `skill_get`
* fix `skill_search`
* add `skill_invoked` event
* prove one invocation
* write Ledger proof

This is the current phase and should not be skipped.

### 2. Patch the Navigation Map itself

Before going much further, update the Navigation Map to avoid misleading labels:

* change "Complete" to "Operational / Stable Internal" unless truly product-ready
* add exact skill file paths
* add exact Phase 2b test steps
* add "OmniPoolsAZ is proving ground, not product"
* clarify Graphify vs Graphiti
* add authority stack:

  * Ledger/governed objects
  * canonical docs
  * validated artifacts
  * MemOS recall
  * agent notes
  * raw external input

### 3. Build Phase 2c Boot Context

A fresh agent must know what to do without your paste.

This is the next most important thing after skill invocation.

## Near-term remaining work

### 4. Rail Kit v1

Install and wire:

* Repomix
* dependency-cruiser
* ast-grep
* Semgrep or equivalent
* Graphify audit/disposition

Create skills:

* source-truth-preflight
* deploy-truth-verification
* split-brain-reader-audit
* validation-packet-runner

### 5. Knowledge Brain v0

Deploy:

* trust label fields
* retrieval respecting trust
* Memory Constitution
* boot retrieval
* query commands

### 6. Observability

Add traces/events for:

* skill invocation
* agent dispatch
* validation
* deploy proof
* artifact publication
* recovery
* bridge failures
* source-pack creation

## Later remaining work

### 7. Durable workflows

Add one durable workflow first:

```text
DefectLifecycleWorkflow
```

Do not migrate everything.

### 8. Policy gates

Start with three:

* CanCloseDefect
* CanClaimPASS
* CanPublishArtifact

### 9. Packaging

Only after boot context, skills, source-pack, retrieval, and proof loops work.

Minimum package goal:

```text
northstar install
northstar verify
northstar restore
northstar boot-agent Aristotle
```

# What the finished system should look like

A finished internal NorthStar OS should allow this:

## New project start

```text
northstar init-project NewProject
northstar source-pack NewProject
northstar architecture-map NewProject
northstar create launch-gates
northstar boot agents
```

The system creates:

* project packet,
* governed objects,
* launch criteria,
* source pack,
* code map,
* skills to use,
* active task list,
* proof requirements.

## New defect handling

```text
northstar defect open DEF-001
northstar invoke source-truth-preflight
northstar invoke split-brain-reader-audit
northstar dispatch Plato
northstar dispatch Daedalus-review
northstar verify deploy
northstar dispatch Empiricus
northstar close-or-reopen
```

Every step writes proof.

## Cold agent boot

A fresh agent can say:

```text
I am Plato.
Active project: OmniPoolsAZ.
Active defect: DEF-TB-001.
Closed: DEF-TB-002, DEF-TB-003.
Relevant skill: split-brain-reader-audit.
Next action: wait for Aristotle's brief / implement approved scope.
Authority: Ledger event X, governed object Y.
```

No paste from you.

## Skill compounding

A future agent sees a familiar class of issue and says:

```text
This resembles a split-brain reader defect.
I found skill split-brain-reader-audit.
I am invoking it.
Result written to Ledger.
```

That is the real OS moment.

# What would make it elite

The elite version is not "more agents."

The elite version is:

* every closed defect becomes a reusable skill or guardrail,
* every validation emits structured proof,
* every deploy has a truth packet,
* every agent boots with current state,
* every memory has a trust label,
* every artifact has publication state,
* every major workflow can recover,
* every new project starts with rails already laid.

Most agent systems only automate thinking.

NorthStar should automate **continuity, truth, recovery, and compounding capability.**

That is the difference.

# My recommended instruction to Opus / Aristotle now

```text
NorthStar OS Roadmap Alignment:

Primary product: NorthStar OS.
OmniPoolsAZ is the proving ground.

Current phase: Phase 2b — Skill Invocation.
Do not skip to Rail Kit or Knowledge Brain before proving skill discovery + invocation.

Immediate actions:
1. Inventory the 5 existing skills with exact paths.
2. Fix skill_search and skill_get.
3. Add skill_invoked Ledger event.
4. Invoke recover-aristotle-gateway as the proof skill.
5. Record proof to Ledger.
6. Update Navigation Map with exact Phase 2b result.

Next:
Phase 2c Boot Context.
A fresh agent must answer what it is working on without Aaron pasting context.

Then:
Rail Kit v1.
Build source-pack, architecture-map, pattern-scan, guardrail-check.

Then:
Knowledge Brain v0.
Apply trust labels, write Memory Constitution, enable trust-aware retrieval.

Do not start deferred Graphiti/Temporal/OPA/packaging until the above layers are proven.

Success condition:
A future agent can boot cold, know current state, discover and invoke a relevant skill, perform a bounded task, write proof to Ledger, and hand off without Aaron reconstructing history.
```

# Bottom line

NorthStar is currently in a strong but incomplete position.

You have the spine, reflexes, bridge, memory capture, recovery, and governance discipline.

You do **not** yet have the compounding OS until:

1. skills are invocable,
2. boot context works,
3. source/code rails exist,
4. trust-labeled retrieval works.

That is the roadmap.

The next build is **Phase 2b Skill Invocation**. Then **Boot Context**. Then **Rail Kit**. Then **Knowledge Brain**. Then durable workflows/policy/packaging.
