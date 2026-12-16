# GoBag Self-Contained Failure Audit — Steel Man Reconstruction
**Date:** 2026-06-25
**Owner:** Aristotle, after Steel Man run failed to emit full report
**Purpose:** Identify where GoBag fails when offline, especially if Hermes is unpacked and asked to set up software on Windows with no internet.

## Executive conclusion
The repository now has a canonical inventory, but the GoBag is not yet self-contained. It has large amounts of valuable data, but many capabilities still fail at the execution boundary: missing installers, drivers, runtimes, package caches, channel content, map layers, setup scripts, smoke tests, or offline activation/account requirements.

The highest-risk pattern is: **data exists, but capability does not.**

---

## 1. Top 20 failure modes

| Rank | Failure mode | Severity | Likelihood | Why it matters | Mitigation |
|---:|---|---:|---:|---|---|
| 1 | No offline smoke tests | Critical | High | We do not know what actually runs with internet disabled | Create `SMOKE_TESTS.md`; test each core stack offline |
| 2 | Maps exist but are not field-ready | Critical | High | OSM PBFs are not enough for granular navigation | Add QGIS projects, MBTiles/GeoPackages, topo/elevation/water/public land/mining/comms layers |
| 3 | QGIS/GIS dependency gaps | High | Medium | QGIS may install but fail plugins/GDAL/projections/offline layers | Capture QGIS installer, GDAL tools, plugin cache, project files, sample open tests |
| 4 | Kolibri runtime without content channels | Critical | High | Installer alone provides no education system | Download/export selected channels and manifests |
| 5 | AnythingLLM without import/embedding plan | High | High | RAG app exists but may not index the drive usefully | Capture embedding model, import recipe, exclusions, sample workspace |
| 6 | OCR stack incomplete | High | High | Tesseract installer alone does not batch OCR scanned books | Add Ghostscript, OCRmyPDF/wheels, language packs, batch scripts |
| 7 | Python tools without wheelhouse | High | High | Scripts fail on `pip install` with no internet | Build wheelhouse for OCR/GIS/RAG/util scripts |
| 8 | Node tools without npm cache | Medium | High | JS tools fail on `npm install` | Capture npm package tarballs/cache for selected tools |
| 9 | Missing Windows runtimes | High | Medium | Apps fail due to VC++/.NET/Java runtimes | Capture VC++ redistributables, .NET offline installers, Java JDK/JRE |
| 10 | USB/radio drivers missing | High | High | SDR/radio/Flipper/GPS devices not recognized | Capture Zadig, CHIRP deps, serial drivers, RTL-SDR drivers, qFlipper |
| 11 | SDR docs without decoders | High | High | You can see signals but not decode them | Add SDR++, DSD+, Unitrunker, rtl_433, dump1090, AIS/APRS tools/configs |
| 12 | Mesh comms missing firmware/apps | High | Medium | Meshtastic/Reticulum unusable without clients and firmware | Add APKs, firmware binaries, desktop clients, setup docs |
| 13 | AI models without import/run docs | Medium | High | GGUF files become inert blobs | Add Ollama Modelfiles, llama.cpp, import scripts, prompt library |
| 14 | GPU/CUDA mismatch | Medium | High | AI/RAG may fail or be CPU-only | Capture NVIDIA drivers/CUDA runtimes matched to likely machines; document CPU fallback |
| 15 | Paywall/login traps | High | Medium | Tools/data may require account activation when offline | Prefer offline installers; record accounts/license state; avoid cloud-only tools |
| 16 | Video is not searchable | Medium | High | Huge GB with low retrieval value | Require transcripts/metadata or deprioritize |
| 17 | Package archives without install order | Medium | High | Hermes cannot infer setup sequence reliably | Add `START_HERE.md` per capability and `INSTALL_ORDER.md` |
| 18 | No clean-machine bootstrap | Critical | High | New Windows laptop cannot become operational | Build `BOOTSTRAP_OFFLINE_WINDOWS.md` and test from scratch |
| 19 | Canonical inventory not updated after downloads | High | High | AI will hallucinate/miss resources | Every batch updates canonical/delta inventory + TOC + capability matrix |
| 20 | No integrity/checksum policy | Medium | Medium | Corruption discovered only when needed | Hash critical installers/docs/models selectively |

---

## 2. Hermes offline Windows setup scenario — likely blockers

If Hermes is unpacked and told: “set this all up from the drive, no internet,” blockers occur in this order:

1. **Where to start?** If `AI_USE_GUIDE.md`, `TABLE_OF_CONTENTS.md`, and capability START_HERE files are not obvious, Hermes wastes time searching.
2. **Windows prerequisites:** installers may require VC++ runtime, .NET, Java, Python, Git, 7zip, admin rights.
3. **Drivers:** SDR/radio/GPS/Flipper devices fail without Zadig/USB serial/qFlipper/radio cable drivers.
4. **RAG setup:** AnythingLLM installer exists, but Hermes needs embedding model choice, workspace template, import exclusions, and local model hookup.
5. **OCR setup:** Tesseract installs, but Hermes lacks Ghostscript/OCRmyPDF/language packs/batch scripts.
6. **Maps setup:** QGIS exists, but Hermes needs project files and offline basemaps/layers, not just PBFs/KMLs.
7. **Kolibri setup:** runtime exists, but no confirmed content channels/import bundle.
8. **Package installs:** Python/Node scripts fail when they try to fetch dependencies.
9. **AI model use:** models exist but may lack import scripts/Modelfiles; GPU support may fail due to driver/CUDA mismatch.
10. **Verification:** without smoke tests, Hermes cannot know whether setup succeeded.

---

## 3. Pay-to-play / account / online traps

Likely traps:
- Kolibri Studio channel selection/export may need online account before sealing.
- Some map data portals require interactive download/session tokens.
- Google Earth Pro and some GIS sources may expect online basemaps/account behavior.
- AnythingLLM optional GPU support URLs already 404; installer may try CDN fetches.
- Hugging Face model downloads can require token/license click-through.
- GitHub repos are not enough if releases/assets/LFS files were not downloaded.
- YouTube/video downloads often fail later without cookies or source availability.
- Commercial CAD/GIS tools may require activation.

Mitigation:
- Prefer official offline installers and public open datasets.
- Save license/readme/source URLs.
- Capture GitHub releases, not just source zips.
- Avoid tools requiring online activation.
- Document whether a resource is fully offline, partially offline, or account-bound.

---

## 4. OS mismatch traps

- Linux-only scripts won’t run on Windows unless WSL/offline Ubuntu is captured.
- WSL itself may require Windows feature enablement and distro import packages.
- `.deb` packages do not help Windows unless Linux path is documented.
- Android APKs need Android device or emulator; not useful on bare Windows.
- GPU tools may require specific NVIDIA driver/CUDA/cuDNN versions.
- Some SDR tools are Windows-only; others Linux-only.
- Python packages with native extensions need matching wheels or build tools.

Mitigation:
- For every tool, mark OS: Windows native / portable / Linux / Android / source-only.
- Capture Windows-first paths because Aaron asked Hermes-on-Windows.
- Capture WSL offline distro only if needed and tested.

---

## 5. Dependency traps

Must capture or verify:
- 7-Zip portable/installer
- VC++ Redistributables all-in-one
- .NET Desktop Runtime / SDK offline installers
- Java JRE/JDK offline installer
- Python installers + embeddable zip + wheelhouse
- Node.js installer + npm cache/tarballs
- Git portable/installer
- Ghostscript
- OCRmyPDF dependencies
- GDAL/PROJ tools
- QGIS plugin cache
- Zadig / WinUSB drivers
- RTL-SDR drivers
- USB serial CH340/CP210x/FTDI drivers
- qFlipper + Flipper firmware/apps
- NVIDIA drivers/CUDA runtimes or CPU fallback docs

---

## 6. Data-without-viewer traps

- OSM PBF without prebuilt QGIS project/tiles is not field-friendly.
- KML/KMZ without offline basemap can show overlays on a blank background.
- ZIM files without Kiwix installer are inert.
- Kolibri installer without channels is empty shell.
- GGUF models without Ollama/llama.cpp import docs are inert.
- PDFs without OCR/search/index can be hard to retrieve under stress.
- SDR manuals without SDR++/DSD+/drivers do not decode signals.
- Drone/CAD files without CAD/slicer/firmware/toolchain are inert.

---

## 7. Viewer-without-data traps

- QGIS without topo/elevation/water/mines/public land/comms layers.
- Organic Maps/OsmAnd without regional map packages.
- AnythingLLM without indexed documents and embedding setup.
- Tesseract without images/PDF workflow and language packs.
- Kolibri without content channels.
- SDR++ without frequency lists/sample configs/decoder chain.
- FreeCAD/KiCad without libraries, examples, datasheets.

---

## 8. Fastest hardening actions before sealing

1. Build `BOOTSTRAP_OFFLINE_WINDOWS.md`.
2. Build one folder-local `START_HERE.md` per major capability.
3. Download/capture Windows runtimes: VC++, .NET, Java, Python, Node, Git, 7zip.
4. Finish OCR stack: Ghostscript, OCRmyPDF route, language packs, scripts.
5. Finish map stack: QGIS projects, MBTiles/GeoPackage/topo/elevation/water/public lands/mines/repeaters, mobile map packages.
6. Finish Kolibri: selected channels and manifest.
7. Finish comms: SDR++, DSD+, Unitrunker, rtl_433, Zadig, Meshtastic, Reticulum.
8. Build Python wheelhouse/npm cache for selected tools.
9. Run no-internet smoke tests.
10. Update canonical inventory after every batch.

---

## 9. Required smoke tests with internet disabled

- Install 7zip/Python/Git/Node from drive.
- Open `TABLE_OF_CONTENTS.md` and locate a specific file through `CANONICAL_INVENTORY.jsonl`.
- Install/open Kiwix and search Wikipedia ZIM.
- Install/open AnythingLLM, import one PDF, ask a cited question.
- OCR a scanned image/PDF and search extracted text.
- Install/open Kolibri, import one channel, open a lesson.
- Open QGIS project with AZ base map + overlays, no internet.
- Open a KML/KMZ on an offline basemap.
- Program/test CHIRP profile or at least open sample config.
- Launch SDR++ and verify RTL-SDR driver path using sample/hardware if available.
- Open/run Ollama or llama.cpp model from drive.
- Open FreeCAD/KiCad/slicer and load sample file.
- Open power calculator/spreadsheet and size a small solar setup.

---

## 10. Inventory/AI guide requirements

Canonical inventory must include:
- full path
- relative path
- file type
- size
- capability served
- OS/runtime required
- data/viewer relationship
- dependency flags
- offline status: verified / assumed / fails / unknown
- smoke test status
- source URL/license if known
- priority score for 1TB future cuts
- “keep for family copy?” boolean/score

AI guide must instruct local AI to:
1. read TOC first;
2. consult capability matrix before answering;
3. cite exact file paths;
4. warn when runtime/data/dependencies are missing;
5. prefer quick guides and START_HERE files under stress;
6. avoid assuming internet access.

## Bottom line
The GoBag is valuable but not yet self-contained. Its most dangerous failure is not lack of data; it is **unverified execution**. The next work should be dependency capture, setup automation, and smoke testing — especially Windows-first Hermes onboarding.
