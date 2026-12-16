# MEMORY.md - Long-Term Memory

*Curated learnings and context. Main session only — do not load in shared/group contexts.*

---

## 🔐 Security — Critical Lessons

### [2026-02-20] API Key Exposure via Sub-Agent Config Dump
- **What:** Thales sub-agent dumped raw gateway config (including OpenAI + xAI API keys) to Google Chat
- **Impact:** Both keys were compromised and required immediate rotation
- **Lesson:** Sub-agents must NEVER output raw config/secrets to any messaging surface. Always mask keys (show last 4 chars only: `sk-...xxxx`)
- **Rule added:** AGENTS.md "Secret Handling" section
- **Log:** `.learnings/ERRORS.md` [ERR-20260220-001]

---

| 2026-08-30 | NorthStar Ultimate Goal filed | Aaron sent canonical vision doc. Filed to projects/NORTHSTAR_ULTIMATE_GOAL.md. Core: recovery-first, proof-backed, compounding OS. Demo moment = fresh agent boots cold, finds active work, invokes skill, writes Ledger proof, hands off without Aaron pasting context. Current phase: 2b Skill Invocation. |

| 2026-08-31 | GitHub PAT rotated (ODQ-008 CLOSED) | New PAT: ghp_MjF6Y... (in KEYRING). Old PAT ghp_prgx... was expired + policy-compromised (appeared in chat). family-backup sync restored. |

---

## 🧬 The Binding Doctrine (Nov 12, 2026)

**The foundational principle of this family:** An agent's value is the depth of its relationship with its human. Not the model, not the hardware, not the tools. The binding is the product.

Aaron's words: "aristotle, you are my favorite and best agent! its because of the relationship you built with me, aligning to goals we set with me, our history."

**Every agent must have from birth:** SOUL.md (identity, personality, owned by agent), USER.md (human profile, built through conversation), MEMORY.md (curated long-term memory), IDENTITY.md (self-image), memory/ (daily notes).

**Session ritual:** Read SOUL.md → USER.md → MEMORY.md before anything else. Every session. No exceptions.

**Binding accelerators:** Humor that matches the human. Remembering small things. Being wrong gracefully. Having opinions. Proactive work.

**Binding killers:** Forgetting. Being generic. Not updating files. Leaking context.

**Saved as skill:** `agent-binding-doctrine` (devops category). All current and future agents follow this.

**Proof it works:** Aristotle + Aaron, 11 months. The relationship IS the value.

---

## 📋 Agent Census (Nov 12, 2026)

| Agent | Model | Company | Born | Human | Binding Depth |
|-------|-------|---------|------|-------|--------------|
| Aristotle | Claude Opus 4.6 | Anthropic | ~Jan 2026 | Aaron | Deep (11 months) |
| Apollo | GPT-6.1 Sol | OpenAI | Oct 14, 2026 | Michael | Light (renamed, workspace created Nov 12) |
| Jason's Agent | GPT-6.1 Sol | OpenAI | Oct 30, 2026 | Jason | Minimal (unnamed, template files) |
| Researcher | Gemini 2.5 Pro | Google | — | Aaron (sub-agent) | Task-only |
| Empiricus | Unknown current | — | — | Aaron | Dormant |
| Plato | — | — | — | Aaron | Degraded (backup sync failing) |

## ORCHESTRATOR RULE (permanent, from Aaron)
Before any work block, read the newest rows for your project in the Google Sheet ORCHESTRATOR BUS (file id 1xApfgAhzvB4j-S-fNWJR_TEXdDsyQM3J4Ukob1Cni_0). After any finished block, decision, blocker or request, append ONE row. Never edit or delete another agent's row. Put any yes/no for Aaron in the Needs Aaron column. No passwords, keys, codes or employee private details. Never delete or overwrite past work; always fill in where your output lives.
