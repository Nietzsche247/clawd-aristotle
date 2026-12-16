# SESSION_HANDOFF.md
## AZ Claim Sniper -- Session State as of March 24, 2026 (Sessions 3-26)

---

## CURRENT STATUS: ALL SYSTEMS WORKING

### Server: http://localhost:5000
### All 22/22 endpoint tests: PASSING (Session 26 — Fix 0 + 6 tasks complete)
### DB: 1,773 real BLM claims + any PLAN-* test claims (delete via DELETE endpoint or SQL)
### Claims list: returns 1,574 claims (Private land 199 excluded server-side — not stakeable)
### Default view: ~400-500 actionable claims (Private+State+BR+Tribal+unverified hidden; OVERLAP+SURROUNDED hidden)
### Rose Tungsten: land_status=USFS, score=70, mrds_commodities=tungsten,gold,silver,copper,lead,chromium
### Rose Tungsten: aliquot_overlap=OVERLAP, our_aliquots=['SW','SE'] (2 active claims in T8N R12E S13)
### Rose Tungsten district: deposit_count=6, producer_count=5, nearest=0.05mi
### Barking Irons (AZ106329833): aliquot_overlap=CLEAR, our_aliquots=['NENW','NWNW','SENW','SWNW'] -- CONFIRMED
### AJO 244 (AZ105293258): 9 Freeport active claims in T13S R6W S16 -- aliquot analysis via Enrich
### Plato field-check: GET /api/field-check?lat=34.033330&lng=-111.075560 -> USFS open, CLEAR, 5.0s
### Plato KMZ: GET /api/field-check/kmz?lat=...&lng=...&name=... -> 1,287-byte KMZ download
### MLRS active claim check: WORKING (Rose Tungsten: no_active_claims confirmed)
### Locator: Aaron Baker, Michael Baker -- pre-fills all documents (dual signature blocks)
### Land status: 1,758/1,772 populated (14 have no GPS)
### Restricted land (score=0): 392 claims (State=175, Private=199, BR=11, Indian Lands=7)
### Open land: 1,366 claims (BLM=1,242, USFS=124)
### Score distribution: 0=392, 1-19=2, 20-39=1061, 40-59=56, 60-79=262, 80+=0 (max=72)
### Top claims: AJO 244/246/247/423 copper/gold (score=72), Rose Tungsten tungsten (score=70, NURE verified)
### NURE: 7,633 AZ stream sediment samples loaded at startup -- Rose Tungsten W=11.5ppm at 0.46mi (anomaly_score=1.0)
### SAFETY FILTERS (all default ON):
###   "Hide OVERLAP claims" — confirmed aliquot conflict, DO NOT STAKE
###   "Hide ADJACENT (SURROUNDED)" — ADJACENT in HIGH-saturation section (9+ active aliquots, effectively surrounded)
###   ADJACENT badge now saturation-aware: SURROUNDED (red), safe (green), default (amber)
###   Private land: excluded server-side. State/BR/Tribal/unverified: hidden by default, toggleable.
### Section saturation: batch_section_saturation.py populated for all 1,773 claims
###   NONE=890, HIGH=392, LOW=267, MEDIUM=224
###   ADJACENT by saturation: LOW=125 (safe), MEDIUM=70, HIGH=11 (surrounded)
### Fix 0 (CRITICAL): location-context endpoint now returns aliquot_status from DB
###   All 4 panels (table badge, Location Intel, [?] panel, post-enrich) use MapServer as truth
###   ROSE TUNGSTEN aliquot_status=OVERLAP confirmed consistent across all panels
### Best Bets mode: "★ Best Bets Only" toggle — score≥40, known mineral, dedup by section, NURE-sorted
### Field GPS: PATCH /api/claims/<serial>/field-gps — stores actual coordinates after staking
###   get_claim_geometry() checks field_* columns first, falls back to computed positions
###   staking_status: NOT_STAKED → STAKED (auto on GPS entry) → FILED_COUNTY → FILED_BLM → ACTIVE
### Filing deadlines: auto-computed from staking_date (90-day county+BLM, next Sept 1 annual)
### Photo documentation: GPS-tagged photo prompt added to filing instructions (legal proof of staking)
### Claim group warning: 5+ claims with same base name in same township → banner with OVERLAP/ADJACENT/CLEAR counts
### Metals API: LIVE via metals.dev (gold=$4,335, silver=$65, copper=$0.36, platinum=$1,850, palladium=$1,384)
### Kit files per claim: 9 (county_filing [COL+map combined], Notice, Envelope, MCF100a, Site Map, Filing Instructions, KMZ, GPX, Shapefile)
### Kit filenames: self-describing (e.g. AZ102120786_COUNTY_FILING_mail_to_recorder.pdf, _READ_FIRST_filing_instructions.pdf)
### MCF100a Q3 overlap: dynamic (pulls active_claims from DB aliquot_overlap JSON, not hardcoded "NONE")
### GPS coordinates on all docs: labeled "(estimated)" + blank ACTUAL PLACEMENT fields for field completion
### Monument language: flexible (cairns OR PVC posts, both legal ARS 27-202/27-203)
### Discovery statement: "personally discovered" leads, historical records are supporting context only
### Date warning: bold *** warning on all field docs that COL/Notice/MCF100a dates must all match
### Filing instructions: Google Earth field prep checklist + inaccessible-point guidance + serial# note
### county_filing.pdf: COL + site map merged (pypdf PdfWriter.append) — ARS 27-203(A)(1) compliant
### PLSS tie: section centroid cached in DB (section_centroid_lat/lon) + compute_course_and_distance_tie() in blm_mapserver.py
### Audit: 15 checks (added 11-15: GPS-aliquot align, PLSS tie exists, county_filing PDF, legal desc fields, maintenance timeline)
### Waiver forms: generate_waiver_pdf(), generate_assessment_affidavit(), generate_notice_intent_hold() in doc_generator.py
### NURE geochemistry: 7,633 AZ sediment samples downloaded from ScienceBase (data/nure_reanalyzed.csv, 25MB)
### mrds_commodities: 331 claims populated (92 more added Session 21 via batch_mrds_commodities.py w/ retry logic)
### mrdata.usgs.gov: FULLY RESTORED as of March 22, 2026 (WFS + detail pages working)
### MRDS district index: 14,002 AZ deposits (tiled 3x2 WFS, deduplicated -- was broken at 5000-cap)
### district_deposit_count: 1694/1759 GPS claims populated (was 0 for most; fixed GML parse bug)
### Active claims index: 61,455 AZ active claims, 628 townships, builds in ~0.9s at startup
### Fake seed data: REMOVED (9 AMC-* claims deleted, 1,772 real claims remain)
### All emojis/unicode symbols: REMOVED from Python (ASCII-only); frontend uses UTF-8 emoji sparingly for badges
### DELETE endpoint: DELETE /api/claims/<serial> -- PLAN-* only (real BLM claims blocked for safety)

---

### Session 26 -- UX Transformation: Fix 0 (CRITICAL OVERLAP BUG) + Actionable Claim Filters + Field Return Flow (COMPLETE)

**Fix 0 (CRITICAL): CLEAR vs OVERLAP Contradiction Eliminated**

**Bug**: AJO 439 (and 185 other high-score claims) showed "CLEAR" in Location Intel but "OVERLAP" in
Location Context — two different panels on the same screen contradicting each other. Root cause: the
CSV-based active claims index (which misses many claims) drove the Location Intel display, while
the MapServer aliquot_overlap JSON drove the Location Context. AJO 423 (score=70) had 17 active
claims including Freeport-McMoRan's ENTIRE_SECTION claim — the CSV said 0.

**Fix**: `location-context` endpoint now reads `aliquot_overlap` from DB and returns:
```python
"aliquot_status":            db_aliquot_status,    # MapServer authoritative
"aliquot_our_aliquots":      db_aliquot_our_aliquots,
"aliquot_active_count":      db_aliquot_active_count,
"aliquot_operator":          db_aliquot_operator,
```

All 4 frontend panels now use DB aliquot status as the SINGLE SOURCE OF TRUTH:
- **Table badge**: unchanged (already used `c.aliquot_status`)
- **Location Intel** (`renderLocationIntel`): added `<span id="li-active-${serial}">` + updates from
  location-context async callback when local `aoStatus` was null/UNKNOWN
- **[?] expand panel** (`locationContext`): `ctxAoStatus = ctx.aliquot_status || cachedC.aliquot_status`
  (DB value preferred over cached claim value)
- **Post-enrich LOCATION CONTEXT**: `authStatus = msStatus || ctx.aliquot_status` (fresh enrich first,
  then DB fallback — no more CSV-based "No active claims" shown for OVERLAP sections)

**Scope**: 185 claims with score≥40 affected, including top-scorers AJO 423/244/246/247 (score=70),
Rose Tungsten (score=70), AJO 581 (score=68, 24 active aliquots). All now show consistent OVERLAP.

**Task 1: Land Status Filters — Default View Now Shows Only Actionable Claims**

**Private land (199 claims)**: Excluded permanently server-side:
```python
q = "SELECT * FROM claims WHERE (land_status != 'Private' OR land_status IS NULL)"
```
Result: `list_claims()` returns 1,574 claims (1,773 - 199).

**State Trust / BR / Tribal / Unverified**: Hidden by default via client-side JS filter.
4 new checkboxes in the filter row (all OFF by default):
- State Trust (175) — requires AZ State Land Dept mineral lease
- BR/Withdrawn (11) — withdrawn from mineral entry
- Tribal (7) — requires BIA lease + tribal consent
- Unverified/no-county (15) — data quality issues

When shown via toggle: colored process-warning badges added to name cell:
- STATE TRUST (blue-purple), WITHDRAWN (red), TRIBAL (purple), UNVERIFIED (gray)

**Table title**: Updated to show `N actionable claims · M OVERLAP hidden · K State/BR/Tribal hidden`

**Task 2: Section Saturation — ADJACENT Claims Get Context**

**New DB column**: `section_saturation TEXT` (NONE / LOW / MEDIUM / HIGH)

**Logic**: Count unique active aliquots across all active_claims in aliquot_overlap JSON.
- HIGH = 9+ active aliquots (section heavily mined — ADJACENT = surrounded)
- MEDIUM = 4-8 active aliquots
- LOW = 1-3 active aliquots (ADJACENT = genuinely safe)
- NONE = 0 active (CLEAR sections)

**Batch script**: `scripts/batch_section_saturation.py` — populated all 1,773 claims:
NONE=890, HIGH=392, LOW=267, MEDIUM=224.
ADJACENT by saturation: LOW=125 (safe), MEDIUM=70, HIGH=11 (surrounded).

**New safety filter**: "Hide ADJACENT (SURROUNDED)" — ON by default.
Hides the 11 HIGH-saturation ADJACENT claims (e.g., C-series Cochise surrounded by active mining).

**Saturation-aware ADJACENT badges**:
- `⚠ ADJACENT (SURROUNDED)` — red, 9+ active aliquots, heavy warning
- `⚠ ADJACENT (SAFE)` — green, 1-3 active aliquots, proceed with care
- `⚠ ADJACENT` — amber, 4-8 active aliquots, standard caution

**Wired into aliquot-check endpoint**: fresh aliquot-check calls now auto-compute and cache saturation.

**Task 3: Best Bets Mode — "Where Do I Go This Weekend?"**

**New UI element**: "★ Best Bets Only" toggle button (below filter row).
When ON (button turns gold): applies smart filters + dedup to show 20-50 distinct locations.

**Filters applied in order**:
1. Score ≥ 40 AND mineral != unknown/blank
2. Proximity dedup: keep highest-scored claim per township+range+section; annotate others as
   "+N more in section" tag on the representative claim
3. Sort: NURE anomaly_score ≥ 0.7 claims first, then by score DESC

**Claim group detection**: `name.replace(/[\s-]*\d+$/, '').trim()` strips trailing digits; claims
sharing base name + township + range = group. "+N more in section" shown in Best Bets mode.

**Task 4: Field GPS Update — Close the Pen-and-Paper Gap**

**New endpoint**: `PATCH /api/claims/<serial>/field-gps`
- Accepts any subset of 10 GPS coords + staking_date + staking_status
- Auto-sets `staking_status='STAKED'` when GPS coords provided and status not explicitly set
- Returns updated claim object

**New DB columns** (12 total):
```sql
field_discovery_lat REAL, field_discovery_lon REAL,
field_ne_lat REAL, field_ne_lon REAL,
field_se_lat REAL, field_se_lon REAL,
field_sw_lat REAL, field_sw_lon REAL,
field_nw_lat REAL, field_nw_lon REAL,
staking_date TEXT, staking_status TEXT DEFAULT 'NOT_STAKED'
```

**`get_claim_geometry()` updated** (both PLSS-aligned and generic paths): checks `field_*` columns
first, overrides computed waypoints with actual coordinates. If all 4 corners are field GPS,
also rebuilds the polygon. Returns `field_gps_used: True` flag.

**Task 5: Staking Status Tracker + Filing Deadlines**

**Frontend staking panel** in Step 03 detail card (rendered by `renderStakingPanel(c)`):
- Status badge (color-coded: gray=NOT_STAKED, blue=STAKED, amber=FILED_COUNTY, purple=FILED_BLM, green=ACTIVE)
- ACTUAL GPS / estimated GPS indicator tag
- Status dropdown → calls `updateStakingStatus()` PATCH on change
- "Enter Field GPS" / "Update Field GPS" button → reveals 10-field GPS form
- Save button calls `saveFieldGps()` → PATCH endpoint → updates allClaims cache

**Auto-computed deadlines** (shown when staking_date populated):
- County recorder: staking_date + 90 days (color: green > 30d, amber 15-30d, red < 15d)
- BLM MLRS: staking_date + 90 days
- Annual maintenance: next September 1 after staking
All shown inline with countdown: "67 days left (June 26, 2026)"

**Task 6: Photo Documentation + Claim Group Warning**

**Filing instructions photo prompt** expanded (doc_generator.py):
```
PHOTO DOCUMENTATION (legal protection):
[ ] Photograph discovery monument with posted Notice (GPS-tagged if possible)
[ ] Photograph any visible mineral showing at the discovery point
[ ] Take a panoramic photo from discovery point showing all 4 compass directions
Keep all photos -- they are your proof of staking date if the claim is challenged.
```
Plus: "GPS-tagged photo proves staking date" note at each corner step.

**Claim group warning** (`claimGroupWarning(c)` in frontend):
- Triggers when 5+ claims share same base name in same township
- Shows OVERLAP/ADJACENT/CLEAR breakdown of group
- "Large groups often indicate a prior mining operation. Check Google Maps satellite..."
- C-series Cochise (273 claims) and similar groups will show this banner

**Test results after Session 26:**
- 22/22 endpoint tests PASS (Tests 20-22 added)
- Test 20: Private land excluded (0 in list of 1574); aliquot_status + section_saturation present
- Test 21: PATCH /field-gps saves lat/date, auto-sets STAKED, cleanup resets to NOT_STAKED
- Test 22: location-context returns aliquot_status=OVERLAP for ROSE TUNGSTEN (Fix 0 verified)

#### Files changed (Session 26):
- `backend/routes/claims.py` — Fix 0 (location-context returns aliquot_status from DB); Task 1 (Private land excluded from list_claims query); Task 2 (section_saturation computed in aliquot-check cache write); Task 4 (PATCH /field-gps endpoint)
- `backend/models/database.py` — 13 new columns: section_saturation, field_gps x10, staking_date, staking_status
- `backend/services/kmz_builder.py` — Task 4: field GPS override in get_claim_geometry() (both PLSS and generic paths)
- `backend/services/doc_generator.py` — Task 6: expanded photo documentation prompt in filing instructions
- `frontend/index.html` — Fix 0 (4 panels all use DB aliquot_status); Task 1 (4 land filter checkboxes + process-warning badges); Task 2 (saturation filter + saturation-aware ADJACENT badges); Task 3 (Best Bets toggle + group dedup); Task 4/5 (renderStakingPanel, toggleFieldGpsForm, saveFieldGps, updateStakingStatus, deadline display); Task 6 (claimGroupWarning function)
- `scripts/batch_section_saturation.py` — NEW: batch compute section_saturation from aliquot_overlap JSON
- `scripts/test_all_endpoints.py` — Tests 20-22 added (Private filter, field GPS, location-context Fix 0)

---

### Session 25 -- Legal & UX Polish: Dynamic Overlap, Flexible Monuments, GPS Estimates, Descriptive Kit Filenames (COMPLETE)

**Fix 1: MCF100a Q3 — Dynamic Overlap Text (LEGAL) (COMPLETE)**

**Problem solved**: MCF100a Q3 ("are there conflicting claims?") was hardcoded to `"NONE"` regardless of
actual aliquot overlap data stored in the DB.

**Change in `backend/services/map_generator.py` (`generate_mcf100a()`):**
- Reads `claim.get("aliquot_overlap")` JSON (from aliquot-check endpoint stored in DB)
- Parses `active_claims` list; formats as `"AZ106XXXXXX (Claim Name); AZ..."` if any active
- Falls back to `"NONE"` if field is null, empty, or contains no active claims
- Applied to both the canvas Q3 line and the answer text on the form

**Fix 2: "Reference Serial (prior claim on this ground)" Label (LEGAL) (COMPLETE)**

**Change in `backend/services/doc_generator.py`:**
- Both COL templates (`COL_PLACER_TEMPLATE`, `COL_LODE_TEMPLATE`): `Serial (Prior):` →
  `Reference Serial (prior claim on this ground):`
- Filing instructions: added note that BLM will assign a new serial — the reference serial is
  the prior claim's number for the recorder's cross-reference only.

**Fix 3: Discovery Statement Rewrite (LEGAL) (COMPLETE)**

**Problem solved**: Old discovery text used passive language and led with historical records,
which could read as a secondary interest (improper per ARS 27-202).

**New language in both COL templates:**
```
DISCOVERY STATEMENT:
Locator personally discovered valuable [placer mineral deposits / lode or vein of {{ mineral }}
bearing rock] on the above-described ground on the date stated above. Evidence of {{ mineral }}
mineralization was observed at the discovery monument location. Historical BLM records for prior
Reference Serial {{ serial }} further confirm mineral presence in this area.
```

**Notice templates:** Added discovery line after Discovery Monument line:
```
Discovery: Locator personally observed evidence of {{ mineral }} mineralization
at the discovery monument location on the date stated above.
```

**Fix 4: Monument Description — Flexible Language (LEGAL) (COMPLETE)**

**Problem solved**: COL monument text only mentioned stone cairns, excluding the equally legal
PVC post option (ARS 27-202). Filed documents must reflect what was actually built.

**New language in both COL templates (replace_all):**
```
Four (4) corner monuments were established at the NE, SE, SW, and NW corners of
the claim: each a conspicuous monument of stones not less than 3 feet in height
and 3 feet in diameter at the base, or a durable post projecting at least 4 feet
above the ground, as authorized under ARS 27-202 and 27-203.
```

**Fix 5: KMZ Monument Waypoint Text — Match Document Flexibility (UX) (COMPLETE)**

**Change in `backend/services/kmz_builder.py`:**

Discovery monument description now includes inaccessible-point guidance:
```
POST DISCOVERY NOTICE HERE
Serial: {serial} | Claim: {name}
GPS (ESTIMATED): {lat:.6f}, {lon:.6f}

Drive here. Hammer PVC stake (4 ft above ground).
Staple signed Discovery Notice to the post.
If this exact point is inaccessible, place monument
at nearest accessible point within claim boundary.
Record your actual GPS and write it on the COL before filing.
```

Corner monument descriptions:
```
BUILD MONUMENT HERE — {label}
Serial: {serial} | GPS (ESTIMATED): {lat:.6f}, {lon:.6f}
Build a stone cairn (3 ft high x 3 ft base) OR
hammer a durable PVC post (4 ft above ground).
Either method is legal under ARS 27-202.
If this exact point is inaccessible, place monument
at nearest accessible point within claim boundary.
Record your actual GPS and write it on the COL before filing.
```

**Fix 6: Bold Date Warning on All Field Documents (UX) (COMPLETE)**

**Problem solved**: COL, Notice, and MCF100a have independent date fields that MUST all match
exactly (ARS 27-202). Previously there was no warning; mismatched dates invalidate the filing.

**Changes:**
- Both COL templates: `*** IMPORTANT: Write today's date below. This MUST match the date on your
  Notice of Location AND MCF-100a map. All three dates must be identical. ***` inserted before
  `Dated this` line (replace_all=True covered both templates)
- Notice templates: same warning before date line
- `generate_mcf100a()` (map_generator.py): Q4 date field now reads
  `"Date of Location: ______________, 20____  (must match COL and Notice)"` in both the canvas
  line and the Page 2 metadata table

**Fix 7: GPS Labeled "ESTIMATED" + Blank Actual Placement Fields (UX) (COMPLETE)**

**Part A — COL templates (doc_generator.py):**
```
Discovery Monument (estimated): {{ disc_lat }}N, {{ disc_lon }}W
Corner Monuments (estimated GPS -- verify and update in field):
  NE Corner: {{ ne_lat }}N, {{ ne_lon }}W
  ...
ACTUAL PLACEMENT (fill in after staking -- use your phone GPS reading):
  Discovery Monument: ____________N, ____________W
  NE Corner:          ____________N, ____________W
  ...
  (If actual placement matches estimated GPS above, write "SAME")
```

**Part B — Notice templates (doc_generator.py):**
- `Discovery Monument (estimated):` label replacing bare coordinates
- Date match warning added before date line

**Part C — Filing instructions (doc_generator.py):**
- Step 1 expanded with GPS accuracy note: computed PLSS estimates may be off by 100-300ft;
  use Google Earth KMZ for field navigation; record actual GPS before writing on COL
- Inaccessible-point guidance: if exact point unreachable, place monument at nearest accessible
  point within claim boundary; note actual GPS coordinates you used
- "ABOUT YOUR SERIAL NUMBER" note added to Step 3: BLM will assign new serial; reference serial
  is for recorder cross-reference only

**Part D — Site map (map_generator.py):**
- GPS note paragraph added above waypoint table (orange text, 7pt):
  "GPS coordinates below are computed estimates based on PLSS quarter-section grid. Record your
  ACTUAL placement coordinates in the field and update before filing."
- Waypoint table header: `["Waypoint", "Latitude (est.)", "Longitude (est.)", "Notes"]`
- Notes column: "Build monument" for corners, "Post Discovery Notice" for disc monument

**Fix 8: Rename Kit Files for Clarity (UX) (COMPLETE)**

**Change in `backend/routes/export.py`:**
Added `arcnames` dict that maps generated file keys to descriptive ZIP entry names — files on
disk keep their original names, the ZIP entries use human-readable names:

| Key | ZIP filename |
|-----|-------------|
| `{serial}_county_filing` | `{serial}_COUNTY_FILING_mail_to_recorder.pdf` |
| `{serial}_map` | `{serial}_site_map_field_reference.pdf` |
| `{serial}_notice` | `{serial}_FIELD_NOTICE_post_at_stake.pdf` |
| `{serial}_envelope` | `{serial}_ENVELOPE_address_label.pdf` |
| `{serial}_mcf100a` | `{serial}_BLM_claim_map_upload_to_MLRS.pdf` |
| `{serial}_instructions` | `{serial}_READ_FIRST_filing_instructions.pdf` |

ZIP write: `zf.write(path, arcnames.get(key, Path(path).name))`

**Fix 9: Google Earth Requirement + Field Prep Checklist in Filing Instructions (UX) (COMPLETE)**

Added full field prep checklist at the top of `FILING_INSTRUCTIONS_TEMPLATE` (before STEP 1):
```
============================================================
BEFORE YOU LEAVE: FIELD PREPARATION CHECKLIST
============================================================
PHONE SETUP (do this at home with WiFi):
[ ] Install Google Earth app (free) -- needed to open the KMZ file
[ ] Open the KMZ file in Google Earth -- verify your claim boundary shows correctly
[ ] Download offline maps for your target area (Google Maps > Download Offline Area)
[ ] Save the GPS waypoints in your phone's navigation app
[ ] Screenshot this document as backup

WHAT TO BRING:
[ ] PVC pipe or post, 4+ feet long (x4 for corners + 1 for discovery monument)
[ ] Mallet or driver to pound posts into ground
[ ] Printed copies of: FIELD_NOTICE (x2), COL (blank date/sig fields), this document
[ ] Red flagging tape to mark monuments visibly
[ ] Signed Discovery Notice form (sign at home before leaving)
[ ] Pen (permanent marker recommended for forms in the field)
[ ] This kit ZIP on your phone (AirDrop or email to yourself)
```

**Test results after Session 25:**
- 19/19 endpoint tests PASS (no new tests added — existing tests updated for new filenames)
- Test 6 kit ZIP filenames confirmed:
  ```
  ['test_kit.kmz', 'test_kit.gpx', 'test_kit_shapefile.zip',
   'AZ102120786_COUNTY_FILING_mail_to_recorder.pdf',
   'AZ102120786_site_map_field_reference.pdf',
   'AZ102120786_FIELD_NOTICE_post_at_stake.pdf',
   'AZ102120786_ENVELOPE_address_label.pdf',
   'AZ102120786_BLM_claim_map_upload_to_MLRS.pdf',
   'AZ102120786_READ_FIRST_filing_instructions.pdf']
  ```
- Test 15 (Gobbo kit): COUNTY_FILING + site_map + BLM_claim_map all present with new names
- Test 19: COUNTY_FILING + site_map + FIELD_NOTICE + BLM_claim_map + READ_FIRST all PASS;
  bare `_COL.pdf` correctly absent (replaced by county_filing)
- Test 17 (NURE): W_ppm anomaly confirmed for Rose Tungsten, anomaly_score=1.0

#### Files changed (Session 25):
- `backend/services/doc_generator.py` -- Fix 2 (reference serial label), Fix 3 (discovery statement), Fix 4 (monument language), Fix 6 (date warning), Fix 7A/B (GPS estimated labels + blank actual fields), Fix 7C (inaccessible point guidance in filing instructions), Fix 9 (field prep checklist)
- `backend/services/map_generator.py` -- Fix 1 (dynamic MCF100a Q3 overlap text), Fix 6 (MCF100a Q4 date match note), Fix 7D (GPS note + est. column headers in site map waypoint table)
- `backend/services/kmz_builder.py` -- Fix 5 (KMZ waypoint text: estimated GPS, flexible monument options, inaccessible point guidance)
- `backend/routes/export.py` -- Fix 8 (arcnames dict for descriptive ZIP filenames)
- `scripts/test_all_endpoints.py` -- Tests 15 + 19 updated for new descriptive filenames

---

### Session 24 -- Legal Compliance: GPS Alignment, PLSS Tie, County Filing PDF, Waiver Forms, 15-Check Audit (COMPLETE)

**Task 1A: Section Centroid Lookup + GPS-to-Aliquot Alignment (COMPLETE)**

**Problem solved**: COL GPS coordinates came from BLM's claim pin (the original mine adit or rough section
centroid) — NOT from the actual quarter-section the legal description named. Discovery monument and corner
cairns were positioned in the wrong QQ-section.

**New DB columns** (added to `backend/models/database.py` via idempotent ALTER TABLE):
```sql
section_centroid_lat REAL
section_centroid_lon REAL
```

**New function: `get_section_centroid(township, range_, section)`** in `backend/services/blm_mapserver.py`:
- Queries BLM PLSS CadNSDI `MapServer/2` (FirstDivision/Sections layer)
- WHERE: `FRSTDIVNO='{sec_num}' AND PLSSID LIKE 'AZ14{twp_tenths}%{rng_tenths}%'`
- PLSSID format: `AZ14{digit*10, 4-char}{dir}%{digit*10, 4-char}{dir}%` (wildcards handle padding variants)
- Uses `returnCentroid=true` ESRI parameter; fallback = average of ring vertices
- Returns `(centroid_lat, centroid_lon)` or None. Cached in DB to avoid re-querying.
- Added to enrichment pipeline as Step 8 in `backend/routes/enrich.py`

**`get_claim_geometry()` rewritten in `backend/services/kmz_builder.py`:**
- When aliquots + section centroid available: uses `compute_plss_grid(sec_clat, sec_clon)` to get real QQ bounds
- Discovery monument = centroid of primary aliquot cell; corners = bounding box of all aliquot cells
- Acreage: 4-char QQ code = 40 acres, 2-char quarter code = 160 acres
- Returns `plss_aligned: True` flag when using PLSS geometry, `plss_aligned: False` for fallback
- Fallback = unchanged generic 933ft offset square (fully backward compatible)
- `_add_plss_grid_overlay()` updated to use `section_centroid_lat/lon` from DB when cached

**Task 1B: Course-and-Distance Tie (ARS 27-203(C)(3)) (COMPLETE)**

**New functions in `backend/services/blm_mapserver.py`:**
- `_bearing_to_compass(bearing_deg)` -- converts 0-360 bearing to "N45d30'E" format (degrees-minutes)
- `compute_course_and_distance_tie(claim_ne_lat, claim_ne_lon, sec_clat, sec_clon, section)` -- finds
  nearest of 4 section corners (from centroid + 2640ft half-section offsets), computes bearing + distance,
  returns: "NE corner of claim bears approximately N45d00'E, 1,320 ft from SW corner of Section 26"
  FT_PER_DEG_LAT=364567, FT_PER_DEG_LON=305820

**PLSS tie added to 3 document types:**
- `generate_site_map()` (map_generator.py): paragraph below waypoint table with full tie string + T/R/Sec context
- `generate_mcf100a()` (map_generator.py): new metadata row ("PLSS Tie (ARS 27-203):", tie_str)
- `COL_PLACER_TEMPLATE` + `COL_LODE_TEMPLATE` (doc_generator.py): `{% if plss_tie %}` block after CLAIM DIMENSIONS
- `_build_template_vars()` (doc_generator.py): computes plss_tie from NE_Corner + section_centroid, injects into vars_

**Task 2: Combined COL + Map PDF for County Filing (COMPLETE)**

**New function: `generate_county_filing_pdf(claim)` in `backend/services/doc_generator.py`:**
- Calls `generate_col_pdf()` + `generate_site_map()`, then merges with `pypdf.PdfWriter.append()`
- Output: `exports/pdfs/{serial}_county_filing.pdf`
- Note: `pypdf` v6.9.1 is installed (not `PyPDF2`); uses `PdfWriter.append()` not `PdfMerger`
- Fallback to just COL path if pypdf import fails

**`export.py` kit ZIP updated:**
- Imports `generate_county_filing_pdf` alongside other generators
- Replaces `{serial}_col` (bare COL.pdf) with `{serial}_county_filing` in kit
- `site_map.pdf` kept as standalone file in kit (for phone/field navigation)
- Google Drive sync dict updated: `county_filing` key replaces `col_pdf`
- Kit remains 9 files: county_filing + notice + envelope + mcf100a + site_map + filing_instructions + kmz + gpx + shp.zip

**Task 3: Waiver Forms — Tasks 4+5 (COMPLETE)**

**`generate_waiver_pdf(claims, assessment_year)` in doc_generator.py:**
- Pre-fills: locator name/address/phone (from .env), assessment year (auto-computed: < Sept 1 = current year),
  numbered claim table (serial + name)
- Includes WARNING if >10 claims (waiver requires ≤10 nationwide)
- Leaves blank: signature, date (ORIGINAL SIGNATURES REQUIRED — cannot e-file; mail to BLM AZ State Office by Sept 1)
- Output: `exports/pdfs/waiver_{year}.pdf`

**`generate_assessment_affidavit(claims, year)` in doc_generator.py:**
- Pre-fills: locator info, claim table with PLSS details + county, year
- Leaves blank: work description (fillable lines), signature, notary
- Includes: full "what counts as $100 assessment work" list
- Output: `exports/pdfs/assessment_affidavit_{year}.pdf`

**`generate_notice_intent_hold(claims, year)` in doc_generator.py:**
- Required for first calendar year a Small Miner's Waiver is filed
- Includes Year 1/Year 2+ maintenance timeline
- Output: `exports/pdfs/notice_intent_hold_{year}.pdf`

**Helper: `_build_multi_claim_vars(claims, year)`** -- shared template var builder for multi-claim forms.
Extracts county (single or "/" joined), PLSS, formats numbered claim table.

**Task 4: Audit System Checks 11-15 (COMPLETE)**

Added to `scripts/audit_claim_kit.py` (and auto-picked up by `/api/claims/audit/<serial>` endpoint):

- **Check 11 (GPS+ALIQUOT ALIGN)**: Uses `compute_plss_grid(sec_clat, sec_clon)` to get aliquot cell bounds.
  Checks if claim GPS lat/lon falls inside any of its aliquot cells. FAIL if outside (GPS mismatch bug).
  WARN if no aliquots or no section centroid cached.
- **Check 12 (PLSS TIE)**: PASS if `section_centroid_lat/lon` cached in DB (tie can be computed).
  FAIL if PLSS data exists but centroid not yet fetched (run Enrich).
- **Check 13 (COUNTY FILING PDF)**: Checks for `exports/pdfs/{serial}_county_filing.pdf`.
  Uses `pypdf.PdfReader` to count pages — PASS if 3+, WARN if fewer. WARN if file doesn't exist yet.
- **Check 14 (LEGAL DESC FIELDS)**: Builds legal description, regex-checks for state, township, range,
  section, meridian. FAIL if any missing. Warns if section-level only (no aliquot subdivision).
- **Check 15 (MAINTENANCE TIMELINE)**: Computes 90-day filing deadline from today. Shows first maintenance
  due date. WARN (June/July/August staking) for bridge-claim double-fee exposure. INFO on Small Miner's Waiver.

**Test results after Session 24:**
- 19/19 endpoint tests PASS (same count, but Tests 15, 18, 19 updated for new behavior)
- Test 6: Kit ZIP has `county_filing.pdf` not bare `COL.pdf`
- Test 15: Gobbo kit includes `county_filing.pdf` (3 new assertions)
- Test 18: Audit returns 41 checks; new sections PLSS TIE + MAINTENANCE TIMELINE verified
- Test 19 (NEW): Checks county_filing.pdf present, site_map.pdf present, bare COL.pdf absent

#### Files changed (Session 24):
- `backend/models/database.py` -- 2 new columns: section_centroid_lat REAL, section_centroid_lon REAL
- `backend/services/blm_mapserver.py` -- 3 new functions: get_section_centroid(), _bearing_to_compass(), compute_course_and_distance_tie()
- `backend/services/kmz_builder.py` -- get_claim_geometry() rewritten for aliquot-aligned positions; _add_plss_grid_overlay() uses section centroid
- `backend/services/map_generator.py` -- PLSS tie paragraph in generate_site_map(); PLSS tie row in generate_mcf100a()
- `backend/services/doc_generator.py` -- plss_tie in both COL templates; plss_tie computed in _build_template_vars(); generate_county_filing_pdf(); generate_waiver_pdf(); generate_assessment_affidavit(); generate_notice_intent_hold(); _build_multi_claim_vars()
- `backend/routes/enrich.py` -- Step 8: section centroid lookup + DB cache; import get_section_centroid
- `backend/routes/export.py` -- import generate_county_filing_pdf; county_filing replaces bare COL in kit ZIP and Drive sync
- `scripts/audit_claim_kit.py` -- Checks 11-15 (GPS align, PLSS tie, county filing PDF, legal desc fields, maintenance timeline)
- `scripts/test_all_endpoints.py` -- Test 15 updated (county_filing check); Test 18 updated (new audit sections); Test 19 added (county_filing.pdf in kit)

---

### Session 23 -- Aliquot Legal Descriptions + Preflight Audit + PLSS KMZ Grid (COMPLETE)

**Task 1: Aliquot-Based Legal Descriptions on All Legal Documents (COMPLETE)**

**Problem solved**: COL was saying "Township: T30N  Range: R17W  Section: 26" (640 acres).
BLM MLRS and county recorders expect "NE1/4NW1/4 of Section 26, T30N, R17W, Gila and Salt River Meridian".
Without the quarter-section, you're describing 640 acres instead of 40.

**New functions in `backend/services/blm_mapserver.py`:**
- `aliquot_to_legal(code)` -- NENW -> NE1/4NW1/4, NE -> NE1/4, ENTIRE_SECTION -> (entire section).
  Reading order: OUTSIDE-IN. First 2 chars = inner subdivision, last 2 = outer. NESW = NE1/4SW1/4.
- `build_legal_description(aliquots, section, township, range_, county)` -- full PLSS legal description.
  Falls back to section-level if no aliquots (backward compatible for unenriched claims).
- `build_adjacent_exclusion(active_claims)` -- exclusion language when aliquot_overlap.status == ADJACENT.
  Explicitly names which aliquots are excluded from the filing (legal best practice).
- `compute_plss_grid(section_center_lat, section_center_lon)` -- 4x4 QQ-section grid (16 cells).
  Returns dict of {code: {centroid:(lat,lon), corners:{nw,ne,se,sw}}} for all 16 QQ-sections
  plus 4 quarter-section aggregates (NE, NW, SE, SW). Uses flat-earth approx (~50ft accuracy in AZ).
  FT_PER_DEG_LAT=364567, FT_PER_DEG_LON=305820. Section=5280ft, Quarter=2640ft, QQ=1320ft.

**All 4 document templates updated in `backend/services/doc_generator.py`:**
- COL_PLACER_TEMPLATE, COL_LODE_TEMPLATE: LEGAL DESCRIPTION block now shows `{{ legal_description }}`
  + `PLSS Reference: {{ plss_raw }}` + adjacent_exclusion block (if ADJACENT)
- NOTICE_PLACER_TEMPLATE, NOTICE_LODE_TEMPLATE: Location line replaced with `{{ legal_description }}`
- `_build_legal_vars(claim, county)` helper: extracts aliquots from DB, builds legal_desc + adjacent_text
- `_build_template_vars()`: calls _build_legal_vars(), injects legal_description + adjacent_exclusion

**MCF100a metadata updated in `backend/services/map_generator.py`:**
- New row added ABOVE Township/Range/Sec: `("Legal Description:", legal_desc_str)`
- Aliquots parsed from claim dict, fed to build_legal_description()

**Task 2: Preflight Audit Tools (COMPLETE)**

**New script: `scripts/audit_claim_kit.py`**
Run: `python scripts/audit_claim_kit.py AZ106329833`
Run: `python scripts/audit_claim_kit.py AZ102120786 --json`

10 checks covering every data point that appears on legal documents:
1. IDENTITY -- serial, name, county
2. PLSS+ALIQUOTS -- township/range/section complete, aliquot format validation
3. GPS+PLSS -- GPS present, within Arizona bounds (31-37N, 109-115W)
4. LAND STATUS -- BLM/USFS=open, anything else=FAIL
5. OVERLAP STATUS -- CLEAR/ADJACENT (warn)/OVERLAP (fail)/no analysis (fail)
6. DATES -- real BLM Table 3 dates vs CSV timestamps; warns when only CSV dates available
7. CLAIM TYPE -- placer/lode validated; mineral check
8. DOC CROSS-CHECK -- shows exact legal description that will appear on COL/Notice
9. MLRS REFERENCE -- prints MLRS field values (State/Meridian/Township/Range/Section/Subdivision)
10. GEO CONFIDENCE -- NURE score tiers, district producer count, composite score

Verdict: READY TO FILE (<= 3 warns, 0 fails) | CAUTION (> 3 warns, 0 fails) | HOLD (>= 1 fail)
Output: pretty-print (default) or --json for API consumption

Rose Tungsten result: 15 OK, 5 WARN, 3 FAIL -> HOLD
  FAIL 1: No aliquots (needs Enrich)
  FAIL 2-3: OVERLAP status (2 active claims in T8N R12E S13)
Barking Irons result: 16 OK, 5 WARN, 1 FAIL -> HOLD
  FAIL: No aliquots (needs Enrich -- had been cleared after session's aliquot batch ran)

**New API endpoint: `GET /api/claims/audit/<serial>`**
Returns JSON: {serial, name, status, passes, warns, fails, checks[]}
Each check: {section, level (OK|WARN|FAIL|INFO), msg}
404 for unknown serial. 500 with error on unexpected failure.
Uses importlib to call audit() from the script without __main__ block.

**Frontend: Preflight Audit button**
- "Audit" button (blue, #0369a1) added to Step 03 claim cards beside MLRS button
- `runAudit(serial)` JS function: calls /api/claims/audit/<serial>, renders verdict bar
- Verdict bar: green (READY), amber (CAUTION), red (HOLD) with issue list inline
- `audit-result-<serial>` div added to each claim card

**Task 3: PLSS Quarter-Section Geometry for KMZ (COMPLETE)**

**New function: `compute_plss_grid()` in blm_mapserver.py** (see Task 1 above)

**`_add_plss_grid_overlay()` in `backend/services/kmz_builder.py`:**
- Called for each claim in build_kmz() when aliquots are available
- Computes PLSS grid from section centroid
- Color-codes QQ cells: Green=#8000ff00 (our aliquots), Red=#80ff0000 (active), Gray=#60888888 (open)
- Adds cells as SimplekML polygons in subfolder "PLSS Grid / <serial>"
- Returns dict of added polygons (or None if no aliquots or no centroid)

**Main claim polygon behavior when PLSS grid is present:**
- Line width: 2 -> 1 (thinner, grid is primary visual)
- Fill: original color -> white at alpha 40 (semi-transparent, grid shows through)
- Description note: "PLSS grid overlay added — see PLSS Grid folder"

**Fallback**: no aliquots -> original 933ft generic square, full opacity. Fully backward compatible.

**Test results after Session 23:**
- 19/19 endpoint tests PASS (was 17/17, added Test 18 + 18b)
- Test 18: audit endpoint HTTP 200, verdict valid, 32 checks, all 4 required sections present, 404 on fake serial
- Test 18b: DOC CROSS-CHECK section present, legal description built correctly
- Audit script: both Rose Tungsten and Barking Irons run cleanly with expected verdicts

#### Files changed (Session 23):
- `backend/services/blm_mapserver.py` -- 4 new functions: aliquot_to_legal, build_legal_description,
  build_adjacent_exclusion, compute_plss_grid
- `backend/services/doc_generator.py` -- _build_legal_vars(), _build_template_vars() updated,
  all 4 templates (COL placer/lode, Notice placer/lode) get {{ legal_description }} + {{ adjacent_exclusion }}
- `backend/services/map_generator.py` -- generate_mcf100a() adds Legal Description row to metadata table
- `backend/services/kmz_builder.py` -- _add_plss_grid_overlay(), build_kmz() updated for grid overlay
- `backend/routes/claims.py` -- GET /api/claims/audit/<serial> endpoint
- `frontend/index.html` -- "Audit" button + audit-result div in Step 03 cards, runAudit() JS function
- `scripts/audit_claim_kit.py` -- NEW: 10-check preflight audit script
- `scripts/test_all_endpoints.py` -- Test 18 + 18b: audit endpoint + legal description

---

### Session 20 -- NURE Geochemistry Integration + Batch Scripts (COMPLETE)

**Task 1: NURE Geochemistry Integration (COMPLETE)**

**New service: `backend/services/nure_lookup.py`**
Loads 7,633 AZ NURE stream sediment samples at startup. Vectorized haversine (numpy) for fast lookup.

Key functions:
- `_load_nure()` -- reads data/nure_reanalyzed.csv, filters State='AZ', clamps negatives to 0, builds numpy lat/lon arrays. Prints "[NURE] 7,633 AZ samples loaded (13 element columns)"
- `get_nearby_samples(lat, lon, radius_miles=5.0)` -- returns sorted list of sample dicts within radius
- `get_anomaly_summary(lat, lon, target_mineral=None)` -- high-level summary with anomaly_score (0-1)

anomaly_score logic:
- 0.0 = no samples within 5mi (geographic gap -- AJO copper district has 0 NURE samples)
- 0.3 = samples present, no element exceeds threshold (neutral)
- 0.5 = anomalies present but not for target mineral
- 0.7 = gold pathfinder anomaly (As or Sb) when target is gold
- 1.0 = direct anomaly for target mineral element (W anomaly near tungsten claim = 1.0)

ANOMALY_THRESHOLDS (ppm): Au=0.005, Ag=0.5, Cu=50, W=2.0, U=5.0, Mo=5.0, Li=50, Be=3.0, Pb=30, Zn=100, Mn=1000, As=20, Sb=3.0

Live results:
- Rose Tungsten (tungsten): 17 samples in 5mi, nearest=0.459mi, W=11.5ppm, anomaly_score=1.0 [CONFIRMED]
- AJO copper: 0 samples (known NURE coverage gap in SW AZ), anomaly_score=0.0
- Barking Irons: 12 samples, no anomaly for target, anomaly_score=0.5

**Score formula upgraded to v3 (9 signals):**
- tenure: 0.25 -> 0.20 (reduced to make room)
- nure_anomaly: 0.05 (NEW)
- all others unchanged

New score distribution: 0=392, 1-19=2, 20-39=1061, 40-59=56, 60-79=262, 80+=0 (max=72)
- Rose Tungsten: 65 -> 70 (NURE W anomaly confirmed)
- AJO copper: 70 -> 72 (NURE neutral 0.3 vs old formula)
- More claims in 60-79 range (262 vs 171)

**New DB columns:**
- `nure_sample_count INTEGER` -- NURE samples within 5mi
- `nure_anomaly_score REAL` -- 0-1 anomaly score
- `nure_anomalies TEXT` -- JSON of anomalous elements

**Enrich pipeline Step 7** (enrich.py): calls get_anomaly_summary(), stores to DB, returns in manifest["nure"]

**Scorer v3** (scorer.py): `_nure_score()` reads nure_anomaly_score from DB; NULL -> 0.3 (neutral, no penalty)

**Startup** (app.py): `threading.Thread(target=_load_nure, daemon=True).start()` -- loads in <2s

**Frontend enrichment panel** (index.html): GEOCHEMISTRY block shows sample count, anomaly pills, target match confirmation

**Test 17 added**: NURE in enrich response -- W_ppm anomaly confirmed for Rose Tungsten, anomaly_score=1.0

**Task 2: Batch Aliquot-Check Script (BUILT, NOT RUN)**

New script: `scripts/batch_aliquot_check.py`
- Processes all claims with township/range/section but no aliquot_overlap (~1,770 claims)
- Exponential backoff retry (3 attempts, 5s/10s/20s + jitter)
- Rate limit: 1s sleep between claims (~45min estimated runtime)
- --recheck flag: also reprocesses UNKNOWN status claims
- --dry-run flag: shows count without querying
- Commits every 25 claims; re-run safe (skips claims with existing aliquot_overlap)
- DO NOT start during a Claude session -- 45min runtime

**Task 3: batch_mrds_commodities.py retry logic (ADDED)**

- Added `_retry_enrich()` with 3-attempt exponential backoff (5s, 10s, 20s + jitter)
- Sleep increased from 0.3s to 2.0s between claims
- Better per-claim logging (shows commodity string on success)
- 92 claims still need mrds_commodities -- run when MRDS WFS is responsive

**Task 4: Rescore All (DONE)**
- 1,381 non-restricted claims rescored with v3 formula
- 0 restricted claims with score > 0 [OK]

**17/17 endpoint tests: PASS**

#### Files changed (Session 20):
- `backend/services/nure_lookup.py` -- NEW: NURE geochemistry spatial query service
- `backend/models/database.py` -- 3 new ALTER TABLE columns (nure_*)
- `backend/config.py` -- SCORE_WEIGHTS: tenure 0.25->0.20, added nure_anomaly 0.05 (v3)
- `backend/services/scorer.py` -- v3 docstring, _nure_score(), nure_anomaly_score param in calculate_score() and rescore_claim()
- `backend/routes/enrich.py` -- Step 7 NURE enrichment; try/except import of nure_lookup
- `backend/app.py` -- _load_nure() added to startup threads
- `frontend/index.html` -- GEOCHEMISTRY block in enrichment panel (Phase 2b)
- `scripts/test_all_endpoints.py` -- Test 17: NURE in enrich response
- `scripts/batch_aliquot_check.py` -- NEW: batch aliquot overlap check (ready to run)
- `scripts/batch_mrds_commodities.py` -- retry logic + 2s sleep

---

### NEXT SESSION PROMPT (Session 21)

Read SESSION_HANDOFF.md, then:

**Priority 1: Run batch_aliquot_check.py** (45 minutes — start it, let it run):
```
python scripts\batch_aliquot_check.py
```
This populates aliquot_overlap for all 1,770 claims. After it finishes:
- Many "hidden" claims become ADJACENT (amber, visible) instead of hidden
- OVERLAP count shows which specific claims have direct conflicts
Then: python scripts\rescore_all.py

**Priority 2: Run batch_mrds_commodities.py** (if MRDS WFS is responsive):
```
python scripts\batch_mrds_commodities.py
```
92 claims still need mrds_commodities. Check first claim succeeds before letting it run.

**Priority 3: Batch NURE enrichment** for all GPS claims (fast — in-memory lookup):
```python
# scripts/batch_nure_enrich.py -- NEW script needed
# Loops all GPS claims, calls get_anomaly_summary(), writes nure_* columns to DB
# No rate limiting needed (in-memory, <1ms per claim)
# ~1,760 claims x <1ms = <5 seconds total
```
After batch: rescore_all.py (NURE scores flow into all claims, not just freshly enriched ones)

**Priority 4: Docker packaging** (see docs/ROLLOUT_PLAN.md):
Session 21+ targets Docker, online rollout, user auth.

---

### Session 19 -- Aliquot-Level Overlap Detection + Frontend Precision Display (COMPLETE)

**Goal**: Replace blunt "9 active in section = STOP" with precision intelligence:
"Active claim AZ102XXX covers NW1/4SE1/4, your target covers NE1/4SW1/4 = NO OVERLAP."

#### Task 1 -- BLM MapServer Aliquot Analysis (COMPLETE)

**New service: `backend/services/blm_mapserver.py`**
Full aliquot-level overlap detection via BLM gis.blm.gov MapServer.

Core functions:
- `_db_plss_to_tenths(township, range_)` -- T30N/R17W -> (0300N, 0170W). CRITICAL: multiply digits by 10.
- `parse_cse_meta(cse_meta)` -- splits pipe-delimited CSE_META, groups by section, extracts aliquots.
  Handles both ` | ` (space-padded) and `|` (no space) delimiters; filters "A" div_type token via `[NSEW]{2,4}` regex.
  No aliquots found -> `['ENTIRE_SECTION']` (worst-case sentinel).
- `check_aliquot_overlap(target_aliquots, active_aliquots)` -- returns CLEAR/OVERLAP/ADJACENT.
  ENTIRE_SECTION in either set -> OVERLAP.
- `get_case_details(serial)` -- Layer 0 for SF_ID + CSE_META (reliable); Layer 2 LIKE `serial%` for OPRTR.
  CRITICAL: Layer 2 equality queries always return HTTP 400; LIKE with trailing % required.
- `get_active_claims_in_section(twp_tenths, rng_tenths, section)` -- Layer 1 LIKE `%TWP RNG SEC%`.
  Returns list of `{serial, name, aliquots, overlap}` for each active claim in section.
- `get_action_history(sf_id)` -- Table 3 (NLSDB_LND_HIST). Uses TIMEOUT_TBL3=(5,8); returns [] on timeout.
  Table 3 is consistently unreliable (slow BLM server) -- graceful [] fallback, not treated as error.
- `extract_real_dates(history)` -- extracts location_date + disposition_date from action codes/keywords.
- `analyze_claim_overlap(serial, township, range_, section_, case=None)` -- full pipeline.
  Optional `case=` param avoids double Layer 0 query when called from enrich route.
  Returns: `{status, our_aliquots, active_claims, overlapping_aliquots, open_aliquots, operator, sf_id, cse_meta}`.

**BLM MapServer API quirks discovered:**
- Layer 0: CSE_NR='serial' equality works reliably -- use for SF_ID + CSE_META
- Layer 2: CSE_NR='serial' equality -> HTTP 400; CSE_NR LIKE 'serial' (no %) -> also HTTP 400
  Only works: CSE_NR LIKE 'serial%' (trailing wildcard required) -- use for OPRTR field only
- Layer 1: LIKE '%TWP RNG SEC%' works well for active claims in section
- Table 3: Returns in 5-30s range; used TIMEOUT_TBL3=(5,8) to fail fast without blocking pipeline

**New DB columns (6):**
- `aliquots TEXT` -- our claim's parsed aliquots from CSE_META
- `blm_sf_id TEXT` -- BLM MapServer SF_ID for this claim
- `blm_operator TEXT` -- current operator name from Layer 2
- `blm_location_date TEXT` -- real location date from Table 3 action history
- `blm_disposition_date TEXT` -- real forfeiture/void date from Table 3
- `aliquot_overlap TEXT` -- JSON blob: full analyze_claim_overlap() result

**New endpoint: `GET /api/claims/aliquot-check/<serial>`**
- Checks DB cache (aliquot_overlap column) first; `?refresh=1` forces fresh MapServer query
- Writes blm_sf_id, blm_operator, aliquot_overlap back to DB
- Returns full overlap analysis JSON + `"cached": bool`
- Test 16 in test suite: Barking Irons (AZ106329833) -> CLEAR, our_aliquots=['NENW','NWNW','SENW','SWNW'] CONFIRMED

**Enrich pipeline Step 6 (backend/routes/enrich.py):**
- Step 6a: get_case_details(serial) -> SF_ID, operator, CSE_META
- Step 6b: get_action_history(sf_id) -> extract_real_dates() -> blm_location_date, blm_disposition_date
- Step 6c: analyze_claim_overlap(serial, twp, rng, sec, case=case) -- passes pre-fetched case to avoid double query
- DB UPDATE uses CASE WHEN IS NULL for dates/sf_id/operator (preserve existing); aliquot_overlap always overwritten

**Live validation results:**
- Barking Irons (T30N R17W S26): CLEAR, 0 active claims, our_aliquots=[NENW, NWNW, SENW, SWNW] CONFIRMED
- AJO 244 (T13S R6W S16): 9 Freeport-McMoRan active claims. aliquots=[NESW, NWSE, NWSW, SENW, SWNE, SWNW].
  OVERLAPPING: NWSW, SWNW. OPEN: NESW, NWSE, SENW, SWNE. Operator: FREEPORT-MCMORAN EXPLORATION CORP
- Rose Tungsten (T8N R12E S13): aliquot_overlap=OVERLAP, our_aliquots=[SW, SE]
- Table 3 action history: SKIP/WARN when 0 rows (known BLM server issue, not a FAIL)

**New test script: `scripts/test_aliquot_overlap.py`** (10 tests)
- Tests 1-3: unit tests for parse_cse_meta, _db_plss_to_tenths, check_aliquot_overlap
- Tests 4-6: live Barking Irons (CLEAR confirmed)
- Tests 7-8: live AJO 244 (OVERLAP confirmed)
- Tests 9-10: live Rose Tungsten + action history

#### Task 2 -- Frontend Precision Display (COMPLETE)

**Safety filter (index.html `renderClaims()`):**
- OLD: hide all `active_in_section > 0` claims
- NEW: hide only `aliquot_status === 'OVERLAP'`; ADJACENT shown with amber badge
- Fallback: if no aliquot analysis (`aliquot_status === null`), fall back to `active_in_section > 0` (conservative)
- Checkbox label: "Hide OVERLAP claims (show ADJACENT)"
- Conflict note: "N hidden — confirmed aliquot overlap with active claims"

**Badge system (three tiers replacing single STOP badge):**
- `aliquot_status === 'OVERLAP'` -> red "OVERLAP" badge with aliquot detail in tooltip
- `aliquot_status === 'ADJACENT'` -> amber "ADJACENT" badge (your aliquots open)
- `aliquot_status === 'CLEAR'` -> green "CLEAR" badge (section confirmed clean)
- `aliquot_status === 'UNKNOWN'` -> falls back to old STOP count badge (MapServer offline)
- null + `active_in_section > 0` -> old STOP count badge + "run Enrich for aliquot detail"
- Row background: red for OVERLAP, amber for ADJACENT, white for CLEAR/null

**`renderLocationIntel()` (Step 03 claim cards):**
- OVERLAP: "DIRECT OVERLAP — active claim held by [operator] covers your aliquots ([aliquots])"
- ADJACENT: "ADJACENT — active claims [operator] in section, your aliquots [aliquots] appear open"
- CLEAR: "CLEAR — no active claims in section (aliquot-verified)"
- Fallback: "STOP: N ACTIVE — run Enrich for aliquot detail"

**`locationContext()` ([?] expand panel):**
- OVERLAP: full-red banner with aliquot detail + operator + MLRS link
- ADJACENT: amber banner with aliquot detail + "confirm on MLRS before filing"
- CLEAR: green "CLEAR — aliquot-verified, appears open for staking"
- Fallback: original "N active claims (aliquot analysis pending)"

**`enrichOne()` location context block:**
- Uses `r.mapserver?.aliquot_overlap_status` from fresh enrich response (avoids stale allClaims)
- Same OVERLAP/ADJACENT/CLEAR/fallback tiers

**`list_claims()` backend (claims.py):**
- Parses `aliquot_overlap` JSON string for each claim
- Adds 4 typed derived fields: `aliquot_status`, `aliquot_our_aliquots`, `aliquot_active_count`, `aliquot_operator`
- Frontend has typed access without JSON.parse() in every render function

**16/16 endpoint tests: PASS**

#### Files changed (Session 19):
- `backend/services/blm_mapserver.py` -- NEW: full aliquot overlap detection service
- `backend/models/database.py` -- 6 new ALTER TABLE columns
- `backend/routes/claims.py` -- aliquot-check endpoint; list_claims parses aliquot_overlap JSON; `import json`
- `backend/routes/enrich.py` -- Step 6 BLM MapServer integration
- `frontend/index.html` -- precision overlap badges, filter, locationIntel, locationContext, enrichOne
- `scripts/test_aliquot_overlap.py` -- NEW: 10-test aliquot overlap validation suite
- `scripts/test_all_endpoints.py` -- updated to 16 tests (added Test 16: aliquot-check)

---

### NEXT SESSION PROMPT

Read SESSION_HANDOFF.md, then:

**Priority 1 (Field Test):** Print the Rose Tungsten kit and drive to 34.0333, -111.0756.
Verify GPS accuracy on ground. Check Google Maps satellite first (confirm BLM claim vs mine adit location).
Report back anything that didn't work in the field.

**Priority 2 (NURE Integration):** data/nure_reanalyzed.csv is downloaded (7,633 AZ samples, 65 elements).
Wire it into the enrichment pipeline:
- New service `backend/services/nure_lookup.py`: find nearest N samples within X miles
- Add columns: nure_nearest_au_ppm, nure_nearest_w_ppm, nure_nearest_cu_ppm, nure_sample_count_5mi
- Scorer: bonus points if nearby NURE anomalies confirm target mineral (Au > threshold, W > threshold, etc.)

**Priority 3 (Real Dates from Table 3):** blm_location_date and blm_disposition_date are stored when Table 3
responds. Currently only 2 claims have MapServer data (Barking Irons + Rose Tungsten from test runs).
Run a batch aliquot-check on all claims with GPS + PLSS to populate aliquot_overlap, blm_sf_id, real dates.
script: `scripts/batch_aliquot_check.py` -- iterate claims with township/range/section, call analyze_claim_overlap()
with rate limit (0.5s between calls), write results to DB.
Estimated runtime: 1773 claims * ~1.5s each = ~45min.

**Priority 4 (Operator Display):** blm_operator is populated via enrich. Show in enrichment panel and
location context. "Held by Freeport-McMoRan Exploration Corp (9 active claims)" is actionable intelligence.

---

## COMPLETED WORK (Sessions 3–11)

### Sessions 3–8 (prior)
See previous handoff for details. Summary: vectorized indexing, CASE WHEN IS NULL pattern,
polygon fixes, KMZ format, PDF lock fix, PLSS rewrite, add-historical endpoint, lode/placer
geometry, MRDS enricher, county lookup, cache age warning, Playwright proof-of-concept.

### Session 9 — Scorer v2 + Document Overhaul
1. **Scorer v2**: Complete rewrite with 8 signals replacing 5
2. **3 new DB columns**: mrds_dev_stat, mrds_deposit_count, mrds_commodity_count
3. **MRDS enricher**: stores dev_stat, deposit count, commodity count
4. **rescore_claim()**: re-computes from DB; auto-fires after enrichment
5. **Locator from .env**: all documents pre-filled
6. **Filing checklist**: 9 steps — stake → sign → notarize → mail → e-file
7. **Filing cost**: $492/claim year 1 ($262 BLM total + ~$30 county recording)

### Session 10 — MCF100a + Navigation + GPS Adjustment
8. **MCF100a form**: BLM Mining Claim Map included in every ZIP kit
9. **Navigation fixes**: GPS utility separated from pipeline
10. **Site map lode fix**: dynamic lode/placer header
11. **Link fixes**: URL-encoded claim names, manual-entry labels for SPAs
12. **Rose Tungsten seed data**: real BLM dates (score 45)
13. **GPS adjustment feature**: endpoint + UI (applied from Claude Code output)

### Session 11 — Auto-Enrich Pipeline + DB Safety + PLSS Centroid
14–26. See prior handoff for full details. Key: auto-enrich on sync, DB backup,
    PLSS→GPS centroid, tenths bug fix (ALWAYS /10), batch enrich with grid cache,
    GPS backfill, PLSS repair. GPS coverage: 1,767/1,781 (99.2%).

### Session 12 — Playwright MLRS Hardening (COMPLETE)
27. **BLM MLRS/105 form automation WORKING end-to-end**:
    - Hardened `scripts/check_active_claims.py` — complete rewrite
    - 3 retries with escalating timeouts (30s → 45s → 60s), fresh browser each attempt
    - Pre/post content hash validates form actually submitted
    - Debug screenshots saved to `data/mlrs_debug/` at every step for post-mortem
    - DOI consent modal auto-dismissal ("Accept" button)
28. **Oracle BI form fill technique discovered and proven**:
    - `inputs[i].click()` (frame locator) required to transfer keyboard focus INTO iframe
    - `abs_click(bb)` moves mouse but does NOT transfer iframe focus — typing goes to host page
    - Dropdown popups are Canvas-rendered, invisible to all Playwright DOM selectors
    - ComboBox pattern: click input → type value → popup appears below → click popup option
    - Choice List (Disposition): click dropdown arrow → click checkbox in popup
    - All proven via Claude in Chrome real-time interaction + Playwright screenshots
29. **Flask service module**: `backend/services/mlrs_checker.py`
    - 24-hour result caching in DB (`mlrs_status`, `mlrs_checked_at` columns)
    - Async background thread execution via `check_claim_async()`
    - MTRS string construction from DB township/range/section fields
    - Thread-safe with `_running_checks` / `_check_results` dictionaries
30. **New Flask endpoints**:
    - `POST /api/claims/check-mlrs/<serial>` — sync or async check
    - `GET /api/claims/check-mlrs-status/<serial>` — poll for async result
31. **DB schema**: added `mlrs_status TEXT` and `mlrs_checked_at TEXT` columns
32. **Playwright 1.58 + Chromium** installed on NIETZSCHE2025
33. **Batch enrich interrupted** — Flask restarts killed the 1,736-claim batch at ~500.
    Need to re-run "Enrich All" in UI to finish remaining ~1,200 claims.
34. **Frontend MLRS button** -- Purple "MLRS" button added to Step 03 claim cards.
    Async polling with spinner, result shown as green/pink/amber pill.
    `checkMLRS()` -> `showMLRSResult()` JavaScript functions in index.html.

### Session 13 -- Metals API + APScheduler + Full Audit + Legal/UX Fixes (COMPLETE)
35. **Metals API integration**: `backend/services/metals_api.py` -- two-layer cache
    (in-memory + disk JSON, 24hr TTL), rate inversion (API returns units-per-dollar),
    symbol map (XAU/XAG/XCU/XPT/XPD), graceful None on unknown minerals.
    Scorer `_price_score()` returns 0.5 (neutral) when no API key set.
36. **APScheduler weekly cron**: Added to `run.py` -- Sundays 2am local time,
    `BLM_PULL_SCHEDULE=weekly|disabled` in .env, misfire grace 3600s,
    Werkzeug reloader guard prevents double jobs.
37. **Batch enrichment completed**: 1,736/1,772 claims enriched.
38. **Full pipeline audit** -- 9 fixes applied:
    a. Claims sorted by score DESC (already present, confirmed)
    b. Dual-locator signature blocks on all 4 templates (COL placer/lode, Notice placer/lode)
    c. Date Located left blank for hand-writing on-site; filing deadline is static text
    d. Monument text updated: 1 PVC discovery post + 4 stone cairns (3ft high x 3ft base)
    e. Filing checklist and field packing list updated to match monument descriptions
    f. Enrichment status indicator added to topbar (shows X/Y enriched)
    g. All HTML entity emojis replaced with ASCII text labels ([ZIP], [COL], [MAP], etc.)
    h. All Unicode symbols in Python replaced with ASCII ([OK], [FAIL], [WARN], ->)
    i. BLM_PULL_SCHEDULE=weekly added to live .env
39. **Fake seed data removed**: 9 AMC-* test claims deleted from DB.
    `scripts/remove_fake_seeds.py` created. Rose Tungsten (AZ102120786) kept.
40. **PDF validation** (Rose Tungsten): dual signer lines, blank date, cairn language,
    no-emoji [SIGN HERE], notary signers line, envelope deadline text -- all confirmed.

### Session 13b -- Data Quality + MRDS Expansion + Column Sort (COMPLETE)
41. **COMMODITY_MAP expanded** from 23 to 42 codes in mrds_enricher.py:
    - Added platinum, palladium, all REE/critical minerals (Li, Be, Nb, Ta, Sc, Ge, Ga, Hf, In, Te, Se, Zr)
    - Added gemstones (TQ=turquoise), leasable flags (GEO, OIL, GAS, COAL, K, P)
    - COMMODITY_PRIORITY expanded to 20 entries: rare earth + lithium now rank above gold
42. **NOT_LOCATABLE set**: 7 leasable minerals flagged (geothermal, oil, gas, coal, sodium, potash, phosphate)
    - enrich_claim_from_mrds() sets result["not_locatable"] flag
    - UI shows amber "GEOTHERMAL (not locatable)" warning pills for non-locatable minerals
43. **Mill/tunnel site filter**: filter_az_forfeitures() now removes mill sites + tunnel sites
44. **Claim group warning**: enrichment panel shows amber "CLAIM GROUP" warning when acreage > 25
45. **Clickable column sort headers**: all 9 table columns in Step 01 are sortable (click to toggle asc/desc)
46. **Claim type normalized**: "Lode Claim"/"LODE CLAIM" -> "lode", "Placer Claim"/"PLACER CLAIM" -> "placer"
    - scripts/normalize_claim_types.py created and run
47. **Forfeiture confirmed for all BLM claims**: All 1,772 claims from BLM CSV set to forfeiture_confirmed=1
    - These are confirmed by definition (BLM only puts forfeited claims in the CSV)
    - scripts/confirm_all_forfeitures.py created and run
    - New claims from pull_claims() now insert with forfeiture_confirmed=1
48. **Mineral cleanup**: 183 "geo" -> "geothermal", 3 "zeo" -> "zeolite" in DB
    - doc_generator._mineral_display() handles unknown/geo/zeo -> "valuable mineral" in legal text
49. **PLSS Reference fallback**: COL no longer shows "None" -- builds from township/range/section
50. **Acreage context**: enrichment panel distinguishes "20 acres" from "CLAIM GROUP" for large originals
51. **Metals API provider swap**: metals-api.com -> metals.dev (100 free req/month, no CC)
    - API key active in .env, returns all metals in single call (no inversion needed)
    - metals_api.py rewritten for metals.dev endpoint format

### Key data findings (session 13b):
- BLM CSV has NO mineral column -- mineral comes entirely from MRDS enrichment
- 1,187/1,772 claims have "unknown" mineral (no MRDS deposits within 3 miles)
- "geo" = geothermal = NOT locatable (leasable under Geothermal Steam Act of 1970)
- Claims with acreage > 25 are claim GROUPS (multiple 20-acre claims under one serial)
- Mill Sites and Tunnel Sites are NOT mining claims -- filtered out on import
- Gemstones (amethyst, beryl, turquoise) ARE locatable under the Mining Law

### Session 14 Summary (sub-sessions a through f) — COMPLETE

#### Session 14a — Active Claims + PLSS + Plan Claim
- Active claims CSV (BLM Not Closed dataset) wired into GPS Lookup
- PLSS shown in claim card subtitles (T8N R12E S13 format)
- mrds_commodities column added (all minerals near claim, not just primary)
- "Plan Claim at This Location" button in GPS Lookup
- 61,455 AZ active claims indexed across 628 townships

#### Session 14b — Land Status + District Expansion
- BLM AZ SMA FeatureServer for land status check (point-in-polygon)
  - OPEN: BLM, USFS (returns "USFS" not "FS" — both in OPEN_TO_ENTRY set)
  - RESTRICTED: State, Private, Indian Lands, Military, NPS, FWS, BR, IBWC
  - Restricted land -> score forced to 0, red badges in table + enrichment panel
- NURE geochemistry: mrdata.usgs.gov/nure endpoints dead from NIETZSCHE2025
- District analyzer expanded: now returns prospect_count, occurrence_count, dev_stat_breakdown
- New DB columns: district_prospect_count, district_occurrence_count, land_status, land_status_warning

#### Session 14c — Legend Modal
- 6-section reference modal: pills, claims table badges, enrichment panel, GPS lookup, MLRS, score formula
- "Legend / Data Sources" link in topbar
- Close via X, backdrop click, or Escape key

#### Session 14d -- Batch Operations + Verification (COMPLETE)
- 1,758 claims got land_status (14 have no GPS); batch_land_status.py ran (confirmed 0 to process -- already done)
- 392 restricted-land claims rescored to 0 via rescore_all.py
- Scorer bug fixed: rescore_claim() now falls back to township_claim_count when _twp_index not built
- Score distribution after rescore: 0=392, 1-39=1170, 40-59=116, 60-79=94, 80+=0

#### Session 14e -- MRDS Commodities Batch + Legend Update
- MRDS WFS confirmed working (~16s per call, 25s timeout); NURE still dead
- batch_mrds_commodities.py ran: 135/227 claims populated, 92 empty/API throttled
- Total mrds_commodities populated: 138 claims
- Legend modal updated: dedicated "LAND STATUS" section added (Section 3)
  - BLM/USFS shown as open (green), all 7 restricted categories with actual badge HTML
  - "Why this matters" paragraph: ~22% of claims on non-claimable land

#### Session 14f -- Final Audit + Bug Fix (COMPLETE)
- GPS Lookup timeout bug fixed: active_claims._build_active_township_index()
  was called lazily on first request, blocking for 30s+ on 28MB CSV with iterrows()
  Fix 1: Added to app.py startup threads (builds in 0.9s with vectorized pandas)
  Fix 2: Replaced iterrows() with vectorized str.split() + itertuples() (~20x faster)
- Final audit: 0 restricted claims with score > 0 [OK]
- 15/15 tests passing

### Session 16 -- MRDS Full Re-Enrichment + District Index Rebuild (COMPLETE)

#### mrdata.usgs.gov back online March 22, 2026 — full re-enrichment run:

**Task 1 — batch_mrds_commodities.py (141 claims re-enriched)**
- 135/141 populated, 6 genuinely empty (no nearby MRDS deposits)
- Total mrds_commodities coverage: 140 → 275 claims
- Runtime: 190s (MRDS now stable, no ConnectionReset errors)

**Task 2 — District index rebuild + batch_district_stats.py**
Two bugs found and fixed in district_analyzer.py:

Bug A — GML coordinate parsing: `gml:coordinates` value is `"lon,lat lon,lat"` (bounding box),
  not just `"lon,lat"`. Old code split by `,` → `parts[1] = "34.04 -111.07"` → float() ValueError
  → lat=None → every feature skipped → index = 0 deposits.
  Fix: split on whitespace first (`.split()[0]`), then split on comma.

Bug B — WFS 5000-feature cap: AZ has 14,002+ MRDS deposits. Single bbox with maxFeatures=5000
  returned only the first 5000 (server-ordered), missing deposits like Wild Bull Claims
  near Rose Tungsten (0.59mi away but beyond position 5000 in server sort order).
  Fix: tiled 3×2 WFS queries (6 tiles × 5000 = up to 30,000), deduplicated on dep_id.
  Result: 14,002 unique AZ deposits indexed (confirmed by checking each tile's return count).

Also applied _p() safe-print wrapper to all print(flush=True) in district_analyzer.py.

new script: scripts/batch_district_stats.py — updates district_deposit_count,
  district_producer_count, nearest_producer_miles, district_prospect_count,
  district_occurrence_count for all 1759 GPS-enabled claims in ~20s.

Results:
- Claims with district_deposit_count > 0: 1694 (was 0 for nearly all)
- Max district_deposit_count: 230 (SINAI mine area)
- Rose Tungsten: deposit_count=6, producer_count=5, nearest=0.05mi ✓

**Task 3 — rescore_all.py**
- 1381 non-restricted claims rescored
- Score distribution: 0=392, 1-39=1120, 40-59=117, 60-79=144, 80+=0 (max=64)
- Rose Tungsten: standalone rescore=53 (uses township_claim_count=1 for T8N R12E in DB)
  Flask enrich gives 65 (uses _twp_index = full historical CSV, many claims in that township)
  Root cause: rescore_all.py uses DB-only township density (1773 claims / 140 townships avg=12)
  while Flask uses 430K+ historical records. Known limitation — township_claim_count
  only reflects claims that made it into our 1773-claim DB, not total historical activity.

**Task 4 — 15/15 endpoint tests: PASS ✓**

#### Files changed:
- `backend/services/district_analyzer.py` -- GML parse fix (split()[0] before split(",")),
  tiled 3×2 WFS query replacing single bbox, _p() safe-print, _parse_features() helper
- `scripts/batch_district_stats.py` -- NEW: batch district stats for all GPS claims
- Temp diagnostic scripts (can delete): _diag_wfs.py, _diag_wfs_count.py, _diag_rt_district.py,
  _diag_score.py, _db_snapshot.py

---

### Session 17 -- Township Density Fix + NURE Download + Field Test Prep (COMPLETE)

**Task 1 -- Township density fix (compute_township_counts.py rewrite)**
- Root cause of Flask-vs-standalone score gap: `compute_township_counts.py` used DB GROUP BY
  (1,773 claims, avg 12/township). Flask uses full 430K CSV (avg hundreds/township).
- Rewrite: script now loads full BLM CSV (data/blm_closed_az.csv, 430K AZ rows), parses
  CSE_META for township/range keys ("0080N|0120E" format), counts claims per key.
- Converts DB T8N/R12E format to CSV key format (multiply digits by 10, zero-pad to 4).
- Result: Rose Tungsten township_claim_count: 1 -> 100. Matches Flask _twp_index exactly.
- 139/140 DB townships matched to CSV keys (1 unmatched: T2N R70W -> probably bad PLSS parse).
- Top townships: T20S R22E = 3,045 claims, T4N R13W = 2,806, T6N R5W = 2,427.

**Task 2 -- Rescore all claims**
- Ran rescore_all.py after density fix. 1,381 non-restricted claims rescored.
- Score distribution: 0=392, 1-19=3, 20-39=1109, 40-59=120, 60-79=149, 80+=0.
- Rose Tungsten: standalone score = 65 (matches Flask). Gap is closed.
- Max score: 65 (Rose Tungsten + 4 AJO claims tied at top).

**Task 3 -- MCF100a deadline bug fix**
- MCF100a PDF had hardcoded "by June 20, 2026 (90 days)" — computed from generation date.
- But Date of Location is blank (user fills on-site), so deadline is unknown at print time.
- Fix: changed to "within 90 days of your location date" (matches envelope text pattern).
- Removed unused `deadline` variable and `timedelta` import from map_generator.py.

**Task 4 -- Field test kit inspection (Rose Tungsten)**
- Generated full kit (8 files, 65KB). Deep-inspected all PDFs with PyPDF2.
- 16 automated checks: vein bearing N45W, T8N R12E (no double prefix), blank dates,
  dual locator, $262 fee, tungsten mineral, cairn/PVC language, GPX tags, KMZ coords.
- All critical checks passed. 3 "failures" were false positives in test geometry logic
  (rotated N45W claim corners don't align with absolute compass directions — correct behavior).
- GPS accuracy: claim GPS (34.033, -111.076) is 2.56mi east of PLSS section centroid (34.030, -111.122).
  BLM's coordinate may be actual mine adit location or quarter-section centroid.
  IMPORTANT: Always verify on Google Maps satellite imagery before driving to any claim.

**Task 5 -- NURE geochemistry download (ScienceBase)**
- Downloaded: data/nure_reanalyzed.csv (25MB, 54,157 rows total, 7,633 AZ samples).
- Source: ScienceBase item 5a0b3136e4b09af898cb6f56 (Reanalyzed NURE-HSSR v8).
- 65 columns including Au, Ag, Cu, W, U, Mo, Li, Be, REE, PGE at ppm/pct precision.
- All 7,633 AZ samples have GPS (NAD27 datum, lat 31.3-37.0, lon -114.7 to -110.0).
- Rose Tungsten: 73 NURE samples within 10mi. Nearest (0.5mi): W=3.41ppm, Cu=27.3ppm.
  Sample at 2.4mi: W=11.5ppm — strong tungsten anomaly confirming MRDS data.
- No NURE coverage near Ajo copper district (0 samples within 10mi).
- NOT YET INTEGRATED into enrichment pipeline. See Priority 2 in REMAINING WORK.

**Task 6 -- 15/15 endpoint tests: PASS**

#### Files changed:
- `scripts/compute_township_counts.py` -- REWRITTEN: now uses full 430K BLM CSV instead of DB GROUP BY
- `backend/services/map_generator.py` -- MCF100a deadline text fix (line 542), removed timedelta import
- `data/nure_reanalyzed.csv` -- NEW: 25MB NURE geochemistry CSV from ScienceBase

---

### Session 18 -- Full Audit + Critical Bug Fixes + Filing Instructions (COMPLETE)

#### Full codebase audit conducted: every service, route, template, config, and schema reviewed.

**Bug 1 -- S-quadrant bearing inversion (mrds_enricher.py)** CRITICAL
- `_bearing_from_quadrant()` had E/W logic inverted for south quadrant
- S45W returned 135 degrees (SE!) instead of correct 225 degrees (SW)
- S45E returned 225 degrees (SW!) instead of correct 135 degrees (SE)
- Fix: swapped `180 - deg` and `180 + deg` for `ns == "S"` cases
- Verified with 10/10 test cases: N45E->45, N45W->315, S45E->135, S45W->225, etc.
- Impact: any lode claim with MRDS strike in S-quadrant had polygon oriented ~90 degrees wrong
- Note: Rose Tungsten (N45W = 315 deg) was NOT affected — N-quadrant logic was correct

**Bug 2 -- Metals API completely non-functional (metals_api.py)** CRITICAL
- Code was written for metals-api.com but .env pointed to metals.dev (different provider)
- metals-api.com: params `access_key`, `base`, `symbols`; returns rate (requires 1/value inversion)
- metals.dev: params `api_key`, `currency`, `unit`; returns direct USD prices (no inversion)
- Old code sent wrong params -> API returned error -> except caught -> returned None -> score=0.5 (neutral)
- Result: mineral_price signal contributed nothing to ANY score (all claims got neutral 0.5)
- Fix: complete rewrite of metals_api.py for metals.dev endpoint format
- Single API call fetches ALL metals (gold, silver, copper, platinum, palladium, nickel, zinc, lead, aluminum)
- Verified live: gold=$4,335, silver=$65, copper=$0.36/toz, platinum=$1,850, palladium=$1,384

**Bug 3 -- Baseline price units wrong (scorer.py)**
- Copper baseline was $3.80 (per-pound price copied from old metals-api.com)
- metals.dev returns per-troy-oz: copper=$0.36/toz
- Old ratio: 0.36/3.80 = 0.09 (copper claims penalized to near-zero price score)
- Fix: recalibrated all baselines to match metals.dev troy-ounce units
- Gold baseline: 1800->1900, copper: 3.80->0.30, palladium: 1200->1400, added nickel/zinc/lead

**Bug 4 -- Scheduled sync missing forfeiture_confirmed=1 (run.py)**
- Weekly auto-pull INSERT statement had 16 columns; pull_claims() had 17 (includes forfeiture_confirmed=1)
- Claims inserted by scheduler would have forfeiture_confirmed=0, inconsistent with all other claims
- Fix: added forfeiture_confirmed column + value 1 to scheduler's INSERT

**Fix 5 -- Dead config defaults (config.py)**
- USGS_PLSS_URL default pointed to dead geocommunicator.blm.gov (DNS gone since 2024)
  Updated to working gis.blm.gov endpoint (note: plss_lookup.py uses hardcoded URL, not this config)
- BLM_SPATIAL_URL default pointed to retired BLM_Natl_Minerals_Mgmt MapServer
  Cleared to empty string with comment explaining retirement
- METALS_API_URL default was metals-api.com; updated to api.metals.dev/v1/latest

**New Feature 1 -- Filing Instructions PDF (doc_generator.py + export.py)**
- 9-step filing guide included in every kit ZIP
- Covers: field work (staking, monuments, photos), county recording (notarize COL, mail to recorder),
  BLM MLRS online filing (Form 3830-2 completed at mlrs.blm.gov, upload MCF-100a as attachment),
  annual maintenance ($200/yr by Sept 1), Small Miner's Waiver (3830-3), September timing warning
- Explicitly states: "BLM Form 3830-2 is completed ONLINE at mlrs.blm.gov, not on paper"
- Kit now contains 9 files per claim (was 8)

**New Feature 2 -- DELETE endpoint (claims.py)**
- DELETE /api/claims/<serial> with PLAN-* safety guard
- Real BLM claims (AZ*) return 403 Forbidden to prevent accidental deletion
- PLAN-* claims return 200 on successful deletion
- Verified: BLM delete blocked, PLAN create+delete round-trip works

**Cleanup**
- Removed dead code: `raw_corners_latlon` in kmz_builder.py (superseded by `base` array)
- Removed dead variable: `_csv_enrichment_cache` in doc_downloader.py (declared, never used)
- Cleaned stale files: flask_out.txt, flask_session15c.log, rescore_out.txt, cpython-312.pyc caches

**Rescore results after baseline fix:**
- Score distribution: 0=392, 1-19=3, 20-39=1101, 40-59=106, 60-79=171, 80+=0
- Max score: 70 (AJO 244/246/247 copper Producer + AJO 423 gold Producer)
- Score increase driven by live copper price now flowing (was neutral 0.5)
- Rose Tungsten: 65 (unchanged — tungsten has no metals.dev API price, stays neutral)

**15/15 endpoint tests: PASS**

#### Files changed:
- `backend/services/mrds_enricher.py` -- bearing inversion fix in `_bearing_from_quadrant()`
- `backend/services/metals_api.py` -- COMPLETE REWRITE for metals.dev API (was metals-api.com)
- `backend/services/scorer.py` -- baseline prices recalibrated for metals.dev troy-oz units
- `backend/services/doc_generator.py` -- added FILING_INSTRUCTIONS_TEMPLATE + generate_filing_instructions()
- `backend/services/kmz_builder.py` -- removed dead `raw_corners_latlon` code
- `backend/services/doc_downloader.py` -- removed dead `_csv_enrichment_cache` variable
- `backend/routes/export.py` -- wired filing instructions into kit ZIP generation
- `backend/routes/claims.py` -- added DELETE /api/claims/<serial> endpoint (PLAN-* guard)
- `backend/config.py` -- fixed dead defaults (PLSS URL, spatial URL, metals API URL)
- `run.py` -- added forfeiture_confirmed=1 to scheduled sync INSERT

#### Session 18 continued -- AJO 244 Field Test + Safety Filter + BLM MapServer Discovery

**Real-world audit: AJO 244 (AZ105293258, score=70, copper, Pima)**
User pulled SRP, checked MLRS Research Map, and found AJO 244's section (T13S R6W S16) has
9 ACTIVE claims held by Freeport-McMoRan Exploration Corp. Our app correctly detected this
(active_in_section=9, 307 in township) but the warning was too subtle for a non-miner to understand.

Data discrepancies found:
- ACREAGE: Our CSV shows 240 acres (Case Group total), BLM SRP shows 20.66 (individual claim)
  CSV RCRD_ACRS field is group-level, not claim-level. Needs future fix.
- LOCATION DATE: Our app shows 2022/03/03 (CSV Created timestamp), BLM SRP shows 11/18/2021.
  CSV Created/Modified are record timestamps, not legal dates.
- FORFEITURE DATE: Our app shows 2025/04/30 (CSV Modified), BLM SRP shows 06/10/2024.
  Same CSV timestamp issue.
- FILING FEE: $262 -> $264 (location fee $47->$49 per July 2024 BLM rule). Fixed everywhere.

**Safety Filter: "Hide sections with active claims" (index.html)**
- Checkbox added to Step 01 filter row — CHECKED BY DEFAULT
- 986/1773 claims (56%) hidden by default — sections where miners are currently paying $200/yr
- Table title shows: "787 claims (986 hidden — sections already claimed by active miners)"
- When unchecked: conflict rows get pink background + white-on-red "STOP: N ACTIVE CLAIMS" badge
- Location context popup now shows full-red banner explaining in plain English:
  "Another miner is currently paying $200/year per claim to the BLM to hold this ground.
   You cannot legally stake a new claim on land covered by an active claim."
- All cryptic "X active in section" language replaced with clear STOP messaging

**BLM Filing Fee Correction**
- Location fee: $47 -> $49 (per July 2024 Federal Register rule 89 FR 54367)
- Total BLM filing: $262 -> $264 ($49 location + $15 service + $200 maintenance)
- Year 1 total: ~$294/claim ($264 BLM + ~$30 county recording)
- Fixed in: doc_generator.py (envelope, filing instructions), index.html (checklist, packing list,
  bottom bar, legend modal), sidebar metric renamed "Filing cost" -> "Year 1 cost"

**BLM MapServer Discovery (gis.blm.gov/nlsdb) -- MAJOR FIND**
- URL: https://gis.blm.gov/nlsdb/rest/services/Mining_Claims/MiningClaims/MapServer
- Layer 0: Case (all claims with geometry)
- Layer 1: Active Mining Claims (queryable by CSE_META LIKE '%MTRS%')
- Layer 2: Closed Mining Claims
- Table 3: NLSDB_LND_HIST (ACTION HISTORY — has real dates!)
  Fields: SF_ID, ACTN_CD (action code), ACTN_DT (date), ACTN_DESC (description), LND_STS_CD
- This is how TheDiggings gets their real dates — query Table 3 by SF_ID
- Proof of concept verified: AJO 244 history returned correct dates
  (2022-03-03 LOCATION NOTICE RECD, 2024-06-10 Claim Null and Void)
- Layer 1 spatial query confirmed 9 active claims in T13S R6W S16 (matches our data)
- Script: scripts/probe_blm_mapserver.py (proof of concept, rename from _tmp)

**Dedicated GPX + Shapefile endpoints (export.py)**
- GET /api/export/gpx — returns GPX file directly (was downloading full kit ZIP)
- GET /api/export/shapefile — returns shapefile ZIP directly (was downloading full kit ZIP)
- Frontend exportGPX() and exportShapefile() updated to use dedicated endpoints

**Mineral filter expanded (index.html)**
- Dropdown now has 11 options (was 5): added tungsten, manganese, lead, zinc, molybdenum, uranium

**15/15 endpoint tests: PASS**

#### Additional files changed (Session 18 continued):
- `frontend/index.html` -- safety filter checkbox, STOP badges, plain English warnings,
  mineral filter expansion, dedicated GPX/SHP export functions, fee corrections, cost relabel
- `backend/routes/export.py` -- dedicated /gpx and /shapefile POST endpoints
- `scripts/probe_blm_mapserver.py` -- BLM MapServer proof of concept (Table 3 action dates)

---

### Session 15d -- Field-Check 500 Fix + Diagnostics Hardening (COMPLETE)

#### 2 bugs found and fixed via E2E audit:

**Bug 1 -- GET /api/field-check returns HTTP 500 on private/restricted land**
- Root cause 1: `print(flush=True)` in `plss_lookup.py` `_lookup_by_key()` (line 243) fires
  when section filter matches 0 claims -- common for urban/private land with no mining history.
  Windows console handle is broken after `pd.read_csv()` on large CSVs, raising OSError [Errno 22].
  Fix: replaced with `_p()` safe wrapper (already applied in session 15c to other prints, this one missed).
- Root cause 2: `CSE_NAME` and `BLM_PROD` columns in BLM CSV can be `float('nan')` for missing values.
  These were stored raw in `_twp_index` dicts, then hit `jsonify()` which rejects NaN values
  (`ValueError: Out of range float values are not JSON compliant`).
  Fix: `fillna("")` before `to_dict()` in `preload_csv()` in `plss_lookup.py`.
- Root cause 3 (defensive): `field.py` try/except only wrapped `full_location_report()` but NOT the
  response-building code after it. All response-building code now wrapped in single outer try/except
  that returns JSON with traceback instead of HTML 500 page.
- Additional hardening: `_clean()` helper in `field_check()` strips any NaN that slips through
  before building the JSON response dict.
- Verified: `curl "http://localhost:5000/api/field-check?lat=33.58&lng=-111.85&format=brief"`
  returns `{"status": "STOP", "recommendation": "STOP -- Private land..."}` ✓

**Bug 2 -- MCF100a "Date of Location" verification (no code change needed)**
- Code was already fixed in session 15c (`"______________, 20____"` at both PDF locations).
- Confirmed by extracting and reading `AZ102120786_mcf100a.pdf` from freshly generated test_kit.zip:
  Page 1: `Date of Location: ______________, 20____` ✓
  Page 2: `Date of Location: ______________, 20____` ✓
  No generation date pre-filled anywhere.

#### Files changed:
- `backend/services/plss_lookup.py` -- `fillna("")` in `preload_csv()` (NaN fix); `_p()` on line 243
- `backend/routes/field.py` -- entire `field_check()` body wrapped in single try/except with
  traceback return; `_clean()` NaN guard on all dict values; minerals join uses `str(m)` conversion

#### Test results: 15/15 PASS (confirmed after server restart with fresh code)
- Private land (Scottsdale, lat=33.58): HTTP 200, status=STOP ✓
- BLM/USFS land (Rose Tungsten, lat=34.033330): HTTP 200, status=CLEAR ✓
- Full format private land: HTTP 200, status=STOP, land_status.category=Private ✓
- All 15 standard endpoint tests: PASS ✓

---

### Session 15b -- Location Intel + Google Maps + Claim Naming + Plato API (COMPLETE)
- **Step 03 LOCATION INTEL block**: auto-loads on every claim card without clicking
  - Land status (open/restricted) + PLSS shown immediately from allClaims cache
  - Active in section (red if >0), active in township, historical in section (async)
  - Google Maps satellite link (opens claim coords in satellite view)
- **GPS Lookup improvements**:
  - Google Maps satellite link added at top of result
  - DB cross-reference: claims already in your DB shown with [IN YOUR DB] green badge
  - DB claims in same township not in historical list added to top of list (e.g. Rose Tungsten)
  - "+ Add" buttons show "In DB" (disabled) for claims already in DB
- **Claim naming flow (Phase 5)**:
  - "+ Add" now shows inline 2-step form: enter name → OK/X
  - "Plan Claim at This Location" uses window.prompt for name
  - New claims use PLAN-YYYYMMDD-HHMMSS serial (not the template's serial)
  - User names their own claim (template only provides mineral/type/acreage defaults)
- **PLSS fix (Phase 4)**: add-historical now derives PLSS from GPS coordinates
  (coords_to_plss) instead of using the template CSV claim's location
- **Plato API -- GET /api/field-check** (backend/routes/field.py):
  - Single GET endpoint for AI chatbot field use
  - Returns: land_status, plss, active_claims, historical_claims, minerals, recommendation, google_maps_url, kmz_url
  - Recommendation: "STOP" for restricted land, "WARNING" for active claims, "CLEAR" if safe
  - Reuses full_location_report() — same data as GPS Lookup, ~5s response time
  - Test: curl "http://localhost:5000/api/field-check?lat=34.033330&lng=-111.075560"
- **Plato KMZ -- GET /api/field-check/kmz** (backend/routes/field.py):
  - Generates KMZ from just coords + name, loads in Google Earth on phone
  - Test: curl -o out.kmz "http://localhost:5000/api/field-check/kmz?lat=34.033330&lng=-111.075560&name=BAKER+GOLD"
  - Returns 1,287-byte KMZ with discovery pin + 4 corner monuments + claim boundary
- 15/15 tests passing
- New file: backend/routes/field.py
- field_bp registered in app.py at prefix /api

### Session 15c -- Kit PDF/GPX Bug Fixes + Claim Rename (COMPLETE)

#### 5 bugs found and fixed via Rose Tungsten kit inspection:

**Bug 1 -- Vein bearing quadrant (doc_generator.py)** CRITICAL
- 315 degrees was producing "N45E" instead of correct "N45W"
- Root cause: east/west logic inverted in `_bearing_to_quadrant()`
- Fix: when azimuth is in W quadrant (180-360), suffix is W not E
- Verified: 315->N45W, 45->N45E, 135->S45E, 225->S45W all correct
- This would have oriented the entire claim polygon incorrectly on the ground

**Bug 2 -- Double T/R prefix in PLSS display (map_generator.py)**
- Site map subtitle showed "TT8N RR12E" -- DB values already include T/R prefix
- Fix: removed redundant `T` and `R` prefix from format strings at lines ~109 and ~295
- Both site_map page and mcf100a header now show "T8N R12E Sec.13" correctly

**Bug 3 -- GPX `<n>` tag + em-dash encoding (kmz_builder.py)**
- gpxpy was emitting `<n>` instead of `<name>` for waypoint names
- Em-dash `—` in description caused encoding issues on some GPS devices
- Fix: post-process `gpx.to_xml()` output replacing `<n>`->`<name>` and `</n>`->`</name>`
- Fix: replaced em-dash with ASCII ` - ` in waypoint descriptions
- Fix: explicit `encoding="utf-8"` on GPX file write

**Bug 4 -- No way to rename a claim inline (claims.py + index.html)**
- Step 02 expand row had no name edit field
- Fix: added `PATCH /api/claims/<serial>` endpoint (UPDATE claims SET name=? WHERE serial_number=?)
- Fix: added name edit row in Step 02 renderSelected() with input + "Save name" button
- Fix: `updateClaimName()` JS function calls PATCH and updates allClaims cache + re-renders

**Bug 5 -- MCF100a "Date of Location" shows generation date (map_generator.py)**
- Form printed with today's date pre-filled -- must be blank for locator to fill in on-site
- Fix: replaced `date_str` with `"______________, 20____"` at two locations (Q4 line, metadata table)
- Footer "Generated {date_str}" correctly retained (generation provenance, not location date)

#### Windows OSError [Errno 22] fix (claims.py + blm_puller.py)
- After `pd.read_csv()` on large BLM CSV, Windows console handle enters broken state
- All subsequent `print(..., flush=True)` calls in Flask raise `OSError: [Errno 22] Invalid argument`
- Fix: added `_safe_log()` helper in claims.py -- wraps print, silently ignores OSError
- Fix: added `_p()` helper in blm_puller.py -- same pattern
- All `print(flush=True)` calls throughout both files replaced with safe wrappers
- Result: Test 11 (BLM Sync) now passes; Test 13 (Batch Enrich) continues to pass

#### Test results: 15/15 PASS
All five bugs verified via `_inspect_kit.py` on regenerated Rose Tungsten kit:
- GPX: `<name>` tags correct, ASCII-only descriptions
- COL.pdf: N45W vein bearing, T8N R12E, blank Date of Location
- Notice.pdf: all correct
- mcf100a.pdf: T8N R12E, blank Date of Location
- site_map.pdf: T8N R12E

### Session 15 -- Location Context Overlay + Claim Stacking View (COMPLETE)
- **New endpoint**: GET /api/claims/location-context/<serial>
  - Looks up township/range/section from DB
  - Queries active_claims index (T8N/R12E format) for active claims in section + township
  - Queries plss_lookup._lookup_by_key (0080N/0120E tenths format) for historical claims
  - _twp_to_csv_key() helper converts T8N/R12E -> 0080N/0120E for closed CSV index
  - Returns: active_in_section[], active_in_section_count, active_in_township,
    historical_in_section[] (capped at 25), historical_in_section_count,
    historical_in_township, section_status (clear/has_active/unknown)
  - Rose Tungsten example: 2 active in section, 15 historical in section, 8 active in township
- **Claims list endpoint**: now returns active_in_section per claim (fast dict lookup)
- **Table badge**: red "N active in section" badge when active_in_section > 0
  (takes priority over amber/gray township badges)
- **[?] expand button**: added to Name column in Step 01 claims table
  - One-click fetches location-context and inserts inline detail row below claim
  - Green banner: "Clear -- no active claims in this section"
  - Red banner: "WARNING: N active claim(s) -- ground may be taken!"
  - Shows active serial numbers, township/section counts, first 8 historical serials
  - Click again to collapse; graceful error handling (never crashes)
- **Enrichment panel (Step 03)**: after enrichOne() renders, async fetches location-context
  and appends "LOCATION CONTEXT" block showing active/historical counts
- 15/15 tests passing

### Session 14d -- Batch Operations + Verification (COMPLETE)
66. **Batch land status**: All 1,758 GPS-enabled claims had land_status already populated
    (from user running Enrich All between sessions). batch_land_status.py confirmed 0 to process.
    Distribution: BLM=1,242, USFS=124 [OPEN], Private=199, State=175, BR=11, Indian Lands=7 [RESTRICTED], NULL=14 (no GPS)
67. **Rescore all claims**:
    - rescore_all.py: Step 1 (SQL) zeroed 392 restricted-land claims
    - Step 2: rescored 1,380 non-restricted claims
    - Bug fixed: rescore_claim() was using _twp_index (only built at Flask startup) for claim_density.
      When run standalone, _index_ready=False -> density=0 -> all scores drop by ~15pts.
      Fix: added fallback to township_claim_count DB column when _index_ready is False.
    - Final distribution: 0=392, 1-59=1,288, 60-79=92, 80+=0
    - Verified: 0 restricted claims with score > 0
68. **mrdata.usgs.gov domain: UNREACHABLE from NIETZSCHE2025**
    - MRDS WFS, NURE sediment API, National Geochemical DB all timeout at 15-30s
    - Affects: batch_mrds_commodities.py (228 claims still need mrds_commodities)
    - Affects: NURE geochemistry (all 3 alternative approaches fail)
    - gis.blm.gov (land status, PLSS) still works fine -- different domain
    - Likely cause: DNS/firewall/routing issue blocking mrdata.usgs.gov specifically
    - Workaround: wait for domain to become reachable, then re-run batch_mrds_commodities.py
    - Future: consider manually downloading NURE AZ CSV from ScienceBase as local cache
69. **Scorer fix**: rescore_claim() now falls back to township_claim_count DB column
    when _twp_index is not built (standalone scripts). Ensures accurate scores in batch mode.
70. **Scripts created**:
    - scripts/batch_land_status.py -- batch BLM SMA check, 0.5s rate limit, commit every 50
    - scripts/rescore_all.py -- Step 1 SQL zero + Step 2 rescore, uses township_claim_count fallback
    - scripts/batch_mrds_commodities.py -- re-enrich for mrds_commodities (blocked by mrdata timeout)
    - scripts/_audit.py -- DB health check: distribution, score dist, spot checks

### Session 14b -- Geological Data Enrichment (COMPLETE)
63. **Land status check (land_status.py)**:
    - BLM AZ SMA FeatureServer point-in-polygon query (gis.blm.gov)
    - Returns CATEGORY field: BLM/USFS = open, State/Military/NPS/Indian Lands/etc = restricted
    - USFS returns "USFS" not "FS" -- both added to OPEN_TO_ENTRY set
    - DB columns: land_status TEXT, land_status_warning TEXT
    - Integration: enrich.py (Step 5), plss_lookup.py full_location_report(), scorer.py (restricted -> score=0)
    - Frontend: red [STATE LAND]/[TRIBAL]/[MILITARY] badge in claims table; colored panel in enrichOne(); prominent top banner in GPS Lookup
64. **NURE geochemistry (Phases 2+3): SKIPPED**
    - mrdata.usgs.gov/nure/sediment/search-bbox.php timed out on all 3 test areas (Rose Tungsten, Globe/Miami, empty desert)
    - Endpoint appears to be dead or unreachable from NIETZSCHE2025
    - Future work: National Geochemical Survey (NGS) as alternative (1.5M samples, different endpoint)
    - nure_geochem.py NOT created; no DB columns added
65. **District analyzer expanded (Phase 4)**:
    - get_district_stats() now also returns: occurrence_count_5mi, dev_stat_breakdown dict
    - dev_stat_breakdown = {"Producer": 2, "Past Producer": 3, "Prospect": 8, "Occurrence": 4}
    - DB columns added: district_prospect_count INTEGER, district_occurrence_count INTEGER
    - enrich.py stores prospect_count + occurrence_count
    - Enrichment panel shows full breakdown: "17 MRDS deposits (2 producers, 3 past producers, 8 prospects, 4 occurrences)"

### Session 13c -- Fee Corrections + Legal Safety + District Analysis + Active Claims (COMPLETE)
52. **Fee corrections**: $165 -> $200/yr maintenance everywhere (checklist, envelope, packing list).
    $225 -> $262 BLM filing with full breakdown ($47 location + $15 service + $200 maintenance).
    Filing cost in sidebar: $416 -> $492 per claim.
53. **Bridge claim timing warning**: Amber box in checklist explains Sept 1 double-fee trap.
    Recommends staking September through November for single-fee window.
54. **Discovery documentation note**: Step 4 now says photograph mineral showing, collect samples.
    Photos kept for records, only needed if claim challenged (prudent person test).
55. **Map attachment note (ARS 27-203)**: Step 7 says attach site map PDF to COL before mailing.
56. **Federal land-only disclaimer**: Red warning box in Step 06 lists prohibited land types.
57. **Small Miner's Waiver**: Packing list and checklist now mention the waiver option
    ($0 filing + $100 assessment work per claim if 10 or fewer claims nationwide).
58. **mrds_dev_stat badge**: Claims table shows [Past Producer]/[Producer] green badge,
    [Prospect] amber badge inline after claim name. Instantly identifies best opportunities.
59. **Mining district density (district_analyzer.py)**:
    - Bulk MRDS WFS query for all AZ (lazy-loaded, cached in memory)
    - get_district_stats(lat, lon) returns deposit/producer counts within 5 miles
    - New DB columns: district_deposit_count, district_producer_count, nearest_producer_miles
    - Blue "3 prod" badge in claims table; district stats in enrichment panel
60. **Township claim count**:
    - scripts/compute_township_counts.py -- pure DB GROUP BY, 1,771 claims across 140 townships
    - New DB column: township_claim_count
    - Pink "HOT 25" badge (>=20) or amber "18 claims" (>=10) in TWP/RNG/SEC column
61. **Active claims CSV (IN PROGRESS -- Claude Code building)**:
    - BLM "Not Closed" dataset: same hub, same format, same columns as closed CSV
    - URL: gbp-blm-egis.hub.arcgis.com/api/download/v1/items/abec5ef96dc8495d9c29a01b30cc04ee/csv?layers=0
    - New module: backend/services/active_claims.py
    - Downloads + indexes active claims CSV, filters to AZ 7 counties
    - Computes active_neighbor_count per township (how many OTHER miners holding active claims)
    - High active count = other miners paying $200/yr = strong positive signal
    - Can replace slow Playwright MLRS check with instant local data
62. **Comprehensive AZ Mining Guide**: docs/AZ_Mining_Claims_Guide.pdf -- 8-part reference document
    covering legal framework, claim types, filing process, maintenance, pitfalls, best opportunities,
    costs, and key contacts. Fact-verified from BLM regulations and ARS Title 27.

---

## KEY PATTERNS (always use these)
- **Enrichment safety**: `CASE WHEN col IS NULL THEN ? ELSE col END` -- never overwrite confirmed data
- **Vectorization**: `df.set_index().to_dict("index")` -- 15x faster than iterrows
- **File lock resilience**: Delete-before-write + timestamped fallback in doc_generator.py
- **Python execution**: `Desktop Commander:start_process` with `shell: cmd`, NOT PowerShell
- **Inline Python**: Write temp .py -> run -> `del _tmp_*.py`
- **Flask debug reloader**: Wait for "Serial index: 430,324" before running tests
- **Geometry flows from one point**: All corners/KMZ/MCF100a/docs derive from claim lat/lon in DB
- **PLSSID format**: `AZ14{twp_num*10:04d}{dir}|{rng_num*10:04d}{dir}0` (e.g. AZ140080N0120E0)
- **BLM tenths notation**: ALWAYS divide by 10. `0070N` = T7N, NOT T70N. No exceptions.
- **Oracle BI iframe focus**: `inputs[i].click()` (frame locator) to transfer focus, NOT `abs_click(bb)`
- **Oracle BI popups**: Canvas-rendered, invisible to DOM. Click at calculated coords below input.
- **No emojis/unicode**: All print statements use ASCII only ([OK], [FAIL], [WARN], ->). HTML uses text labels.

---

## DATABASE SCHEMA (current)

```sql
claims (
  id, serial_number*, name, county, township, range_, section_,
  claim_type, mineral, forfeiture_type, disposition_date, location_date,
  owner_name, owner_tenure_days, latitude, longitude, score,
  forfeiture_confirmed, assay_count, last_assay_year, last_assay_grade,
  docs_downloaded, gdrive_folder_url,
  plss_raw, acreage, vein_bearing,
  mrds_dev_stat, mrds_deposit_count, mrds_commodity_count, mrds_commodities,
  mlrs_status, mlrs_checked_at,
  district_deposit_count, district_producer_count, nearest_producer_miles,
  district_prospect_count, district_occurrence_count,
  township_claim_count, active_neighbor_count,
  land_status, land_status_warning,
  -- Session 19: BLM MapServer + aliquot overlap
  aliquots TEXT,              -- pipe-delimited aliquot codes from CSE_META (e.g. "NESW|NWSE")
  blm_sf_id TEXT,             -- BLM MapServer SF_ID (links to Layer 0 / Table 3)
  blm_operator TEXT,          -- claim operator from MapServer Layer 2
  blm_location_date TEXT,     -- REAL location date from Table 3 (not CSV Created timestamp)
  blm_disposition_date TEXT,  -- REAL disposition date from Table 3
  aliquot_overlap TEXT,       -- JSON: {status, our_aliquots, active_claims, operator}
  -- Session 20: NURE geochemistry
  nure_sample_count INTEGER,  -- # stream sediment samples within 5mi radius
  nure_anomaly_score REAL,    -- 0.0-1.0: 0=no samples, 0.3=no anomaly, 0.5=wrong mineral, 0.7=pathfinder, 1.0=direct match
  nure_anomalies TEXT,        -- JSON list of anomalous elements above threshold
  created_at, updated_at
)
```
-- Total: ~38 columns as of Session 21

---

## SCORING FORMULA (v3 — 9 signals, as of Session 20)

```
score = (tenure          × 0.20)  -- 15yr+ = 1.0  [was 0.25 in v2]
      + (mrds_dev_stat   × 0.20)  -- Producer=1.0, Past Producer=0.8
      + (claim_density   × 0.15)  -- 30+ claims in township = 1.0
      + (critical_mineral× 0.10)  -- DOE list match = 1.0, gold/silver/copper = 0.5
      + (deposit_count   × 0.10)  -- 5+ MRDS deposits nearby = 1.0
      + (mineral_price   × 0.10)  -- live price vs baseline
      + (lode_acreage    × 0.05)  -- lode=0.6 + acreage bonus
      + (assay           × 0.05)  -- AZGS records if available
      + (nure_anomaly    × 0.05)  -- NURE geochemistry: 0.3 neutral, 0.7 pathfinder, 1.0 direct match
→ Integer 0–100
Weights configured via SCORE_WEIGHT_* env vars in config.py
Rose Tungsten: score=70 (W_ppm=11.5 at 0.46mi, anomaly_score=1.0)
AJO 244/246/247: score=72 (copper district, max score)
```

---

## REMAINING WORK

### Priority 1 -- End-to-end field test (highest practical value)
Top claims report generated: exports/top_claims_report.txt (117 qualifying claims, 99 CLEAR, 18 ADJACENT).
Script: python scripts/top_claims_report.py  (score>=50, BLM/USFS, not OVERLAP)
Best candidates:
  #1  S-49 (score=69, manganese, Mohave, CLEAR, NURE:DIRECT, 7 producers within 0.7mi)
  #2  CHINO POWER (score=68, gold placer, La Paz, CLEAR, NURE:DIRECT, 85 producers)
  #3  FLOWER GOLD 1 (score=68, gold placer, La Paz, CLEAR, NURE:DIRECT, 85 producers)
  #7  FE#1 (score=68, gold placer, Yavapai, CLEAR, NURE:DIRECT, 23 producers)
WARNING: AJO 244/246/247 (score=72) are OVERLAP with Freeport-McMoRan — DO NOT STAKE.
Action: Print kit for S-49 or FE#1, load KMZ on phone, verify GPS on-site.

### Priority 2 -- Docker build test (Aaron must do manually)
Docker Desktop installed (v28.4.0) but Linux engine needs manual start via Docker Desktop UI.
Files ready: Dockerfile, docker-compose.yml, .dockerignore, run.py (PORT env var added).
Aaron: Open Docker Desktop, wait for whale icon to show "running", then:
  cd C:\North_Star_Projects\AZ_Claim_Sniper
  docker build -t az-claim-sniper .
  docker run -d --name azclaim -p 5000:5000 --env-file .env -v ./data:/app/data az-claim-sniper
  docker logs azclaim --follow   # wait for 3 index lines
  curl http://localhost:5000/health
  python scripts\test_all_endpoints.py
  docker stop azclaim && docker rm azclaim

### Priority 3 -- Online rollout (Railway / Render)
Deployment files ready: Procfile, runtime.txt, .gitignore (updated), run.py handles PORT env var.
Next: git init, push to GitHub, deploy to Railway.app or Render.com.
See docs/ROLLOUT_PLAN.md for auth/Stripe stages.
SQLite fine for single-user alpha. Postgres needed for multi-user (Session 23+).

### Priority 4 -- BLM MapServer Table 3 real dates
blm_sf_id / blm_location_date / blm_disposition_date columns exist in DB (Session 19).
Batch-populate from Table 3 for all claims with blm_sf_id. POC: scripts/probe_blm_mapserver.py.

### Priority 5 -- Google Drive sync
Aaron must set up Google Cloud project + OAuth2 first.

---

## KEY FILES

| File | Purpose |
|------|---------|
| `backend/services/metals_api.py` | Live metal pricing from metals.dev, single bulk call, two-layer cache (memory+disk), 24hr TTL |
| `backend/services/district_analyzer.py` | MRDS spatial index, district density stats, township counts |
| `backend/services/active_claims.py` | BLM active claims CSV, township-level active neighbor counts |
| `backend/services/land_status.py` | BLM SMA FeatureServer land category check (open/restricted to mineral entry) |
| `backend/services/scorer.py` | Scorer v3: 9 signals (tenure 0.20, nure_anomaly 0.05 added), rescore_claim(), metals_api integration |
| `backend/services/plss_lookup.py` | GPS→PLSS, PLSS→GPS centroid, CSV index, section filter |
| `backend/services/mrds_enricher.py` | MRDS mineral + strike + dev_stat enrichment |
| `backend/services/county_lookup.py` | Census geocoder county resolution |
| `backend/services/kmz_builder.py` | KMZ/GPX/shapefile, centralized geometry |
| `backend/services/mlrs_checker.py` | MLRS/105 check service, DB cache, async threads |
| `backend/services/doc_generator.py` | COL/Notice/Envelope/Filing Instructions PDFs, lode+placer templates |
| `backend/services/map_generator.py` | Site map + MCF100a PDF generation |
| `backend/services/doc_downloader.py` | CSV enrichment, AZGS lookup, research links |
| `scripts/check_active_claims.py` | Playwright MLRS/105 automation (hardened, retries, screenshots) |
| `backend/routes/claims.py` | Claims CRUD + DELETE (PLAN-* only) + adjust-location + sync + backfill-gps + batch-enrich + repair-plss + check-mlrs |
| `backend/routes/enrich.py` | Per-claim enrich pipeline + auto-rescore |
| `backend/routes/export.py` | Kit ZIP: KMZ+GPX+SHP+COL+Notice+Envelope+MCF100a+SiteMap+FilingInstructions |
| `backend/routes/lookup.py` | GPS lookup route |
| `backend/config.py` | All config from .env, score weights v3, locator info |
| `backend/models/database.py` | SQLite schema, ~38 columns |
| `backend/services/nure_lookup.py` | NURE geochemistry: 7,633 AZ samples, vectorized haversine, anomaly scoring, 13 elements |
| `backend/services/blm_mapserver.py` | BLM MapServer API: Layer 0 (SF_ID+CSE_META), Layer 1 (active), Layer 2 (operator), aliquot overlap |
| `frontend/index.html` | Full UI: 6-step pipeline, GPS utility, MLRS, aliquot badges (OVERLAP/ADJACENT/CLEAR), GEOCHEMISTRY panel |
| `scripts/seed_test_data.py` | 10 claims incl Rose Tungsten (real dates) -- WARNING: inserts test data |
| `scripts/remove_fake_seeds.py` | Removes the 9 fake AMC-* seed claims, keeps Rose Tungsten |
| `scripts/normalize_claim_types.py` | One-time fix: lode claim/LODE CLAIM -> lode |
| `scripts/confirm_all_forfeitures.py` | One-time fix: set forfeiture_confirmed=1 for all BLM claims |
| `scripts/compute_township_counts.py` | Batch compute township_claim_count from FULL BLM CSV (430K records) |
| `scripts/compute_active_neighbors.py` | Download active CSV + compute active_neighbor_count |
| `scripts/test_all_endpoints.py` | 17 endpoint test suite (Tests 16-17 added Sessions 19-20) |
| `scripts/probe_blm_mapserver.py` | BLM MapServer proof of concept — queries Table 3 for real action dates |
| `scripts/batch_aliquot_check.py` | Batch aliquot overlap check for all claims; --recheck flag for UNKNOWN status |
| `scripts/batch_nure_enrich.py` | Batch NURE enrichment for all claims with lat/lon; --rerun flag to overwrite |
| `Dockerfile` | Production Docker image (python:3.13-slim, FLASK_HOST=0.0.0.0) |
| `docker-compose.yml` | Docker Compose: port 5000, volumes for data/ and exports/ |
| `scripts/top_claims_report.py` | Ranked report: score>=50, BLM/USFS, not OVERLAP. Outputs terminal + exports/top_claims_report.txt |
| `.gitignore` | Excludes .env, data files, exports, session notes from git |
| `Procfile` | Railway/Render entry point: web: python run.py |
| `runtime.txt` | Python version for Railway/Render: python-3.13 |
| `docs/AZ_Mining_Claims_Guide.pdf` | 8-part comprehensive AZ mining claims reference guide |

## KEY COMMANDS
```
python run.py                              # start server (wait for "Serial index: 430,324" + active index ready)
python scripts/test_all_endpoints.py       # run 17 tests (all passing as of Session 22)
python scripts/_final_audit.py            # full DB health check (land status, scores, mrds, spot checks)
python scripts/_audit.py                   # lightweight DB audit (land status, scores, coverage)
python scripts/batch_land_status.py        # re-run if new claims added without land_status
python scripts/rescore_all.py             # rescore all claims (uses township_claim_count fallback)
python scripts/batch_mrds_commodities.py   # populate mrds_commodities (retry logic added Session 20)
python scripts/batch_aliquot_check.py      # aliquot overlap check (--recheck to redo UNKNOWN; ~45min)
python scripts/batch_nure_enrich.py        # NURE geochemistry enrichment (--rerun to overwrite; ~30sec)
python scripts/top_claims_report.py        # ranked report: top stakeable claims (score>=50, open land, not OVERLAP)
python scripts/compute_active_neighbors.py # rebuild active_neighbor_count from BLM active CSV
python scripts/seed_test_data.py           # re-seed 10 test claims (WARNING: inserts test data)
docker build -t az-claim-sniper .          # build Docker image (need Docker Desktop running first)
docker compose up                          # run via docker-compose (volumes: data/, exports/)
```

## COMPLETE DOCUMENTATION INDEX (March 24, 2026)

All documentation lives in docs/ and project root:

| File | Lines | What it covers |
|------|-------|---------------|
| docs/DEPLOYMENT_GUIDE.md | 232 | How to move online: hosting options, env vars, component changes, checklist |
| docs/SITE_MAP.md | 217 | Complete file tree + 67-column DB schema with types and sources |
| docs/FEATURE_GUIDE.md | 182 | Every feature documented: enrichment, overlap, filtering, docs, GPS, tracking |
| docs/PROJECT_SUMMARY.md | 165 | Master reference: numbers, tech stack, API map, scoring model, session history |
| docs/API_ENDPOINTS.md | - | All API routes with params and responses |
| docs/ARCHITECTURE.md | - | System architecture overview |
| docs/FRAGILE_SYSTEMS.md | - | Known fragile points and workarounds |
| docs/KNOWLEDGE_CENTER.md | - | Mining law reference, BLM data format quirks |
| docs/ROLLOUT_PLAN.md | - | Original POC-to-Production stages |
| SESSION_HANDOFF.md | 1775 | THIS FILE: AI session continuity (updated each session) |
| SESSION_26_PROMPT.md | - | Most recent session prompt (for Claude Code) |

---

## NEXT SESSION PRIORITIES

1. **Field test S-49** -- kit generated, audit passed GO. Print, drive, stake.
   Run: python scripts/audit_claim_kit.py AZ106317849
   Kit: python -c "import requests; r=requests.post('http://localhost:5000/api/export/kit', json={'serials':['AZ106317849']}); open('S49.zip','wb').write(r.content)"

2. **Docker test** -- Docker Desktop installed, WSL2 backend needs manual GUI setup.
   Then: docker build -t az-claim-sniper . && docker-compose up -d

3. **Online deployment** -- see docs/DEPLOYMENT_GUIDE.md for full checklist.
   Recommended: Railway.app (Procfile ready, set 4 env vars, push git repo).

4. **Audit script fix** -- downgrade section centroid FAIL to WARN when BLM CadNSDI
   has no geometry for the township (affects T12N R2W and other fractional surveys).
