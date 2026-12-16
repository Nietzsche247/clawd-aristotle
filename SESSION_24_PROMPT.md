# SESSION 24 PROMPT — AZ Claim Sniper
# Generated: March 23, 2026 (end of Session 23)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need module internals.

Sessions 3-23 complete. All 19 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.
38 DB columns. Scorer v3 (9 signals). Docker + deployment files ready.

---

## THE PROBLEM THIS SESSION SOLVES

A full legal compliance audit against 43 CFR 3830-3838 (federal), ARS Title 27
(Arizona), and BLM H-3830-1 Handbook found 3 critical/moderate issues and 3
nice-to-have gaps. This session fixes all of them.

Session 23 added aliquot-level legal descriptions to all documents. But the GPS
coordinates on those documents still come from a generic offset square centered on
BLM's claim pin — NOT from the actual PLSS quarter-section the legal description
references. This creates a mismatch between what the paper says and where you stake.

---

## SESSION 24 BUILD PLAN — 6 TASKS

---

### TASK 1 (CRITICAL): GPS-to-Aliquot Alignment

**THE BUG**: The COL says "NE1/4NW1/4 of Section 26" but the discovery monument
GPS is centered on BLM's claim pin — which might be in a completely different
quarter-section (the original mine adit, a rough section centroid, etc.).

Currently, `get_claim_geometry()` in kmz_builder.py generates a 933ft square
offset from `claim["latitude"], claim["longitude"]`. But when aliquot data exists,
the discovery monument and corner cairns should be positioned within the specific
quarter-quarter-section identified by the aliquot code.

**The fix — two parts:**

**Part A: Section centroid lookup for PLSS grid**

`compute_plss_grid()` currently takes the claim's GPS point as the section center.
This is wrong — the claim GPS is NOT the section centroid. Instead, query the
actual section centroid from the PLSS CadNSDI service we already use:

```python
def get_section_centroid(township: str, range_: str, section: str) -> tuple | None:
    """Query BLM PLSS CadNSDI for the actual section polygon centroid.
    
    Endpoint: gis.blm.gov/arcgis/rest/services/Cadastral/BLM_Natl_PLSS_CadNSDI/MapServer
    Layer 2 = Sections (FirstDivision)
    
    Query by PLSSID or by FRSTDIVNO (section number) + township/range filter.
    Return (centroid_lat, centroid_lon) from the geometry envelope.
    
    Cache result in DB (new column: section_centroid_lat, section_centroid_lon)
    to avoid repeated API calls.
    
    Fallback: if API fails, use the claim's GPS point (current behavior).
    """
    # PLSSID format: "AZ14{twp_tenths}{dir}0{rng_tenths}{dir}0SN{sec_padded}0"
    # Example T30N R17W S26: "AZ140300N00170W0SN260"
    # Or query: FRSTDIVNO = '26' AND PLSSID LIKE 'AZ140300N%0170W%'
    
    url = "https://gis.blm.gov/arcgis/rest/services/Cadastral/BLM_Natl_PLSS_CadNSDI/MapServer/2/query"
    params = {
        "where": f"FRSTDIVNO='{section}' AND PLSSID LIKE 'AZ14{twp_tenths}%{rng_tenths}%'",
        "returnGeometry": "true",
        "returnCentroid": "true",
        "outSR": "4269",   # NAD83 (same as WGS84 for practical purposes)
        "f": "json"
    }
```

**Part B: Rewrite get_claim_geometry() to use aliquot-aligned positions**

When a claim has aliquots AND we have the section centroid:
1. Build the PLSS grid from the REAL section centroid (not claim GPS)
2. Find the claim's primary aliquot (first in the list, or the one closest to claim GPS)
3. Place the discovery monument at the QQ-section CENTROID of that aliquot
4. Place corner cairns at the QQ-section CORNERS of that aliquot
5. If claim spans multiple QQ-sections, use the bounding box of all aliquot cells

When NO aliquots exist: fall back to current generic offset behavior (no regression).

**Modify `get_claim_geometry()` in kmz_builder.py:**

```python
def get_claim_geometry(claim: dict) -> dict:
    """SINGLE SOURCE OF TRUTH for claim geometry.
    
    NEW BEHAVIOR (Session 24):
    If claim has aliquots + section centroid:
      - Discovery monument = centroid of primary aliquot QQ-section
      - Corner cairns = corners of the QQ-section cell(s)
      - Polygon = QQ-section boundaries (not generic offset)
    
    FALLBACK (backward compatible):
    If no aliquots or no section centroid:
      - Same generic offset square as before
    """
```

The key insight: the GPS coordinates on the COL, Notice, MCF100a, KMZ waypoints,
and GPX all flow through `get_claim_geometry()`. Fix it once and every document
gets correct coordinates automatically.

**New DB columns** (add to database.py):
```sql
ALTER TABLE claims ADD COLUMN section_centroid_lat REAL;
ALTER TABLE claims ADD COLUMN section_centroid_lon REAL;
```

Cache centroids so we don't re-query PLSS CadNSDI every time we generate a kit.
Populate during enrichment (add to enrich.py pipeline after PLSS lookup).

---

### TASK 2 (CRITICAL): Course-and-Distance Tie to PLSS Monument

**THE LAW**: ARS 27-203(C)(3) requires the map/plat attached to the COL to include
"a course and distance tie from a corner of the claim or contiguous group of claims
to a monument of the public land survey if the land has been surveyed."

This means: "NE corner of claim bears N45E, 2,640 feet from the SW corner of Section 26."

**Implementation:**

Add to `map_generator.py` (site map) and `blm_mapserver.py` (helper function):

```python
def compute_course_and_distance_tie(claim_corner_lat, claim_corner_lon,
                                      section_centroid_lat, section_centroid_lon,
                                      section: str) -> str:
    """Compute bearing and distance from nearest section corner to claim corner.
    
    The section has 4 corners. We use the section centroid + half-section offsets
    to approximate them (same grid math as compute_plss_grid).
    
    Find the NEAREST section corner to the claim's NE corner.
    Compute bearing (degrees) and distance (feet) from that corner to claim corner.
    
    Returns formatted string:
      "NE corner of claim bears N45d30'E, 1,320 ft from SW corner of Section 26"
    
    This goes on the site map / MCF100a as the PLSS tie required by ARS 27-203(C)(3).
    """
```

**Where it goes on the documents:**

1. **Site map PDF** (map_generator.py): Add a "PLSS TIE" text block below the waypoint table:
   "PLSS TIE: NE corner of claim bears N45d30'E, 1,320 ft from SW corner of Section 26,
    T30N, R17W, Gila and Salt River Meridian."

2. **MCF100a** (map_generator.py): Add as a metadata row in the claim info table:
   ("PLSS Tie:", "NE corner bears N45d30'E, 1,320 ft from SW corner of Sec. 26")

3. **COL template** (doc_generator.py): Add after the CLAIM DIMENSIONS block:
   "PLSS TIE: {{ plss_tie }}"

This satisfies ARS 27-203(C)(3) for the county recorder filing.

---

### TASK 3 (MODERATE): Combined COL + Map PDF for County Filing

**THE LAW**: ARS 27-203(A)(1) requires the location notice "to which notice shall be
attached a map, plat or sketch of the claim."

Currently COL and site map are separate PDFs in the kit. The user has to manually
attach them. Instead, generate a combined PDF: COL pages followed by site map page.

**Implementation:**

```python
def generate_county_filing_pdf(claim: dict) -> str:
    """Generate combined COL + Site Map as single PDF for county recorder filing.
    
    Page 1-2: Certificate of Location (existing generate_col_pdf)
    Page 3: Site Map (existing generate_site_map)
    
    Uses PyPDF2 or reportlab to merge the two PDFs into one.
    Output: exports/{serial}_county_filing.pdf
    
    The kit ZIP then includes this combined PDF INSTEAD of separate COL + site map,
    plus the original site_map.pdf separately for field use (phone display).
    """
    from PyPDF2 import PdfMerger
    
    col_path = generate_col_pdf(claim)
    map_path = generate_site_map(claim)
    
    merger = PdfMerger()
    merger.append(col_path)
    merger.append(map_path)
    
    out_path = os.path.join(config.EXPORTS_PATH, f"{claim['serial_number']}_county_filing.pdf")
    merger.write(out_path)
    merger.close()
    return out_path
```

Update `export.py` kit ZIP generation to include `county_filing.pdf` instead of
separate COL. Keep site_map.pdf in kit too (for phone/field use).

Kit files become 10 (was 9):
  county_filing.pdf (COL + map combined — FOR MAILING TO COUNTY RECORDER)
  notice.pdf (for posting at discovery monument)
  envelope.pdf (address label for mailing)
  mcf100a.pdf (BLM mining claim map — FOR MLRS UPLOAD)
  site_map.pdf (standalone — FOR PHONE/FIELD USE)
  filing_instructions.pdf
  claim.kmz, claim.gpx, claim.shp.zip

---

### TASK 4: Small Miner's Waiver (Form 3830-2) Pre-Fill

**WHY**: If you own 10 or fewer claims, you can waive the $200/yr maintenance fee
by filing BLM Form 3830-2 and doing $100 of assessment work per claim per year.
This saves $200/claim/year — significant when staking multiple claims.

**The form**: BLM Form 3830-2 (Maintenance Fee Waiver Certification)
Download from: https://www.blm.gov/services/electronic-forms
It's a simple 1-page form. Fields: claimant name, address, assessment year,
list of claim serial numbers and names, signature, date.

**Implementation:**

```python
def generate_waiver_pdf(claims: list[dict], assessment_year: str = None) -> str:
    """Generate pre-filled BLM Form 3830-2 (Small Miner's Waiver).
    
    Pre-fills:
    - Claimant name and address (from .env LOCATOR_NAME/ADDRESS)
    - Assessment year (auto-computed: current year if before Sept 1, next year if after)
    - Table of claim serial numbers and names
    - BLM State Office address: BLM Arizona State Office, One N Central Ave #800, Phoenix AZ 85004
    
    Leaves blank for user:
    - Signature (must be original, blue ink preferred)
    - Date signed
    
    IMPORTANT: BLM requires ORIGINAL SIGNATURES on waiver forms.
    Online submission of waivers is NOT accepted.
    Must be mailed or hand-delivered to BLM State Office by September 1.
    
    If user has >10 claims, print WARNING: "You do not qualify for Small Miner's Waiver
    (more than 10 claims nationwide). You must pay the $200/claim maintenance fee."
    """
```

Add a button in the frontend: "Generate Waiver (3830-2)" in Step 06 or a new
"Annual Maintenance" section. Only show if user has <=10 claims.

---

### TASK 5: Assessment Work Affidavit + Notice of Intent to Hold

**WHY**: After filing the Small Miner's Waiver, you must file one of these
by December 30 of that year:

- **First year with waiver**: File a Notice of Intent to Hold (for each claim)
- **Subsequent years**: File an Affidavit of Assessment Work (BLM Form 3830-004)

The Affidavit is self-certified — you swear you did $100 of work per claim.
BLM does NOT require receipts or photos at filing time. But keep records
(photos, GPS tracks, dated notes, sample receipts) in case of rare audit.

**What counts as $100 assessment work** (include in filing instructions):
- Prospecting: sampling, panning, metal detecting on the claim
- Geological mapping/surveying of the claim area
- Road/trail maintenance to access the claim
- Clearing brush from monuments and boundaries
- Digging test pits or trenches
- Collecting and submitting assay samples
- Maintaining claim markers and boundary posts
- Any physical labor on or benefiting the claim
- Value your labor at a reasonable hourly rate ($15-50/hr)
- A single day trip to the claim easily exceeds $100

**Implementation:**

```python
def generate_assessment_affidavit(claims: list[dict], year: str) -> str:
    """Generate pre-filled Affidavit of Assessment Work.
    
    Pre-fills: claimant info, claim serials/names, assessment year, county.
    Leaves blank: description of work performed, signature, date, notary.
    
    Per ARS 27-208: must be recorded with county recorder AND filed with BLM.
    Processing fee: $15 per claim listed on the affidavit.
    Due: December 30 of the assessment year.
    """

def generate_notice_intent_hold(claims: list[dict], year: str) -> str:
    """Generate Notice of Intent to Hold (first-year waiver requirement).
    
    Required for the first calendar year a waiver is filed.
    Contains: statement of intention to hold, claim list, claimant info.
    Processing fee: $15 per claim.
    Due: December 30 of the year the waiver was filed.
    """
```

Add these to doc_generator.py. Update filing_instructions template to explain:
- Year 1: File waiver (by Sept 1) + Notice of Intent to Hold (by Dec 30) + $15/claim
- Year 2+: File waiver (by Sept 1) + Affidavit of Assessment Work (by Dec 30) + $15/claim
- Include the "what counts as $100 work" list in the filing instructions PDF

---

### TASK 6: Audit System Enhancements

**Add these checks to `scripts/audit_claim_kit.py` and the `/api/claims/audit/` endpoint:**

```
CHECK 11 (NEW): GPS WITHIN ALIQUOT BOUNDS
  - If claim has aliquots + section centroid, compute PLSS grid
  - Check: does the discovery monument GPS fall within the aliquot cell?
  - FAIL if discovery GPS is outside the legal description boundaries
  - This catches the GPS mismatch bug (Task 1 fixes it going forward,
    but this check catches claims enriched before the fix)

CHECK 12 (NEW): PLSS TIE EXISTS
  - Verify the site map / MCF100a includes a course-and-distance tie
  - FAIL if no plss_tie data in claim record
  - Required by ARS 27-203(C)(3)

CHECK 13 (NEW): COUNTY FILING COMBINED PDF
  - Verify county_filing.pdf exists and contains 3+ pages (COL + map)
  - WARN if only separate COL.pdf exists (user must manually attach map)

CHECK 14 (NEW): LEGAL DESCRIPTION MATCHES MLRS FIELDS
  - Parse the legal_description string from DB
  - Verify it contains all required MLRS fields:
    State (AZ), Meridian (14), Township, Range, Section, Aliquot
  - Cross-reference against what the audit script's MLRS section shows
  - FAIL if any field is missing or inconsistent

CHECK 15 (NEW): ANNUAL MAINTENANCE TIMELINE
  - Compute: if claim is staked today, what are the filing deadlines?
  - Location notice to county: 90 days from staking
  - BLM MLRS filing: 90 days from staking
  - First maintenance fee: already paid ($200 with initial $264)
  - Bridge claim warning: if staking before Sept 1, double fee applies
  - WARN if current date is June-August (bridge claim danger zone)
  - Show: "Next maintenance due: September 1, [year]"
```

---

## KEY PATTERNS (CRITICAL)

1. **DB safety**: `CASE WHEN col IS NULL THEN ? ELSE col END`
2. **Python execution**: `Desktop Commander:start_process` with `shell: cmd`
3. **Flask startup**: Wait for all index messages before testing
4. **BLM tenths**: T7N = 0070N. ALWAYS multiply by 10.
5. **No emojis in Python**: ASCII only.
6. **Aliquot reading**: NESW = NE quarter OF SW quarter (outside-in). Legal: NE1/4SW1/4.
7. **Section grid**: Standard = 5,280ft/side. QQ = 1,320ft/side.
8. **PLSS CadNSDI**: Layer 2 = Sections. Query by FRSTDIVNO + PLSSID LIKE pattern.
   Return geometry centroid for section center. Cache in DB.
9. **Course-and-distance format**: "NE corner bears N45d30'E, 1,320 ft from SW corner of Sec. 26"
   Use bearing in degrees-minutes format. Distance in feet.
10. **Combined PDF**: Use PyPDF2 PdfMerger to concatenate COL + site map.
11. **Waiver form**: Original signatures required — cannot be e-filed.
    Mailed or hand-delivered to BLM AZ State Office by September 1.
12. **Assessment work**: Self-certified under penalty of perjury. $100/claim/year.
    Keep photos, GPS tracks, dated notes as backup documentation.

---

## FILES YOU WILL READ

```
1. This file (SESSION_24_PROMPT.md)
2. backend/services/kmz_builder.py — get_claim_geometry(), _add_plss_grid_overlay()
3. backend/services/blm_mapserver.py — compute_plss_grid(), aliquot_to_legal()
4. backend/services/map_generator.py — generate_site_map(), generate_mcf100a()
5. backend/services/doc_generator.py — templates, _build_template_vars(), generate_col_pdf()
6. backend/routes/export.py — kit ZIP generation
7. backend/routes/enrich.py — enrichment pipeline
8. scripts/audit_claim_kit.py — existing 10-check audit
9. backend/services/plss_lookup.py — PLSS CadNSDI query patterns
```

## FILES YOU WILL CREATE

```
(none — all changes go into existing files)
```

## FILES YOU WILL MODIFY

```
backend/services/kmz_builder.py — rewrite get_claim_geometry() for aliquot-aligned positioning
backend/services/blm_mapserver.py — add get_section_centroid(), compute_course_and_distance_tie()
backend/services/map_generator.py — add PLSS tie text to site map + MCF100a
backend/services/doc_generator.py — add {{ plss_tie }} to COL templates, add generate_county_filing_pdf(),
                                     generate_waiver_pdf(), generate_assessment_affidavit(),
                                     generate_notice_intent_hold()
backend/routes/export.py — kit ZIP includes county_filing.pdf (combined COL+map), waiver form
backend/routes/enrich.py — add section centroid lookup to pipeline
backend/models/database.py — add section_centroid_lat/lon columns
scripts/audit_claim_kit.py — add checks 11-15
scripts/test_all_endpoints.py — add test for county_filing.pdf in kit
frontend/index.html — add "Generate Waiver" button, update filing instructions display
```

---

## CLAUDE CODE EXECUTION SEQUENCE

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_24_PROMPT.md

# Step 1: Read key files
type backend\services\kmz_builder.py
type backend\services\blm_mapserver.py
type backend\services\map_generator.py | more +500
type backend\services\doc_generator.py | more +300

# Step 2: Add get_section_centroid() to blm_mapserver.py (Task 1A)
# Step 3: Rewrite get_claim_geometry() in kmz_builder.py (Task 1B)
# Step 4: Add compute_course_and_distance_tie() to blm_mapserver.py (Task 2)
# Step 5: Add PLSS tie to map_generator.py + doc_generator.py (Task 2)
# Step 6: Create generate_county_filing_pdf() (Task 3)
# Step 7: Update export.py kit generation (Task 3)
# Step 8: Create generate_waiver_pdf() (Task 4)
# Step 9: Create assessment/NOI generators (Task 5)
# Step 10: Add audit checks 11-15 (Task 6)

# Step 11: Test
python scripts\test_all_endpoints.py

# Step 12: Test audit on Barking Irons
python scripts\audit_claim_kit.py AZ106329833
# Expected: all 15 checks pass, READY TO FILE

# Step 13: Generate kit for Barking Irons, inspect county_filing.pdf
curl -X POST "http://localhost:5000/api/export/kit" -d "serial_number=AZ106329833"
# Verify: county_filing.pdf has COL pages + site map page
# Verify: legal description includes aliquots
# Verify: GPS coordinates are within the aliquot QQ-section
# Verify: PLSS tie text present on site map

# Step 14: Test waiver form generation
# (endpoint or script — verify it pre-fills correctly)
```

---

## EDGE CASES

1. **PLSS CadNSDI may not have geometry for every section**: Some remote/unsurveyed
   areas lack polygon data. Fall back to claim GPS point for grid computation.

2. **Section centroids for fractional sections**: Sections along township boundaries
   may not be square (fractional lots). The centroid will still be approximately right.

3. **Course-and-distance tie precision**: We're computing from approximate grid corners,
   not actual PLSS survey monuments. State "approximate" in the tie description:
   "NE corner of claim bears approximately N45dE, 1,320 ft from SW corner of Sec. 26"
   ARS 27-203(B)(3) says the map should "set forth the boundaries and position of the claim
   with such accuracy as would permit a reasonably knowledgeable person to find and identify
   the claim on the ground" — approximate GPS-based ties satisfy this.

4. **PyPDF2 vs reportlab for merging**: Use PyPDF2's PdfMerger (simpler).
   Already in requirements.txt or install: `pip install PyPDF2`.

5. **Waiver form is NOT an e-filing**: Must be mailed with ORIGINAL signatures in blue ink.
   The pre-filled PDF is for printing, signing, and mailing. Make this VERY clear.

6. **Bridge claim double-fee**: If staking July-August, you pay maintenance for BOTH
   the current assessment year AND the next one starting September 1.
   The audit check should WARN during this window.

---

## SUMMARY

Session 24 makes the filing kit legally bulletproof:

1. **GPS-to-aliquot alignment** — discovery monument and cairns positioned at actual
   PLSS quarter-section coordinates, not generic offsets. Every document gets correct GPS.

2. **Course-and-distance tie** — ARS 27-203(C)(3) compliance. Bearing and distance
   from nearest section corner to claim corner on every site map.

3. **Combined COL + map** — single county_filing.pdf for mailing. No manual attachment.

4. **Small Miner's Waiver** — pre-filled BLM Form 3830-2 in the kit. Saves $200/yr/claim.

5. **Assessment work templates** — Affidavit + Notice of Intent to Hold, pre-filled.
   Plus clear instructions on what counts as $100 of work.

6. **15-check audit system** — catches GPS mismatches, missing PLSS ties, timeline
   warnings, and cross-references every data point against what goes on the legal docs.

After this session, a user can: run the audit, see READY TO FILE, print the kit,
drive to the claim, stake it, sign the docs, mail the county filing package, and
e-file on MLRS — with zero gaps in legal compliance.
