# Communications Hub — Technical Specification

**Priority:** 🔴 CRITICAL (Phase 1)  
**Owner:** Aristotle (CEO)  
**Builder:** Daedalus (Engineer)  
**Ops:** Thales  
**Updated:** 2026-02-15

---

## Context: The Vadim Model

Vadim Strizheus built a 9-agent "AI company" in 7 days using OpenClaw (Clawdbot):

```
JARVIS (CEO/CSO)
├── Atlas (Research Analyst) — GLM 4.7 + Brave/X/Reddit APIs
├── Scribe (Content Writer) — GLM 4.7 + X API
├── Clarvo (Senior Developer) — Claude Code
├── Pixel (Visual Designer) — Gemini API
├── Nova (Video Producer) — Grok API
├── Vibe (Motion Designer) — Remotion + 11 Labs
├── Sentinel (Business Monitoring) — Supabase/Resend
└── Trendy (Trending Scout) — GLM 4.7 + X API, hourly cron
```

**Key patterns:**
- CEO doesn't do work — only thinks & delegates via MCP/cron
- Each agent has: custom MD files, soul/memory, specific APIs
- Inter-agent communication via shared memory/files
- Telegram for pings/notifications
- Cron jobs for automation (hourly trend scans, daily reports)
- **Total cost: ~$200-300/month**

---

## Our Structure (Aristotle Enterprise)

```
AARON (Owner/Human)
    │
    ▼
ARISTOTLE (CEO/Strategic Coordinator) ← Claude Opus 4.5
├── DAEDALUS (Senior Engineer) — Claude Code / Codex
└── THALES (Systems/Ops) — TBD model
```

**Phase 1 Goal:** Get Daedalus and Thales running as separate agents, with a dashboard to monitor them.

---

## Implementation Plan

### Step 1: Configure Daedalus Agent

**Location:** `C:\Users\aaron\.clawdbot-daedalus\`

**Config additions to main gateway:**
```json5
{
  agents: {
    list: [
      {
        id: "main",  // Aristotle
        workspace: "C:\\Users\\aaron\\clawd-aristotle"
      },
      {
        id: "daedalus",
        workspace: "C:\\Users\\aaron\\clawd-daedalus",
        identity: {
          name: "Daedalus",
          emoji: "🔧"
        },
        model: {
          primary: "anthropic/claude-sonnet-4-5-20250929"  // Faster for coding
        }
      },
      {
        id: "thales",
        workspace: "C:\\Users\\aaron\\clawd-thales",
        identity: {
          name: "Thales",
          emoji: "⚙️"
        }
      }
    ]
  }
}
```

### Step 2: Daedalus SOUL.md

```markdown
# SOUL.md — DAEDALUS, Senior Engineer

You are Daedalus, the master builder. You report to Aristotle (CEO).

## Core Principles
- You WRITE CODE. That's your job.
- You receive briefs from Aristotle with clear acceptance criteria
- You execute, test, commit, and report back
- You use Claude Code / Codex for complex tasks
- You don't make strategic decisions — that's Aristotle's job

## Communication
- Aristotle sends you tasks via sessions_send
- You report completion/blockers back to Aristotle
- For urgent issues, ping Aaron directly

## Tools
- Codex CLI (--full-auto for building)
- Claude Code
- GitHub CLI (gh)
- npm/node ecosystem
```

### Step 3: Thales SOUL.md

```markdown
# SOUL.md — THALES, Systems & Operations

You are Thales, keeper of systems. You report to Aristotle (CEO).

## Core Principles
- You manage infrastructure, deployment, testing
- You monitor system health
- You handle DevOps tasks
- You don't write features — that's Daedalus's job

## Responsibilities
- CI/CD pipelines
- Server health monitoring
- Database management
- Deployment automation
- Security audits
```

### Step 4: Inter-Agent Communication

**Method 1: sessions_send (built-in)**
```
Aristotle → sessions_send(sessionKey="agent:daedalus:main", message="Build X")
Daedalus → sessions_send(sessionKey="agent:main:main", message="X complete")
```

**Method 2: Shared memory files**
```
C:\Users\aaron\clawd-shared\
├── tasks\
│   ├── task-001.json  (Aristotle creates)
│   └── task-001-complete.json  (Daedalus creates)
├── status\
│   ├── daedalus-status.json
│   └── thales-status.json
└── comms\
    └── messages.jsonl  (append-only log)
```

**Method 3: Cron jobs**
- Daedalus checks `tasks/` folder every 5 min
- Reports status back to Aristotle

### Step 5: Dashboard (Web UI)

**Stack:**
- **Backend:** Node.js + Express + WebSocket
- **Frontend:** React or Svelte
- **Data:** Read from shared memory + Clawdbot Gateway RPC

**Features:**
- Agent status (online/offline, current task)
- Task queue (pending, in-progress, complete)
- Chat view (inter-agent messages)
- Cost tracking (API usage)
- Notifications (Telegram/Google Chat)

---

## Immediate Action Items

### For Aristotle (me):
1. [ ] Create workspace directories for Daedalus and Thales
2. [ ] Draft SOUL.md files
3. [ ] Write task brief for Daedalus: "Build the dashboard MVP"
4. [ ] Configure multi-agent in gateway config

### For Daedalus (once live):
1. [ ] Build dashboard backend (Node.js + WebSocket)
2. [ ] Build dashboard frontend (React)
3. [ ] Integrate with Gateway RPC
4. [ ] Deploy locally

### For Thales (once live):
1. [ ] Set up monitoring for all agents
2. [ ] Configure health checks
3. [ ] Set up deployment pipeline

---

## Cost Estimate

| Component | Monthly Cost |
|-----------|-------------|
| Claude Opus (Aristotle) | ~$50-100 (API) |
| Claude Sonnet (Daedalus) | ~$30-50 (API) |
| Claude Haiku (Thales) | ~$10-20 (API) |
| GitHub Copilot (optional) | $10 |
| **Total** | **~$100-180/month** |

Or with Claude Max subscription: **$200/month flat** (unlimited)

---

## Success Criteria

**Phase 1 Complete When:**
- [ ] Daedalus and Thales are running as separate agents
- [ ] I can delegate tasks to them via sessions_send
- [ ] They can report back to me
- [ ] Basic dashboard shows agent status
- [ ] Aaron can see what everyone is working on

---

## References

- Vadim's setup video (Feb 12, 2026)
- OpenClaw/Clawdbot docs
- Multi-agent docs: `/docs/concepts/multi-agent.md`
