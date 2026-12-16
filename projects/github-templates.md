# GitHub Templates Analysis

*Research for Layer 1 foundation — Don't reinvent the wheel*

---

## Top 3 Candidates

### 1. claude-flow (Ruflo v3)
**Repo:** https://github.com/ruvnet/claude-flow
**Stars:** High activity, enterprise-focused

**What It Has:**
- 60+ specialized agents (coder, tester, reviewer, architect, security, etc.)
- Swarm coordination (mesh/hierarchical/ring/star topologies)
- Consensus algorithms (Raft, Byzantine, Gossip, CRDT)
- Memory system with HNSW vector search
- Self-learning with pattern storage (ReasoningBank)
- Multi-provider support (Claude, GPT, Gemini, Ollama)
- MCP integration for Claude Code

**Pros:**
- Extremely comprehensive
- Production-ready security
- Self-learning capabilities
- Well-documented

**Cons:**
- Possibly overkill for our 4-bot team
- Complex — may require significant learning curve
- Might be hard to customize to our specific needs

**Verdict:** Reference architecture, but too heavy to adopt wholesale.

---

### 2. oh-my-claudecode
**Repo:** https://github.com/Yeachan-Heo/oh-my-claudecode
**Stars:** Growing fast

**What It Has:**
- Team-first orchestration (plan → prd → exec → verify → fix loop)
- 32 specialized agents
- Magic keywords (team, autopilot, ralph, ulw, eco)
- Smart model routing (Haiku for simple, Opus for complex)
- HUD statusline for real-time visibility
- Skill learning from sessions
- Zero configuration required

**Key Pattern — Team Mode:**
```
team-plan → team-prd → team-exec → team-verify → team-fix (loop)
```

**Pros:**
- Zero learning curve
- Team mode matches our coordination needs
- Native Claude Code integration
- Verify/fix loop for quality

**Cons:**
- Less mature than claude-flow
- Focused on Claude Code specifically
- May not expose internals we need for customization

**Verdict:** Strong candidate for adoption or heavy inspiration.

---

### 3. ELF (Emergent Learning Framework)
**Repo:** https://github.com/Spacehunterz/Emergent-Learning-Framework_ELF
**Stars:** 197

**What It Has:**
- Persistent memory (SQLite-based)
- Heuristics that gain confidence over time (0.0 → 1.0)
- "Golden Rules" promoted from high-confidence patterns
- Pheromone trails (track file hotspots)
- Session history browser
- Dashboard at localhost:3001
- Cross-session continuity (`/search what was I working on yesterday?`)
- Auto-learning with `[LEARNED:domain]` markers
- Async watcher (Haiku monitors, escalates to Opus when needed)

**Key Pattern — The Learning Loop:**
```
QUERY → Check building for knowledge
APPLY → Use heuristics during task
RECORD → Capture outcome (success/failure)
PERSIST → Update confidence scores
(cycle repeats, patterns strengthen)
```

**Pros:**
- Focus on persistent memory (exactly what we need)
- Learning compounds over time
- Cross-session continuity solves context loss
- Simple SQLite storage
- Dashboard for visibility

**Cons:**
- Less focus on multi-agent coordination
- More about single-agent memory than team orchestration

**Verdict:** Excellent memory/persistence model to adopt.

---

## Synthesis: What to Take from Each

| Component | Source | What to Adopt |
|-----------|--------|---------------|
| **Memory/Persistence** | ELF | SQLite storage, cross-session continuity, heuristics that strengthen |
| **Team Orchestration** | oh-my-claudecode | Team mode pipeline (plan → exec → verify → fix) |
| **Agent Specialization** | claude-flow | Specialized roles concept (but our 4, not 60) |
| **Visibility** | ELF | Dashboard concept, session history |
| **Learning Loop** | ELF | Query → Apply → Record → Persist cycle |
| **Coordination Topology** | claude-flow | Hierarchical with Aristotle as coordinator |

---

## Recommended Approach

**Don't fork any of them wholesale.** Instead:

1. **Study ELF's memory model** — Their SQLite schema for heuristics, confidence scoring, and cross-session search is exactly what we need for persistence.

2. **Adopt oh-my-claudecode's Team pipeline** — The plan → exec → verify → fix loop matches our Aristotle → Daedalus → Steel Man flow.

3. **Reference claude-flow's architecture** — But simplify dramatically. We have 4 bots, not 60. We don't need consensus algorithms.

4. **Build our own thin layer** — That combines these patterns for our specific Clawdbot context.

---

## Specific Files to Study

### From ELF:
- `src/query/query.py` — The query system for cross-session continuity
- SQLite schema for heuristics storage
- `[LEARNED:domain]` marker pattern for auto-capturing knowledge

### From oh-my-claudecode:
- Team mode implementation
- Verify/fix loop logic
- Model routing (cheap for simple, expensive for complex)

### From claude-flow:
- Agent spawn/lifecycle
- Swarm coordination (simplified for 4 bots)
- Memory scope isolation

---

## Next Step

Clone key files, study their patterns, then build our own `comms-hub/` that:
1. Uses ELF-style persistence
2. Uses OMC-style team coordination
3. Uses our 4-bot structure (Aristotle, Daedalus, Thales, Steel Man)
4. Runs on Clawdbot infrastructure
