# 1TB "Restart Society" Drive — Complete Inventory
**Generated:** 2026-07-30  
**Source of truth for:** Hermes agent, drive builders, and anyone who picks this drive up cold  
**Drive capacity:** ~800GB usable  
**Estimated fill:** ~785GB  
**Folder structure version:** 1.0  

---

## Folder Structure on 1TB Drive

```
[DRIVE]:\
├── 00_START_HERE\          ← README, index, how to use this drive
├── 01_AI_AGENT\            ← Hermes offline bundle (install this first)
├── 02_MEDICAL\             ← Meditron AI + medical references
├── 03_SURVIVAL\            ← Immediate survival guides, iFixit, Hesperian
├── 04_MAPS\                ← PMTiles viewer, regional maps, LANDFIRE geodata
├── 05_INFRASTRUCTURE\      ← Engineering, energy, agriculture, repair
├── 06_EDUCATION\           ← Wikipedia, Khan/Kolibri, Crash Course, books
├── 07_SECURITY_TOOLS\      ← Security toolkit, Flipper Zero, red-team
├── 08_DEVELOPMENT\         ← Code tools, Python, Node, offline docs
├── 09_AI_MODELS\           ← Additional AI model files (Llama, Qwen, Meditron)
├── 10_CULTURE\             ← Gutenberg, TED, history, literature
└── _ADMIN\                 ← Logs, manifests, inventory files
```

---

## Legend

| Column | Values |
|--------|--------|
| **Tier** | Core / T1 / T2 / T3 / T4 |
| **Status** | READY_TO_COPY / NEEDS_DOWNLOAD / IN_HERMES_BUNDLE |
| **Priority** | 10 = literally keep you alive · 1 = nice to have |

---

## CORE ITEMS (~165GB) — Pre-committed, from D:\GoBag or C:\

---

### CORE-01 — Hermes AI Agent Offline Bundle

| Field | Value |
|-------|-------|
| **Item name** | Hermes AI Agent Offline Bundle |
| **Category** | AI |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\01_AI_AGENT\` |
| **Source** | `C:\Users\aaron\.hermes\workspace\offline-package\` |
| **Status** | READY_TO_COPY |
| **File/format** | Folder (Docker images + config + scripts) |
| **Estimated size** | ~23 GB |
| **Dependencies** | Docker Desktop 24+; Windows 10 x64 or Ubuntu 22.04+ |
| **How to use** | Run `install.bat` (Windows) or `install.sh` (Linux) from this folder to stand up the Hermes agent locally. Once running, open browser to `http://localhost:8080` to chat with the offline AI. |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

### CORE-02 — Llama-3.1-8B + Qwen2.5-14B AI Models

| Field | Value |
|-------|-------|
| **Item name** | Llama-3.1-8B + Qwen2.5-14B AI Models |
| **Category** | AI |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\09_AI_MODELS\hermes_models\` |
| **Source** | `C:\Users\aaron\.hermes\models\` |
| **Status** | READY_TO_COPY |
| **File/format** | `.gguf` model files |
| **Estimated size** | ~13 GB |
| **Dependencies** | Hermes agent (CORE-01); or llama.cpp v0.2+ standalone runner |
| **How to use** | These models power the Hermes AI agent. Copy them to `09_AI_MODELS\hermes_models\` so Hermes can load them at startup. Can also run standalone with: `llama-cli -m <model.gguf> -p "Your question"` |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

### CORE-03 — Meditron 70B Medical AI Model

| Field | Value |
|-------|-------|
| **Item name** | Meditron 70B Medical AI Model |
| **Category** | Medical / AI |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\09_AI_MODELS\meditron\` |
| **Source** | `D:\GoBag\meditron\` |
| **Status** | READY_TO_COPY |
| **File/format** | `.gguf` model files |
| **Estimated size** | ~38 GB |
| **Dependencies** | llama.cpp v0.2+ (included in Hermes bundle or standalone); minimum 24GB RAM for full model; 8GB RAM for quantized version |
| **How to use** | Load via Hermes agent (auto-detected) for medical Q&A. Standalone: `llama-cli -m meditron-70b.Q4_K_M.gguf -p "Patient has symptoms of..."`. Ask it medical questions in plain English; it responds with clinical-grade answers. |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

### CORE-04 — LiDAR Offline Toolkit

| Field | Value |
|-------|-------|
| **Item name** | LiDAR Offline Toolkit |
| **Category** | Maps / Tools |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\04_MAPS\LiDAR_Offline_Toolkit\` |
| **Source** | `D:\GoBag\09_SOFTWARE\LiDAR_Offline_Toolkit\` |
| **Status** | READY_TO_COPY |
| **File/format** | Folder (executables + data) |
| **Estimated size** | ~27 GB |
| **Dependencies** | Windows 10 x64 or Linux (check included README); no internet required |
| **How to use** | Open the included `LiDAR_Viewer.exe` (or equivalent launcher). Load `.las` or `.laz` point cloud files to visualize terrain. Useful for scouting, route planning, and understanding local topography. |
| **Offline capable** | YES |
| **Priority score** | 6 |

---

### CORE-05 — LANDFIRE Geodata

| Field | Value |
|-------|-------|
| **Item name** | LANDFIRE Geodata (Fire/Vegetation/Topography) |
| **Category** | Maps |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\04_MAPS\LANDFIRE\` |
| **Source** | `D:\GoBag\01_LANDFIRE\` |
| **Status** | READY_TO_COPY |
| **File/format** | GeoTIFF / raster data |
| **Estimated size** | ~12 GB |
| **Dependencies** | QGIS 3.28+ (free GIS software — include installer in 08_DEVELOPMENT) or the LiDAR Toolkit viewer |
| **How to use** | Open QGIS, drag in the GeoTIFF layers. Provides fire behavior, vegetation type, and topographic data for the US — critical for wildfire planning, land use, and agricultural site selection. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### CORE-06 — Security Tools Suite

| Field | Value |
|-------|-------|
| **Item name** | Security Tools Suite |
| **Category** | Security |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\07_SECURITY_TOOLS\` |
| **Source** | `D:\GoBag\09_SOFTWARE\Security_Tools\` |
| **Status** | READY_TO_COPY |
| **File/format** | Folder (mixed executables, scripts, configs) |
| **Estimated size** | ~30 GB |
| **Dependencies** | Varies by tool; most work standalone on Windows 10+ or Kali Linux |
| **How to use** | Contains offensive and defensive security tools (Kali-style toolkit, Flipper Zero firmware, red-team utilities). See included README.md inside this folder for individual tool descriptions and usage. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### CORE-07 — Windows Offline Bootstrap + Installers

| Field | Value |
|-------|-------|
| **Item name** | Windows Offline Bootstrap + Installers |
| **Category** | Tools |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\08_DEVELOPMENT\Windows_Bootstrap\` |
| **Source** | `D:\GoBag\09_SOFTWARE\Windows_Offline_Bootstrap\` |
| **Status** | READY_TO_COPY |
| **File/format** | Folder (.exe installers, .iso, scripts) |
| **Estimated size** | ~20 GB |
| **Dependencies** | None — these ARE the installers |
| **How to use** | Run individual `.exe` installers to set up a Windows machine without internet. Includes Python, Node.js, Docker, QGIS, Kiwix Desktop, Kolibri, and other essential tools. Check `00_INDEX.txt` inside for the full list. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### CORE-08 — PMTiles Viewer (Protomaps UI)

| Field | Value |
|-------|-------|
| **Item name** | PMTiles Viewer App (Protomaps offline map browser) |
| **Category** | Maps |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\04_MAPS\pmtiles_viewer\` |
| **Source** | `D:\GoBag\07_MAPS\PMTiles\viewer\` |
| **Status** | READY_TO_COPY |
| **File/format** | Folder (Electron app or HTML+JS) |
| **Estimated size** | ~2 GB |
| **Dependencies** | Node.js 18+ (included in CORE-07 bootstrap) for dev mode; or run the packaged Electron `.exe` directly |
| **How to use** | Open `protomaps-viewer.exe` (or `index.html` in a browser). Point it at a `.pmtiles` file (like the North America extract in `04_MAPS\`). Provides full interactive offline map — zoom, search, satellite toggle. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

## TIER 1 — IMMEDIATE SURVIVAL (~115GB)
*First 72 hours to 30 days. Medical, shelter, water, food, navigation.*

---

### T1-01 — Wikipedia English (No Images — All 19M Articles)

| Field | Value |
|-------|-------|
| **Item name** | Wikipedia English All Articles (no pictures) |
| **Category** | Education / Survival |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~49 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (Windows installer in `08_DEVELOPMENT\Windows_Bootstrap\`); or Kiwix Serve for browser-based access |
| **How to use** | Open Kiwix Desktop, click "+" to add library, browse to this `.zim` file. Search any topic exactly like Wikipedia. All 19M+ English articles available instantly offline. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T1-02 — WikiMed Medical Encyclopedia

| Field | Value |
|-------|-------|
| **Item name** | WikiMed — Offline Medical Encyclopedia (75K+ curated articles) |
| **Category** | Medical |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\02_MEDICAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~1.5 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search symptoms, drugs, conditions, procedures. Curated subset of medical Wikipedia — designed for field use where internet is unavailable. |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

### T1-03 — MedlinePlus (NIH Health Reference)

| Field | Value |
|-------|-------|
| **Item name** | MedlinePlus — NIH Consumer Medical Encyclopedia |
| **Category** | Medical |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\02_MEDICAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~1.8 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Look up drug dosages, condition overviews, symptom descriptions. Plain-language format designed for non-doctors. Complements Meditron AI for medical decisions. |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

### T1-04 — iFixit Repair Guides

| Field | Value |
|-------|-------|
| **Item name** | iFixit — Complete Repair Guides (70K+ step-by-step with photos) |
| **Category** | Survival / Infrastructure |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~3.3 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search by device/appliance name. Provides photo-illustrated step-by-step repair instructions for electronics, appliances, and vehicles. Critical when supply chains are broken. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T1-05 — Hesperian Health Guides (PDF Collection)

| Field | Value |
|-------|-------|
| **Item name** | Hesperian Health Guides (Where There Is No Doctor + 3 companion books) |
| **Category** | Medical / Survival |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\02_MEDICAL\hesperian\` |
| **Source** | `https://hesperian.org/wp-content/uploads/pdf/en_wtnd_2025/en_wtnd_2025_fm.pdf` (+ 3 more PDFs) |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.pdf` (4 files) |
| **Estimated size** | ~50 MB |
| **Dependencies** | Any PDF reader: SumatraPDF (lightweight, include in bootstrap); or browser built-in PDF viewer |
| **How to use** | Open PDF directly. "Where There Is No Doctor" is the WHO's most-distributed global health guide — covers diagnosis, treatment, childbirth, nutrition, and public health for non-medical personnel in the field. |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

### T1-06 — DIY Home Repair Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | DIY Stack Exchange — Home Repair Q&A (plumbing, electrical, structural) |
| **Category** | Survival / Infrastructure |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~1.9 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search the specific repair problem (e.g., "burst pipe repair" or "wiring outlet"). Real-world Q&A answers with photos. Critical for maintaining shelter without tradespeople. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T1-07 — Cooking & Food Preservation Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Cooking Stack Exchange — Food Preservation, Canning, Fermentation Q&A |
| **Category** | Survival |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~226 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search food preservation techniques, improvised cooking, fermentation, canning. Critical when refrigeration is unavailable and food storage must be extended. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T1-08 — Outdoors & Wilderness Survival Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Outdoors Stack Exchange — Wilderness Survival, Foraging, Shelter Q&A |
| **Category** | Survival |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/outdoors.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~300 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search survival skills: fire starting, water sourcing, shelter building, plant identification, navigation without GPS. Real-world tested answers. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T1-09 — True Prepper Reference

| Field | Value |
|-------|-------|
| **Item name** | TruePrepper.com — Prepping & Collapse Preparation Reference |
| **Category** | Survival |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/zimit/trueprepper.com_en_all_2026-05.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~1.4 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Purpose-built prepping resource covering bug-out bag contents, water filtration methods, food storage calculations, communication plans. Start here for scenario planning. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T1-10 — North America PMTiles Map Extract

| Field | Value |
|-------|-------|
| **Item name** | North America PMTiles Map (US/Canada/Mexico offline vector maps) |
| **Category** | Maps |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\04_MAPS\north_america\` |
| **Source** | Extracted from `D:\GoBag\07_MAPS\PMTiles\Mapterhorn\planet.pmtiles` using pmtiles CLI; or download Protomaps OSM v3 at `https://source.coop/protomaps/openstreetmap/tiles/v3.pmtiles` (~115GB, then extract) |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.pmtiles` |
| **Estimated size** | ~25 GB |
| **Dependencies** | PMTiles viewer app (CORE-08 in `04_MAPS\pmtiles_viewer\`); Node.js 18+ for viewer |
| **How to use** | Open PMTiles viewer (CORE-08), load `north_america.pmtiles`. Provides full offline interactive map of US/Canada/Mexico with roads, terrain, and place names. No GPS signal required — works on any device. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T1-11 — Gutenberg Medical Books

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Medical Books (1,094 texts, LCC-R) |
| **Category** | Medical |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\02_MEDICAL\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-r_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~2 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse or search 1,094 medical books including anatomy, pharmacology, first aid, and surgery references. Historical texts but many procedures remain valid and applicable. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T1-12 — Gardening & Sustainable Farming Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Gardening Stack Exchange — Food Growing, Composting, Seed Saving Q&A |
| **Category** | Survival / Infrastructure |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/gardening.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~200 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search crop-specific questions: soil preparation, pest control, companion planting, seed saving, watering schedules. Covers both backyard and large-scale food production. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T1-13 — Biology Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Biology Stack Exchange — Disease ID, Microbiology, Toxicology Q&A |
| **Category** | Medical / Survival |
| **Tier** | T1 |
| **Destination folder** | `[DRIVE]:\02_MEDICAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/biology.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~403 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search disease identification, plant/animal toxicity, microbiology basics, water contamination biology. Critical for public health decisions and avoiding hazardous plants or animals. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

## TIER 2 — CRITICAL: Rebuild Infrastructure (~175GB)
*First 30 days to 1 year. Power, communications, tools, engineering, food production.*

---

### T2-01 — Appropedia (Appropriate Technology Wiki)

| Field | Value |
|-------|-------|
| **Item name** | Appropedia — Appropriate Technology & Sustainable Living Wiki |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/other/appropedia_en_all_maxi_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~555 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search any appropriate technology topic: solar stove design, biosand water filter, earthship construction, biogas digester. The definitive offline wiki for post-collapse engineering. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T2-02 — Energypedia (Renewable Energy Wiki)

| Field | Value |
|-------|-------|
| **Item name** | Energypedia — Renewable Energy Reference (solar, wind, hydro, biogas) |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/other/energypedia_en_all_maxi_2026-06.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~763 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Look up DIY solar panel installation, battery bank sizing, micro-hydro turbine design, biogas plant construction. Critical for restoring electrical power using salvaged or locally available materials. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T2-03 — Electronics Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Electronics Stack Exchange — Circuit Repair, Radio, Solar, Generators Q&A |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~3.9 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search circuit repair questions, how to build radio equipment, troubleshoot solar charge controllers, repair generators. 500K+ Q&A threads covering every aspect of electronics. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-04 — Engineering Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Engineering Stack Exchange — Mechanical, Civil, Structural, Water Systems Q&A |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/engineering.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~242 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search engineering problems: bridge load calculations, foundation design, water pump systems, structural failure analysis. Applied engineering for real-world rebuild tasks. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-05 — Gutenberg Agriculture Books

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Agriculture Books (1,258 texts, LCC-S) |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-s_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~4.5 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse or search 1,258 agricultural books covering soil science, irrigation, crop cultivation, animal husbandry, pest management. Historical but proven techniques requiring no modern inputs. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T2-06 — Gutenberg Technology Books

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Technology & Manufacturing Books (2,550 texts, LCC-T) |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-t_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~12.2 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search metalworking, woodworking, chemical processes, construction methods, mining techniques. Pre-industrial and early-industrial methods that work without computers or complex supply chains. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-07 — Wikibooks English (Complete Textbook Collection)

| Field | Value |
|-------|-------|
| **Item name** | Wikibooks English — Free Textbooks Across All Subjects |
| **Category** | Education / Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/wikibooks/wikibooks_en_all_maxi_2026-07.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~3 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse complete free textbooks: calculus, organic chemistry, programming, medicine, history. More structured and curriculum-aligned than Wikipedia. Use to teach or self-educate systematically. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T2-08 — Ham Radio Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Ham Radio Stack Exchange — Emergency Comms, Antennas, Winlink Q&A |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/ham.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~200 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search amateur radio topics: antenna design, repeater setup, emergency frequency lists, Winlink email-over-radio setup, license procedures. Ham radio is the primary long-distance communication network when infrastructure fails. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T2-09 — ARRL Handbook for Radio Communications

| Field | Value |
|-------|-------|
| **Item name** | ARRL Handbook for Radio Communications (definitive amateur radio reference) |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\radio\` |
| **Source** | `https://archive.org/download/arrlhandbookforr0000arrl/arrlhandbookforr0000arrl.pdf` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.pdf` |
| **Estimated size** | ~100 MB |
| **Dependencies** | SumatraPDF or any PDF reader (include in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open PDF. Covers antenna theory, circuit design, radio propagation, operating procedures, emergency communications. Essential reference for building, maintaining, and operating amateur radio stations from scratch. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-10 — Physics Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Physics Stack Exchange — Thermodynamics, Electromagnetism, Nuclear Q&A |
| **Category** | Infrastructure / Education |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/physics.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~1.7 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Reference for power generation physics, heat engine design, electromagnetic principles for radio and generators. Also supports education for physics instruction. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T2-11 — Chemistry Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Chemistry Stack Exchange — Water Purification, Fuel, Materials Q&A |
| **Category** | Infrastructure / Survival |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/chemistry.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~397 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search water purification chemistry, improvised fuel synthesis, soap making, medicine compounding, soil amendment chemistry. Applied chemistry for survival and rebuilding. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-12 — Gutenberg Science Books

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Science Books (3,663 texts, LCC-Q) |
| **Category** | Infrastructure / Education |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-q_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~16.5 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse 3,663 science books covering physics, chemistry, mathematics, natural history, geology, and biology. Historical scientific texts plus reference works essential for maintaining technical knowledge. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T2-13 — Stack Overflow (Complete Programming Q&A)

| Field | Value |
|-------|-------|
| **Item name** | Stack Overflow — Complete Programming Q&A Archive |
| **Category** | Infrastructure / Development |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\08_DEVELOPMENT\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~85 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`); NOTE: ~85GB single file — verify URL availability before attempting download |
| **How to use** | Open in Kiwix Desktop. Search any programming problem, algorithm, error message, or system administration question. Every significant programming Q&A ever asked is here. Critical for maintaining and rebuilding software infrastructure. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-14 — Bicycles Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Bicycles Stack Exchange — Repair, Maintenance, Improvised Parts Q&A |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/bicycles.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~467 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search bicycle repair and maintenance topics. When fuel is unavailable, bicycles become primary transport — this covers everything from tire repair to drivetrain rebuilds with improvised parts. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-15 — 3D Printing Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | 3D Printing Stack Exchange — Print Parts, Tools, Medical Devices Q&A |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/3dprinting.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~115 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Reference for 3D printing replacement parts, tools, and medical devices. When supply chains fail, a 3D printer becomes a critical manufacturing node — this covers troubleshooting and design. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T2-16 — Motor Vehicle Mechanics Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Motor Vehicle Mechanics Stack Exchange — Vehicle Repair Q&A |
| **Category** | Infrastructure |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/mechanics.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~500 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search vehicle repair problems by symptom or system: engine, transmission, electrical, diesel. When mechanics shops close, this is how you keep vehicles running for food and supply transport. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T2-17 — Homebrew Fermentation Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Homebrew Stack Exchange — Fermentation, Distillation, Brewing Q&A |
| **Category** | Infrastructure / Survival |
| **Tier** | T2 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/homebrew.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~200 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Covers fermentation of alcohol from available crops. Alcohol serves triple role: disinfectant/antiseptic, trade commodity, and fuel precursor. Q&A covers beer, wine, mead, cider, and distillation. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

## TIER 3 — IMPORTANT: Knowledge & Education (~210GB)
*Long-term survival: teaching the next generation, maintaining civilization's knowledge base.*

---

### T3-01 — Wikipedia English MAXI (All Articles + All Images)

| Field | Value |
|-------|-------|
| **Item name** | Wikipedia English MAXI — Complete Human Knowledge with All Images |
| **Category** | Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim` (torrent: `magnet:?xt=urn:btih:339c442c27c0af4c2b80e24f67ec4fa0e4260cab`) |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~115 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`); NOTE: 115GB — download via torrent for speed |
| **How to use** | Open in Kiwix Desktop. Full Wikipedia with all images — medical anatomy diagrams, engineering schematics, botanical identification photos, historical maps. This IS human civilization's backup. Use for any reference need. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T3-02 — Crash Course Education Videos

| Field | Value |
|-------|-------|
| **Item name** | Crash Course — Complete Education Video Library (All Subjects) |
| **Category** | Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/other/crashcourse_en_all_2026-05.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` (includes embedded videos) |
| **Estimated size** | ~21 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse video lectures by subject: biology, chemistry, physics, history, economics, philosophy, medicine, psychology. Structured for teaching — use to run an improvised school for children and adults. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T3-03 — Gutenberg Education Textbooks

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Education Textbooks (594 books, LCC-L) |
| **Category** | Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-l_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~600 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse 594 education books: primers, teaching guides, curriculum resources. Build a school from scratch using these as the foundation. Complements Khan Academy for structured teaching. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T3-04 — Gutenberg Philosophy & Religion

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Philosophy & Religion (LCC-B) |
| **Category** | Culture / Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-b_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~5.9 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse philosophical and religious texts. Ethics, governance frameworks, human meaning — essential for maintaining social cohesion and guiding community decisions in crisis. |
| **Offline capable** | YES |
| **Priority score** | 6 |

---

### T3-05 — Gutenberg Social Sciences

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Social Sciences (LCC-H) |
| **Category** | Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-h_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~4.2 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse economics, sociology, political science, public administration texts. Understanding social organization, trade, and governance is critical for rebuilding functional communities. |
| **Offline capable** | YES |
| **Priority score** | 6 |

---

### T3-06 — Gutenberg Law Books

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Law Books (342 texts, LCC-K) |
| **Category** | Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-k_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~235 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Reference constitutions, legal principles, governance frameworks, and judicial procedures. Critical for rebuilding civil society and preventing power abuse in post-collapse communities. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T3-07 — Khan Academy via Kolibri (K-12 Education)

| Field | Value |
|-------|-------|
| **Item name** | Khan Academy via Kolibri — Complete K-12 Offline Education Platform |
| **Category** | Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\kolibri\` |
| **Source** | Kolibri app: `https://learningequality.org/download/`; Khan Academy channel ID: `94a29f1e-5f68-11e8-8f57-0242ac120011` (requires internet during initial import) |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | Kolibri `.kolibri` content database + Kolibri server app |
| **Estimated size** | ~10 GB |
| **Dependencies** | Kolibri 0.16+ server app (Windows installer in `08_DEVELOPMENT\Windows_Bootstrap\`); Python 3.8+ (bundled with Kolibri installer); browser for access |
| **How to use** | Install Kolibri from `08_DEVELOPMENT\Windows_Bootstrap\`. Run `kolibri start`, open browser to `http://localhost:8080`. Create learner accounts. Complete K-12 math, science, history, and computing curriculum works 100% offline. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

### T3-08 — Arduino/Maker Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Arduino Stack Exchange — Microcontrollers for Automation and Control |
| **Category** | Infrastructure / Development |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\08_DEVELOPMENT\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/arduino.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~247 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search Arduino programming and circuit questions for building automated systems: irrigation controllers, sensor networks, motor controls, monitoring systems from salvaged electronics. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T3-09 — Astronomy Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Astronomy Stack Exchange — Celestial Navigation, Star Charts Q&A |
| **Category** | Survival / Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/astronomy.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~187 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Reference for celestial navigation without GPS: using star positions for direction finding, timing agricultural seasons by sky events, compass calibration. Critical backup when GPS infrastructure fails. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T3-10 — Aviation Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Aviation Stack Exchange — Aircraft Maintenance, Navigation, Radio Q&A |
| **Category** | Infrastructure |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\05_INFRASTRUCTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/aviation.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~482 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Reference for aircraft maintenance, emergency procedures, radio communication protocols, navigation techniques. Light aircraft provide critical logistics capability in collapse scenarios when roads are impassable. |
| **Offline capable** | YES |
| **Priority score** | 6 |

---

### T3-11 — Earth Science Stack Exchange

| Field | Value |
|-------|-------|
| **Item name** | Earth Science Stack Exchange — Weather, Geology, Hydrology Q&A |
| **Category** | Survival / Infrastructure |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\03_SURVIVAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/earthscience.stackexchange.com_en_all_2026-02.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~126 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search weather prediction methods, groundwater location, soil science, flood risk assessment, geological hazards. Understanding your local environment is fundamental to survival site selection. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T3-12 — AskUbuntu Stack Exchange (Linux Administration)

| Field | Value |
|-------|-------|
| **Item name** | AskUbuntu Stack Exchange — Linux Administration, Servers, Networking Q&A |
| **Category** | Development / Infrastructure |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\08_DEVELOPMENT\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/stack_exchange/askubuntu.com_en_all_2026-06.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~2.6 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Search Linux system administration questions: configuring servers, setting up networks, storage management, security hardening, automation scripting. Linux runs on salvaged hardware — this is your sysadmin reference. |
| **Offline capable** | YES |
| **Priority score** | 7 |

---

### T3-13 — Wikipedia Medicine (Focused, with Images)

| Field | Value |
|-------|-------|
| **Item name** | Wikipedia English Medicine — Curated Medical Articles with Anatomy Diagrams |
| **Category** | Medical |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\02_MEDICAL\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_maxi_2026-04.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~511 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse medical articles with full anatomy diagrams, disease classification images, drug molecular structures. Images matter for medical identification and procedure guidance — this is the illustrated medical reference. |
| **Offline capable** | YES |
| **Priority score** | 9 |

---

### T3-14 — Wikipedia WP1-0.8 Top Articles (with Images)

| Field | Value |
|-------|-------|
| **Item name** | Wikipedia WP1-0.8 — Highest-Quality 1M Articles with All Images |
| **Category** | Education |
| **Tier** | T3 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/wikipedia/wikipedia_en_wp1-0.8_maxi_2026-07.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~7.9 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. The ~1M highest-rated Wikipedia articles, fully illustrated. Better quality-per-byte than the nopic dump. Good complement to or substitute for the full maxi if space is limited. |
| **Offline capable** | YES |
| **Priority score** | 8 |

---

## TIER 4 — NICE TO HAVE: Culture, History, Extras (~120GB)
*Long-term morale, education, and cultural continuity.*

---

### T4-01 — Gutenberg General Works (LCC-A)

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — General Works & Encyclopedias (LCC-A) |
| **Category** | Culture |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-a_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~9.1 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. General encyclopedias, almanacs, bibliographies. Broad reference works spanning all subjects — useful for initial orientation on unfamiliar topics before diving into specialized resources. |
| **Offline capable** | YES |
| **Priority score** | 4 |

---

### T4-02 — Gutenberg American History (LCC-E)

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — American History (LCC-E) |
| **Category** | Culture |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-e_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~9.5 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Browse American historical texts: founding documents, war histories, biographies, political records. Historical context for understanding current institutions and avoiding past mistakes. |
| **Offline capable** | YES |
| **Priority score** | 4 |

---

### T4-03 — Gutenberg Local American History (LCC-F)

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Local American History & Geography (LCC-F) |
| **Category** | Culture |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-f_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~9.2 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Regional American histories and geographic records. Useful for understanding local geography, historical land use, water sources, and regional cultural context. |
| **Offline capable** | YES |
| **Priority score** | 3 |

---

### T4-04 — Gutenberg Geography & Travel (LCC-G)

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — Geography & Travel (LCC-G) |
| **Category** | Culture / Maps |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-g_2026-03.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~7.5 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Geography texts, exploration accounts, travel guides. Useful for understanding terrain, regional resources, climate patterns, and navigating unfamiliar territories. |
| **Offline capable** | YES |
| **Priority score** | 3 |

---

### T4-05 — Gutenberg World History (LCC-D)

| Field | Value |
|-------|-------|
| **Item name** | Project Gutenberg — World History (LCC-D) |
| **Category** | Culture |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\gutenberg\` |
| **Source** | `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-d_2025-12.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~37 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. World history texts from ancient to modern. Understanding historical patterns of collapse, recovery, governance, and technology helps avoid repeating mistakes and provides models for rebuilding. |
| **Offline capable** | YES |
| **Priority score** | 4 |

---

### T4-06 — TED Talks (AI, Pandemic Response, Current Events)

| Field | Value |
|-------|-------|
| **Item name** | TED Talks — Science, Health, Technology Video Collections |
| **Category** | Culture / Education |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/ted/ted_mul_ai_2026-04.zim`; `https://download.kiwix.org/zim/ted/ted_mul_coronavirus_2026-04.zim`; `https://download.kiwix.org/zim/ted/ted_mul_current-events_2026-05.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` (3 files, includes videos) |
| **Estimated size** | ~5.4 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Watch TED lectures on AI, pandemic preparedness, technology, and current events. Morale and inspiration matter in long-term survival situations — quality intellectual content maintains mental health and motivation. |
| **Offline capable** | YES |
| **Priority score** | 4 |

---

### T4-07 — Citizendium Encyclopedia

| Field | Value |
|-------|-------|
| **Item name** | Citizendium — Expert-Reviewed Encyclopedia |
| **Category** | Education |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\06_EDUCATION\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/other/citizendium.org_en_all_maxi_2026-01.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~219 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Expert-reviewed encyclopedia with higher reliability than Wikipedia on technical topics. Use to cross-reference critical information, especially for medical and engineering decisions. |
| **Offline capable** | YES |
| **Priority score** | 5 |

---

### T4-08 — ArchWiki (Linux System Administration)

| Field | Value |
|-------|-------|
| **Item name** | ArchWiki — Gold Standard Linux Administration Reference |
| **Category** | Development |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\08_DEVELOPMENT\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/other/archlinux_en_all_maxi_2026-04.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~35 MB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. The definitive Linux administration wiki: networking, server configuration, security hardening, package management, boot troubleshooting. Tiny but comprehensive — essential for managing Linux systems. |
| **Offline capable** | YES |
| **Priority score** | 6 |

---

### T4-09 — Python Documentation (Complete)

| Field | Value |
|-------|-------|
| **Item name** | Python Official Documentation (Complete, All Versions) |
| **Category** | Development |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\08_DEVELOPMENT\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/zimit/docs.python.org_en_all_2026-05.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~2.9 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Complete Python language reference, standard library docs, tutorials. Python is the primary scripting language for automation, data processing, and AI model interaction during recovery. |
| **Offline capable** | YES |
| **Priority score** | 6 |

---

### T4-10 — Wikivoyage (Travel & Regional Knowledge)

| Field | Value |
|-------|-------|
| **Item name** | Wikivoyage — Travel Guides & Regional Knowledge |
| **Category** | Culture / Maps |
| **Tier** | T4 |
| **Destination folder** | `[DRIVE]:\10_CULTURE\kiwix\` |
| **Source** | `https://download.kiwix.org/zim/wikivoyage/wikivoyage_en_all_maxi_2026-07.zim` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zim` |
| **Estimated size** | ~1 GB |
| **Dependencies** | Kiwix Desktop 2.4.0+ (in `08_DEVELOPMENT\Windows_Bootstrap\`) |
| **How to use** | Open in Kiwix Desktop. Regional travel guides covering geography, local resources, climate, infrastructure, and cultural notes for locations worldwide. Useful for scouting and understanding unfamiliar regions during relocation. |
| **Offline capable** | YES |
| **Priority score** | 3 |

---

## DRIVE META-ITEMS

---

### META-01 — Kiwix Desktop Reader

| Field | Value |
|-------|-------|
| **Item name** | Kiwix Desktop Reader (Windows Installer) |
| **Category** | Tools |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\08_DEVELOPMENT\Windows_Bootstrap\` AND `[DRIVE]:\00_START_HERE\` |
| **Source** | `https://mirror.download.kiwix.org/release/kiwix-desktop/kiwix-desktop_windows_x86_64_2.4.0.zip` |
| **Status** | NEEDS_DOWNLOAD |
| **File/format** | `.zip` (installer) |
| **Estimated size** | ~150 MB |
| **Dependencies** | Windows 10 x64 (self-contained installer); or use kiwix-serve for Linux/Mac |
| **How to use** | Extract ZIP, run installer. Opens `.zim` files like a local Wikipedia browser. Required to read ALL `.zim` content on this drive. Install this before anything else on a fresh machine. |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

### META-02 — Drive README (00_START_HERE)

| Field | Value |
|-------|-------|
| **Item name** | Drive README and Index (00_START_HERE) |
| **Category** | Tools |
| **Tier** | Core |
| **Destination folder** | `[DRIVE]:\00_START_HERE\` |
| **Source** | Created locally — see `00_START_HERE\README.md` |
| **Status** | READY_TO_COPY |
| **File/format** | `.md` / `.txt` |
| **Estimated size** | < 1 MB |
| **Dependencies** | Any text editor or Markdown viewer |
| **How to use** | Read this first. It explains what every folder contains, how to start the Hermes AI, and how to find any resource on the drive. |
| **Offline capable** | YES |
| **Priority score** | 10 |

---

## SIZE SUMMARY

| Layer | Items | Manifest Estimate | Item-Level Sum |
|-------|-------|------------------|---------------|
| Core | CORE-01 through CORE-08 + 2 META | ~165 GB | ~165 GB |
| Tier 1 (Survival) | T1-01 through T1-13 | ~115 GB | ~87 GB |
| Tier 2 (Infrastructure) | T2-01 through T2-17 | ~175 GB | ~130 GB |
| Tier 3 (Education) | T3-01 through T3-14 | ~210 GB | ~168 GB |
| Tier 4 (Culture) | T4-01 through T4-10 | ~120 GB | ~82 GB |
| **TOTAL** | **64 items** | **~785 GB** | **~633 GB** |
| **Drive capacity** | | **~800 GB usable** | |
| **Headroom** | | **~15 GB (manifest) / ~167 GB (item-level)** | |

> **Note on size estimates:** The manifest tier totals (~785 GB) use rounded-up figures and include buffer for overhead, duplicate formats, and items not yet fully sized (e.g., Khan Academy channel varies by selection). The item-level CSV sum (~633 GB) reflects the conservative per-item sizes. The actual drive fill will land between these two figures depending on which optional content is included. Either way, this fits comfortably on an 800 GB usable 1TB drive.

---

## DEPENDENCY MAP (Quick Reference)

| Dependency | Version | On Drive | Required By |
|------------|---------|----------|-------------|
| Kiwix Desktop | 2.4.0+ | `08_DEVELOPMENT\Windows_Bootstrap\` + `00_START_HERE\` | All .zim files (36+ items) |
| Docker Desktop | 24+ | `08_DEVELOPMENT\Windows_Bootstrap\` | CORE-01 (Hermes) |
| llama.cpp | v0.2+ | Bundled in Hermes | CORE-02, CORE-03 |
| Node.js | 18+ | `08_DEVELOPMENT\Windows_Bootstrap\` | CORE-08 (PMTiles viewer) |
| QGIS | 3.28+ | `08_DEVELOPMENT\Windows_Bootstrap\` | CORE-05 (LANDFIRE) |
| Kolibri Server | 0.16+ | `08_DEVELOPMENT\Windows_Bootstrap\` | T3-07 (Khan Academy) |
| SumatraPDF | Any | `08_DEVELOPMENT\Windows_Bootstrap\` | T1-05, T2-09 (PDFs) |
| Python | 3.8+ | Bundled with Kolibri; also standalone | T3-08 (Arduino dev), T4-09 |
| pmtiles CLI | Latest | `08_DEVELOPMENT\Windows_Bootstrap\` | T1-10 (map extraction) |

---

*Last updated: 2026-07-30 | Source: MANIFEST_1TB.md + DOWNLOAD_COMMANDS.ps1 + COPY_FROM_GOBAG.ps1*
