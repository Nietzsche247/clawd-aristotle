# Research Frontier: Local AI Research Tools (Feb 2026)

**Compiled by:** Aristotle  
**Date:** 2026-02-15  
**Purpose:** Deep dive into state-of-the-art tools for building investigative research systems

---

## Executive Summary

The frontier of local AI research tools is converging on three key technologies:
1. **GraphRAG** — Knowledge graphs + vector search (not just vectors alone)
2. **Visual Canvas** — Spatial thinking interfaces for investigations
3. **Agent Memory** — Persistent, evolving knowledge that learns over time

The most promising architectures combine all three.

---

## Tier 1: State-of-the-Art GraphRAG

### 🏆 LightRAG (HKUDS) — The Current Leader
**Repo:** github.com/HKUDS/LightRAG  
**Paper:** EMNLP 2025  
**Stars:** High (trending)

**Why it matters:**
- Combines knowledge graphs + vector search (dual-level retrieval)
- 10x faster than naive RAG approaches
- Built-in WebUI with graph visualization
- Supports reranking, citations, multimodal (via RAG-Anything)
- Storage backends: Neo4j, PostgreSQL, MongoDB, Milvus, etc.

**Key features:**
- Automatic entity-relationship extraction
- Graph-based reasoning (not just similarity)
- Document deletion with auto KG regeneration
- Ollama support (fully local)

**Architecture insight:**
```
Documents → Chunk → Extract Entities/Relations → Build KG
Query → Dual Retrieval (KG + Vector) → Rerank → Generate
```

**Team also released:**
- **MiniRAG** — Simplified RAG for small models
- **VideoRAG** — For extremely long videos
- **RAG-Anything** — Multimodal (PDFs, images, tables, equations)

---

### cognee — Knowledge Engine for Agents
**Repo:** github.com/topoteretes/cognee  
**Paper:** arXiv 2505.24478 (2025)

**Why it matters:**
- Purpose-built for AI agent memory
- 6 lines of code to get started
- Combines graphs + vectors in unified engine
- Self-improving (memify step)
- 30+ data source connectors

**Key differentiator:** Designed for *agent memory*, not just document Q&A.

```python
await cognee.add("Your data")
await cognee.cognify()  # Build knowledge graph
await cognee.memify()   # Add memory algorithms
results = await cognee.search("Query")
```

---

### ChatPDF — Local GraphRAG (Chinese-optimized)
**Repo:** github.com/shibing624/ChatPDF

**Why it matters:**
- Pure native RAG implementation
- GraphRAG local mode with relationship retrieval
- Optimized chunking for Chinese/English mixed docs
- BM25 + semantic embedding hybrid
- Reranker support

---

## Tier 2: Visual Canvas Technologies

### tldraw — The Infinite Canvas Standard
**Repo:** github.com/tldraw/tldraw  
**Website:** tldraw.com

**Why it matters:**
- The leading open-source infinite canvas SDK
- React-based, highly customizable
- **Likely what Webb uses** (or similar)
- Whiteboard + diagramming + freeform

**Use case:** Investigation boards, relationship mapping, spatial note-taking

---

### React Flow / Svelte Flow (xyflow)
**Repo:** github.com/xyflow/xyflow  
**Website:** reactflow.dev

**Why it matters:**
- Purpose-built for node-based UIs
- Perfect for knowledge graphs, flowcharts, pipelines
- MIT licensed
- Production-ready (used by many companies)

**Use case:** Visualizing entity relationships, investigation maps

---

## Tier 3: Agent Memory Systems

### memvid — Memory Layer for AI Agents
**Repo:** github.com/memvid/memvid  
**Built in:** Rust

**Claims:**
- "Replace complex RAG pipelines with a serverless, single-file memory layer"
- Instant retrieval + long-term memory
- Built for autonomous systems

---

### MemMachine — Universal Memory Layer
**Repo:** github.com/MemMachine/MemMachine

**Claims:**
- Universal memory for AI agents
- Scalable, extensible, interoperable
- Next-gen autonomous systems focus

---

## Tier 4: OSINT & Investigation Tools

**320+ repositories** in the osint-tools space on GitHub.

### Notable tools:
| Tool | Purpose |
|------|---------|
| **holehe** | Check if email is used across 100+ sites |
| **seekr** | Multi-purpose OSINT toolkit with web UI |
| **Mr.Holmes** | Complete OSINT tool |
| **Awesome-OSINT-For-Everything** | Curated collection |
| **toutatis** | Instagram account info extraction |

### Investigation platforms:
- **Maltego** (commercial) — Link analysis
- **SpiderFoot** — OSINT automation
- **Recon-ng** — Web reconnaissance framework

---

## Tier 5: Knowledge Management (PKM)

### Logseq
**Repo:** github.com/logseq/logseq  
**Note:** 3,160+ repos in knowledge-graph topic

- Local-first, privacy-focused
- Bidirectional linking
- Graph view built-in
- Markdown + org-mode

### Trilium Notes
**Repo:** github.com/TriliumNext/Trilium

- Personal knowledge base
- Hierarchical notes
- Relation maps
- Scripting support

---

## Architecture Recommendations

### For Our Tool (Needle-in-Haystack Research)

**Recommended stack:**

```
┌─────────────────────────────────────────────────────────────┐
│                    VISUAL CANVAS LAYER                       │
│              (tldraw or React Flow)                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌───────────────┐    ┌───────────────┐                    │
│  │   DOCUMENTS   │───►│   LightRAG    │                    │
│  │   (ingest)    │    │   (GraphRAG)  │                    │
│  └───────────────┘    └───────┬───────┘                    │
│                               │                             │
│                               ▼                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │                  KNOWLEDGE GRAPH                       │ │
│  │           (Neo4j / built-in graph store)              │ │
│  └───────────────────────────────────────────────────────┘ │
│                               │                             │
│                               ▼                             │
│  ┌───────────────┐    ┌───────────────┐                    │
│  │    cognee     │◄──►│  Agent Memory │                    │
│  │  (AI memory)  │    │  (long-term)  │                    │
│  └───────────────┘    └───────────────┘                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Key Design Decisions:

1. **GraphRAG over pure vector RAG** — Finding needles requires relationships, not just similarity
2. **Visual canvas is essential** — Investigators think spatially
3. **Agent memory layer** — The system should learn and improve
4. **Local-first** — Privacy for sensitive investigations
5. **Hybrid option** — Cloud for public datasets when needed

---

## Implementation Priority

### Phase 1: Communications Hub
- Use existing Clawdbot multi-agent architecture
- Add dashboard (React + WebSocket)
- Focus on team coordination

### Phase 2: Document Intelligence
- Integrate **LightRAG** as the core engine
- Add **cognee** for agent memory
- Local embeddings via Ollama

### Phase 3: Visual Canvas
- Integrate **tldraw** or **React Flow**
- Auto-generate investigation boards from KG
- Pin/annotate findings

### Phase 4: OSINT Integration
- Connect external data sources
- Hybrid local/cloud architecture
- Timeline analysis

---

## Research Gaps / Unknowns

1. **Ian Carroll's specific tool** — Still unclear if it's a separate system from thewebb.io
2. **Webb's exact stack** — Claims open-source but GitHub repo not found
3. **Best practices for investigative UX** — Need more research on how investigators actually work

---

## Next Steps

1. [ ] Stand up LightRAG locally and evaluate
2. [ ] Test cognee for agent memory use case
3. [ ] Prototype tldraw canvas integration
4. [ ] Find Ian Carroll's actual tool/community
5. [ ] Interview investigators on workflow needs

---

## Sources

- github.com/HKUDS/LightRAG
- github.com/topoteretes/cognee
- github.com/shibing624/ChatPDF
- github.com/tldraw/tldraw
- github.com/xyflow/xyflow
- github.com/topics/knowledge-graph (3,160+ repos)
- github.com/topics/local-rag (18 repos)
- github.com/topics/osint-tools (320 repos)
- thewebb.io
- cassiopaea.org forum discussion on Webb
