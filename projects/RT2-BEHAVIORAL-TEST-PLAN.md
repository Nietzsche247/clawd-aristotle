# RT2 Behavioral Test Plan

## Objective
Empirical proof that the integrated stack produces intended behavior under real or near-real operating conditions. Five-step chain must occur organically.

## Test Problem (Sharpening 1 — Real Recent Problem)
**Source:** Integration wiring task #4 (ContextCompressor → compaction lifecycle) is the most representative recent Daedalus task. It required:
- Reading 5+ source files to understand the compaction system
- Understanding the ExtensionFactory pattern
- Writing a new integration module with message format bridges
- Modifying existing files (extensions.ts, compact.ts, types)
- Running tsc to verify

**Re-stated as fresh problem (not the same task):**
"Analyze the openclaw-fork's plugin system and write a plugin health-check diagnostic tool that: (1) discovers all registered plugins, (2) validates each plugin's manifest against the schema, (3) checks for tool name conflicts across plugins, (4) reports which hooks each plugin registers, and (5) outputs a JSON health report. Write it as a standalone script at src/plugin-diagnostics/health-check.ts."

This is a genuine codebase analysis + implementation task that mirrors the shape of wiring work but is NOT selected to guarantee 5+ tool calls. If the task doesn't naturally produce 5+, that's diagnostic about SKILLS_GUIDANCE trigger frequency.

**Alternative (if config/deployment issues block the above):** Use the exact same Daedalus sub-agent spawn mechanism, but include SKILLS_GUIDANCE text in the task brief itself + give skill_manage as an available tool via a workspace extension plugin.

## Failure Criteria (Sharpening 2 — Defined Before Running)

| Step | Minimum Observable Evidence | Partial Success | Clear Failure | Diagnosis Path |
|------|---------------------------|-----------------|---------------|----------------|
| 1. Multi-tool (5+) | Transcript shows ≥5 distinct tool calls | 3-4 tool calls | <3 tool calls | Task selection issue, not integration |
| 2. SKILLS_GUIDANCE triggers | Agent explicitly considers saving a skill | Completes without mentioning but guidance confirmed in prompt | Never considers saving despite 5+ tools | Prompt injection not working, or text too weak |
| 3. skill_manage create | skill_manage tool call with action=create | Mentions wanting to save but errors | Never calls skill_manage | If step 2 passed: agent choice. If failed: upstream |
| 4. Cross-session find | New session discovers skill without being told | Finds only after explicit prompting | Cannot find the skill | If created: retrieval broken. If not: upstream |
| 5. Reuse | Applies skill to related problem | References but doesn't fully apply | Ignores the skill | Skill content quality or applicability gap |

## Config Parity (Sharpening 3)

### Production Daedalus Config
- Model: GPT-5.4 → GPT-5.3 Codex → Sonnet 4.6
- Tools: exec, read, write, edit, web_search, web_fetch, browser, process
- System prompt: AGENTS.md, SOUL.md, USER.md, TOOLS.md from clawd-daedalus workspace
- No hermes or lossless-claw plugins (these don't exist in production yet)

### Test Instance Config
- Model: SAME (GPT-5.4 → GPT-5.3 Codex → Sonnet 4.6)
- Tools: SAME + skill_manage (hermes plugin) + lcm_grep/describe/expand/expand_query (lossless-claw plugin)
- System prompt: SAME + SKILLS_GUIDANCE injected via hermes plugin
- Skills directory: C:\temp\test-skills\ (test isolation)

### Deliberate Differences (Named)
1. **+hermes plugin** — adds skill_manage tool + SKILLS_GUIDANCE prompt. This IS the thing being tested.
2. **+lossless-claw plugin** — adds lcm tools for step 4 (cross-session find). Also being tested.
3. **+skills directory** — test isolation, pointed at C:\temp\test-skills\
4. **All other config identical** — same model cascade, same system prompts, same workspace tools

### Interpretability Note
If the test passes, it proves the plugins work in a Daedalus-equivalent environment. If it fails at steps 2-3 specifically, it could mean the model (GPT-5.4/Sonnet 4.6) doesn't respond to SKILLS_GUIDANCE text the same way the Hermes source models did — that's a legitimate finding about cross-model behavioral assumptions in the graft.

## Deployment Path
Clawdbot loads TypeScript plugins at runtime via jiti. No build step needed.

1. Create workspace extension: `~/.clawdbot-aristotle/extensions/hermes-lossless-claw/index.ts`
   - Imports registerHermesPlugin + registerLosslessClawPlugin from fork source
   - Registers both via api
   - Includes clawdbot.plugin.json manifest
2. Add to config: `plugins.load.paths` or workspace extensions
3. Create test skills directory
4. Restart gateway (or use test Daedalus instance)
5. Spawn Daedalus with test problem
6. Observe transcript for five-step chain
7. Spawn second session for steps 4-5
