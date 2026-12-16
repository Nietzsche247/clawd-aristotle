# GoBag 2TB Update Plan — Deep Research
**Generated:** 2026-08-03  
**Source:** Live research from GitHub, Kiwix Library API, Ollama, web searches  
**Scope:** Project NOMAD ecosystem + complete 2TB/1TB compartmentalization + 4-month update strategy

---

## PART 1: Project NOMAD App Ecosystem

### What Is Project NOMAD?

**Project N.O.M.A.D.** (Node for Offline Media, Archives, and Data) is a free, open-source, Docker-based offline knowledge server. It runs on Ubuntu/Debian Linux (WSL2 supported on Windows) and provides:

- A **Command Center** web UI at `http://localhost:8080`
- One-click install of containerized offline tools
- Built-in content management (Kiwix ZIMs, ProtoMaps tiles, Ollama models)
- Automatic updates (opt-in, windowed, safe rollback)
- **GitHub:** https://github.com/Crosstalk-Solutions/project-nomad
- **Website:** https://www.projectnomad.us
- **Current Version:** v1.33.0 stable / v1.34.0-rc.4 pre-release (as of 2026-08-03)

**Architecture:**
- `nomad_admin` — Main web UI + API (Node.js/AdonisJS + React)
- `nomad_mysql` — Database (MySQL 8.0)
- `nomad_redis` — Cache/queue (Redis 7)
- `nomad_updater` — Sidecar for self-updates
- `nomad_disk_collector` — Disk usage telemetry
- `nomad_dozzle` — Container log viewer (port 9999)
- All app containers: prefixed `nomad_*`

**Storage path:** `/opt/project-nomad/storage` (configurable via bind mount)

---

### Supply Depot — Curated App Catalog (v1.33.0)

Nine officially documented, one-click installable apps with NOMAD-specific getting-started docs:

| App | Purpose | Survival Value | Notes |
|-----|---------|---------------|-------|
| **Stirling PDF** | PDF manipulation — merge, split, OCR, compress, convert | HIGH — critical for field manual processing | Local, no cloud |
| **File Browser** | Web-based file manager — upload, download, manage files | HIGH — access drive contents from any device on LAN | Multi-user |
| **Calibre-Web** | E-book library management — OPDS catalog, reader | HIGH — serves ebooks to all devices on network | Bundled Calibre library |
| **IT Tools** | Developer/sysadmin utilities — encoding, crypto, network tools | HIGH — offline CyberChef alternative with more tools | 100+ tools |
| **Excalidraw** | Collaborative whiteboard/diagramming | MEDIUM — planning, maps, schematics offline | Local save |
| **Homebox** | Home inventory management | MEDIUM — track gear, supplies, consumables | Asset management |
| **Vaultwarden** | Password manager (Bitwarden-compatible) | HIGH — offline password vault, HTTPS required | All clients work |
| **Jellyfin** | Media server — video, audio, photos | MEDIUM — serve instructional videos offline | Pre-created media folders |
| **Meshtastic Web** | Meshtastic device config UI | HIGH — configure Meshtastic radios without phone app | Critical for comms |

**Custom App Support (v1.33.0+):** You can now add ANY Docker container — specify image, ports, volumes, env vars, memory/CPU limits. NOMAD manages it alongside curated apps.

---

### Community Add-Ons (Supply Depot Extra ZIMs)

From `admin/docs/community-add-ons.md`:

| Add-On | Repo | Content | Size | Value |
|--------|------|---------|------|-------|
| **U.S. Military Field Manuals** | github.com/jrsphoto/ZIM-military-field-manuals | ~180 PDDs: field medicine, survival, combat first aid, map reading | ~2 GB ZIM (2 GB source) | ⭐⭐⭐⭐⭐ |
| **W3Schools Programming Archive** | github.com/kennethbrewer3/ZIM-w3schools-offline | Full W3Schools: HTML, CSS, JS, Python, SQL | ~700 MB ZIM (6 GB source) | ⭐⭐⭐ |

These are builder-style add-ons — you clone the repo, run `install.sh --deploy`, and it builds the ZIM and injects it into your Kiwix container.

---

### Alternative Mapping: ProtoMaps vs Others

**NOMAD uses ProtoMaps** as its built-in mapping system. ProtoMaps delivers vector tiles in the PMTiles format — a single flat file (`.pmtiles`) that can be served with a tiny HTTP server, no tile server process required.

**ProtoMaps characteristics:**
- Single-file format (`.pmtiles`) — copy it, done
- Serves from any static HTTP server
- Built-in map viewer in NOMAD Command Center
- Street-level global basemap available
- Regional downloads (smaller files for specific areas)
- Download from: https://protomaps.com/downloads/basemap (PMTiles catalog)

**Our stack uses Mapterhorn** — this is different from ProtoMaps:
- Mapterhorn is the standalone tile server/map application we set up separately
- It serves tiles from our existing tile data (likely MBTiles or PMTiles)
- Compatible with our LiDAR-derived elevation data

**Recommendation:** Keep BOTH. NOMAD's ProtoMaps for general street maps; Mapterhorn for our specialized LiDAR + custom tile data. They serve different purposes and don't conflict.

---

### What NOMAD Adds That We DON'T Currently Have

1. **RAG (Retrieval-Augmented Generation)** — Qdrant vector DB + document upload → AI answers questions using your uploaded docs (field manuals, PDFs, etc.). This is huge.
2. **Kiwix ZIM content management UI** — browse, download, update ZIMs from web UI
3. **Supply Depot apps** — Meshtastic Web, Vaultwarden, Jellyfin (significant additions)
4. **Automatic content updates** — ZIM files and PMTiles auto-update on schedule
5. **WiFi AP integration guidance** — NOMAD docs explicitly recommend: mini PC + WiFi AP = complete offline station. No custom code, just network config.
6. **Kolibri** — Khan Academy offline + multi-user progress tracking
7. **FlatNotes** — local markdown note-taking
8. **CyberChef** — encryption, encoding, data analysis
9. **Drug Reference tool** — built into v1.34.0-rc, tabbed redesign with grouped search (clinical survival use)

---

## PART 2: Kiwix ZIM Content Library

### Official Kiwix Library API
- **Browse:** https://library.kiwix.org
- **OPDS API:** https://opds.library.kiwix.org/catalog/v2/entries
- **Download base:** https://lb.download.kiwix.org/zim/
- **Total English content:** 1,286+ entries

### Top Survival/Preparedness ZIM Files (Current URLs + Sizes)

#### TIER 1 — MUST HAVE (Critical survival value)

| Title | Filename | Size | Download URL | Last Updated |
|-------|----------|------|-------------|-------------|
| **Wikipedia EN (maxi, with images)** | wikipedia_en_all_maxi_2026-02.zim | **115.5 GB** | https://lb.download.kiwix.org/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim | 2026-02 |
| **Wikipedia EN (nopic, text only)** | wikipedia_en_all_nopic_2026-06.zim | **49.1 GB** | https://lb.download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim | 2026-06 |
| **Wikipedia EN (mini, small)** | wikipedia_en_all_mini_2026-06.zim | **11.7 GB** | https://lb.download.kiwix.org/zim/wikipedia/wikipedia_en_all_mini_2026-06.zim | 2026-06 |
| **WikiMed Medical Encyclopedia (maxi)** | wikipedia_en_medicine_maxi_2026-04.zim | **2.1 GB** | https://lb.download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_maxi_2026-04.zim | 2026-04 |
| **MDWiki Medical Encyclopedia (full)** | mdwiki_en_all_2025-11.zim | **10.0 GB** | https://lb.download.kiwix.org/zim/other/mdwiki_en_all_2025-11.zim | 2025-11 |
| **MDWiki Medical (maxi, no video)** | mdwiki_en_all_maxi_2025-11.zim | **2.1 GB** | https://lb.download.kiwix.org/zim/other/mdwiki_en_all_maxi_2025-11.zim | 2025-11 |
| **US Military Field Manuals (community)** | Built via jrsphoto/ZIM-military-field-manuals | **~2 GB** | https://github.com/jrsphoto/ZIM-military-field-manuals | Build required |

#### TIER 2 — HIGH VALUE (Preparedness-specific)

| Title | Filename | Size | Download URL |
|-------|----------|------|-------------|
| **Medical Library** (field & emergency medicine books) | zimgit-medicine_en_2024-08.zim | **67 MB** | https://lb.download.kiwix.org/zim/other/zimgit-medicine_en_2024-08.zim |
| **Medical Sciences Q&A** (Stack Exchange) | medicalsciences.stackexchange.com_en_all_2026-02.zim | **58 MB** | https://lb.download.kiwix.org/zim/stack_exchange/medicalsciences.stackexchange.com_en_all_2026-02.zim |
| **MedlinePlus** (NIH trusted health info) | medlineplus.gov_en_all_2025-01.zim | **1.8 GB** | https://lb.download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim |
| **True Prepper** (prepping site) | trueprepper.com_en_all_2026-05.zim | **1.4 GB** | https://lb.download.kiwix.org/zim/other/trueprepper.com_en_all_2026-05.zim |
| **Canadian Prepper — Food** | canadian-prepper_en_preppingfood_2026-07.zim | **2.0 GB** | https://lb.download.kiwix.org/zim/videos/canadian-prepper_en_preppingfood_2026-07.zim |
| **Canadian Prepper — Bug Out Concepts** | canadian-prepper_en_bugoutconcepts_2026-05.zim | **2.7 GB** | https://lb.download.kiwix.org/zim/videos/canadian-prepper_en_bugoutconcepts_2026-05.zim |
| **Canadian Prepper — Winter Prepping** | canadian-prepper_en_winterprepping_2026-05.zim | **1.3 GB** | https://lb.download.kiwix.org/zim/videos/canadian-prepper_en_winterprepping_2026-05.zim |
| **Learning Self-Reliance** (prepping/beekeeping videos) | lrnselfreliance_en_all_2026-06.zim | **3.7 GB** | https://lb.download.kiwix.org/zim/videos/lrnselfreliance_en_all_2026-06.zim |
| **Urban Prepper** (emergency preparedness) | urban-prepper_en_all_2026-05.zim | **2.1 GB** | https://lb.download.kiwix.org/zim/videos/urban-prepper_en_all_2026-05.zim |
| **Food for Preppers** (recipes/storage techniques) | zimgit-food-preparation_en_2025-04.zim | **~67 MB** | https://lb.download.kiwix.org/zim/other/zimgit-food-preparation_en_2025-04.zim |

#### TIER 3 — USEFUL (Knowledge depth)

| Title | Filename | Size | Download URL |
|-------|----------|------|-------------|
| **Wikipedia Medicine (nopic)** | wikipedia_en_medicine_nopic_2026-04.zim | **823 MB** | https://lb.download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_nopic_2026-04.zim |
| **Wikipedia WP1 0.8 (45K best articles, maxi)** | wikipedia_en_wp1-0.8_maxi_2026-07.zim | **7.9 GB** | https://lb.download.kiwix.org/zim/wikipedia/wikipedia_en_wp1-0.8_maxi_2026-07.zim |
| **Project Gutenberg — Science** | gutenberg_en_lcc-q_2026-03.zim | **16.5 GB** | https://lb.download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-q_2026-03.zim |
| **Project Gutenberg — Medicine** | gutenberg_en_lcc-r_2026-03.zim | **1.9 GB** | https://lb.download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-r_2026-03.zim |
| **Project Gutenberg — Agriculture** | gutenberg_en_lcc-s_2026-03.zim | **4.2 GB** | https://lb.download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-s_2026-03.zim |
| **W3Schools Programming (community)** | Built via kennethbrewer3/ZIM-w3schools-offline | **~700 MB** | https://github.com/kennethbrewer3/ZIM-w3schools-offline |
| **Python Documentation** | docs.python.org_en_all_2026-05.zim | **2.8 GB** | https://lb.download.kiwix.org/zim/zimit/docs.python.org_en_all_2026-05.zim |

---

## PART 3: Ollama Models

### NOMAD's Approach to AI Models
NOMAD uses Ollama in a Docker container. Any model on https://ollama.com/search works. NOMAD v1.34.0 has "robust model recommendations" in the setup wizard. Custom models can be force-downloaded via:
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"model":"MODEL_NAME_HERE"}' \
  http://localhost:8080/api/ollama/models
```

### Recommended Ollama Models for GoBag

| Model | Ollama Tag | Disk Size | VRAM Required | Best For | Download |
|-------|-----------|-----------|---------------|----------|---------|
| **Meditron 70B** | `meditron:70b` | ~40 GB | 48GB+ (or slow CPU) | Medical diagnosis, clinical queries | `ollama pull meditron:70b` |
| **Meditron 7B** | `meditron:7b` | ~4 GB | 8GB | Fast medical Q&A | `ollama pull meditron:7b` |
| **Meditron 7B Q4** | `meditron:7b-q4_K_M` | ~4 GB | 6GB | Medical on low VRAM | `ollama pull meditron:7b-q4_K_M` |
| **Llama 3.1 8B** | `llama3.1:8b` | ~4.7 GB | 8GB | General purpose, fast | `ollama pull llama3.1:8b` |
| **Llama 3.1 70B** | `llama3.1:70b` | ~40 GB | 48GB+ | High-quality general | `ollama pull llama3.1:70b` |
| **Llama 3.3 70B** | `llama3.3:70b` | ~43 GB | 48GB+ | Best general quality (86.0 MMLU) | `ollama pull llama3.3:70b` |
| **Mistral 7B** | `mistral:7b` | ~4.1 GB | 8GB | Fast, resource-constrained | `ollama pull mistral:7b` |
| **Mistral Nemo 12B** | `mistral-nemo:12b` | ~7 GB | 12GB | Better than 8B on 12GB VRAM | `ollama pull mistral-nemo:12b` |
| **Qwen 2.5 32B** | `qwen2.5:32b` | ~20 GB | 24GB | Best mid-range all-rounder (83.2 MMLU) | `ollama pull qwen2.5:32b` |
| **Phi-4 14B** | `phi4:14b` | ~8 GB | 12GB | Excellent instruction following | `ollama pull phi4:14b` |
| **DeepSeek R1 8B** | `deepseek-r1:8b` | ~5.2 GB | 8GB | Reasoning tasks | `ollama pull deepseek-r1:8b` |
| **nomic-embed-text** | `nomic-embed-text` | ~274 MB | minimal | RAG embeddings (required for NOMAD RAG) | `ollama pull nomic-embed-text` |

**Ollama model download base URL:** https://ollama.com/library/{model}  
**Direct API pull (NOMAD):** `POST http://localhost:8080/api/ollama/models` with `{"model":"name:tag"}`

---

## PART 4: Complete 2TB GoBag Manifest

### What's Already There (Prior Work)

| Category | Item | Est. Size |
|----------|------|-----------|
| AI Models | Meditron 70B (Ollama) | ~40 GB |
| Mapping | Mapterhorn tile server + data | ~50 GB |
| Mapping | ProtoMaps global basemap | ~80 GB |
| Mapping | LiDAR elevation data | ~100 GB |
| Security Tools | Various pentest/recon tools | ~20 GB |
| OS + System | Ubuntu + Docker + base system | ~20 GB |
| **Total prior** | | **~310 GB** |

### What NOMAD Adds (New Additions)

| Category | Item | Est. Size |
|----------|------|-----------|
| **NOMAD Platform** | Docker stack (admin + MySQL + Redis + sidecars) | ~2 GB |
| **AI - RAG** | Qdrant vector DB + embeddings model | ~1 GB |
| **AI - Models (new)** | Llama 3.3 70B (general) | ~43 GB |
| **AI - Models (new)** | Qwen 2.5 32B (mid-range) | ~20 GB |
| **AI - Models (new)** | Mistral 7B (fast) | ~4 GB |
| **AI - Models (new)** | nomic-embed-text (RAG) | ~274 MB |
| **Kiwix** | Kiwix server container | ~500 MB |
| **Kiwix ZIM - Tier 1** | Wikipedia EN maxi | ~116 GB |
| **Kiwix ZIM - Tier 1** | WikiMed Medical maxi | ~2.1 GB |
| **Kiwix ZIM - Tier 1** | MDWiki Medical (maxi) | ~2.1 GB |
| **Kiwix ZIM - Tier 2** | Medical Library (field medicine books) | ~67 MB |
| **Kiwix ZIM - Tier 2** | MedlinePlus | ~1.8 GB |
| **Kiwix ZIM - Tier 2** | TruePrepper | ~1.4 GB |
| **Kiwix ZIM - Tier 2** | Canadian Prepper videos (3 packs) | ~6 GB |
| **Kiwix ZIM - Tier 2** | US Military Field Manuals (built) | ~2 GB |
| **Kiwix ZIM - Tier 3** | Gutenberg Medicine + Agriculture | ~6.1 GB |
| **Education** | Kolibri + Khan Academy content | ~10 GB |
| **Supply Depot Apps** | All 9 curated apps (Docker images) | ~5 GB |
| **Other** | FlatNotes, CyberChef, IT Tools | ~500 MB |

### Complete 2TB GoBag Allocation

```
2TB GoBag — Target: ~1,800 GB usable

CATEGORY                        SIZE        NOTES
─────────────────────────────────────────────────────────
OS + Platform
  Ubuntu 24.04 LTS               20 GB      Base OS
  Docker + NOMAD stack            5 GB      Containers
  Misc system                     5 GB
  TOTAL                          30 GB

AI / LLM Models
  Meditron 70B                   40 GB      Medical specialist
  Llama 3.3 70B                  43 GB      General purpose
  Qwen 2.5 32B                   20 GB      Mid-range all-rounder  
  Mistral 7B                      4 GB      Fast/lightweight
  Phi-4 14B                       8 GB      Instruction/reasoning
  nomic-embed-text              0.3 GB      RAG embeddings
  TOTAL                         115 GB

Kiwix ZIM Library
  Wikipedia EN maxi             116 GB      Full encyclopedia
  WikiMed Medical maxi            2 GB      Medical encyclopedia
  MDWiki Medical (full)          10 GB      Healthcare articles
  MedlinePlus                     2 GB      NIH health info
  Medical Library (field med)   0.1 GB      Field/emergency medicine
  Medical Sciences Q&A          0.1 GB      Stack Exchange medical
  US Military Field Manuals       2 GB      Tactical/survival
  TruePrepper                     1 GB      Prepping articles
  Canadian Prepper (3 packs)      6 GB      Food, bug out, winter
  Urban Prepper                   2 GB      Emergency prep videos
  Learning Self-Reliance          4 GB      Prepping/beekeeping
  Food for Preppers             0.1 GB      Recipes/storage
  Gutenberg Medicine              2 GB      Medical books
  Gutenberg Agriculture           4 GB      Farming/land books
  Wikipedia WP1 Best Articles     8 GB      45K curated articles
  TOTAL                         160 GB

Mapping
  ProtoMaps Global Basemap       80 GB      Street-level world map
  Mapterhorn Tile Server          5 GB      Custom tile server
  LiDAR Elevation Data          100 GB      Terrain/topo data
  Custom Regional Tiles          20 GB      High-res local area
  TOTAL                         205 GB

Security Tools
  Kali-class tools                15 GB     Nmap, Wireshark, etc.
  Wordlists/rockyou               5 GB
  TOTAL                          20 GB

Supply Depot Apps
  Stirling PDF                  0.5 GB      PDF tools
  Calibre-Web + library         10 GB       E-book library + books
  Vaultwarden                   0.2 GB      Password manager
  Jellyfin + media              50 GB       Instructional videos
  Homebox                       0.2 GB      Inventory management
  Meshtastic Web                0.1 GB      Radio configuration
  IT Tools / Excalidraw         0.3 GB      Utilities/whiteboard
  File Browser                  0.1 GB      File management
  TOTAL                          62 GB

Education
  Kolibri + Khan Academy         10 GB      Offline courses
  FreeCodeCamp ZIM              0.1 GB      Programming courses
  TOTAL                          10 GB

GRAND TOTAL                    ~600 GB
REMAINING HEADROOM             ~1,200 GB   (for expansion, snapshots, etc.)
```

**NOTE:** 2TB has plenty of headroom. The drive is not anywhere near full with this config. Remaining space can hold:
- Additional ProtoMaps regional packs
- More Jellyfin content
- Backup snapshots
- Experimental content
- Wikipedia in Spanish/other languages

---

## PART 5: 1TB Drive — Optimal 800GB Subset

### Design Philosophy
The 1TB drive is the **essential carry** — if you only have one drive, this covers everything life-critical. The 2TB is the **full library** with depth.

### What Makes the 1TB Cut

```
1TB GoBag — Target: ~800 GB usable

PRIORITY 1 — Life Critical (always included)
  AI Models
    Meditron 70B (medical AI)          40 GB   ★★★★★
    Qwen 2.5 32B OR Llama 3.1 70B     20-40 GB ★★★★★
    Mistral 7B (fallback/fast)          4 GB   ★★★★
    nomic-embed-text (RAG)            0.3 GB   ★★★★

  Medical Knowledge
    WikiMed Medical maxi                2 GB   ★★★★★
    MDWiki Medical (maxi)               2 GB   ★★★★★
    Medical Library (field medicine)  0.1 GB   ★★★★★
    MedlinePlus                         2 GB   ★★★★
    Medical Sciences Q&A              0.1 GB   ★★★
    US Military Field Manuals           2 GB   ★★★★★

  Core Mapping  
    ProtoMaps Global Basemap           80 GB   ★★★★★
    Mapterhorn + LiDAR (reduced)       50 GB   ★★★★
    
  Platform
    Ubuntu + Docker + NOMAD stack      35 GB   ★★★★★

  SUBTOTAL: ~290 GB

PRIORITY 2 — High Value (included if space allows)
  Wikipedia mini (11.7 GB) OR nopic (49 GB)
  → Use MINI for 1TB: saves 37 GB vs nopic     11.7 GB  ★★★★
  
  Prepper Content ZIMs
    TruePrepper, Food for Preppers,
    Canadian Prepper food+bugout         8 GB  ★★★★
  
  Supply Depot Core Apps
    Calibre-Web + 5 GB ebook collection  8 GB  ★★★★
    Vaultwarden (passwords critical)   0.2 GB  ★★★★★
    Stirling PDF, File Browser         0.5 GB  ★★★
    Meshtastic Web (comms)             0.1 GB  ★★★★★

  Education
    Kolibri + Khan Academy             10 GB   ★★★
    
  SUBTOTAL: ~40 GB

  PRIORITY 1 + 2 TOTAL: ~330 GB

PRIORITY 3 — Nice to Have (fill remaining space)
  Security Tools                        20 GB
  Gutenberg Medicine + Agriculture       6 GB
  Additional prepper video ZIMs         10 GB
  Learning Self-Reliance                 4 GB
  Wikipedia WP1 Best Articles            8 GB
  Jellyfin + instructional videos       30 GB
  
  PRIORITY 3 TOTAL: ~78 GB

GRAND 1TB TOTAL: ~410 GB (well within 800 GB target)
HEADROOM: ~390 GB remaining for growth
```

### 1TB vs 2TB — What's 2TB-Only

| Item | Reason It's 2TB Only |
|------|---------------------|
| Wikipedia EN maxi (116 GB) | 1TB uses mini (11.7 GB) instead |
| LiDAR full dataset (100 GB) | 1TB has reduced coverage |
| Jellyfin media archive (50 GB) | Not life-critical |
| Gutenberg Science (16.5 GB) | Nice-to-have depth |
| Wikipedia nopic (49 GB) | Redundant if mini present |
| Custom regional maps (extra) | 2TB can hold more tiles |

### Stack Recommendation: NOMAD vs Hermes on 1TB

**Use NOMAD on 1TB.** Reasons:
1. NOMAD now has RAG — your uploaded docs (field manuals, medical PDFs) become searchable by AI
2. Meshtastic Web built-in (critical for comms)
3. Supply Depot one-click apps are better than managing Docker manually
4. Auto-update capability for ZIMs when internet available
5. Hermes-based stack can run ALONGSIDE NOMAD — just configure it to point at the same Ollama instance
6. NOMAD's Ollama container can be replaced with your existing Hermes Ollama if preferred

**Migration note:** If you currently have Hermes-based RAG and AI chat working, NOMAD can be configured to use your existing Ollama host (`OLLAMA_HOST=0.0.0.0` on the remote host). Both stacks co-exist perfectly.

---

## PART 6: Key Technical Details

### NOMAD WiFi AP Setup
Per NOMAD hardware guide: "mini PC + WiFi router or access point = complete offline knowledge station"

**Recommended config:**
1. NOMAD server (mini PC / laptop) connected to WiFi AP via LAN
2. AP broadcasts "GOBAG" SSID
3. All devices connect to AP, access NOMAD at `http://192.168.x.x:8080`
4. No internet required after initial setup

### NOMAD RAG (Retrieval-Augmented Generation)
- Powered by **Qdrant** vector database
- Upload PDFs, Word docs, text files → AI can answer questions from them
- Requires **nomic-embed-text** model (274 MB)
- **v1.34.0** fixes: proper .docx extraction, ZIM file ingestion into RAG knowledge base

### Drug Reference (v1.34.0+)
Built directly into NOMAD Command Center — tabbed redesign with:
- Grouped drug search
- Multi-select clinical situations
- Disclaimer gate
- No ZIM required, embedded in the app

### NOMAD Content Auto-Updates (v1.33.0+)
Three auto-update systems:
1. **Core updates** — NOMAD itself (minor/patch only, major = manual)
2. **App updates** — Supply Depot containers
3. **Content updates** — ZIM files and PMTiles maps (dedicated overnight window, bandwidth cap)

All three are opt-in, with configurable time windows, cool-off periods, and rollback.

---

## PART 7: 4-Month Update Cadence Recommendations

| Content Category | Update Frequency | Reason |
|-----------------|-----------------|--------|
| Wikipedia ZIM | Every 3-4 months | Released monthly, each is 50-116 GB |
| Medical ZIMs | Every 6 months | Stable content, less frequent releases |
| Prepper/Survival ZIMs | Every 4-6 months | Moderate update frequency |
| NOMAD Platform | Every 4 months | Follow minor/patch releases |
| Ollama Models | Every 6-12 months | Major new models released periodically |
| ProtoMaps Basemap | Annually | World geography changes slowly |
| LiDAR Data | Rarely | Stable (terrain doesn't change) |
| Supply Depot Apps | Every 4 months | Security patches important |
| Kiwix Server | Every 4 months | Bug fixes |

---

## Sources
- https://github.com/Crosstalk-Solutions/project-nomad (README, FAQ, releases, docs)
- https://opds.library.kiwix.org/catalog/v2/entries (live ZIM catalog)
- https://ollama.com/library (model registry)
- https://www.projectnomad.us (official site)
- Community add-ons: https://github.com/jrsphoto/ZIM-military-field-manuals
- Community add-ons: https://github.com/kennethbrewer3/ZIM-w3schools-offline

**Research date:** 2026-08-03. ZIM sizes and URLs verified against live Kiwix OPDS catalog.
