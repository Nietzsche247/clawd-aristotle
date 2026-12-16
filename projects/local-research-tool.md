# Local Research Tool Project

**Codename:** TBD  
**Inspired by:** [thewebb.io](https://thewebb.io) + Ian Carroll's investigative tools  
**Status:** Architecture Phase  
**Created:** 2026-02-15  

---

## Vision

Build a **state-of-the-art local AI research accelerator** for finding needles in haystacks. Privacy-first, no cloud dependencies, runs entirely on-premises.

> *"10x faster than manual digging, with intelligent synthesis + visual organization"*

---

## Webb Analysis (Reference)

### What Makes Webb Different
| Attribute | Description |
|-----------|-------------|
| **Fully local** | No cloud, no telemetry, no data leaks |
| **Open-source** | Full transparency, GitHub available |
| **Visual canvas** | Spatial organization of findings |
| **Semantic engine** | Pattern recognition, cross-referencing |
| **Memory systems** | Builds understanding over time |
| **Free after download** | No corporate paywalls |

### Webb's Core Capabilities

**Visual Canvas (the standout feature):**
- Drag-and-drop workspace for visual investigations
- Pin insights spatially
- Map relationships between documents/concepts
- Drop files/URLs for instant processing
- Build connection maps, timelines, pinned quotes
- *"Webb adapts to how you think"*

**Intelligence Layer:**
- Executive summaries & briefs (auto-generated)
- Contextual synthesis with citations
- Pattern discovery (recurring themes, evolving concepts)
- Cross-reference analysis
- Timeline analysis
- Long-term memory that learns your research

**What it does NOT do:**
- No generative media (images/videos)
- No cloud processing
- Text/semantic + visual organization only

### Important Note
There may be TWO different tools:
1. **thewebb.io** — Open-source, local-only, privacy-focused
2. **Ian Carroll's tool** — Cloud-based, Epstein RAG, public dataset processing

**Our approach:** Hybrid — local for sensitive files, option for cloud on public datasets.

---

## Our Architecture

### Phase 1: Communications Hub (CURRENT PRIORITY)

**Purpose:** Central command for the team + research coordination

```
┌─────────────────────────────────────────────────────────────┐
│                    COMMUNICATIONS HUB                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │
│  │  ARISTOTLE  │◄──►│  DAEDALUS   │◄──►│   THALES    │     │
│  │    (CEO)    │    │  (Engineer) │    │   (Ops)     │     │
│  └──────┬──────┘    └─────────────┘    └─────────────┘     │
│         │                                                   │
│         ▼                                                   │
│  ┌─────────────┐                                           │
│  │    AARON    │  ◄── Human Command                        │
│  │   (Owner)   │                                           │
│  └─────────────┘                                           │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  Features:                                                  │
│  • Real-time agent status dashboard                        │
│  • Task delegation & tracking                              │
│  • Shared context/memory                                   │
│  • Research queue management                               │
│  • Mobile-accessible web UI                                │
└─────────────────────────────────────────────────────────────┘
```

**Tech Stack (proposed):**
- **Backend:** Node.js + SQLite (local, portable)
- **Frontend:** React/Svelte (web dashboard)
- **Real-time:** WebSockets for live updates
- **Integration:** Clawdbot Gateway RPC

### Phase 2: Document Intelligence

**Local file processing pipeline:**
```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   INGEST     │────►│   PROCESS    │────►│    INDEX     │
│              │     │              │     │              │
│ • PDFs       │     │ • OCR        │     │ • Vectors    │
│ • Notes      │     │ • Chunking   │     │ • Full-text  │
│ • Emails     │     │ • Extraction │     │ • Metadata   │
│ • Web pages  │     │ • Summaries  │     │ • Relations  │
└──────────────┘     └──────────────┘     └──────────────┘
```

**Tech Stack (proposed):**
- **Embeddings:** Local models (Ollama) or cached API
- **Vector DB:** LanceDB (local, fast)
- **Full-text:** Tantivy or MeiliSearch
- **OCR:** Tesseract (local)

### Phase 3: Visual Canvas

**The "Webb-like" investigation workspace:**
- Spatial organization of findings
- Drag-drop files/URLs
- Auto-generated relationship maps
- Timeline views
- Pin & annotate insights
- Export investigation boards

**Tech Stack (proposed):**
- **Canvas:** React Flow or TLDraw
- **Visualization:** D3.js for relationship graphs
- **Storage:** Local JSON + SQLite

### Phase 4: Intelligence Layer

**Pattern recognition & synthesis:**
- Cross-document correlation
- Recurring theme detection
- Timeline analysis
- Executive brief generation
- Citation tracking
- Long-term memory/learning

---

## Design Principles

1. **Privacy-first** — All data stays local by default
2. **No telemetry** — Zero tracking, full transparency
3. **Open architecture** — Modular, extensible, documented
4. **Hybrid-ready** — Local-first, cloud-optional for public data
5. **Investigator-focused** — Built for finding what others miss

---

## Immediate Next Steps

### Phase 1 Sprint 1: Communications Hub MVP

**Goal:** Working dashboard showing agent status + basic task delegation

**Deliverables:**
1. [ ] Web server with basic auth
2. [ ] Agent status display (online/offline, current task)
3. [ ] Task creation form
4. [ ] Task queue view
5. [ ] Basic Clawdbot Gateway integration

**Assignment:** Daedalus (Engineer)  
**Review:** Aristotle  
**Timeline:** TBD

---

## Research & References

### Tools to Study
- thewebb.io (open-source version)
- Ian Carroll's investigative tools
- Obsidian (local notes + graph view)
- Logseq (local-first PKM)
- Notion (for UI patterns, not privacy)
- Perplexity (for search synthesis patterns)

### Technical References
- LanceDB documentation
- React Flow / TLDraw
- Clawdbot plugin architecture
- Local LLM options (Ollama, llama.cpp)

---

## Session Log

### 2026-02-15
- Project initiated
- Researched thewebb.io
- Received detailed Webb capability analysis from Aaron
- Defined 4-phase architecture
- Communications Hub identified as Phase 1 priority
- Coding agents installed (Codex, Claude Code)
- Team: Aristotle (CEO), Daedalus (Engineer), Thales (Ops) — Daedalus/Thales not yet configured
