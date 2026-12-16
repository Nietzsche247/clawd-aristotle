# GoBag Acquisition Ranking — v1
**Date:** 2026-06-24
**Owner:** Aristotle
**Target drive:** `D:\GoBag` on Empiricus / Nietzsche-i9

## Executive rule
Do **not** download by excitement. Download by score:

`Score = (Need × 0.35) + (Value × 0.30) + (Rarity/Risk × 0.20) + (Offline Executability × 0.10) + (Size Efficiency × 0.05)`

Scale each 1–5. Anything below 3.8 waits unless it is tiny (<250MB) and fills a known prerequisite gap.

## Current baseline
From `D:\GoBag\!!! MASTER GUIDE !!!.md` and `_ADMIN\gobag_inventory.csv`:
- Total capacity: ~1.863TB
- Current guide used estimate: ~324GB
- Gross free headroom: ~1.5TB
- Strong coverage: Kiwix/ZIM, Wikipedia, StackOverflow, Gutenberg, iFixit, OSM maps, QGIS, Ollama, several GGUF LLMs, Python/Git/VS Code, basic radio/CHIRP, survival/trades/agriculture PDFs, drone/conflict gap docs from June 2026.
- Weakness is not raw documents. Weakness is: **offline execution chains**, searchable inventory, and society-layer continuity.

## Tier 0 — Do before downloading more
| Rank | Item | Why | Size | Action |
|---:|---|---|---:|---|
| 0.1 | Inventory refresh + TOC | AnythingLLM/RAG is useless without clean source map | tiny | Generate `_ADMIN\gobag_inventory_2026-06-24.csv`, `TABLE_OF_CONTENTS.md` |
| 0.2 | Offline prerequisite matrix | Ensures tools are runnable without internet | tiny | Create `_ADMIN\OFFLINE_PREREQUISITES_MATRIX.md` |
| 0.3 | Installer smoke-test checklist | Confirms Kiwix/Ollama/QGIS/Python/CHIRP work from the drive | tiny | Create `_ADMIN\SMOKE_TESTS.md` |
| 0.4 | Hash manifest | Detect corruption / duplicate drift | tiny | Create `_ADMIN\sha256_manifest.txt` incrementally |

## Tier 1 — Highest priority additions
| Rank | Addition | Need | Value | Rarity | Offline exec | Size eff. | Score | Est. size | Destination | Notes |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 1 | Kolibri + selected Khan/CK-12 channels | 5 | 5 | 4 | 5 | 3 | 4.75 | 100–400GB configurable | `12_EDUCATION\Kolibri\` | Full K-12 education system. Highest society-restart ROI. Download selectively first: math/science/health/engineering. |
| 2 | AnythingLLM / local RAG stack + docs | 5 | 5 | 3 | 5 | 5 | 4.60 | <5GB plus models | `09_SOFTWARE\RAG\AnythingLLM\` | Makes the whole drive usable. Must include installer, docs, embedding model, import recipe. |
| 3 | Offline OCR pipeline | 5 | 5 | 3 | 5 | 5 | 4.60 | <5GB | `09_SOFTWARE\OCR\` + `10_MOBILE\OCR\` | Tesseract, OCRmyPDF, language packs, Android scanner workflow. Turns field manuals/photos into searchable docs. |
| 4 | Medical field/surgery bundle | 5 | 5 | 4 | 4 | 5 | 4.55 | <10GB | `03_SURVIVAL_MILITARY\Medical_Field_Surgery\` | Emergency War Surgery, SF Medical Handbook, PFA, triage cards, ketamine PFC guide, mass casualty templates. |
| 5 | Seed saving + food systems | 5 | 5 | 3 | 5 | 5 | 4.50 | <5GB | `04_SELF_SUSTAINING\Seed_Saving_Food_Systems\` | Seed to Seed, FAO seed systems, irrigation, soil remediation, crop calendars. Direct civilization continuity. |
| 6 | Biodefense / CBRN medical doctrine | 5 | 5 | 4 | 4 | 4 | 4.50 | <10GB | `03_SURVIVAL_MILITARY\CBRN_Biodefense\` | USAMRIID Blue Book, WHO bio weapons response, ATP 4-02.83 decon, AFRRI radiation casualty guide. |
| 7 | SDR digital decode toolchain | 4 | 5 | 3 | 5 | 5 | 4.35 | <5GB | `06_COMMUNICATIONS\SDR_Digital_Decode\` | DSD+, SDR++, Unitrunker, rtl_433, dump1090, AIS/APRS tools, docs. Critical because hearing signal ? decoding it. |
| 8 | Offline maps connective pack | 4 | 5 | 3 | 5 | 3 | 4.20 | 20–300GB | `08_MAPS\Operational_Packs\` | QGIS projects, MBTiles/KMZ overlays, topo, water, mines, roads, repeaters. Avoid Google Earth unless data included. |
| 9 | Governance/legal/civic restart library | 4 | 5 | 4 | 5 | 5 | 4.20 | <10GB | `12_EDUCATION\Civic_Governance_Law\` | Black's Law, Robert's Rules, municipal templates, dispute resolution, basic accounting/co-ops. Human systems gap. |
| 10 | Mental health / trauma / conflict mediation | 5 | 4 | 3 | 5 | 5 | 4.20 | <5GB | `12_EDUCATION\Mental_Health_Trauma\` | WHO PFA, Skills for Psychological Recovery, community trauma, grief, addiction, child support. |

## Tier 2 — Important after Tier 1 is clean
| Rank | Addition | Score | Est. size | Destination | Notes |
|---:|---|---:|---:|---|---|
| 11 | Art of Electronics + practical electronics repair | 4.10 | <5GB | `05_TECHNICAL_TRADES\Electronics_Repair\` | High leverage if tools/components exist. Pair with KiCad, datasheets, soldering guides. |
| 12 | Offline CAD/CAM/3D printing stack | 4.05 | 10–50GB | `09_SOFTWARE\CAD_CAM_3D_Printing\` | FreeCAD, PrusaSlicer, Cura, Marlin, Klipper docs, filament/material guides. |
| 13 | Energy independence engineering | 4.05 | <20GB | `04_SELF_SUSTAINING\Power_Energy\` | Solar/wind/microhydro/battery/BMS/inverter repair. Must include calculators and datasheets. |
| 14 | Water testing/treatment engineering | 4.00 | <10GB | `04_SELF_SUSTAINING\Water_Systems\` | WHO, EPA, slow sand filters, well repair, water testing chemistry. |
| 15 | Local-first software dev package mirrors | 3.95 | 50–300GB | `09_SOFTWARE\Package_Mirrors\` | Python wheels, npm cache, apt repo subsets. Only for selected stacks, not internet-scale mirroring. |
| 16 | Meditron or medical model | 3.85 | 40–140GB | `01_AI_RUNTIME\Medical_AI\` | Useful, but only after RAG/OCR and medical docs are installed. Models age; docs remain primary. |
| 17 | Anna's Archive rare-book harvest | 3.80 variable | variable | `11_REFERENCE_BOOKS\Rare_Books\` | Use only for rare/high-score titles. Known timeout problem. Prefer IA/official/public mirrors first. |

## Tier 3 — Defer unless tiny or specifically needed
- Large video libraries: low searchability-per-GB unless instructional and irreplaceable.
- More general LLMs: redundant until RAG works.
- Massive unsorted Anna's Archive pulls: timeout-prone, duplicates likely, weak TOC.
- Offensive/conflict material beyond defensive resilience and medical/civil protection: do not prioritize for this pass.

## Anna's Archive handling
Aaron reported timeouts. Operating rule:
1. Prefer official source, Internet Archive, Kiwix/ZIM, GitHub release, or publisher PDF first.
2. For Anna's Archive: queue single titles only, not bulk scraping.
3. Use resume-capable downloader with retries/backoff and checksum logging.
4. Capture metadata before download: title, author, edition, source URL, expected size, destination, why it was worth the slot.
5. Failed downloads go to `_ADMIN\Download_Logs\anna_failed_YYYYMMDD.csv` for later retry, not repeated blindly.

## Next download batch recommendation
Do **not** start with rare books. Start with the enablement layer:
1. AnythingLLM / local RAG stack
2. OCR pipeline
3. Kolibri core + small selected channels
4. Medical/CBRN docs if not already downloaded by Part 1/2 scripts
5. Seed saving / food systems
6. SDR digital decode toolchain
7. Maps operational overlays

This order turns existing 324GB into a usable field system before adding another 500GB.
