# GoBag Inventory / TOC Protocol — v1
**Date:** 2026-06-24
**Goal:** Keep the drive navigable by humans and ingestible by AnythingLLM/RAG.

## Required admin files
All under `D:\GoBag\_ADMIN\`:

| File | Purpose |
|---|---|
| `gobag_inventory.csv` | Canonical file-level inventory. Already exists. Refresh after every batch. |
| `TABLE_OF_CONTENTS.md` | Human-readable map of folders/capabilities. |
| `OFFLINE_PREREQUISITES_MATRIX.md` | Capability?software?data?drivers?smoke-test map. |
| `DOWNLOAD_QUEUE.csv` | Ranked pending downloads with score and destination. |
| `DOWNLOAD_LOG.csv` | Completed downloads with URL, hash, size, timestamp, status. |
| `FAILED_DOWNLOADS.csv` | Failed downloads, reason, retry count. |
| `sha256_manifest.txt` | Integrity manifest for critical docs/installers/models. |
| `RAG_IMPORT_NOTES.md` | What to import into AnythingLLM, what to exclude, chunking notes. |

## Metadata columns for inventory
Minimum columns:
`Category, Subcategory, Filename, Extension, Size_MB, Size_GB, Context, Priority, Source_URL, License, Offline_Runtime, Required_Data, Required_Drivers, Smoke_Test, Full_Path, SHA256, Last_Verified`

## AnythingLLM import rules
Import first:
1. PDFs / MD / TXT manuals
2. START_HERE guides
3. TOC and matrix files
4. CSV inventories

Delay or exclude:
- installer binaries (`.exe`, `.msi`, `.deb`)
- model weights (`.gguf`, `.bin`, `.safetensors`)
- compressed repos unless unpacked docs are needed
- huge ZIM files unless separately handled by Kiwix/search bridge

## Folder-local START_HERE requirement
Every major folder needs `START_HERE.md`:
- `01_AI_RUNTIME`
- `02_KNOWLEDGE_ZIM`
- `03_SURVIVAL_MILITARY`
- `04_SELF_SUSTAINING`
- `05_TECHNICAL_TRADES`
- `06_COMMUNICATIONS`
- `08_MAPS`
- `09_SOFTWARE`
- `10_MOBILE`
- `11_KNOWLEDGE_DENSE`
- future `12_EDUCATION`

## Download discipline
Before downloading any new item, fill a row in `DOWNLOAD_QUEUE.csv`:
- Title
- URL
- Destination
- Estimated size
- Need score 1–5
- Value score 1–5
- Rarity score 1–5
- Offline executability score 1–5
- Size efficiency score 1–5
- Total score
- Prerequisites required
- Why this beats alternatives

After download:
- write actual size
- compute SHA256 for critical files
- update inventory
- update TOC
- update relevant START_HERE
- run smoke test if it is software/data-dependent

## Anna's Archive protocol
Because Aaron reported timeouts:
- Do not bulk pull.
- Use per-title retries with exponential backoff.
- Prefer official/IA/GitHub/Kiwix mirrors first.
- Preserve metadata even when download fails.
- Stop after 3 failed attempts and log to `FAILED_DOWNLOADS.csv`.

## First operational batch
1. Generate `TABLE_OF_CONTENTS.md` from current inventory.
2. Copy `OFFLINE_PREREQUISITES_MATRIX.md` to `_ADMIN`.
3. Create `DOWNLOAD_QUEUE.csv` from the ranked Tier 1 list.
4. Download/install only enablement layer first: AnythingLLM, OCR, Kolibri core.
5. Smoke-test enablement layer.
6. Then ingest/index existing docs.
