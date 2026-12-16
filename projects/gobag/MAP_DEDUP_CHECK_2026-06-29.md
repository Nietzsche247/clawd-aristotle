# Map / Bootstrap Duplicate Check — 2026-06-29

## Scope scanned
- `D:\GoBag\08_MAPS`
- `D:\GoBag\09_SOFTWARE\Windows_Offline_Bootstrap`
- `D:\GoBag\09_SOFTWARE\OCR`
- `D:\GoBag\12_EDUCATION\Kolibri`

## Result
The new map viewer batch did **not** create meaningful duplicates.

The only repeated filename group from the new structure is `START_HERE.md`, which is intentional because each capability folder should have its own local start guide.

## Real duplicate/suspicious findings
Existing FEMA flood overlays have exact duplicate hashes:

- `Floodplains_-_Base_Flood_Elevation (1).kml` duplicates `Floodplains_-_Base_Flood_Elevation.kml` — 4.06 MB each.
- `Land Subsidence (1).kml` duplicates `Land Subsidence.kml` — 0.01 MB each.
- `SOIL & FLOOD v12 - PORTIONS OF PIMA, PINAL, SANTA CRUZ, COCHISE (1).kmz` duplicates same filename without `(1)` — 31.32 MB each.
- `FEMA zone X shaded (1).kmz` duplicates `FEMA zone X shaded.kmz` — 1.51 MB each.
- `RFCD_Facility_Impact_Permit_Areas (1).kml` duplicates same filename without `(1)` — 20.47 MB each.

Suspicious tiny OSM files:
- `D:\GoBag\08_MAPS\midwest-latest.osm.pbf` and `D:\GoBag\08_MAPS\northeast-latest.osm.pbf` are both ~0.01 MB and identical by hash. These are almost certainly not real OSM extracts and should be treated as failed placeholders until verified/replaced.

## Policy
Do not delete automatically. Mark duplicates and placeholders in canonical inventory / dedupe report. Deletion can happen later after Aaron approves cleanup.

## Recommended next action
- Add `DEDUPLICATION_REPORT.md` to canonical audit.
- Add `duplicate_status` / `validity_status` fields in future inventory updates.
- For new downloads, check existing filename/hash before writing when practical.
