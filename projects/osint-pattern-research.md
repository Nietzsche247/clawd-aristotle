# OSINT Pattern Detection, Timeline Construction & Connection-Finding
## Research Report — Analysis Layer Tooling

*Generated: 2026-08-14 | Subagent: osint-pattern-skills-research*

---

## Executive Summary

**Top 3 tools to add RIGHT NOW:**
1. **NetworkX + PyVis** — In-memory graph analysis + interactive HTML visualization. 30-min integration, high immediate impact.
2. **spaCy (en_core_web_lg or trf model)** — NER extraction from raw OSINT dumps. Plug directly into the ingestion pipeline.
3. **Neo4j Community Edition** — Persistent graph database with Cypher query language. Upgrade path from NetworkX when entity count exceeds ~50K nodes.

**Top skill to load immediately:** No matching skills found on ClawdHub for this domain. Recommend creating one after this pipeline is built.

---

## A. Python/Node Libraries for Graph Analysis & Pattern Detection

### NetworkX (Python)
**Verdict: ✅ Use it NOW. Best immediate ROI.**

NetworkX is the go-to in-memory Python graph library for OSINT entity graphs. Key facts:
- Represents entities as nodes, relationships as edges — maps directly to OSINT data (person → email → breach → domain → IP)
- Algorithms built-in: PageRank (find most-connected entities), betweenness centrality (find bridge nodes/connectors), community detection (Louvain), shortest path (how are X and Y connected?)
- From a pandas DataFrame of OSINT data to a graph: `nx.from_pandas_edgelist(df, source='email', target='domain')`
- **Pair with PyVis** for interactive HTML output: `net.from_nx(networkx_graph)` → renders a force-directed graph in browser
- **Limitation:** Slow at scale (>500K edges). Not persistent — lives in RAM only.
- **Integration cost:** Low. Pure Python, pip install, 20-50 lines to go from raw data to interactive graph.

**Real OSINT usage (September 2025 article, CyberRaya/OSINT Team):**
```python
mil_graph = nx.from_pandas_edgelist(df, source='Country', target='Origin', create_using=nx.DiGraph())
net = Network(notebook=True, width='1000px', height='700px')
net.from_nx(mil_graph)
net.show('osint_graph.html')
```

**Key algorithms for the OSINT use case:**
- `nx.pagerank(G)` → who are the most-linked entities? (find hub accounts)
- `nx.betweenness_centrality(G)` → who are the connectors? (bridge identities)
- `nx.shortest_path(G, source=email_A, target=email_B)` → how are two breach emails connected?
- `nx.community.greedy_modularity_communities(G)` → cluster entities into groups

---

### spaCy NER (Python)
**Verdict: ✅ Use it NOW. Automated entity extraction from raw dumps.**

spaCy's Named Entity Recognition automatically identifies and tags:
- **PERSON** — real names
- **ORG** — organizations, companies
- **GPE** / **LOC** — cities, countries, locations
- **DATE** / **TIME** — temporal anchors (critical for timeline construction)
- **EMAIL** — with custom pipeline component
- **PRODUCT**, **NORP** (nationalities/groups), **EVENT**

**Integration into OSINT pipeline:**
```python
import spacy
nlp = spacy.load("en_core_web_lg")  # or en_core_web_trf for higher accuracy

def extract_entities(raw_text):
    doc = nlp(raw_text)
    return [(ent.text, ent.label_) for ent in doc.ents]

# Feed raw breach data, forum posts, paste dumps → get structured entity list
# Feed into NetworkX as nodes
```

**Model choice:**
- `en_core_web_sm` — Fast, lower accuracy (~85%)
- `en_core_web_lg` — Good balance, ~90% accuracy
- `en_core_web_trf` (transformer-based) — Best accuracy (~93%), slower

**Key limitation for OSINT:** Off-the-shelf models aren't trained on breach/hacker slang, handles/aliases, or dark web vernacular. Fine-tuning on domain-specific OSINT corpora (SpiderFoot output, forum dumps) significantly improves recall. Alternatively: use spaCy for structured text (news, reports, LinkedIn bios) and regex/custom rules for breach-format data.

**LLM + spaCy combo:** Use spaCy for bulk NER extraction → feed candidate entities to LLM for disambiguation and relationship inference. This hybrid approach avoids LLM cost at scale while leveraging LLM judgment on ambiguous cases.

---

### Neo4j (Graph Database)
**Verdict: ⚠️ Useful at scale, overkill for small investigations. Plan for it, don't need it day 1.**

Neo4j is a persistent, transactional graph database with its own query language (Cypher). Key facts:
- **When NetworkX becomes the wrong tool:** >50K entities, multi-session persistence needed, multiple analysts querying simultaneously, time-series graph snapshots
- **Proven OSINT use case:** Peer-reviewed arxiv paper (2301.12013, updated Oct 2024) built a Neo4j graph from OSINT sources (blogs, cybersecurity bulletins, Reddit/Twitter, threat reports). Showed that graph structure reveals connections between "seemingly unconnected documents" — linking CVEs, threat actors, and TTPs automatically.
- **Cypher is powerful for OSINT pivoting:**
  ```cypher
  // "Show me all people connected to breach X within 2 hops"
  MATCH (b:Breach {name: 'LinkedIn2021'})-[*1..2]-(p:Person)
  RETURN p.name, p.email
  ```
- **Neo4j GDS (Graph Data Science)** plugin: PageRank, community detection, shortest path — all faster than NetworkX at scale
- **Community Edition:** Free, local. No clustering, no enterprise auth.
- **Python driver:** `pip install neo4j` → standard bolt protocol connection

**Architecture recommendation:** Start with NetworkX. When entity graph grows past ~20-50K nodes or you need persistence across sessions, migrate to Neo4j. Schema maps 1:1.

---

### Lightweight JS/Node Alternatives
- **vis.js Network** — Browser-based interactive graph. Same library as vis-timeline. Good for front-end dashboards. Not suitable for heavy graph analytics (no centrality algorithms). Use as a visualization layer if the pipeline has a web UI.
- **Graphology** (JavaScript graph library) — Equivalent to NetworkX for Node.js. Has some algorithms (betweenness, modularity). Lighter than Neo4j.
- **Sigma.js** — WebGL-accelerated graph visualization for large graphs (100K+ nodes). Paired with Graphology.
- **D3-force** — D3.js force simulation. Maximum flexibility, maximum work. Overkill unless you need custom rendering.

**Recommendation:** For a Node-based pipeline, use **Graphology + Sigma.js**. For a Python-based pipeline (recommended), stick with **NetworkX + PyVis**.

---

## B. Timeline Construction Tools

### How Professional OSINT Analysts Build Timelines

Professional OSINT analysts (Bellingcat, threat intel teams) follow this workflow:

1. **Normalize timestamps first.** All temporal data gets converted to UTC ISO 8601. Breach dates, account creation, forum post timestamps, WHOIS records, DNS changes — all standardized.
2. **Create a canonical event list.** Each event: `{ timestamp, event_type, entity, source, confidence, notes }`. Stored in CSV or JSON.
3. **Cluster by entity.** Events grouped by person/alias/domain. Multiple aliases of the same person get merged (entity resolution step).
4. **Overlay the timeline.** Pivot on time: what else happened at the same time? Breach email first seen → same month as alias registration → same week as forum post. Temporal proximity = high-value connection.
5. **Look for gaps.** Absence of data in a known-active timeframe is as informative as presence.

### Libraries & Tools

**vis-timeline (JavaScript)**
- The standard for interactive investigation timelines. Used by many OSINT tools.
- Features: draggable items, ranges (start/end events), groups (one row per entity), zoom, tooltips
- `npm install vis-timeline` or CDN
- Outputs to browser HTML — easiest way to present a timeline visually
- **Limitation:** Pure visualization, no analysis. You build the data, it displays it.
- Source: https://github.com/visjs/vis-timeline

**Tracehunters Investigation Timeline**
- Purpose-built OSINT timeline tool (June 2025)
- Transforms "scattered temporal data into compelling visual chronologies"
- Web-based, designed for fraud/investigation use cases
- Source: https://www.tracehunters.app/blog/investigation-timeline-visual-chronology

**TimelineJS (Knight Lab)**
- Simple, Google Sheets-backed timeline builder. Good for presentation, not analysis.

**Pandas + matplotlib/plotly (Python)**
- Programmatic timeline construction from OSINT data:
  ```python
  import pandas as pd
  import plotly.express as px
  
  events_df = pd.DataFrame(timeline_events)
  events_df['timestamp'] = pd.to_datetime(events_df['timestamp'])
  events_df = events_df.sort_values('timestamp')
  
  fig = px.timeline(events_df, x_start="timestamp", x_end="end_time", 
                    y="entity", color="event_type", hover_data=["source"])
  fig.show()
  ```

### How Maltego & SpiderFoot Handle Timelines

**Maltego:**
- Does NOT have a native timeline view. It's a link-analysis graph tool, not a temporal tool.
- Workaround: node metadata includes timestamps; analysts export to CSV and use external tools.
- Programmatic integration: Maltego has a **Transform API** (Python `maltego-trx` library) — you can write custom transforms that run against any data source. This is how you'd feed your pipeline's output INTO Maltego for visual link analysis.
- CE (Community Edition) limits: 12 entities per graph, watermarked exports. Functional for testing transforms, not production.
- **Source:** https://docs.maltego.com/en/support/solutions/articles/15000053545-building-integrations-for-maltego

**SpiderFoot:**
- Has basic timeline/temporal data in its module output but no dedicated timeline visualization.
- **Key integration point:** SpiderFoot exports to **GEXF format** (Graph Exchange XML Format) — directly importable into Gephi or convertible to NetworkX. This is the bridge between SpiderFoot data collection and graph analysis.
- SpiderFoot REST API: fully programmatic. Can be called from the pipeline: `GET /api/v1/startscan` with target, then poll results.
- Dual interface: Web UI (interactive) + CLI (headless/pipeline mode).
- **Source:** https://pyshine.com/SpiderFoot-Open-Source-OSINT-Automation-Tool/

---

## C. LLM-Specific Pattern-Finding Prompts

### Key Research Findings (2024-2026)

**The honest assessment of LLMs for entity resolution (Tilores, MDPI 2025):**
- For 2 records or a short list: LLMs are accurate (~94.3% accuracy in multi-agent RAG framework, MDPI Dec 2025)
- For production-scale matching: LLMs are 100x-1000x more expensive than deterministic systems and inconsistent (same question, different phrasing → different answer)
- **Best role for LLMs:** NER pre-processing, disambiguation of ambiguous edge cases, and as the synthesis/reasoning layer AFTER deterministic matching has done the heavy lifting

**Architecture that works (multi-agent RAG, MDPI Dec 2025):**
> Multi-agent RAG framework achieved 94.3% accuracy on name-variation matching and 61% reduction in API calls vs single-LLM baseline. Key: specialized agents for different resolution tasks, not one LLM doing everything.

### Prompt Patterns That Work for Connection-Finding

**Pattern 1: Evidence Convergence (Chain-of-Thought)**
```
You are an intelligence analyst. I will give you N data points about different entities.
Your task: determine if any of these data points belong to the same real-world person.

Think step by step:
1. List any shared identifiers (email, phone, username, writing style)
2. List any temporal overlaps (active at same times)
3. List any geographic overlaps
4. List any behavioral patterns that match
5. Rate your confidence: HIGH / MEDIUM / LOW
6. State your conclusion: SAME PERSON / DIFFERENT PERSON / INCONCLUSIVE

Data points:
[DATA]
```

**Pattern 2: Graph-of-Thought for Hidden Connections**
```
Given these OSINT data points:
[DATA]

Build a connection graph in your head:
- Nodes: each unique entity (person, email, domain, IP, organization)
- Edges: any shared attribute or co-occurrence

Then answer:
1. What is the shortest path between [Entity A] and [Entity B]?
2. What intermediate nodes create that connection?
3. What is the weakest link in that chain (lowest confidence evidence)?
4. What additional data would confirm or break the connection?
```

**Pattern 3: Timeline Anomaly Detection**
```
Here is a chronological sequence of events for an entity under investigation:
[SORTED EVENT LIST]

Identify:
1. Any temporal impossibilities (two events that cannot co-occur)
2. Any suspicious gaps (entity goes dark, then re-appears)
3. Any events that suggest account takeover or identity theft
4. The most significant pivot point in the timeline
```

**Pattern 4: Alias Clustering**
```
Below are usernames/handles found across different platforms and breach databases.
Group them into clusters where each cluster = likely same real person.
For each cluster, explain the evidence (shared password hash, similar handle pattern, same email prefix, etc.)

Handles: [LIST]
```

**Chain-of-Thought vs Direct Prompting:**
- Chain-of-thought is significantly better for connection-finding — forces the model to enumerate evidence before concluding
- Direct prompting ("Is A the same person as B?") yields inconsistent results and hallucinated connections
- **Best practice:** Always ask for evidence enumeration first, conclusion second. Never ask for a conclusion without evidence first.

**LLM entity disambiguation at scale (arxiv 2025):**
- Knowledge Graph + LLM hybrid outperforms LLM-only and description-only approaches
- Zero-shot disambiguation with RAG-based fusion of graph topology works well for unseen entities
- Source: https://arxiv.org/html/2510.20345v1

---

## D. ClawdHub Skills Search Results

Searched the following queries against available skills (scope: mix, includes local + shared):
- "graph analysis pattern detection entity relationship" → **No results**
- "timeline construction OSINT connections" → **No results**
- "OSINT intelligence analysis data pipeline" → **No results**

**Conclusion:** No pre-built skills exist on ClawdHub for this domain. After building the pattern+timeline layer, it's worth creating a skill to capture the architecture and prompt patterns for future reuse.

---

## E. Specific Tools Used by Intelligence Analysts

### Maltego CE
- **Free tier limitations:** 12 entities per graph, exported graphs watermarked, no collaboration
- **Programmatic API:** YES — via Python `maltego-trx` library. You write "transforms" (Python functions that take an entity as input and return related entities). These can call any external API or data source.
  - Custom transforms can be hosted locally and registered in Maltego CE
  - Essentially: your pipeline becomes a Maltego data source
- **For the pipeline:** Build custom transforms that take an email/username as input → query your OSINT pipeline → return connected nodes. This creates a Maltego-compatible interface over your data.
- Source: https://docs.maltego.com/en/support/solutions/articles/15000053545-building-integrations-for-maltego

### Palantir-Style Open Source Equivalents
- **No true open-source Palantir equivalent exists.** Palantir's value is the enterprise data integration layer, not just the graph visualization.
- **Closest alternatives:**
  - **Linkurious Enterprise** — Commercial, graph-based investigation platform. API available. Positioned explicitly as i2 Analyst's Notebook alternative.
  - **OSINT-NEXUS** (GitHub, MIT License) — Open source, Python/PyQt6. Combines TheHarvester + SpiderFoot collection with Maltego-style graph visualization + Google Gemini AI analysis + PageRank/Louvain analytics. Built-in breach intelligence (HaveIBeenPwned). Actively developed 2024-2025. **Most Palantir-like open-source option currently available.**
  - Source: https://github.com/Muhib-Mehdi/OSINT-NEXUS

### i2 Analyst's Notebook Open Source Versions
- **No open-source equivalent.** i2 was sold by IBM to Harris Group in 2022.
- **Best alternatives:**
  - **Linkurious** (commercial) — explicitly positions itself as i2 alternative
  - **Gephi** (free) — closest in capability for link chart / entity relationship diagrams
  - **yEd Graph Editor** (free, not open source) — manual link chart creation, no programmatic API

### Gephi
- **Desktop app** for graph visualization (not a database or analysis library)
- **Gephi Toolkit** (Java, v0.10.1, released 2023-03-08) — headless version, allows embedding Gephi analysis in Java applications. Not suitable for Python pipeline without JVM bridge.
- **Programmatic use from Python pipeline:** Export NetworkX graph to GEXF → open in Gephi desktop for visualization. SpiderFoot already exports GEXF.
  ```python
  import networkx as nx
  nx.write_gexf(G, "osint_graph.gexf")  # Open in Gephi
  ```
- **Gephi REST plugin** exists (community-maintained) but unreliable. Not recommended for production pipeline.
- **Better approach:** Use PyVis for interactive HTML (no Java dependency), reserve Gephi for one-off visual analysis of complex graphs.

---

## Recommended Pipeline Architecture: Pattern + Timeline Layer

```
┌─────────────────────────────────────────────────────────────┐
│                    INGESTION LAYER                          │
│  SpiderFoot CLI → JSON output                               │
│  Breach databases → CSV/JSON                                │
│  Social scraping → Raw text                                 │
│  Forum dumps → Raw text                                     │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                 EXTRACTION LAYER                            │
│  spaCy NER → Extract: PERSON, ORG, LOC, DATE, EMAIL        │
│  Regex patterns → Extract: emails, phone, IPs, usernames   │
│  Breach parser → Normalize: email:hash pairs               │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│            ENTITY RESOLUTION LAYER                         │
│  Deterministic matching:                                    │
│    - Exact email/username match → same node                 │
│    - Fuzzy name matching (fuzz.ratio > 85)                  │
│    - Shared password hash → probable same person            │
│  LLM disambiguation:                                        │
│    - Edge cases: "John Smith" in 3 breaches → same?        │
│    - Chain-of-thought evidence enumeration prompt           │
│    - Only invoked for ambiguous cases (cost control)        │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              GRAPH CONSTRUCTION LAYER                       │
│  NetworkX graph: G = nx.MultiDiGraph()                      │
│  Nodes: entities (email, person, domain, IP, breach)        │
│  Edges: relationships with metadata (source, confidence,    │
│         timestamp, relationship_type)                       │
│  Persist: nx.write_gpickle(G) or export GEXF               │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              ANALYSIS LAYER                                 │
│  PageRank → top-N most-connected entities                   │
│  Betweenness centrality → bridge/connector nodes            │
│  Shortest path → how is A connected to B?                   │
│  Community detection → cluster entities into groups         │
│  Temporal analysis → sort events by timestamp, find gaps   │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              LLM SYNTHESIS LAYER                            │
│  Input: graph analysis results + top connections            │
│  Prompts:                                                   │
│    - Evidence convergence (chain-of-thought)                │
│    - Timeline anomaly detection                             │
│    - Connection narrative generation                        │
│  Output: human-readable intelligence report                 │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              VISUALIZATION LAYER                            │
│  PyVis → interactive HTML graph (entity relationships)      │
│  vis-timeline → chronological event timeline               │
│  Plotly → analytics charts (centrality, community size)     │
│  Export: GEXF → Gephi for deep visual analysis             │
└─────────────────────────────────────────────────────────────┘
```

---

## Top 3 Tools to Add RIGHT NOW

### #1: NetworkX + PyVis
- **Install:** `pip install networkx pyvis`
- **Why:** Zero infrastructure, pure Python, immediate graph construction from any OSINT data. PageRank + betweenness centrality = instant "most important entity" and "bridge entity" detection.
- **Time to first useful output:** ~2-4 hours of integration work
- **Impact:** HIGH — answers "how are these two entities connected?" instantly

### #2: spaCy (`en_core_web_lg`)
- **Install:** `pip install spacy && python -m spacy download en_core_web_lg`
- **Why:** Automated entity extraction from raw OSINT text dumps. Takes unstructured breach data, forum posts, paste sites → structured entity list ready for graph ingestion.
- **Time to first useful output:** ~1-2 hours of integration work
- **Impact:** HIGH — eliminates manual entity extraction from text

### #3: `python-Levenshtein` + `rapidfuzz` for deterministic entity resolution
- **Install:** `pip install rapidfuzz`
- **Why:** Before throwing expensive LLM calls at entity disambiguation, run fast fuzzy matching. `fuzz.ratio("john.smith@gmail.com", "johnsmith@gmail.com")` → 92%. This handles 80%+ of entity resolution at near-zero cost.
- **Time to first useful output:** ~30 minutes
- **Impact:** HIGH — eliminates duplicate nodes in graph, ensures entity resolution quality

---

## Top 1 Skill to Load Immediately

**None found on ClawdHub.** The OSINT analysis / graph pattern detection domain has no existing skills in the shared library.

**Recommendation:** After building the pattern+timeline layer, create a skill called `osint-graph-analysis` that captures:
- The pipeline architecture above
- The 4 LLM prompt patterns for connection-finding
- The NetworkX + spaCy integration patterns
- Neo4j migration path for when scale demands it

---

## Sources & References

- CyberRaya/OSINT Team, "OSINT Data Analysis: Pyvis and Networkx" (Sep 2025): https://medium.com/@CyberRaya/osint-data-analysis-pyvis-and-networkx-24b00544e212
- OSINT-NEXUS GitHub (MIT License): https://github.com/Muhib-Mehdi/OSINT-NEXUS
- Pelofske et al., "Cybersecurity Threat Hunting and Vulnerability Analysis Using a Neo4j Graph Database of OSINT", arXiv:2301.12013v2 (Oct 2024): https://arxiv.org/abs/2301.12013
- PuppyGraph, "NetworkX vs Neo4j: Key Differences Explained" (Jun 2026): https://www.puppygraph.com/learn/networkx-vs-neo4j
- Tilores, "Can LLMs be used for Entity Resolution?" (2026): https://tilores.io/content/can-llms-be-used-for-entity-resolution/
- MDPI Computers, "Multi-Agent RAG Framework for Entity Resolution" (Dec 2025): https://www.mdpi.com/2073-431X/14/12/525
- Neo4j Blog, "Unstructured text to knowledge graphs" (Jun 2026): https://neo4j.com/blog/developer/unstructured-text-to-knowledge-graph/
- Tracehunters Investigation Timeline (Jun 2025): https://www.tracehunters.app/blog/investigation-timeline-visual-chronology
- Maltego Custom Transforms Docs: https://docs.maltego.com/en/support/solutions/articles/15000053545-building-integrations-for-maltego
- SpiderFoot OSINT Tool (PyShine, Jun 2026): https://pyshine.com/SpiderFoot-Open-Source-OSINT-Automation-Tool/
- Bellingcat Toolkit — Gephi: https://bellingcat.gitbook.io/toolkit/more/all-tools/gephi
- vis-timeline GitHub: https://github.com/visjs/vis-timeline
- Linkurious vs i2 Analyst's Notebook: https://linkurious.com/blog/is-linkurious-enterprise-an-alternative-to-i2/
- arXiv, "LLM-empowered knowledge graph construction: A survey" (2025): https://arxiv.org/html/2510.20345v1
