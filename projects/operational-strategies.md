# Operational Strategies for Long-Term Success

*Developed 2026-02-15 — Addresses blind spots 3-6*

> ⚠️ **SUPERSEDED:** Steel Man reviewed this on 2026-02-15 and found it too complex with no enforcement. Replaced by the 3-rule system in AGENTS.md and STATE.md. Kept for historical context.

---

## 3. Git Workflow Strategy

### The Problem
Code exists but isn't versioned. No commit history means no rollback, no accountability, no collaboration safety.

### Strategy: Single Repo, Branched Work

**Repository Structure:**
```
clawd-aristotle/          ← Main workspace repo
├── dashboard/            ← Projects live here
├── projects/             ← Specs and docs
├── memory/               ← Daily logs (gitignored? TBD)
└── ...
```

**Branch Model:**
- `main` = Stable, reviewed, working code
- `dev` = Integration branch for testing before main
- `feature/<task-id>` = Individual task work (e.g., `feature/dashboard-sprint-2`)

**Commit Responsibilities:**
| Who | When | What |
|-----|------|------|
| Sub-agent | After completing task | Commits to feature branch with descriptive message |
| Aristotle | After review | Merges feature → dev (or main if simple) |
| Aristotle | After testing | Merges dev → main |

**Commit Message Format:**
```
[TASK-ID] Brief description

- What was done
- Why (if not obvious)
- Any caveats or follow-ups
```

**What Gets Committed:**
- ✅ Code, configs, documentation
- ✅ Project specs and decision docs
- ⚠️ Memory files — consider `.gitignore` for privacy
- ❌ Secrets, credentials, personal data

**Long-term Benefits:**
- Full history of changes
- Easy rollback if something breaks
- Clear audit trail of who did what
- Enables async collaboration

### Implementation Steps:
1. Initialize git in workspace (if not done)
2. Create `.gitignore` for sensitive files
3. Make initial commit of current state
4. Create GitHub remote
5. Document workflow in AGENTS.md or a CONTRIBUTING.md

---

## 4. Error Catching & Review Process

### The Problem
I review sub-agent work, but I'm also an AI. I can miss bugs, approve bad architecture, or misunderstand requirements. No one catches my mistakes.

### Strategy: Defense in Depth

**Layer 1: Automated Testing**
Every feature must have tests. Tests don't have opinions — they pass or fail.

- Unit tests for functions
- Integration tests for APIs
- Simple smoke tests for UI ("does it load?")

Thales owns test infrastructure. Before any merge, tests must pass.

**Layer 2: Review Checklist**
Before approving ANY deliverable, I run through:

```markdown
## Review Checklist
- [ ] Meets acceptance criteria from brief
- [ ] Tests exist and pass
- [ ] No obvious security issues (hardcoded secrets, SQL injection, etc.)
- [ ] Error handling exists (doesn't crash on bad input)
- [ ] Code is readable (could another agent understand it?)
- [ ] Documentation updated if needed
```

**Layer 3: Decision Log**
Major decisions get documented with reasoning in `memory/decisions.md`:

```markdown
## 2026-02-15: Chose Express over Fastify for dashboard
**Decision:** Use Express.js
**Reasoning:** More ecosystem support, team familiarity, adequate performance for our use case
**Alternatives considered:** Fastify (faster but less middleware), raw Node http (too low-level)
**Revisit if:** Performance becomes an issue at scale
```

This lets future-me (or Aaron) challenge past decisions with full context.

**Layer 4: Human Escalation**
Some decisions are too big for me to make alone:

| Decision Type | Who Decides |
|--------------|-------------|
| Bug fix, minor refactor | Aristotle approves |
| New feature implementation | Aristotle approves |
| Architecture change | Aaron approves |
| External integrations | Aaron approves |
| Security-sensitive changes | Aaron approves |
| Spending money | Aaron approves |

When uncertain, I ask rather than guess.

**Layer 5: Post-Mortems**
When something breaks:
1. Fix it
2. Document what happened in `memory/incidents/`
3. Identify root cause
4. Add prevention measure (test, checklist item, or process change)

### Long-term Benefits:
- Multiple chances to catch errors
- Clear escalation path
- Learning from mistakes
- Aaron only involved when truly needed

---

## 5. Real Multi-Agent Routing

### The Problem
Daedalus and Thales have workspaces and identities, but `sessions_spawn` with `agentId` fails. They're conceptual, not operational.

### Strategy: Proper Gateway Registration

**Current State:**
- Workspaces exist: `clawd-daedalus/`, `clawd-thales/`
- SOUL.md files define their personalities
- But Gateway doesn't know they exist

**Target State:**
```
sessions_spawn(agentId: "daedalus", task: "...") 
  → Spawns in clawd-daedalus workspace
  → Uses Daedalus's system prompt
  → Returns results to Aristotle
```

**Implementation Plan:**

1. **Update Gateway Config**
   Add agent definitions. Based on Clawdbot docs, something like:
   ```yaml
   agents:
     daedalus:
       workspace: C:\Users\aaron\clawd-daedalus
       systemPromptFile: SOUL.md  # or inline
       model: claude-sonnet  # cheaper for code tasks
     thales:
       workspace: C:\Users\aaron\clawd-thales
       systemPromptFile: SOUL.md
       model: claude-sonnet
   ```

2. **Configure spawn allowlist**
   Main agent (Aristotle) needs permission to spawn these:
   ```yaml
   sessions:
     spawn:
       allowAgents: [daedalus, thales]
   ```

3. **Test the routing**
   - Spawn simple task to each agent
   - Verify they use correct workspace
   - Verify results return properly

4. **Establish communication patterns**
   - Aristotle → Agent: via `sessions_spawn` with task brief
   - Agent → Aristotle: via completion announcement
   - Agent ↔ Agent: Not direct. Always through Aristotle.

**Why Through Aristotle?**
- Single point of coordination
- Prevents conflicting work
- Clear accountability
- Easier debugging

**Long-term Benefits:**
- True specialization (Daedalus = code, Thales = ops)
- Parallel work when tasks are independent
- Model optimization (use cheaper models for simpler tasks)
- Clean separation of concerns

---

## 6. Persistence Across Sessions

### The Problem
Sessions end. Context is lost. If a sprint is interrupted mid-task, the next session starts fresh with no memory of work-in-progress.

### Strategy: Externalize All State

**Principle:** If it's not written to disk, it doesn't exist.

**Components:**

**A. PROJECT_STATE.md — The Source of Truth**
```markdown
# Project State

## Active Tasks
| ID | Task | Assignee | Status | Branch | Notes |
|----|------|----------|--------|--------|-------|
| DASH-002 | Real-time features | Daedalus | ✅ Done | feature/dash-sprint-2 | Merged |
| DASH-003 | GitHub integration | Thales | 🔄 In Progress | feature/dash-github | 50% complete |

## Blocked
- DASH-004: Waiting on Aaron decision about auth provider

## Next Up
- DASH-005: User authentication
- DASH-006: Task queue visualization
```

Updated after every task state change.

**B. Task Handoff Protocol**
When a session might end (or when completing a task):

1. Commit current work (even if WIP)
2. Update PROJECT_STATE.md with current status
3. Write summary in daily memory file
4. If interrupted, note exact stopping point

**C. Session Startup Protocol**
Every session begins:

1. Read SOUL.md (who am I)
2. Read USER.md (who am I helping)
3. Read PROJECT_STATE.md (what's in flight)
4. Read today's memory file (recent context)
5. Resume or await instructions

**D. WIP Commits**
If work is incomplete:
```bash
git add .
git commit -m "WIP: [TASK-ID] Progress checkpoint

- Completed: X, Y
- Remaining: Z
- Blocked on: (if any)
"
```

This ensures code isn't lost even if session dies unexpectedly.

**E. Checkpoint Strategy**
For long tasks, write progress every ~10-15 minutes:
- Update task notes in PROJECT_STATE.md
- Commit if significant code changes
- Prevents large context loss

**Long-term Benefits:**
- No work is ever lost
- Any session can pick up where another left off
- Clear visibility into project status
- Enables true async collaboration

---

## Implementation Priority

| # | Strategy | Effort | Impact | First Step |
|---|----------|--------|--------|------------|
| 3 | Git Workflow | Medium | High | Initialize repo, first commit |
| 6 | Persistence | Low | High | Create PROJECT_STATE.md |
| 4 | Error Catching | Medium | Medium | Create review checklist, start decision log |
| 5 | Multi-Agent | High | High | Research Gateway config, propose changes |

**Recommended order:** 3 → 6 → 4 → 5

Git first (foundation for everything else), then persistence (prevents loss), then review process (quality), then multi-agent (optimization).

---

## Next Actions

- [ ] Initialize git repo in workspace
- [ ] Create .gitignore
- [ ] First commit with current state
- [ ] Create GitHub remote (need Aaron's input on repo name/org)
- [ ] Create PROJECT_STATE.md
- [ ] Create memory/decisions.md
- [ ] Document review checklist in AGENTS.md
- [ ] Research Gateway multi-agent config
- [ ] Propose config changes to Aaron

