# AZ Claim Sniper GoBag Manifest — 2026-06-29

## Source
Plato / NIETZSCHE2025:
`C:\North_Star_Projects\AZ_Claim_Sniper\`

## Why it matters
Aaron remembered correctly: Claim Sniper already contains sifted BLM/mining-claim data and field exports. This should be mirrored into the GoBag before re-downloading/re-scraping public mining claim layers.

## Key source folders found
- `data\blm_gis` — county-level active/closed BLM claim GeoJSON files.
- `data\claims.db` — SQLite claim database.
- `data\blm_active_az.csv` — statewide active Arizona claims CSV (~27.6 MB).
- `data\blm_closed_az.csv` — statewide closed Arizona claims CSV (~27.6 MB).
- `data\nure_reanalyzed.csv` — NURE reanalysis (~23.9 MB).
- `exports\kmz` — field KMZs.
- `exports\gpx` — GPX field files.
- `exports\shapefiles` — shapefile exports.
- `exports\zips` — complete field/filing kits.
- `docs` — architecture, feature guide, file map, project summary.

## Largest/highest-value data observed
- Mohave closed claims GeoJSON — ~68.29 MB
- Coconino closed claims GeoJSON — ~59.48 MB
- Maricopa closed claims GeoJSON — ~46.00 MB
- Yavapai closed claims GeoJSON — ~45.92 MB
- La Paz closed claims GeoJSON — ~34.27 MB
- Pinal closed claims GeoJSON — ~31.14 MB
- `blm_active_az.csv` — ~27.6 MB
- `blm_closed_az.csv` — ~27.6 MB
- `nure_reanalyzed.csv` — ~23.92 MB
- `claims.db` — ~6.32 MB

## Notable export kits
- `BAKER_MINING_KIT_20260428`
- `THERESA_FINAL_NW315`
- `THERESA_NE45_KIT`
- multiple AZ claim/field KMZ/GPX/shapefile/PDF filing kits

## GoBag destination recommendation
Mirror to:
`D:\GoBag\08_MAPS\Operational_Packs\Mining_Geology\AZ_Claim_Sniper_Plato_Mirror\`

Include:
- data
- exports
- docs
- README.md
- requirements.txt
- SESSION_HANDOFF.md
- PROJECT_MAP.md

## Rule
Do not count PAD-US/BLM portal re-downloads as primary until this known-good Claim Sniper package is mirrored, indexed, and smoke-tested in QGIS/QField.
