# GoBag Faraday Closure Checklist — v1
**Date:** 2026-06-24
**Purpose:** Get `D:\GoBag` to minimum 80% offline executable/actionable readiness before the drive is sealed in a Faraday bag.

## Operating principle
A capability is not “present” until all five are true:
1. **Knowledge/data exists** — PDFs, ZIMs, maps, datasets, docs.
2. **Runtime exists** — app/installer/portable binary/source + dependencies.
3. **Prerequisites exist** — drivers, models, language packs, package caches, firmware, configs, sample files.
4. **Instructions exist** — folder-local `START_HERE.md` with offline install/use steps.
5. **Smoke test exists** — minimal no-internet test proving it works.

## 80% readiness gates

### Gate A — Navigation / inventory
- [ ] `D:\GoBag\_ADMIN\TABLE_OF_CONTENTS.md` exists.
- [ ] `D:\GoBag\_ADMIN\gobag_inventory.csv` refreshed after latest downloads.
- [ ] `D:\GoBag\_ADMIN\OFFLINE_PREREQUISITES_MATRIX.md` updated.
- [ ] `D:\GoBag\_ADMIN\DOWNLOAD_QUEUE.csv` current.
- [ ] `D:\GoBag\_ADMIN\SMOKE_TESTS.md` current.
- [ ] Critical installers/docs have SHA256 entries.

### Gate B — Search / RAG
- [x] AnythingLLM installer captured.
- [ ] AnythingLLM install smoke-tested offline.
- [ ] At least one PDF imported and cited answer verified.
- [ ] RAG import instructions: what to import/exclude.
- [ ] Embedding/model choice documented.

### Gate C — OCR / digitization
- [x] Tesseract Windows installer captured.
- [ ] Ghostscript captured.
- [ ] OCRmyPDF path captured (Python wheels or documented WSL/Linux route).
- [ ] Tesseract language packs captured.
- [ ] Android/mobile scanning app captured or documented.
- [ ] Scan→OCR→search smoke test documented.

### Gate D — Education / Kolibri
- [x] Kolibri runtime bundle captured: Windows, Android, Python wheel, Debian.
- [ ] Selected content channels downloaded/exported.
- [ ] Channel manifest saved.
- [ ] Offline install/import smoke test documented.

### Gate E — Maps / GIS
- [x] OSM PBF + QGIS present per inventory.
- [ ] QGIS project files for likely use cases.
- [ ] KMZ/KML/MBTiles overlays inventory.
- [ ] Topo/elevation/water/mines/repeaters/local layers captured.
- [ ] Open map with no internet smoke test.

### Gate F — Communications
- [x] CHIRP/basic frequency docs present per inventory.
- [ ] USB/radio drivers captured.
- [ ] SDR++ / SDR# / rtl_433 / DSD+ / Unitrunker/digital decode captured.
- [ ] Meshtastic firmware/apps/docs captured.
- [ ] Reticulum/LXMF/NomadNet captured.
- [ ] Sample config files and smoke tests.

### Gate G — Offline AI runtime
- [x] Ollama/GGUF models present per inventory.
- [ ] Clean-machine model import steps documented.
- [ ] Model checksum manifest.
- [ ] Medical/specialist model decision: capture or defer.
- [ ] Local prompt library / workflows.

### Gate H — Software build/dependency caches
- [x] Python/Git/VS Code present per inventory.
- [ ] Python wheelhouse for selected tools.
- [ ] Node/npm package cache for selected tools.
- [ ] Portable Git/7zip/Python fallback verified.
- [ ] README for local package install without internet.

### Gate I — Repair/build/manufacturing
- [ ] FreeCAD / KiCad / slicers / printer firmware captured.
- [ ] Electronics repair references + datasheets captured.
- [ ] Solar/battery/inverter calculators + datasheets captured.
- [ ] Smoke tests: open CAD, slice model, calculate solar load.

### Gate J — Human systems / society restart
- [ ] Governance/legal templates captured.
- [ ] Mental health / trauma / mediation captured.
- [ ] Public health/sanitation/education administration captured.
- [ ] Folder-local guides and RAG ingestion priority.

## Immediate closure priority
1. Build TOC + smoke-test docs.
2. Finish OCR stack.
3. Select and download Kolibri channels.
4. Capture SDR/mesh/prereq drivers.
5. Capture map overlays/project files.
6. Capture package caches and install docs.
7. Fill society-layer docs.
8. Refresh inventory/hash manifest.
9. Run as many smoke tests as possible.
10. Seal in Faraday bag.

## Map/video prioritization update � Aaron 2026-06-24
- Maps are higher priority than bulk video.
- Map capability requires: viewer + data + overlays + offline smoke test.
- Granular map readiness should include: topo, elevation, water, mines, roads/trails, repeaters/comms, local Arizona/regional overlays, KMZ/KML/MBTiles/QGIS projects.
- Video libraries are lower priority unless they are rare, instructional, compressed, and indexed with transcripts/metadata.
