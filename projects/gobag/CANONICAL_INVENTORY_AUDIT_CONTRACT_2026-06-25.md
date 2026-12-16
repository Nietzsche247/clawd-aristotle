# GoBag Canonical Inventory Audit Contract
**Date:** 2026-06-25
**Owner:** Thales, dispatched by Aristotle
**Remote root:** `D:\GoBag\` on Empiricus / Nietzsche-i9

## Problem
Inventory drift. Multiple partial lists exist. Aaron keeps asking for inventory/TOC updates, then later another list appears missing files already on the drive. This is unacceptable for a Faraday-sealed survival repository.

## Mission
Build one canonical truth layer for humans and future offline AI/RAG:
- what exists;
- where it is;
- what capability it supports;
- what is missing;
- what dependencies/runtimes/data/drivers/docs are required;
- how to use the inventory offline.

## Required output folder
`D:\GoBag\_ADMIN\canonical-audit-YYYY-MM-DD\`

## Required deliverables
1. `CANONICAL_INVENTORY.csv`
2. `CANONICAL_INVENTORY.jsonl`
3. `TABLE_OF_CONTENTS.md`
4. `CAPABILITY_MATRIX.md`
5. `LISTS_MERGED_REPORT.md`
6. `GAPS_AND_DOWNLOAD_QUEUE.csv`
7. `AI_USE_GUIDE.md`

## Rules
- Scan actual `D:\GoBag` recursively.
- Merge existing admin files and map inventory.
- Preserve files. No deletes, no moves.
- Handle spaces/weird filenames/unicode.
- Do not hash huge files by default; use `hash_status`.
- Make outputs useful for humans and AI.

## Key known files
- `D:\GoBag\_ADMIN\gobag_inventory.csv` — broad but incomplete.
- `D:\GoBag\_ADMIN\inventory-2026-06-24\MAP_INVENTORY_2026-06-25.csv`
- `D:\GoBag\_ADMIN\inventory-2026-06-24\MAP_GAP_ASSESSMENT_2026-06-25.md`
- `D:\GoBag\_ADMIN\inventory-2026-06-24\FARADAY_CLOSURE_CHECKLIST_2026-06-24.md`
- `D:\GoBag\_ADMIN\inventory-2026-06-24\OFFLINE_PREREQUISITES_MATRIX_2026-06-24.md`
- `D:\GoBag\_ADMIN\inventory-2026-06-24\GOBAG_ACQUISITION_RANKING_2026-06-24.md`
- `D:\GoBag\_ADMIN\inventory-2026-06-24\DOWNLOAD_QUEUE_2026-06-24.csv`

## Aaron's strategic correction
GB target is an afterthought. The mission is survival utility, power, unique value, executable/actionable offline capability, and inventory truth. Filling space only matters after the repository is useful.
