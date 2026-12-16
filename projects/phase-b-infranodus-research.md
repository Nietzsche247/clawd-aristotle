# Phase B Research Brief: InfraNodus API Capabilities & Ingest Pipeline Design

**Date:** 2026-03-03  
**Researcher:** Aristotle (subagent)  
**Status:** COMPLETE — All 4 objectives covered, API tested live  
**Gates:** Phase B implementation by Daedalus

---

## 1. API Capabilities Audit

### 1.1 Authentication

```
Authorization: Bearer 16009:172938d17c73b2e6a530260c322bbb7f6f00527a36c3dba579c23815937396a7
```

The API uses **Bearer token** auth (NOT Basic auth as initially assumed). Token goes in header as `Authorization: Bearer <api_key>`.

### 1.2 Complete Endpoint Map

All endpoints are `POST` to `https://infranodus.com/api/v1/`:

| # | Endpoint | Purpose | Phase B Relevance |
|---|----------|---------|-------------------|
| 1 | `/graphAndStatements` | **Core:** Create/retrieve graph + stats | ⭐ PRIMARY — ingest + analysis |
| 2 | `/graphAndAdvice` | Graph + AI-generated insight | 🔶 Optional — AI drift commentary |
| 3 | `/dotGraph`, `/dotGraphFromText` | Compact DOT format + summary | 🔶 Useful for LLM context |
| 4 | `/graphAiAdvice` | AI advice from existing graph JSON | 🔶 Optional |
| 5 | `/listGraphs` | List all saved graphs | ⭐ Required — inventory management |
| 6 | `/search` | Cross-graph statement search | ⭐ Required — cross-agent search |
| 7 | `/graphsAndAiAdvice` | Compare multiple graphs + AI advice | ⭐ Required — vocabulary split detection |
| 8 | `/compareGraphs` | Compare graphs (merge/overlap/diff) | ⚠️ **RETURNED 404** — may be deprecated |
| 9-14 | `/import/google*` | Google search/intent analysis | ❌ Not needed |

### 1.3 Input Formats

**Accepted inputs (tested & verified):**

1. **Plain text string** via `text` field — works, auto-tokenized
2. **Array of statements** via `statements` field — **preferred for our use case** — each statement gets its own `sortId` and can be individually tracked
3. **Existing graph by name** — pass `name` only (no text/statements) to retrieve a saved graph
4. **Timestamps** — optional `timestamps` array can accompany statements
5. **Context settings** control how text is tokenized:
   ```json
   "contextSettings": {
     "partOfSpeechToProcess": "HASHTAGS_AND_WORDS",
     "doubleSquarebracketsProcessing": "PROCESS_AS_MENTIONS",
     "mentionsProcessing": "CONNECT_TO_ALL_CONCEPTS"
   }
   ```

### 1.4 Analysis Outputs (Verified from Live API Calls)

The `graphAndStatements` endpoint returns an incredibly rich object:

#### Graph Structure (Graphology JSON format)
- **Nodes** with: `key`, `weighedDegree`, `degree`, `bc` (betweenness centrality), `community` (cluster id), `x`, `y` (layout coords)
- **Edges** with: `source`, `target`, `weight`, `reversedWeight`, `context_matrix` (tracks which statements contribute to each edge)

#### Cluster Analysis (`top_clusters`)
- Community detection via modularity
- Each cluster has: `nodes[]` with degree/bc per node, `bcRatio` (cluster's share of total betweenness), `numberRatio` (share of total nodes), AI-generated `aiName`
- **Statement-to-cluster mapping** via `statementCommunities` and `topStatementCommunity`

#### Gap Analysis (`gaps`)
- Pairs of clusters with: `from` cluster, `to` cluster, `distance`, `distanceWeighedBySize`
- These represent structural holes — topics that exist but aren't well connected

#### Diversity Statistics
```json
"diversity_stats": {
  "diversity_score": "biased" | "focused" | "dispersed",
  "modularity_score": "high" | "medium" | "low",
  "too_focused_on_top_nodes": true/false,
  "too_focused_on_top_clusters": true/false,
  "ratio_of_top_nodes_influence_by_betweenness": 0.36,
  "top_nodes_entropy": 0,
  "ratio_of_top_cluster_influence_by_betweenness": 0.47,
  "total_clusters": 5,
  "fair_influence_by_cluster": 0.2
}
```

#### Top Influential Nodes
- Ranked by betweenness centrality — these are the "bridge" concepts
- Also includes degree (connection count)

#### Extended Graph Summary
- `contentGaps[]` — human-readable gap descriptions
- `mainTopics[]` — cluster summaries with influence ratios
- `mainConcepts[]` — ranked concept list
- `conceptualGateways[]` — nodes that bridge clusters
- `topRelations[]` — strongest co-occurrence pairs
- `topBigrams[]` — most frequent word pairs

#### DOT Graph
- Compact graph notation suitable for LLM prompts
- Available per-cluster and inter-cluster

### 1.5 Key Query Parameters

| Parameter | Default | Purpose |
|-----------|---------|---------|
| `doNotSave` | `true` | Whether to persist graph to account |
| `addStats` | `true` | Include analytics (always true for us) |
| `includeStatements` | `true` | Return original statements |
| `includeGraphSummary` | `false` | Include text summary |
| `extendedGraphSummary` | `true` | Structured summary object |
| `includeGraph` | `true` | Include full graph JSON |
| `compactGraph` | `false` | Reduce graph JSON size (removes coords, etc.) |
| `gapDepth` | `0` | Iterate deeper into gaps (0-3) |
| `aiTopics` | body | Generate AI names for clusters |

### 1.6 Rate Limits & Quotas

- No explicit rate limit documented in API docs
- Subscription tier affects usage limits (Advanced/Pro/Premium get higher limits)
- Free tier allows some requests without API key
- Aaron has an active account (username: `nietzsche247`)
- Existing graphs visible: 11 graphs including plato-* prefixed ones from prior experiments

### 1.7 Important Caveats

- **`/compareGraphs` endpoint returned 404** despite being in documentation. Use `/graphsAndAiAdvice` with `compareMode` parameter instead (tested, works)
- The `statements` array overrides `text` if both are provided
- **doNotSave=false** is required to persist graphs for later retrieval/search
- `aiTopics: true` calls OpenAI for cluster naming (only graph structure sent, not raw text)

---

## 2. Ingest Pipeline Design

### 2.1 Wikilinks for Traceability — **VERIFIED WORKING**

**This is the critical finding.** InfraNodus supports `[[wikilinks]]` syntax that creates **mention nodes** connected to all concepts in a statement.

**Test input:**
```json
{
  "statements": [
    "[[evt_001]] Aristotle finalized memory compaction removing stale diary entries",
    "[[evt_002]] Daedalus built compliance verification module from research spec"
  ],
  "contextSettings": {
    "doubleSquarebracketsProcessing": "PROCESS_AS_MENTIONS",
    "mentionsProcessing": "CONNECT_TO_ALL_CONCEPTS"
  }
}
```

**Result:** Each `[[evt_XXX]]` becomes an `@evt_XXX` node in the graph, connected to ALL concept nodes in that statement. This means:

- `@evt_001` is connected to: `aristotle`, `finalize`, `memory`, `compaction`, `removing`, `stale`, `diary`, `entry`
- Event IDs appear as **conceptual gateways** (high betweenness centrality)
- Event IDs appear in `statementHashtags` for each statement
- You can trace any concept back to its Ledger events via `nodes_to_statements_map`

**This solves the traceability requirement perfectly.**

### 2.2 Recommended Statement Format

Each statement fed to InfraNodus should follow this template:

```
[[{ledger_event_id}]] {agent_name} {action_verb} {semantic summary of the event}
```

Examples:
```
[[evt_2026-03-03_001]] Aristotle finalized memory compaction removing stale diary references
[[evt_2026-03-03_002]] Daedalus built compliance verification module from research specification
[[evt_2026-03-03_003]] Aristotle detected vocabulary drift between agent memory and Ledger records
```

**Why this format works:**
1. `[[event_id]]` → becomes a mention node linked to all concepts (traceability)
2. Agent name first → naturally creates agent-centric clusters
3. Action verb → captures what happened (finalized, built, detected, flagged)
4. Semantic summary → provides the concept vocabulary for graph analysis

### 2.3 What to Ingest

| Source | Ingest? | Format |
|--------|---------|--------|
| Finalized pointer JSON summaries | ✅ YES | One statement per pointer event, with `[[event_id]]` |
| DIARY entries | ✅ YES | One statement per diary entry, with `[[diary_YYYY-MM-DD]]` tag |
| MEMORY entries | ✅ YES | One statement per memory item, with `[[mem_key]]` tag |
| Compliance events | ✅ YES | One statement per compliance event, with `[[compliance_id]]` |
| Raw chat logs | ❌ NO | Too noisy, would overwhelm the graph |
| Agent SOUL/identity files | 🔶 ONCE | Initial baseline only, not repeated |

### 2.4 Graph Topology — Recommended Architecture

**Hybrid approach: Per-agent graphs + Master comparison**

| Graph Name | Contents | Purpose |
|------------|----------|---------|
| `aristotle-drift-{YYYY-MM}` | All Aristotle-generated events per month | Track Aristotle's vocabulary evolution |
| `daedalus-drift-{YYYY-MM}` | All Daedalus-generated events per month | Track Daedalus's vocabulary evolution |
| `ledger-drift-{YYYY-MM}` | All finalized Ledger events per month | The "ground truth" vocabulary |
| `system-master` | Rolling graph of all agents, updated weekly | Cross-agent analysis, gap detection |

**Why monthly graphs:**
- InfraNodus graphs grow unwieldy past ~500 statements
- Monthly snapshots enable temporal comparison (compaction bruising detection)
- Can always rebuild master from saved per-agent graphs

**Why per-agent + master:**
- Per-agent graphs: detect vocabulary changes within each agent
- Master graph: detect vocabulary splits *between* agents
- Compare via `/graphsAndAiAdvice?compareMode=difference`

### 2.5 Ingest Pipeline Flow

```
Ledger Event Finalized
       │
       ▼
  Pointer JSON
       │
       ▼
  Format as Statement
  "[[evt_id]] Agent action semantic summary"
       │
       ├──► POST /graphAndStatements (doNotSave=false)
       │    to agent-specific graph
       │
       └──► Queue for master graph batch update
            (batch every N events or on schedule)
```

---

## 3. Signal Extraction Design

### 3.1 Signal A: Vocabulary Split Detection

**Definition:** Two agents using different names for the same concept (e.g., "compaction" vs "condensation", "diary" vs "journal").

**Detection Method: Graph Comparison**

```
POST /graphsAndAiAdvice
?doNotSave=true&addStats=true&optimize=gaps&compareMode=difference

{
  "contexts": [
    { "name": "aristotle-drift-2026-03" },
    { "name": "daedalus-drift-2026-03" }
  ],
  "requestMode": "question"
}
```

**What to analyze in the response:**
1. **Difference graph nodes** — concepts that appear in one agent's graph but not the other
2. **Cluster alignment** — if both agents have a "memory management" cluster but with different vocabulary, the difference graph will show the non-overlapping terms
3. **AI advice** — with `optimize=gaps`, the AI will explicitly call out concepts that bridge the two vocabularies

**Heuristic thresholds:**
- If the difference graph has > 30% unique nodes per agent → **HIGH SPLIT RISK**
- If conceptual gateways in the difference graph include core domain terms → **ACTIVE SPLIT**
- If modularity of the difference graph > 0.5 → agents are talking about the same things in structurally different ways

**Tested example:** When I fed two texts about the same system using different vocabulary ("compaction" vs "condensation", "diary" vs "journal", "Ledger" vs "registry"), the comparison correctly produced a difference graph showing zero overlap in terminology while the AI advice noted the semantic similarity.

### 3.2 Signal B: Orphan Topic Detection

**Definition:** Nodes growing in an agent's graph with no links to Ledger-finalized events.

**Detection Method: Node-to-Statement Mapping**

```
POST /graphAndStatements
?doNotSave=true&addStats=true&includeStatements=true&compactGraph=true

{ "name": "aristotle-drift-2026-03" }
```

**What to analyze:**
1. Get `nodes_to_statements_map` from the graph attributes
2. Get `statementHashtags` for each statement  
3. For each node, check if ANY of its connected statements contain a `@evt_*` mention (Ledger event reference)
4. Nodes that exist in the graph but connect ONLY to statements without `@evt_*` mentions are **orphan topics**

**Algorithm:**
```python
orphans = []
for node in graph.nodes:
    statement_ids = nodes_to_statements_map[node.key]
    has_ledger_ref = False
    for sid in statement_ids:
        hashtags = statementHashtags[sid]
        if any(h.startswith('@evt_') for h in hashtags):
            has_ledger_ref = True
            break
    if not has_ledger_ref:
        orphans.append(node)
```

**Heuristic thresholds:**
- Orphan node with degree > 3 and bc > 0.05 → **SIGNIFICANT ORPHAN** (well-connected concept with no finalization trail)
- Cluster where > 50% of nodes are orphans → **ORPHAN CLUSTER** (entire topic area drifting without Ledger grounding)

### 3.3 Signal C: Compaction Bruising Detection

**Definition:** Sudden loss of previously central nodes after a memory compaction event.

**Detection Method: Temporal Snapshot Comparison**

**Step 1: Pre-compaction snapshot**
```
POST /graphAndStatements
?doNotSave=true&addStats=true&compactGraph=true
{ "name": "aristotle-drift-2026-03" }
```

Save the response locally: `snapshots/aristotle-2026-03-pre-compaction.json`

**Step 2: Post-compaction snapshot**
After compaction occurs, take another snapshot and compare.

**Step 3: Diff analysis**
```python
pre_nodes = {n.key: n for n in pre_snapshot.nodes}
post_nodes = {n.key: n for n in post_snapshot.nodes}

# Lost nodes
lost = set(pre_nodes.keys()) - set(post_nodes.keys())

# Lost but previously central
bruised = [
    n for n in lost 
    if pre_nodes[n].bc > 0.05 or pre_nodes[n].degree > 5
]

# Centrality drops (nodes that survived but lost importance)
diminished = []
for key in set(pre_nodes.keys()) & set(post_nodes.keys()):
    pre_bc = pre_nodes[key].bc
    post_bc = post_nodes[key].bc
    if pre_bc > 0.05 and post_bc < pre_bc * 0.5:
        diminished.append((key, pre_bc, post_bc))
```

**Heuristic thresholds:**
- Any node with pre-compaction bc > 0.1 that disappears → **CRITICAL BRUISING**
- Any node with pre-compaction bc > 0.05 that drops by > 50% → **MODERATE BRUISING**
- If a conceptual gateway disappears → **STRUCTURAL DAMAGE** (bridge between clusters lost)
- If cluster count drops → **CLUSTER COLLAPSE** (entire topic area erased)

**Alternative: Use compareGraphs for automated comparison**
```
POST /graphsAndAiAdvice
?doNotSave=true&compareMode=difference&optimize=gaps

{
  "contexts": [
    { "text": "<pre-compaction statements>" },
    { "text": "<post-compaction statements>" }
  ]
}
```

This produces a graph of what was LOST, with the AI generating questions about the missing connections.

---

## 4. Practical Constraints

### 4.1 API-Only Feasibility

**YES — everything we need is available via API calls.** No need for self-hosted version.

Specifically verified:
- ✅ Graph creation with statements + event traceability via wikilinks
- ✅ Graph retrieval by name
- ✅ Graph listing and filtering
- ✅ Cross-graph search
- ✅ Graph comparison (via `/graphsAndAiAdvice` with `compareMode`)
- ✅ Full statistics including clusters, gaps, centrality, modularity
- ✅ Statement-level tracking (which concepts came from which statements)

### 4.2 Latency

From live testing:
- **Graph creation + analysis (6 sentences):** ~2-3 seconds
- **Graph retrieval (existing, 29 nodes):** ~1-2 seconds
- **Cross-graph search:** ~3-5 seconds (searched across 5 graphs, 52 matching statements)
- **Graph comparison with AI advice:** ~5-8 seconds (includes LLM call)

**Expected at production volume:**
- ~50 events/day × 30 days = 1,500 statements/month per agent
- InfraNodus handles this comfortably (tested with single-text equivalent)
- Batch ingest: ~5-10 seconds per batch of 10 statements
- Daily analysis scan: ~10-15 seconds total (3 agent graphs + comparisons)

### 4.3 Cost/Quota Implications

- Aaron has an active InfraNodus account (username: `nietzsche247`)
- 11 existing graphs already in the account
- Subscription tier not determined from API — check https://infranodus.com/api-access
- **Recommendation:** Verify subscription tier supports production API volume. If on free tier, upgrade to Pro minimum for reliable access.
- Setting `aiTopics: true` uses OpenAI credits (included in InfraNodus subscription)

### 4.4 Known Blockers / Limitations

| Issue | Severity | Mitigation |
|-------|----------|------------|
| `/compareGraphs` returns 404 | LOW | Use `/graphsAndAiAdvice` with `compareMode` instead (works) |
| No native temporal diff API | MEDIUM | Store snapshots locally, diff in our code |
| Graph text tokenization is lemmatized | LOW | "compaction" and "compactions" merge — usually desired |
| No API to delete/update individual statements | MEDIUM | Must manage graph lifecycle (create new vs. append) |
| Wikilinks show as `@mention` not `#hashtag` | INFO | Different namespace — actually useful for distinguishing event IDs from concepts |
| Cross-graph search returns raw statement list, not graph | LOW | Can feed results back into `/graphAndStatements` to build a comparison graph |

### 4.5 Existing Graphs in Account

Already present from prior experiments:
```
aristotle-drift-test       (2026-03-03) ← Created by this research
plato-handoff-2026-02-26-meta2
plato-handoff-2026-02-26-meta
plato-handoff-2026-02-26-state
plato-daily-2026-02-25
plato-memory
plato-identity
from_extension_infranodus_com
full_site
_notes
md__design-visio
```

**Recommendation:** Clean up test/experimental graphs before Phase B production use.

---

## 5. Implementation Recommendations for Daedalus

### 5.1 Minimum Viable Implementation

1. **Ingest module:** Format Ledger events as `[[evt_id]] Agent action summary` statements
2. **Graph manager:** POST to `/graphAndStatements` with `doNotSave=false` for persistent storage
3. **Snapshot store:** Save full graph JSON locally after each ingest batch (for bruising detection)
4. **Drift scanner:** Daily cron that:
   - Retrieves each agent's graph
   - Runs orphan detection algorithm
   - Compares agent graphs via `/graphsAndAiAdvice?compareMode=difference`
   - Compares current vs. previous snapshot for bruising
   - Emits drift alerts if thresholds exceeded

### 5.2 Recommended contextSettings for All Calls

```json
{
  "contextSettings": {
    "partOfSpeechToProcess": "HASHTAGS_AND_WORDS",
    "doubleSquarebracketsProcessing": "PROCESS_AS_MENTIONS", 
    "mentionsProcessing": "CONNECT_TO_ALL_CONCEPTS",
    "squareBracketsProcessing": "USE_AS_CATEGORIES"
  }
}
```

### 5.3 Standard API Call Template

```javascript
const response = await fetch(
  'https://infranodus.com/api/v1/graphAndStatements?' +
  'doNotSave=false&addStats=true&includeStatements=true' +
  '&includeGraphSummary=true&extendedGraphSummary=true' +
  '&includeGraph=true&compactGraph=false',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer 16009:172938d17c73b2e6a530260c322bbb7f6f00527a36c3dba579c23815937396a7'
    },
    body: JSON.stringify({
      name: 'aristotle-drift-2026-03',
      statements: [
        '[[evt_001]] Aristotle finalized memory compaction...',
        '[[evt_002]] Aristotle detected vocabulary drift...'
      ],
      aiTopics: true,
      contextSettings: {
        partOfSpeechToProcess: 'HASHTAGS_AND_WORDS',
        doubleSquarebracketsProcessing: 'PROCESS_AS_MENTIONS',
        mentionsProcessing: 'CONNECT_TO_ALL_CONCEPTS'
      }
    })
  }
);
```

---

## 6. Summary of Key Findings

| Question | Answer |
|----------|--------|
| Can we do this API-only? | **YES** — all needed capabilities available |
| How do we tag events? | **Wikilinks `[[evt_id]]`** → becomes `@evt_id` mention node connected to all concepts |
| How do we detect vocabulary split? | **Graph comparison** via `/graphsAndAiAdvice?compareMode=difference` |
| How do we detect orphan topics? | **Node-to-statement mapping** — check if node's statements contain `@evt_*` references |
| How do we detect compaction bruising? | **Temporal snapshot diff** — compare betweenness centrality before/after compaction |
| One graph or many? | **Hybrid** — per-agent monthly + master for cross-agent analysis |
| What's the latency? | **2-8 seconds per call** — fast enough for daily scanning |
| Any blockers? | **None critical.** `/compareGraphs` 404 is worked around. No native temporal diff requires local snapshot storage. |

**This research confirms InfraNodus is a viable and powerful structural drift radar for Phase B. The wikilinks traceability mechanism is an unexpected gift — it solves the event-to-concept mapping problem elegantly.**
