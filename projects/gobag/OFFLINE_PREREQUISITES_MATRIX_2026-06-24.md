# GoBag Offline Prerequisites / Connective Tissue Matrix — v1
**Date:** 2026-06-24
**Purpose:** For every major capability, verify the drive contains not only knowledge but the software, data, drivers, docs, models, and install steps required to execute fully offline.

## Status legend
- ? Present in current inventory / guide
- ?? Partially present, needs validation or missing pieces
- ? Gap / not confirmed

| Capability | Content/Data | Runtime/Software | Drivers/Models | Offline docs | Smoke test | Current status | Gap / next action |
|---|---|---|---|---|---|---|---|
| Search Wikipedia/StackOverflow/Gutenberg | ZIM archives | Kiwix desktop | none | Kiwix quick-start in Master Guide | Open Wikipedia ZIM and search “water purification” | ? | Add Kiwix installer checksum + portable launch notes. |
| Search entire GoBag with AI | All PDFs/ZIM/docs | AnythingLLM or equivalent | embedding model + local LLM | import recipe | Ask: “find field decon protocols” and cite files | ? | Download AnythingLLM, choose embedding model, write import workflow. |
| OCR scanned manuals/photos | scanned PDFs/images | Tesseract + OCRmyPDF + mobile scanner | Tesseract language packs | phone?drive workflow | Scan 2 pages, OCR, search text | ? | Build OCR folder and script. |
| Offline AI Q&A | GGUF models, Ollama folder | Ollama/Chatbox | Qwen/Llama/Mistral/Phi GGUF | START HERE guide | Ask local model a survival question | ?? | Verify model import works on clean Windows laptop from drive only. |
| Medical field care | Medical PDFs | PDF reader + RAG | optional medical LLM | triage quick refs | Find tourniquet / airway / decon protocol | ?? | Ensure Emergency War Surgery, SF Medical, WHO PFA, CBRN are present and indexed. |
| K-12 / restart education | Khan/CK-12/Kolibri channels | Kolibri server/app | channel metadata/content | teacher/admin guides | Start Kolibri offline, open algebra lesson | ? | Highest priority acquisition. |
| Offline maps/GIS | OSM PBF, AZ maps | QGIS | optional plugins | QGIS guide | Open AZ map and identify water/roads/mines | ?? | Add QGIS project files, MBTiles/KMZ overlays, topo/water/repeater layers. |
| “Google Earth equivalent” | KMZ/KML/MBTiles/DEM/topo | QGIS / Marble / Organic Maps | basemaps, elevation, overlays | offline map guide | Load KMZ with claims/water/routes | ?? | Do not count software as capability unless overlays/data are present. Build map pack inventory. |
| Radio programming | frequency lists | CHIRP | radio USB drivers | CHIRP guide | Program Baofeng profile from CSV | ?? | Need USB drivers, radio-specific image files, repeaters, APRS plan. |
| SDR monitoring | frequency docs | SDR++, SDR#, rtl_433, DSD+, Unitrunker | RTL-SDR drivers/Zadig | decode guides | Decode NOAA/APRS/DMR sample | ??/? | Existing comms basic; digital decode toolchain not confirmed. Add. |
| Mesh communications | docs | Meshtastic app/firmware, Reticulum, NomadNet | LoRa board firmware, USB drivers | setup guides | Send message node-to-node offline | ? | Add firmware binaries, Android APKs, desktop clients, configs. |
| Food production | seed/farming docs | PDF/RAG | seed databases optional | crop calendars | Find seed-saving protocol for tomato/bean/corn | ?? | Add Seed to Seed, FAO seed systems, local climate crop plans. |
| Water treatment | WHO/FAO/EPA docs | PDF/RAG/calculators | test-strip references | field guide | Build slow sand filter bill of materials | ?? | Add calculators and printable test/treatment decision trees. |
| Power/energy | solar/wind/battery docs | calculators, spreadsheet app | inverter/BMS datasheets | repair guides | Size a 1kWh/day solar setup offline | ?? | Add LibreOffice portable, calculators, datasheets, wiring diagrams. |
| Electronics repair | iFixit, manuals | PDF/RAG, KiCad optional | component datasheets | soldering/diagnostic docs | Diagnose buck converter failure | ?? | Add Art of Electronics, practical repair guides, datasheet library subset. |
| 3D printing/manufacturing | STL/docs | PrusaSlicer/Cura/FreeCAD | printer firmware | material settings | Slice calibration cube offline | ? | Add slicers, FreeCAD, common firmware/docs, material tables. |
| Software development | StackOverflow, Python/Git/VS Code | Python, Git, VS Code | package caches | docs | Create venv/install local wheel offline | ?? | Need curated pip/npm/apt package mirrors for selected workflows. |
| Flipper/security tools | Flipper firmware zip | qFlipper? CLI? | firmware/assets | docs | Update Flipper from drive | ?? | Verify qFlipper installer and firmware/assets exist together. |
| Legal/governance | public-domain law/civic docs | PDF/RAG | none | templates | Draft town meeting rules/officer roles | ? | Add Black's Law, Robert's Rules, co-op/municipal templates. |
| Mental health/community trauma | WHO PFA etc. | PDF/RAG | none | quick guides | Find PFA steps for child after disaster | ?/?? | Add WHO PFA, Skills for Psychological Recovery, grief/addiction guides. |

## Non-negotiable rule
A capability is **not present** just because one of these exists:
- software without data,
- data without viewer/runtime,
- source code without build tools/dependencies,
- PDFs without inventory/search/index,
- AI model without an import/run recipe.

Every major capability needs a folder-local `START_HERE.md` with:
1. What this capability does
2. What hardware is required
3. Exact offline install steps
4. Data files included
5. Test procedure
6. Known limitations
