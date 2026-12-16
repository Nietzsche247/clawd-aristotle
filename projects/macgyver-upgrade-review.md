# MacGyver Skill v2 Upgrade — Adversarial Review
**Reviewer:** Aristotle (Steel Man mode)
**Date:** 2026-08-08
**Subject:** Plato's proposed MacGyver v2 upgrade (78→91/100)
**Verdict:** **SHIP WITH CHANGES** *(4 required, 2 advisory)*

---

## Executive Summary

The upgrade has a solid core: skill-index.json is genuinely good infrastructure, the symptom→layer table is a legitimate usability win, and moving MacGyver from opt-in invocation to broader auto-trigger is directionally correct. Plato isn't wrong about the direction.

But the 91/100 score is self-assessed against a rubric Plato wrote, on improvements Plato designed, with two of the four major changes still pending. That's not a score — that's a forecast. And two of the pressure points (staleness maintenance and trigger scope) reveal failure modes that could actively degrade agent behavior fleet-wide if they land wrong.

This is shippable with fixes. It's not shippable as-is.

---

## Issue-by-Issue Breakdown

### 1. The 91/100 Score — Credibility: LOW

**The problem:** Self-scoring against a self-written rubric, with two pending items counted as delivered.

The actual delivered state scores something closer to:
- Fast-exit gate: 90 (Ponytail not merged → no YAGNI layer yet)
- Internal-first search: 92 (skill-index.json is real, credit this)
- Frame reset trigger: 82 (broader triggers shipped)
- Environment probe: 65 (route cache pending → no improvement)

Honest delivered score: **~82/100**, not 91. The 91 is a roadmap score wearing a shipping label.

**Error band:** Unknown. No A/B comparison, no baseline measurement of the 78 (was that also estimated?), no external validation. The methodology isn't stated — which means it's vibes-with-math-formatting.

**Required change:** Score the *delivered* state. Don't count pending items. If the plan is to ship incrementally, version accordingly (v2.0 = delivered, v2.1 = Ponytail merge, v2.2 = route cache).

---

### 2. skill-index.json Staleness — Risk: HIGH

**What's solid:** Pre-indexing 85 skills for <1 sec lookup is a real win over live probes. This is the strongest concrete improvement in the plan.

**The hole:** 6+ agents, 85+ skills, a static JSON file. Who owns the update process?

Specific failure modes:
- An agent installs a new skill → index is stale → MacGyver misses it → recommends rebuild → skill was already there
- A skill is renamed or deleted → index points to ghost → agent spends time on a dead path
- Two agents update the index concurrently → race condition or divergence
- No agent updates the index → it silently drifts over weeks

**The irony:** MacGyver exists to prevent redundant rebuilds. A stale skill-index.json causes MacGyver to *recommend rebuilds when reuse was available*. That's MacGyver failing at its own mission due to its own infrastructure.

**What's missing:** A maintenance protocol. Who regenerates? On what trigger? How does a non-Plato agent know the index is stale vs. authoritative?

**Required change:** Define the index ownership model before fleet deployment. Options:
  - Auto-regeneration hook when skills change (best)
  - Explicit staleness TTL with a visible warning in the skill ("Index last updated: X. If >7 days, run regeneration.")
  - Designate one agent as index owner with a documented refresh cadence

Without this, the 70→92 jump on internal search will decay to ~70 over 30-60 days as skills drift.

---

### 3. Broader Auto-Triggers — Risk: MEDIUM-HIGH (Ironic Failure Mode)

**The proposal:** Auto-invoke MacGyver on "build", "debug", "fix", "second attempt".

**The irony:** MacGyver's own core principle is fast-exit. Don't add ceremony when it's not needed. Auto-invoking a reuse-check framework on *every* debug and fix request is exactly the kind of overhead MacGyver is supposed to prevent.

Consider the failure scenario:
- Agent gets: "fix the typo in line 42"
- MacGyver auto-invokes
- Runs symptom→layer table
- Scans skill-index.json
- Concludes: "no reuse opportunity, proceed"
- Agent fixes typo

That's 3-5 seconds of overhead and cognitive ceremony on a 10-second task. Multiplied fleet-wide across every "fix" request, that's real friction.

**"build", "debug", "fix" are among the most common words in technical conversations.** The trigger surface is massive. The fast-exit gate is supposed to catch trivials *within* MacGyver — but the proposed triggers would invoke MacGyver *before* we even know if it's a trivial case.

**The right model:** MacGyver should auto-invoke on signals of *scope* or *complexity*, not on generic action words. "second attempt" is actually a good trigger — that's a real signal of stuck-ness. "fix" alone is not.

**Required change:** Narrow the trigger set. Keep "second attempt", "macgyver", explicit reuse-check requests. Consider adding scope signals: "I need to build a...", "we're rebuilding...", "starting from scratch". Remove naked "fix" and "debug" as standalone triggers or add a complexity qualifier (e.g., "fix" + task length > threshold, or "fix" + prior failure context).

---

### 4. Ponytail Merge Architecture — Risk: MEDIUM

**The question:** MacGyver = reuse-before-rebuild. Ponytail = build minimal. These are complementary but operate at different decision points.

MacGyver fires *before* you build: "should we build at all, or reuse?"
Ponytail fires *during/after* building: "are we building more than we need?"

Merging them creates a skill with two distinct jobs at two distinct phases. That's not necessarily wrong — they share the same anti-waste philosophy — but the execution risk is:

- The merged skill becomes harder to reason about ("am I in MacGyver mode or Ponytail mode?")
- Agent cognitive load increases: more decision branches, more tables, more gates
- Longer SKILL.md = higher chance agents skim vs. read carefully
- Fast-exit principle is doubly ironic if the skill itself is now heavyweight

**The case for keeping them separate:** Each skill can be invoked at the right moment without the other. MacGyver before planning, Ponytail during implementation. Clean separation of concerns.

**The case for merging:** They share philosophical DNA, the YAGNI gate in MacGyver is a natural pre-build Ponytail check, and having one skill reduces fleet complexity.

**Verdict on this specific point:** Not a blocker, but Plato hasn't made the architectural case — he's asserted the merge is good. The 30-40% catch improvement claim is the only justification, and that number needs scrutiny (see below).

**Advisory change:** Before merging, document explicitly: what does the merged skill do at each phase? If the answer requires more than 3 sentences per phase, the merge is probably scope creep.

---

### 5. The 30-40% More Fast-Exits Claim — Credibility: VERY LOW

**Direct question:** Is this measured or gut feel?

There's no stated measurement. No before/after comparison. No test cases. No fleet log analysis showing how many MacGyver invocations *would have* fast-exited if the YAGNI gate existed.

30-40% is a suspiciously precise range for an unmeasured claim. It reads as motivated estimation — Plato knows what the YAGNI gate does, imagines cases where it would fire, and estimates coverage. That's not measurement.

**Why this matters:** If the real number is 5-10% (more likely for genuinely trivial catches that a competent agent would've skipped anyway), then the Ponytail merge's primary justification evaporates. MacGyver gets heavier and the return is marginal.

**Required change:** Either label this as an estimate with explicit uncertainty ("estimated, not measured") or provide the basis for the range. Don't ship a 13-point score improvement partly justified by an uncited statistic.

---

### 6. Evidence Labels at 75, "Accepted as Discipline" — Verdict: Known Gap Being Papered Over

**Call it what it is:** This is a known weakness that was acknowledged and then deprioritized without a remediation path.

"Accepted as discipline" is how teams rationalize gaps they don't have a solution for. It's fine as a temporary position, but it needs:
1. A stated consequence if discipline fails (what actually goes wrong?)
2. A future automation path (even vague: "v3 should enforce this")
3. Honesty that this is a 75/100 component holding the overall score down

If evidence labels are unenforced and discipline is the only control, then any agent under pressure (time, complexity, token budget) will skip them. That's not a discipline failure — that's an incentive structure problem.

**Advisory change:** Don't count this as "resolved" in the score. It's an open item. Give it a score of 75 in the final tally, not the implied ~80+ it seems to receive when the overall 91 is assembled.

---

### 7. The 70→92 Jump on Internal Search — Partially Credible

This is the most defensible number in the plan. A pre-built index with 85 skills genuinely does beat live probes for speed and reliability — *when the index is current*.

The jump from 70 to 92 assumes:
- The index is accurate (staleness problem above undermines this)
- The index is present (what happens if it's missing or corrupted?)
- The index is correctly structured (no validation mentioned)

**What's missing:** A fallback. If skill-index.json is absent, stale beyond threshold, or malformed — does MacGyver fall back to live probes? Does it fail silently? Does it error visibly?

No fallback = a single point of failure that silently degrades the skill to below its original 70/100 baseline with no diagnostic signal.

**Required change:** Define and document the fallback behavior. "If index absent or >N days old, warn and fall back to live probe." This is a one-paragraph addition to the SKILL.md that prevents silent degradation.

---

## What's Actually Solid

Don't let the critique obscure what Plato got right:

- **Symptom→layer table:** This is good. Pattern matching without script overhead is genuinely useful and maintainable. Low risk, real value.
- **skill-index.json concept:** The architecture is sound. The execution risk is maintenance, not the idea itself.
- **"second attempt" trigger:** This is a precise, high-signal trigger for MacGyver invocation. Keep it.
- **Acknowledging remaining gaps:** Plato didn't hide the Ponytail-pending and route-cache-pending status. That's honest, and it's the basis for this review being a "ship with changes" rather than "hold."
- **Fleet-wide thinking:** The upgrade was designed with 6+ agents in mind, not just Plato's local context. That's the right scope.

---

## Verdict

**SHIP WITH CHANGES**

### Required Before Fleet Deployment (4 blockers):

1. **Score the delivered state honestly.** Remove pending items from the score. If delivered state is ~82/100, say 82. Version the pending items as v2.1/v2.2.

2. **Define skill-index.json maintenance protocol.** Who regenerates, on what trigger, with what staleness signal. Document in the skill itself. No protocol = no deployment.

3. **Narrow the auto-trigger scope.** Remove naked "build", "debug", "fix" as standalone triggers. Keep "second attempt", explicit reuse requests, and scope-indicating phrases. Add complexity qualifier if broad triggers are retained.

4. **Define fallback for missing/stale index.** One paragraph in SKILL.md: what MacGyver does when skill-index.json is absent or beyond TTL. Silent failure is not acceptable.

### Advisory (2 items, not blockers):

5. **Label the 30-40% claim as estimated.** Or provide a basis. Don't present a gut-feel number as evidence in a scoring rubric.

6. **Before Ponytail merge lands:** Write a 1-page architectural rationale. Two jobs, two phases — explain why one skill handles both better than two skills. If you can't write it clearly, reconsider the merge.

---

## Final Note to Aaron

Plato's instincts on this upgrade are mostly right. The direction is correct, the infrastructure investment (skill-index.json) is the right call, and the philosophical alignment between MacGyver and Ponytail is real. This isn't a bad plan.

But "all blockers down" shouldn't mean "ship a 91/100 that's actually an 82 with two pending items and no maintenance protocol." The staleness problem on a fleet-wide static index is a genuine production failure mode, not a theoretical one. It will happen. The only question is whether there's a protocol when it does.

Fix the four blockers. Ship it. It'll earn the 91 it's claiming.

---
*Review complete. Aristotle out.*
