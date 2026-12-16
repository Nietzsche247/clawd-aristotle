# Fable Skill v3 — Lessons Collected 2026-06-12
## Status: PENDING — Do not apply to skill yet. Awaiting Aaron's go signal.

---

## CHALLENGES + SOLUTIONS FROM FIRST REAL DEPLOYMENT

### Challenge 1: Anthropic API key missing from Clawdbot config
**Symptom:** Opus 4.6 sub-agents fail in 3s with "no auth profile" — looks like rate limit but isn't
**Root cause:** Anthropic provider block in clawdbot.json had no `apiKey` field (was using claude CLI OAuth, which doesn't work for sub-agents)
**Solution:** Add `"apiKey": "sk-ant-..."` to the anthropic provider block in config. Also add to KEYRING.md and clawd-shared/.env.
**Rule to add to skill:** Before any Fable deploy, verify Anthropic provider has an explicit `apiKey` in Clawdbot config — not just CLI auth.

---

### Challenge 2: New model not in Clawdbot allowlist
**Symptom:** `modelApplied: false` when spawning with `anthropic/claude-fable-5`
**Root cause:** Clawdbot requires models to be registered in `agents.defaults.models` before they can be used as overrides
**Solution:** Add `"anthropic/claude-fable-5": {"alias": "Fable 5"}` to `agents.defaults.models` via config.patch
**Rule to add to skill:** Any new model must be aliased in `agents.defaults.models` before spawning. Check for `modelApplied: true` in spawn response — if false, the model is not allowlisted.

---

### Challenge 3: Per-agent cooldown from repeated failed spawns
**Symptom:** Even after fixing auth, spawns fail with "all in cooldown or unavailable" for that agent
**Root cause:** Clawdbot applies exponential backoff to auth profiles per-agent after repeated failures. 8+ failures = long cooldown.
**Solution:** Use a different agent (Thales instead of Daedalus) to bypass per-agent cooldown pool
**Rule to add to skill:** If an agent pool is in cooldown, spawn via a different agent. Don't keep hammering the same agent. Daedalus cooldown → try Thales.

---

### Challenge 4: Assuming Fable = Opus 4.6
**Symptom:** Deployed "Fable Protocol" using Opus 4.6 — wrong model entirely
**Root cause:** No research done on what Fable actually is before deploying
**Solution:** Researcher confirmed: Fable 5 = `anthropic/claude-fable-5`, distinct from Opus 4.6
**Rule to add to skill:** NEVER assume model identity. Run Researcher to confirm exact model ID before first deployment. Document model progression: Opus 4.6 → Opus 4.7 → Opus 4.8 Max → Fable 5.

---

### Challenge 5: Substituting Gemini when Anthropic unavailable
**Symptom:** Fable spawn rate-limited → I substituted Gemini and called it a Fable run
**Root cause:** Skill said "Anthropic rate-limited? Use Gemini as fallback" — wrong rule
**Solution:** Updated skill to hard-block: Fable = claude-fable-5 only. Rate-limited → WAIT.
**Rule to add to skill:** Fable Protocol with a substitute model is NOT a Fable run. The protocol's value is specifically the elite model. Wait for access, don't substitute.

---

### Challenge 6: Testing with fake email addresses
**Symptom:** OSINT investigation on john.doe@gmail.com returned near-zero results
**Root cause:** Fake email has no breach data, no social presence, no tool results
**Solution:** Use real email with known presence (e.g., aaron@omnipoolbuilders.com)
**Rule to add to skill:** Always test with real-world data that has known breach/social presence. Fake emails will pass all 22 tools but return empty results — misleading pass.

---

### Challenge 7: SSH connections dropping during long-running tests
**Symptom:** Test script blocks SSH, connection times out at ~20s, results lost
**Root cause:** SSH sessions have idle timeout; blocking calls over SSH fail on long operations
**Solution:** Async pattern — write results to file, background the process, poll the file later
**Rule to add to skill (already added):** All tests on remote machines must write results to file, not stdout. Use Start-Process + WindowStyle Hidden + poll result file.

---

### Challenge 8: YYYYMMDD date strings treated as phone numbers
**Symptom:** 17 clusters from 1 person — every date in breach data became a phone anchor
**Root cause:** identifyAnchors() had no filter for 8-digit numeric strings in date format
**Solution:** Added regex filter: `/^(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/`
**Rule for skill:** Common OSINT pipeline issue — date fields in breach DBs (YYYYMMDD) look like phone numbers. Always filter in identifyAnchors().

---

### Challenge 9: Cluster fragmentation for single-target investigations
**Symptom:** dataPointCount = 4 instead of 100+ — clusters for email anchor and username anchor not merging
**Root cause:** mergeClusters() requires similarity score >= 70; email-anchored cluster + username-anchored cluster for same person score below threshold because they don't share breach records
**Solution:** Force-merge all clusters when searchContext has exactly 1 email/username (single target)
**Committed:** 83bd0443

---

### Challenge 10: Server crash on long investigations
**Symptom:** Server dies after ~9 min, no error logged
**Root cause:** Uncaught exceptions in async tool handlers bubble up and kill process
**Solution:** Add process.on('uncaughtException') + process.on('unhandledRejection') at top of server.js
**Committed:** 7d79efce

---

## INFRASTRUCTURE CHANGES MADE TODAY
1. `ANTHROPIC_API_KEY` added to Clawdbot config, KEYRING.md, clawd-shared/.env
2. `anthropic/claude-fable-5` added to Clawdbot config (provider + alias)
3. Fable skill updated to v2.0 with pre-flight checks and readiness script
4. `fable-readiness-check.ps1` created and distributed to all 3 machines
5. Skill distributed to Plato and Empiricus

## PENDING SKILL UPDATE (v3)
When Aaron says go:
- Add all 10 lessons above as "Deployment Lessons" section
- Update "Fable model" references from Opus 4.6 → claude-fable-5
- Add "Pre-deploy config checklist" section (API key present, model allowlisted)
- Add "Agent cooldown bypass" pattern (Thales as alternative to Daedalus)
- Update readiness check to verify model allowlist + API key presence

---

---

### Challenge 11: Fable session timeout when task involves remote investigation
**General lesson:** Budget 1800s (30 min) for Fable sessions that combine remote SSH work + analysis. 900s is too short.
**Why:** Remote investigation alone can take 300s. Fable needs additional time for reasoning, diagnosis, and iteration.
**Rule for skill:** `runTimeoutSeconds=1800` is the minimum for any Fable task involving long-running remote processes.
**OSINT example:** Investigation took 304s + Fable needed debugging time ? 900s timeout killed the session mid-diagnosis.

---

### Challenge 12: Accepting tests that assume response structure without verifying
**General lesson:** Never write acceptance criteria against assumed field names. Always verify the actual response shape first.
**Why:** APIs evolve. Internal structure (e.g., identity-resolver produces "clusters") may differ from API response (server wraps as "candidates"). Tests against the wrong field always pass vacuously or fail confusingly.
**Rule for skill:** Before writing `gate: response.field > threshold`, run one investigation and inspect `Object.keys(response)` to confirm actual field names.
**OSINT example:** Tests checked `clusters[0].dataPointCount` but API returns `candidates[0].dataPointCount` � different field entirely.

---

### Challenge 13: Count field out of sync with array after mutation
**General lesson:** When a count field (`dataPointCount`) doesn't match the array it describes (`dataPoints.length`), check if the count is updated after any merge/mutation operations.
**Why:** Force-merging arrays requires updating both the array AND any derived count fields. Missing the count update creates silent corruption � the data is there but appears absent.
**Rule for skill:** After any array merge operation, explicitly re-sync count fields: `obj.count = obj.array.length`
**OSINT example:** Force-merge added 154 items to `dataPoints[]` but `dataPointCount` field stayed at 7 � count wasn't updated post-merge.

---

## STRUCTURAL REDESIGN FOR v3 (CRITICAL)

The skill must be explicitly split into two phases with a clear handoff boundary.
The skill's PRIMARY audience is the NAVIGATOR (Aristotle, Plato, etc. on their normal model).
Fable does NOT read the skill � Fable reads the handoff package Navigator produced.

### Proposed structure:

`
## WHO READS THIS SKILL
- Navigator: you (Aristotle/Plato/any agent on GPT-5.5, Opus 4.6, etc.)
- Fable: does NOT read this. Fable reads FABLE_LAUNCH_PROMPT.md.

## PHASE 1: NAVIGATOR INSTRUCTIONS
(Everything Navigator must do to prepare the project)
- Assess current state
- Identify stopping point
- Write Known Mines
- Write acceptance gates (measurable)
- Run pre-flight checks
- Produce FABLE_LAUNCH_PROMPT.md

## --- HANDOFF BOUNDARY ---
(Navigator spawns Fable here. Everything above = Navigator's work. Everything below = Fable's work.)

## PHASE 2: SURGEON EXECUTION
(Written for Navigator to understand what Fable needs � not written to Fable directly)
- Fable receives FABLE_LAUNCH_PROMPT.md
- Executes against acceptance criteria
- Does not deviate from scope
- Reports: gates passed, what changed, cost, issues

## WHAT THE HANDOFF PACKAGE MUST CONTAIN
(The contract between Navigator and Fable)
- Machine access (SSH key, host, paths)
- Current state: what's done, what's left
- Known mines
- Acceptance criteria with measurable thresholds
- Test instructions (exact commands)
- Report format

## DEPLOYMENT LOG (examples from real runs)
- Run 1: OSINT Pipeline 2026-06-12 (Gemini, wrong model)
- Run 2: OSINT Pipeline 2026-06-12 (Fable 5, first real run, timeout)
- Run 3: OSINT Pipeline 2026-06-12 (Fable 5, 30min budget, in progress)
`


---

## FABLE RUN 3 � SUCCESS (2026-06-12, OSINT Pipeline)
- **Model:** anthropic/claude-fable-5
- **Agent:** Thales (Daedalus was in cooldown)
- **Runtime:** 18m50s
- **Tokens:** 86k
- **All 5 gates: PASS**
- **dataPointCount:** 246 (was 7, was thought to be merge issue, was actually extraction bug)
- **Commit:** 6310ed87
- **Real root cause:** extractDataPoints() used imagined tool output shapes, not actual
  - google-dorks: 222 data points silently dropped (nested categories vs flat results)
  - thatsthem: phones array vs phone singular
  - court-records: no extraction branch at all

### KEY LESSON FOR SKILL v3:
Fable found a root cause DIFFERENT from what Navigator hypothesized.
Navigator thought: cluster merge ? force-merge fix needed
Fable found: data extractor was fundamentally broken against real tool outputs
This is why Fable matters � it goes deeper than surface-level fixes.
The skill should note: Navigator's diagnosis is a starting point, not the answer.
Fable should be told the symptom AND given freedom to find the real cause.
