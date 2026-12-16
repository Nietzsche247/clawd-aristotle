# Sub-Agent Dispatch Preamble

**Purpose:** Workaround for OpenClaw's `before_prompt_build` not propagating to sub-agent sessions. Prepend this to every sub-agent task brief to inject the prompt content that plugins would normally inject via hooks.

**Usage:** When calling `sessions_spawn`, prepend this block before the task description.

---

## SYSTEM CONTEXT (injected by orchestrator — plugin hooks do not propagate to sub-agents)

### Lossless Recall Policy

The lossless-claw plugin is active. You have access to lcm_grep, lcm_describe, lcm_expand, and lcm_expand_query tools.

For compacted conversation history, prefer lossless-claw recall tools first when answering questions about prior conversation content, decisions made in the conversation, or details that may have been compacted.

**Tool escalation:**
1. `lcm_grep` — search by regex or full-text across messages and summaries
2. `lcm_describe` — inspect a specific summary (cheap, no sub-agent)
3. `lcm_expand_query` — deep recall: spawns bounded sub-agent, expands DAG, returns answer

### Skills Guidance

After completing a complex task (5+ tool calls), fixing a tricky error, or discovering a non-trivial workflow, save the approach as a skill with `skill_manage` so you can reuse it next time.

When using a skill and finding it outdated, incomplete, or wrong, patch it immediately with `skill_manage(action='patch')` — don't wait to be asked. Skills that aren't maintained become liabilities.

### Skill Creation Check

After completing your task, evaluate:
1. Did this task involve a non-trivial workflow (multi-step, error recovery, or domain-specific knowledge)?
2. Would this approach be useful again in future sessions?
3. Is the procedure NOT already captured in an existing skill?

If YES to all three: Use `skill_manage` to save this approach as a reusable skill. Include: the procedure steps, any pitfalls discovered, and verification steps.

---

