# MacGyver V2 ├óΓé¼ΓÇ¥ Forcing the Loop & Maximizing Effectiveness

**Goal:** Take MacGyver from 78/100 ├óΓÇáΓÇÖ 95/100 by forcing the loop, automating discovery, and eliminating passive guidance.

---

## Current Weaknesses ├óΓÇáΓÇÖ V2 Solutions

| Weakness | Current Score | V2 Solution | Target Score |
|----------|---------------|-------------|--------------|
| Passive guidance (doesn't force loop) | 70 | Pre-turn gate in system prompt | 95 |
| No auto-query of capabilities | 65 | MCP server for skill/tool inventory | 90 |
| Manual JSON for composition scoring | 70 | Natural language ├óΓÇáΓÇÖ JSON generator | 85 |
| Cross-layer widening not automated | 75 | Diagnostic decision tree | 90 |
| Environment probe slow | 65 | Cached capability state + delta probes | 85 |
| Evidence labels not enforced | 75 | Reply validator / self-check | 85 |

---

## Phase 1: Force the Loop (Week 1)

### 1.1 Pre-Turn Gate

Add to AGENTS.md or session system prompt:

```markdown
## MacGyver Pre-Turn Gate (MANDATORY)

Before ANY task that is:
- Estimated > 30 minutes
- Has failed once already
- Involves building something new
- Involves debugging a repeating issue

You MUST complete this checklist IN YOUR REPLY before proceeding:

├ó╦£┬É **WIN:** [one sentence]
├ó╦£┬É **ACCEPTANCE TEST:** [concrete check]
├ó╦£┬É **BASELINE:** [hours from scratch]
├ó╦£┬É **BOTTLENECK:** [the 80%]
├ó╦£┬É **INTERNAL SEARCH:** [skills/tools checked]
├ó╦£┬É **STRATEGY:** fast-exit | adopt | adapt | compose | build

If you skip this gate, Aaron will reply "GATE CHECK" and you must restart.
```

**Why this works:** External enforcement. Aaron can enforce with two words.

### 1.2 Self-Check Suffix

Add to reply generation habit:

```markdown
Before sending any "done" or "fixed" claim:
- Label: VERIFIED (cite evidence) | INFERRED | UNKNOWN | BLOCKED
- If INFERRED or UNKNOWN, say so explicitly
```

---

## Phase 2: Auto-Query Capabilities (Week 2)

### 2.1 Build Capability MCP Server

**Mission for Scout/Gemini:**

Create an MCP server that exposes these tools:

| Tool | Description | Returns |
|------|-------------|---------|
| `list_skills` | All installed skills with descriptions | JSON array |
| `search_skills` | Fuzzy search by capability keyword | Matching skills |
| `list_tools` | All available Clawdbot tools | JSON array |
| `probe_route` | Check if a specific route is CONNECTED | Status + latency |
| `get_env_keys` | List which API keys are SET (not values) | Key names |
| `list_fleet` | Fleet agents with current status | Agent array |
| `search_memory` | Search MEMORY.md + memory/*.md | Relevant snippets |

**Implementation:**
```
C:\Users\Aaron\clawd\mcp-servers\capability-server\
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ server.py          # MCP server (stdio transport)
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ inventory.py       # Skill/tool/fleet scanner
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ probe.py           # Route health checks
├óΓÇ¥ΓÇ¥├óΓÇ¥Γé¼├óΓÇ¥Γé¼ requirements.txt   # Dependencies
```

**Config addition (clawdbot.yaml):**
```yaml
mcp:
  servers:
    capability:
      command: python
      args: ["C:\\Users\\Aaron\\clawd\\mcp-servers\\capability-server\\server.py"]
```

### 2.2 Cached Capability State

Instead of probing every route every time:

1. Run full probe daily (cron job, 3 AM)
2. Save to `memory/capability-state.json`
3. MacGyver reads cached state instantly
4. Delta probe only for routes used in current task

---

## Phase 3: Natural Language ├óΓÇáΓÇÖ Composition Score (Week 3)

### 3.1 LLM-Assisted JSON Generation

When MacGyver identifies a non-trivial build, auto-generate the plan.json:

```python
def generate_plan_json(task_description: str, baseline_hours: float) -> dict:
    """
    Uses local LLM (Ollama) or sub-agent to:
    1. Extract requirements from task description
    2. Weight them by importance
    3. Search capability inventory for candidates
    4. Estimate adoption/customization hours
    5. Output valid plan.json
    """
```

**Integration:**
```
User: "Build a pricing monitor for 5 competitor sites"

MacGyver auto-generates:
{
  "baseline_hours": 24,
  "requirements": {"scraping": 5, "parsing": 3, "alerting": 4, "storage": 2},
  "candidates": [
    {"id": "research-30d", "covers": ["scraping", "parsing"], ...},
    {"id": "telegram-skill", "covers": ["alerting"], ...}
  ]
}

├óΓÇáΓÇÖ Runs compose_score.py automatically
├óΓÇáΓÇÖ Reports: "COMPOSE research-30d + telegram-skill: 3.2x leverage"
```

### 3.2 Candidate Library

Pre-populate common candidates:

```
C:\Users\Aaron\clawd\skills\macgyver\data\
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ candidate-templates.json    # Common tools/patterns
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ skill-capabilities.json     # What each skill covers
├óΓÇ¥ΓÇ¥├óΓÇ¥Γé¼├óΓÇ¥Γé¼ rejection-log.json          # Previously rejected (with reasons)
```

---

## Phase 4: Automated Cross-Layer Diagnosis (Week 4)

### 4.1 Diagnostic Decision Tree

When symptoms match patterns, auto-suggest layer:

```python
DIAGNOSTIC_PATTERNS = {
    "stable_interval_5_15min": {
        "likely_layer": "hardware/power",
        "first_checks": [
            "GPU power management",
            "Power plan settings", 
            "Driver idle timeouts"
        ],
        "example": "Chrome 5-min crash = NVIDIA sleep"
    },
    "after_sleep_wake": {
        "likely_layer": "driver/service",
        "first_checks": [
            "Driver event logs",
            "Power transition events",
            "Service restart failures"
        ]
    },
    "multiple_apps_affected": {
        "likely_layer": "runtime/OS",
        "first_checks": [
            "Shared GPU/audio component",
            ".NET/VC++ runtime",
            "Windows Update history"
        ]
    },
    "after_update": {
        "likely_layer": "driver/service",
        "first_checks": [
            "Recent Windows updates",
            "Driver version changes",
            "Policy changes"
        ]
    }
}
```

### 4.2 Telemetry Collectors

Scripts that gather diagnostic data automatically:

```powershell
# diagnostic-collectors/
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ gpu-events.ps1      # NVIDIA/AMD driver events
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ crash-dumps.ps1     # Recent crash dump analysis
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ power-events.ps1    # Power state transitions
├óΓÇ¥┼ô├óΓÇ¥Γé¼├óΓÇ¥Γé¼ update-history.ps1  # Recent Windows/driver updates
├óΓÇ¥ΓÇ¥├óΓÇ¥Γé¼├óΓÇ¥Γé¼ process-health.ps1  # Memory/CPU anomalies
```

When debugging, MacGyver runs relevant collectors before theorizing.

---

## Phase 5: Reply Validation (Week 5)

### 5.1 Evidence Label Enforcer

Post-reply self-check:

```python
def validate_reply(reply_text: str) -> list[str]:
    """
    Checks:
    1. Any "done", "fixed", "resolved" claim has VERIFIED label
    2. Any causal claim has evidence or INFERRED label
    3. Any "can't" claim has BLOCKED label with specific reason
    """
    violations = []
    
    if re.search(r'\b(done|fixed|resolved|working)\b', reply_text, re.I):
        if 'VERIFIED' not in reply_text:
            violations.append("Completion claim without VERIFIED label")
    
    return violations
```

### 5.2 Structured Output Mode

For complex tasks, use structured output:

```markdown
## Task Result

**Status:** PASS | PARTIAL | FAIL | BLOCKED

**Evidence:**
- [VERIFIED] <what was tested> ├óΓÇáΓÇÖ <result>
- [INFERRED] <conclusion> ├óΓÇá┬É <reasoning>

**Remaining:**
- [BLOCKED] <what> ├óΓé¼ΓÇ¥ needs: <specific action>
```

---

## Anticipated Blockers & Mitigations

| Blocker | Likelihood | Mitigation |
|---------|------------|------------|
| MCP server install complexity | High | Ship as single-file Python, no deps |
| Ollama not running for JSON gen | Medium | Fallback to sub-agent or manual |
| Cached state goes stale | Medium | Delta probe on task-relevant routes |
| Gate check feels like overhead | High | Fast-exit still bypasses for trivial work |
| Scout/Gemini builds incompatible version | Medium | Clear spec, validation test suite |
| Aaron forgets to say "GATE CHECK" | Medium | Add to HEARTBEAT.md check |
| Cross-layer patterns incomplete | Medium | Add patterns as we discover them |
| Composition scorer edge cases | Low | Already tested, add cases as found |

---

## Mission Brief for Scout/Gemini

### Primary Deliverable: Capability MCP Server

**Location:** `C:\Users\Aaron\clawd\mcp-servers\capability-server\`

**Requirements:**
1. MCP server (stdio transport) compatible with Clawdbot
2. Tools: `list_skills`, `search_skills`, `list_tools`, `probe_route`, `get_env_keys`, `list_fleet`, `search_memory`
3. No external dependencies beyond Python stdlib + mcp package
4. Fast startup (< 1 second)
5. Cached results where appropriate
6. Returns JSON, not prose

**Acceptance Test:**
```bash
# Server starts
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | python server.py

# list_skills returns valid JSON
# search_skills("scraping") returns research-30d
# probe_route("scout") returns CONNECTED
```

**Do NOT:**
- Install community MCP servers
- Modify Clawdbot core
- Expose any credential values
- Make network calls except for probe_route health checks

**Reference:**
- Existing skills: `C:\Users\Aaron\clawd\skills\`
- Scout skills: `C:\Users\Aaron\.openclaw-scout\workspace\skills\`
- Clawdbot docs: `C:\Users\Aaron\AppData\Roaming\npm\node_modules\clawdbot\docs\`
- MCP spec: https://modelcontextprotocol.io/

---

## Success Metrics

| Metric | Current | Target |
|--------|---------|--------|
| Effectiveness score | 78 | 95 |
| Time savings (applicable work) | 60-75% | 80-90% |
| Loop compliance rate | ~50% (voluntary) | ~95% (enforced) |
| Capability query time | 30+ sec (probe) | < 1 sec (cached) |
| False "done" claims | Unknown | 0 (validated) |

---

## Timeline

| Week | Phase | Deliverable |
|------|-------|-------------|
| 1 | Force the Loop | Pre-turn gate in AGENTS.md, self-check habit |
| 2 | Auto-Query | Capability MCP server (Scout/Gemini builds) |
| 3 | NL ├óΓÇáΓÇÖ Score | Auto JSON generation, candidate library |
| 4 | Cross-Layer Auto | Diagnostic patterns, telemetry collectors |
| 5 | Validation | Evidence enforcer, structured output mode |

---

*Plan prepared by Plato, 2026-08-07 6:35 PM MST*
*Ready for Scout/Gemini dispatch*

