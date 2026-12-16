# GoBag / Survival Library Download Project — Memory Marker
**Date captured:** 2026-06-24
**Primary remote location:** Empiricus / Nietzsche-i9 `D:\GoBag\`
**Admin project folder:** `D:\GoBag\_ADMIN\inventory-2026-06-24\`
**Local planning folder:** `projects/gobag\`
**Empiricus host:** `aaron@100.65.240.87`

## Core files created locally and mirrored remotely
Remote folder: `D:\GoBag\_ADMIN\inventory-2026-06-24\`

Files:
- `GOBAG_ACQUISITION_RANKING_2026-06-24.md`
- `OFFLINE_PREREQUISITES_MATRIX_2026-06-24.md`
- `INVENTORY_TOC_PROTOCOL_2026-06-24.md`
- `DOWNLOAD_QUEUE_2026-06-24.csv`
- `top-level-sizes.tsv`
- `guide-matches.tsv`

## Baseline
- GoBag Master Guide: `D:\GoBag\!!! MASTER GUIDE !!!.md`
- Existing inventory: `D:\GoBag\_ADMIN\gobag_inventory.csv`
- Empiricus reported free space around `1.079 TB` on 2026-06-24.
- Existing library strong on survival, maps, comms, technical trades, Kiwix/ZIM, offline AI runtime.
- Main gap: operational connective tissue — prerequisites, runtimes, data files, drivers, smoke tests, searchable inventory.

## Strategy locked
Do not blindly download. Use score:
`Score = (Need × 0.35) + (Value × 0.30) + (Rarity/Risk × 0.20) + (Offline Executability × 0.10) + (Size Efficiency × 0.05)`

Enablement layer first:
1. AnythingLLM/local RAG.
2. OCR pipeline.
3. Kolibri runtime + selective channels.
4. TOC/inventory/search pipeline.
5. Smoke tests.
Then selective additions: medical/CBRN, seed saving/food systems, SDR digital decode, map overlays, governance/mental health society layer.

## Completed downloads on 2026-06-24
### AnythingLLM
Path: `D:\GoBag\09_SOFTWARE\RAG\AnythingLLM\AnythingLLMDesktop.exe`
- Size: `377,062,032 bytes`
- SHA256: `2EF018C910A8725D3D8568D9B936A61D7BB172E124F8B09E1718DDD9BE32B525`
- Optional GPU support archive URLs from AnythingLLM docs returned 404; logged as failures, not blocking.

### Tesseract OCR
Path: `D:\GoBag\09_SOFTWARE\OCR\Tesseract\tesseract-ocr-w64-setup-5.5.0.20241111.exe`
- Size: `21,381,872 bytes`
- SHA256: `F3FC4236425B690C8BE756F35793F77394EE004BE0A6460A440C754D892F68BC`

### Kolibri runtime bundle
Path: `D:\GoBag\12_EDUCATION\Kolibri\Installers\`
- Windows setup: `149,086,224 bytes`, SHA256 `BA8C44DD8E5DB8F8F1D6EE3273ADB2F4C02659DD982D379574C15A060054C1E2`
- Android APK: `215,179,951 bytes`, SHA256 `E579BC04B1B90AC0D06B67C7A18C0438E5279D117CA32E9FBF5982A0A19A35A3`
- Python wheel: `103,731,182 bytes`, SHA256 `80FE17A9E8E5173008D692B4052F5CD53CD4EBA8AB4710C4F20333AD5857FD29`
- Debian package: `98,608,742 bytes`, SHA256 `3D145C5D55F1B0CFA9CBA85146A435959F96323E7B1742DE8220FBF8375BA185`

## Next actions
1. Build `TABLE_OF_CONTENTS.md` from current inventory.
2. Add OCRmyPDF/Ghostscript/Tesseract language packs/Android OCR workflow.
3. Select Kolibri channels carefully: math, science, health, engineering, literacy first.
4. Build smoke tests:
   - install Kolibri offline;
   - OCR a scanned PDF;
   - import a PDF into AnythingLLM and ask for cited answer;
   - confirm QGIS opens map layers without internet.
5. Update GoBag Master Guide and inventory after each download batch.
