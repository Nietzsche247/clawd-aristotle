# Layer 1 Requirements — The Communication/Coordination Hub

*Captured from Aaron's vision statement, 2026-02-15*

---

## The Metaphor

> "Build the scaffolding for Microsoft Excel — you don't know if I'm going to do basic arithmetic or build a complex financial suite for a Fortune 100 company."

**Answer: It's the Fortune 100 suite.** If we only use it for arithmetic, fine. But the infrastructure must be ready.

---

## The Pain Point

> "99% of my time rebuilding foundational elements... 500+ context resets... finally achieve the simple objective that was theorized as being only a day or two of work."

**This is what we're solving.** Build it right ONCE. No momentum loss. No rebuilding foundations mid-project.

---

## Core Requirements

### 1. Massive Structured Information
- Must handle complex, large-scale data
- Future layers will turn complexity into "symbolic representations" (the needle-in-haystack problem)
- Layer 1 doesn't solve visualization — it provides the substrate that CAN be visualized

### 2. Resilient Infrastructure
- Built for scale from day 1
- Ready to expand without refactoring
- Can handle Fortune 100 complexity even if we start simple

### 3. Clear Memory Model
- Everyone knows how memory works
- Scoped but visible
- Context loss is EXPECTED — plan for it, don't fight it

### 4. Separate Roles, Coordinated Work
- Each bot has independent voice
- Aristotle makes final calls (cheerleader + decision maker)
- Same schema for all coordination
- Agreed architecture before work begins

### 5. Handoff Protocol
- Handoffs are easily generated
- We know WHEN context will be lost
- Everyone helps rebuild context when receiving handoffs
- No "where was I?" moments

---

## Communication Requirements

### Shared Visibility
> "I want everyone to be able to see everyone else's work, logs, files. I want all bots to be able to see our communication."

- **All logs visible to all agents**
- **All files accessible to all agents**
- **All communications readable by all agents**
- No siloed information

### Peer-to-Peer Communication
> "They need to be able to speak to each other when it's obvious. If they can help, save context by working among themselves with a micro detail that needs to be resolved."

- **Bots can talk directly** (Daedalus ↔ Thales) without routing through Aristotle
- **Micro-details resolved locally** — don't tax Aristotle's context
- **Escalate to Aristotle** only when needed

### Independent Voices
> "It's important that everyone has their independent voice"

- Each bot has its own perspective
- Not puppets of Aristotle
- Can disagree, can suggest, can push back

---

## What This Means for Architecture

### Shared Workspace
```
/shared/                    ← Everyone reads/writes
  /logs/                    ← All execution logs
  /files/                   ← All working files
  /communications/          ← All messages between agents
  /state/                   ← Current project state

/agent/{name}/              ← Agent-specific working space
  /scratch/                 ← Temporary work
  /context/                 ← Agent's current context snapshot
```

### Communication Bus
```
Aristotle ──┬── Daedalus
            │      │
            │      └── (can talk directly) ──┐
            │                                │
            ├── Thales ◄────────────────────┘
            │
            └── Steel Man
```

Not hub-and-spoke. Mesh with Aristotle as coordinator.

### Handoff Schema
Every handoff includes:
```yaml
handoff:
  from: aristotle
  to: daedalus
  task_id: TASK-001
  context:
    what: "Brief description"
    why: "Purpose/goal"
    where: "Relevant files/locations"
    history: "Key decisions made so far"
    blockers: "Known issues"
  expected_output:
    format: "What to deliver"
    criteria: "How we know it's done"
  escalation:
    when: "Conditions to escalate"
    to: "Who to escalate to"
```

### Context Rebuild Protocol
When agent receives handoff:
1. Read handoff schema
2. Read shared/state/ for current project state
3. Read shared/logs/ for recent activity
4. Read relevant shared/files/
5. Confirm understanding before starting

---

## Success Criteria for Layer 1

Layer 1 is "done" when:

1. **Any bot can see any other bot's work** — logs, files, communications
2. **Bots can communicate peer-to-peer** — not just through Aristotle
3. **Handoffs preserve context** — receiving agent doesn't start from scratch
4. **Context loss is graceful** — protocol exists to rebuild
5. **Schema is agreed and used** — all handoffs follow same format
6. **Infrastructure scales** — adding 10x work doesn't require architecture changes

---

## What We're NOT Building (Yet)

- Visualization layer (Layer 2)
- Relationship mapping
- Complex analytics
- External integrations

**Layer 1 is the communication/coordination substrate.** Everything else builds on top.

---

## The Philosophy

> "We build our software now, we ensure that it's resilient, ready for anything, we know how the memory works, we ensure that everyone has their separate roles, we coordinate work with the same schema, handoffs are easily generated because we know when context will be lost, everyone helps rebuild context as bots received their new handoffs, built on an agreed architecture, then we get to work, smooth and easy."

**Stress-free. Momentum preserved. Never lost in the weeds.**
