# SESSION 23 PROMPT — AZ Claim Sniper
# Generated: March 23, 2026 (end of Session 22)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need module internals.

Sessions 3-22 complete. All 17 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.
38 DB columns. Scorer v3 (9 signals). Docker files created. Deployment files ready.

---

## THE PROBLEM THIS SESSION SOLVES

The aliquot data from Session 19 tells us EXACTLY which quarter-quarter-sections
a claim covers (e.g. NENW = NE1/4 of NW1/4). But our legal documents, KMZ files,
and filing workflow DON'T USE THIS DATA YET. This creates three serious gaps:

**GAP 1 — Legal description is too vague.**
The COL currently says:
  "Township: T30N  Range: R17W  Section: 26"
But BLM MLRS and county recorders expect:
  "NE1/4NW1/4 of Section 26, T30N, R17W, Gila and Salt River Meridian"
Without the quarter-section, you're describing 640 acres instead of 40.
When you type the legal description into MLRS online, it asks for the subdivision.
If your COL says "Section 26" but MLRS says "NE1/4NW1/4 of Section 26" — discrepancy.

**GAP 2 — Staking geometry is generic, not PLSS-aligned.**
The KMZ currently generates a 933ft x 933ft square centered on a GPS point.
But a placer claim in NE1/4NW1/4 should be bounded by the actual PLSS quarter-section
lines — the legal boundaries defined by the original government survey. Your cairns
should be at PLSS corners, not arbitrary offset points. For ADJACENT claims especially,
placing cairns inside the wrong quarter-section = trespassing on an active claim.

**GAP 3 — ADJACENT claims need exclusion language.**
When you file on ground ADJACENT to an active claim, best practice is to explicitly
state what you're claiming AND what's excluded:
  "Claim covers NE1/4NW1/4 of Section 26.
   NOTE: SW1/4NW1/4 is held under active claim AZ102XXXXX (operator: Smith Mining LLC).
   This claim does NOT extend into the SW1/4NW1/4."
This protects you legally and shows BLM you've done your homework.

---

## SESSION 23 BUILD PLAN — 3 TASKS

---

### TASK 1: Aliquot-Based Legal Descriptions on All Documents

**Step 1a — Aliquot-to-legal-description converter:**

Add to `backend/services/blm_mapserver.py` (or new utility file):

```python
def aliquot_to_legal(code: str) -> str:
    """Convert BLM aliquot code to legal land description format.
    NENW -> NE1/4NW1/4
    SWSE -> SW1/4SE1/4
    SW   -> SW1/4 (half-section level, 2-char code)
    NE   -> NE1/4
    ENTIRE_SECTION -> (entire section)
    
    Read OUTSIDE-IN:
      NESW = NE quarter OF SW quarter
      First 2 chars = inner subdivision
      Last 2 chars = outer subdivision
    So NESW -> "NE1/4SW1/4" (the NE quarter of the SW quarter)
    """
    if code == "ENTIRE_SECTION":
        return "(entire section)"
    if len(code) == 2:
        return f"{code}1/4"
    if len(code) == 4:
        inner = code[:2]  # NE
        outer = code[2:]  # SW
        return f"{inner}1/4{outer}1/4"
    return code  # fallback

def build_legal_description(aliquots: list[str], section: str, township: str,
                            range_: str, county: str) -> str:
    """Build full legal land description from aliquot codes.
    
    Example output:
      "NE1/4NW1/4, NW1/4NW1/4, SE1/4NW1/4, SW1/4NW1/4 of Section 26,
       T30N, R17W, Gila and Salt River Meridian, Mohave County, Arizona"
    
    If aliquots is empty or None, fall back to section-level:
      "Section 26, T30N, R17W, Gila and Salt River Meridian, Mohave County, Arizona"
    """
    meridian = "Gila and Salt River Meridian"
    sec_str = f"Section {section.lstrip('0')}" if section else "Section ?"
    
    if aliquots and aliquots != ["ENTIRE_SECTION"]:
        legal_parts = [aliquot_to_legal(a) for a in aliquots]
        subdivision = ", ".join(legal_parts)
        return f"{subdivision} of {sec_str}, {township}, {range_}, {meridian}, {county} County, Arizona"
    else:
        return f"{sec_str}, {township}, {range_}, {meridian}, {county} County, Arizona"


def build_adjacent_exclusion(active_claims: list[dict]) -> str:
    """Build exclusion language for ADJACENT claims.
    
    Example output:
      "NOTE: The following aliquots within this section are held under active claims
       and are expressly EXCLUDED from this location:
       - SW1/4NW1/4 (active claim AZ102XXXXX, operator: Smith Mining LLC)
       - SE1/4NW1/4 (active claim AZ102YYYYY, operator: Smith Mining LLC)"
    """
    if not active_claims:
        return ""
    
    lines = ["NOTE: The following ground within this section is held under active",
             "mining claims and is expressly EXCLUDED from this location:"]
    for ac in active_claims:
        serial = ac.get("serial", "?")
        aliquots = ac.get("aliquots", [])
        # operator might be on the overlap result, not individual active claims
        legal = ", ".join(aliquot_to_legal(a) for a in aliquots)
        lines.append(f"  - {legal} (active claim {serial})")
    return "\n".join(lines)
```

**Step 1b — Update ALL document templates in doc_generator.py:**

Replace the current LEGAL DESCRIPTION block in COL_PLACER_TEMPLATE and COL_LODE_TEMPLATE:

OLD:
```
LEGAL DESCRIPTION:
County: {{ county }}, Arizona
Township: {{ township }}  Range: {{ range_ }}  Section: {{ section_ }}
Meridian: Gila and Salt River
PLSS Reference: {{ plss_raw }}
```

NEW:
```
LEGAL DESCRIPTION:
{{ legal_description }}
PLSS Reference: {{ plss_raw }}
{% if adjacent_exclusion %}

{{ adjacent_exclusion }}
{% endif %}
```

Do the same for:
- COL_LODE_TEMPLATE (same legal description block)
- NOTICE_PLACER_TEMPLATE (replace the Township/Range/Section lines)
- NOTICE_LODE_TEMPLATE (same)

The `legal_description` and `adjacent_exclusion` template vars come from the
new functions above. Wire them in the `generate_col_pdf()` and `generate_notice_pdf()`
functions where the template context dict is built.

**Step 1c — Update MCF100a metadata block in map_generator.py:**

The MCF100a (BLM Mining Claim Map) has a metadata table around line 520.
Currently it shows "Township / Range / Sec: T30N  R17W  Sec. 26".
Add a new row ABOVE it:

```python
("Legal Description:", legal_description),  # NEW — full aliquot description
("Township / Range / Sec:", f"{township}  {range_}  Sec. {section_}"),
```

**Step 1d — Where to get aliquots for the template context:**

When generating documents, the claim's aliquots are in the DB `aliquots` column
(comma-separated string, e.g. "NENW,NWNW,SENW,SWNW"). The aliquot_overlap column
has the full JSON with active_claims list for exclusion language.

In generate_col_pdf() and generate_notice_pdf():
```python
# Get aliquots from DB
aliquots_str = claim.get("aliquots") or ""
aliquots_list = [a.strip() for a in aliquots_str.split(",") if a.strip()]

# Build legal description
legal_desc = build_legal_description(
    aliquots_list, claim["section_"], claim["township"], claim["range_"], claim["county"]
)

# Build adjacent exclusion (only if ADJACENT status)
adjacent_text = ""
overlap_json = claim.get("aliquot_overlap")
if overlap_json:
    import json
    overlap = json.loads(overlap_json)
    if overlap.get("status") == "ADJACENT":
        adjacent_text = build_adjacent_exclusion(overlap.get("active_claims", []))

# Add to template context
context["legal_description"] = legal_desc
context["adjacent_exclusion"] = adjacent_text
```

If aliquots are empty (claim not yet enriched via MapServer), fall back to
the section-level description — same as current behavior, no regression.

---

### TASK 2: Filing Audit Tools

**WHY**: Before you drive to a claim, print kit, stake, notarize, and mail — you need
to be 100% certain everything matches. The audit system catches mismatches between:
- DB data vs what's on the printed documents
- KMZ polygon vs aliquot boundaries
- Legal description on COL vs what you'll type into BLM MLRS
- GPS coordinates vs PLSS quarter-section location
- Active claim status (could have changed since last check)

**New script**: `scripts/audit_claim_kit.py`

This is the preflight checklist. Run it on any claim before going to the field.

```python
"""
Pre-filing audit for a single claim.
Checks every data point that will appear on legal documents.
Run: python scripts/audit_claim_kit.py AZ106329833
"""
import sys, os, json, sqlite3
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from backend.models.database import get_conn

def audit(serial: str):
    conn = get_conn()
    conn.row_factory = sqlite3.Row
    row = conn.execute("SELECT * FROM claims WHERE serial_number=?", (serial,)).fetchone()
    if not row:
        print(f"[FAIL] Claim {serial} not found in DB")
        return
    claim = dict(row)
    
    passes = 0
    fails = 0
    warns = 0
    
    def ok(msg):
        nonlocal passes; passes += 1; print(f"  [OK]   {msg}")
    def fail(msg):
        nonlocal fails; fails += 1; print(f"  [FAIL] {msg}")
    def warn(msg):
        nonlocal warns; warns += 1; print(f"  [WARN] {msg}")
    
    print(f"\n{'='*70}")
    print(f"PREFLIGHT AUDIT: {serial} ({claim.get('name', '?')})")
    print(f"{'='*70}\n")

    # ── 1. IDENTITY CHECKS ──
    print("--- 1. IDENTITY ---")
    if claim.get("serial_number"):
        ok(f"Serial: {claim['serial_number']}")
    else:
        fail("No serial number")
    
    if claim.get("name"):
        ok(f"Name: {claim['name']}")
    else:
        warn("No claim name (you'll need one for filing)")
    
    if claim.get("county"):
        ok(f"County: {claim['county']}")
    else:
        fail("No county -- cannot determine recorder office")

    # ── 2. PLSS + ALIQUOT CHECKS ──
    print("\n--- 2. PLSS + ALIQUOTS ---")
    twp = claim.get("township")
    rng = claim.get("range_")
    sec = claim.get("section_")
    
    if twp and rng and sec:
        ok(f"PLSS: {twp} {rng} Section {sec}")
    else:
        fail(f"Incomplete PLSS: T={twp} R={rng} S={sec}")
    
    aliquots_str = claim.get("aliquots") or ""
    aliquots = [a.strip() for a in aliquots_str.split(",") if a.strip()]
    if aliquots:
        ok(f"Aliquots: {', '.join(aliquots)}")
        # Validate aliquot format
        import re
        for a in aliquots:
            if a == "ENTIRE_SECTION":
                warn("ENTIRE_SECTION aliquot -- BLM mapped to section level only, no subdivision")
            elif not re.match(r'^[NSEW]{2,4}$', a):
                fail(f"Invalid aliquot format: {a}")
    else:
        fail("No aliquots -- legal description will be section-level only. Run Enrich first.")
    
    # ── 3. GPS vs PLSS CONSISTENCY ──
    print("\n--- 3. GPS vs PLSS ---")
    lat = claim.get("latitude")
    lon = claim.get("longitude")
    if lat and lon:
        ok(f"GPS: {lat}, {lon}")
        # Check GPS is roughly in AZ
        if not (31.0 < lat < 37.0 and -115.0 < lon < -109.0):
            fail(f"GPS outside Arizona bounds: {lat}, {lon}")
    else:
        fail("No GPS coordinates -- cannot generate KMZ or site map")

    # ── 4. LAND STATUS ──
    print("\n--- 4. LAND STATUS ---")
    land = claim.get("land_status")
    if land in ("BLM", "USFS"):
        ok(f"Land status: {land} (open to mineral entry)")
    elif land:
        fail(f"Land status: {land} -- NOT OPEN to mineral entry. DO NOT FILE.")
    else:
        fail("No land status -- run Enrich to check")
    
    # ── 5. ALIQUOT OVERLAP STATUS ──
    print("\n--- 5. OVERLAP STATUS ---")
    overlap_json = claim.get("aliquot_overlap")
    if overlap_json:
        try:
            overlap = json.loads(overlap_json)
            status = overlap.get("status", "UNKNOWN")
            if status == "CLEAR":
                ok(f"Aliquot status: CLEAR -- no active claims in section")
            elif status == "ADJACENT":
                warn(f"Aliquot status: ADJACENT -- active claims in section but YOUR aliquots appear open")
                active = overlap.get("active_claims", [])
                for ac in active:
                    print(f"         Active: {ac.get('serial','?')} aliquots={ac.get('aliquots',[])}")
                warn("VERIFY on BLM MLRS Research Map before staking. Confirm aliquots don't overlap.")
            elif status == "OVERLAP":
                fail(f"Aliquot status: OVERLAP -- your aliquots conflict with active claim(s)")
                fail("DO NOT FILE. Ground is occupied.")
            else:
                warn(f"Aliquot status: {status} -- MapServer may have been unreachable. Re-run Enrich.")
        except:
            warn("Could not parse aliquot_overlap JSON")
    else:
        fail("No aliquot analysis -- run Enrich or aliquot-check endpoint first")

    # ── 6. DATES ──
    print("\n--- 6. DATES ---")
    blm_loc = claim.get("blm_location_date")
    blm_disp = claim.get("blm_disposition_date")
    csv_loc = claim.get("location_date")
    csv_disp = claim.get("disposition_date")
    
    if blm_disp:
        ok(f"Real forfeiture date (Table 3): {blm_disp}")
    elif csv_disp:
        warn(f"CSV disposition date: {csv_disp} -- this is a RECORD timestamp, not the legal date")
        warn("Run Enrich to get real dates from BLM Table 3 (if available)")
    else:
        warn("No forfeiture date available")
    
    if blm_loc:
        ok(f"Real location date (Table 3): {blm_loc}")
    elif csv_loc:
        warn(f"CSV location date: {csv_loc} -- record timestamp, not legal date")
    
    # ── 7. MINERAL + TYPE ──
    print("\n--- 7. CLAIM TYPE + MINERAL ---")
    ctype = claim.get("claim_type")
    mineral = claim.get("mineral")
    if ctype in ("placer", "lode"):
        ok(f"Claim type: {ctype}")
    else:
        warn(f"Claim type: {ctype or 'unknown'} -- verify before selecting COL template")
    
    if mineral and mineral != "unknown":
        ok(f"Mineral: {mineral}")
    else:
        warn("Mineral: unknown -- COL will say 'valuable mineral deposits'. Consider MRDS enrichment.")

    # ── 8. DOCUMENT CROSS-CHECK ──
    print("\n--- 8. DOCUMENT CROSS-CHECK ---")
    # Build what the legal description WILL say and verify it looks right
    from backend.services.blm_mapserver import aliquot_to_legal, build_legal_description
    legal_desc = build_legal_description(aliquots, sec, twp, rng, claim.get("county",""))
    print(f"  Legal description that will appear on COL/Notice:")
    print(f"    \"{legal_desc}\"")
    
    if aliquots and aliquots != ["ENTIRE_SECTION"]:
        ok("Legal description includes quarter-section subdivision")
    else:
        warn("Legal description is section-level only -- MLRS will ask for subdivision")
    
    # ── 9. MLRS CROSS-REFERENCE ──
    print("\n--- 9. MLRS CROSS-REFERENCE ---")
    print("  When filing at mlrs.blm.gov, you will enter:")
    print(f"    State: AZ")
    print(f"    Meridian: 14 (Gila and Salt River)")
    if twp:
        # Parse direction
        import re
        m = re.match(r'T(\d+)([NS])', twp)
        if m:
            print(f"    Township: {m.group(1)} {m.group(2)}")
    if rng:
        m = re.match(r'R(\d+)([EW])', rng)
        if m:
            print(f"    Range: {m.group(1)} {m.group(2)}")
    if sec:
        print(f"    Section: {sec.lstrip('0')}")
    if aliquots:
        print(f"    Subdivision: {', '.join(aliquot_to_legal(a) for a in aliquots)}")
    print("  VERIFY these match your COL before submitting.")
    ok("MLRS field values generated for cross-reference")

    # ── 10. NURE + DISTRICT ──
    print("\n--- 10. GEOLOGICAL CONFIDENCE ---")
    nure_score = claim.get("nure_anomaly_score")
    if nure_score and nure_score >= 0.7:
        ok(f"NURE anomaly score: {nure_score} -- geochemistry CONFIRMS target mineral")
    elif nure_score and nure_score > 0:
        warn(f"NURE anomaly score: {nure_score} -- some geochemical signal, not a direct match")
    elif nure_score == 0:
        warn("NURE anomaly score: 0.0 -- no NURE samples nearby OR no anomalies found")
    else:
        warn("No NURE data -- run Enrich")
    
    prod_count = claim.get("district_producer_count") or 0
    if prod_count >= 3:
        ok(f"District: {prod_count} past/active producers within 5mi -- strong mining district")
    elif prod_count > 0:
        ok(f"District: {prod_count} producer(s) within 5mi")
    else:
        warn("No known producers within 5mi")
    
    # ── VERDICT ──
    print(f"\n{'='*70}")
    print(f"AUDIT RESULT: {passes} OK, {warns} WARN, {fails} FAIL")
    if fails > 0:
        print(f"STATUS: HOLD -- {fails} issue(s) must be resolved before filing")
    elif warns > 3:
        print(f"STATUS: CAUTION -- review warnings before proceeding")
    else:
        print(f"STATUS: READY TO FILE")
    print(f"{'='*70}\n")
    
    conn.close()

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python scripts/audit_claim_kit.py <serial_number>")
        sys.exit(1)
    audit(sys.argv[1])
```

**Step 2b — API endpoint for audit:**

Add `GET /api/claims/audit/<serial>` to claims.py:
- Runs the same checks as the script
- Returns JSON: `{status: "READY"|"CAUTION"|"HOLD", checks: [...], passes, warns, fails}`
- Frontend can show a "Preflight Audit" button in Step 03 enrichment panel
- Green checkmark = READY, amber = CAUTION, red = HOLD

**Step 2c — Kit consistency validator:**

After generating a kit ZIP, verify the generated PDFs match the DB data.

New function in `scripts/audit_claim_kit.py` (or separate script):

```python
def audit_generated_kit(serial: str):
    """Open the generated kit ZIP, extract PDFs, verify contents match DB.
    Uses PyPDF2 or pdfplumber to extract text from each PDF.
    
    Checks:
    1. COL.pdf contains the correct legal_description (aliquot-level)
    2. COL.pdf contains the correct serial number
    3. COL.pdf locator name matches .env LOCATOR_NAME
    4. Notice.pdf legal description matches COL.pdf
    5. MCF100a.pdf township/range/section matches DB
    6. Site map GPS coordinates match DB lat/lon
    7. KMZ discovery monument coords match DB lat/lon
    8. GPX waypoint coords match DB lat/lon
    9. Filing instructions has correct county recorder address
    10. Envelope has correct recorder address + fee
    11. If ADJACENT: COL contains exclusion language
    12. All 9 expected files present in ZIP
    """
```

---

### TASK 3: PLSS Quarter-Section Geometry for KMZ

**WHY**: Currently the KMZ generates a generic 933ft x 933ft square centered on a
GPS point. But the actual PLSS quarter-section boundaries are defined by the BLM
survey and may not align with an arbitrary square. For ADJACENT claims, the difference
matters — your cairns need to be INSIDE the correct quarter-section, not straddling
the boundary into an active claim's territory.

**Data source**: We already use the BLM PLSS CadNSDI service:
`gis.blm.gov/arcgis/rest/services/Cadastral/BLM_Natl_PLSS_CadNSDI/MapServer`

This service has layers for:
- Layer 1: Township boundaries (what we use now for GPS->PLSS)
- Layer 2: **Section boundaries** (640-acre sections)  
- Layer 3: **Quarter-section boundaries** (160-acre quarters: NE, NW, SE, SW)

We DON'T need quarter-quarter-section geometry (the PLSS survey only goes down
to quarter-section in most of AZ). A 20-acre claim is staked WITHIN a quarter-section
using measurements from the quarter-section corners.

**Implementation approach (pragmatic, not perfectionist):**

Rather than querying exact survey geometry (complex, slow), use computed PLSS grid lines:

A standard section is 1 mile x 1 mile = 5,280ft per side.
Quarter-sections split it into 4 quadrants of 2,640ft per side.
Quarter-quarter-sections split each quarter into 4 again: 1,320ft per side (~40 acres).

Given the section centroid GPS (which we already compute from PLSS), calculate the
approximate quarter-section and quarter-quarter-section grid:

```python
def compute_plss_grid(section_center_lat, section_center_lon):
    """Compute approximate PLSS grid lines for a section.
    Returns dict of quarter-quarter-section centroids and corner coordinates.
    
    Section layout (looking north):
    +--------+--------+--------+--------+
    | NWNW   | NENW   | NWNE   | NENE   |
    +--------+--------+--------+--------+
    | SWNW   | SENW   | SWNE   | SENE   |
    +--------+--------+--------+--------+
    | NWSW   | NESW   | NWSE   | NESE   |
    +--------+--------+--------+--------+
    | SWSW   | SESW   | SWSE   | SESE   |
    +--------+--------+--------+--------+
    
    Each cell is ~1,320ft x 1,320ft (~40 acres).
    A 20-acre claim fits inside one cell.
    """
    # Half-section offset in degrees (2,640ft)
    half_sec_lat = 2640.0 / 364567.0  # ~0.00724 degrees
    half_sec_lon = 2640.0 / 305820.0  # ~0.00863 degrees
    
    # Quarter-quarter offset (1,320ft)
    qq_lat = 1320.0 / 364567.0  # ~0.00362 degrees
    qq_lon = 1320.0 / 305820.0  # ~0.00432 degrees
    
    # Section corners
    n = section_center_lat + half_sec_lat
    s = section_center_lat - half_sec_lat
    e = section_center_lon + half_sec_lon
    w = section_center_lon - half_sec_lon
    
    # Build 4x4 grid of QQ-section centroids
    grid = {}
    # Row/col layout: row 0=north, row 3=south; col 0=west, col 3=east
    qq_names = [
        ["NWNW", "NENW", "NWNE", "NENE"],
        ["SWNW", "SENW", "SWNE", "SENE"],
        ["NWSW", "NESW", "NWSE", "NESE"],
        ["SWSW", "SESW", "SWSE", "SESE"],
    ]
    for row in range(4):
        for col in range(4):
            # Centroid of each QQ cell
            cell_lat = n - qq_lat * (2 * row + 1) / 2
            cell_lon = w + qq_lon * (2 * col + 1) / 2
            name = qq_names[row][col]
            grid[name] = {
                "centroid": (cell_lat, cell_lon),
                "corners": {
                    "nw": (n - qq_lat * row, w + qq_lon * col),
                    "ne": (n - qq_lat * row, w + qq_lon * (col + 1)),
                    "se": (n - qq_lat * (row + 1), w + qq_lon * (col + 1)),
                    "sw": (n - qq_lat * (row + 1), w + qq_lon * col),
                }
            }
    return grid
```

**Use the grid in KMZ builder (kmz_builder.py):**

When generating the KMZ for a claim that has aliquots:
1. Compute the PLSS grid from the section centroid
2. Look up the claim's aliquot codes in the grid
3. Use the QQ-section corners as the claim polygon boundary (instead of generic offset)
4. Add grid overlay lines showing all QQ boundaries in the section
5. Color-code: green = your aliquots, red = active claim aliquots, gray = unoccupied

This gives the user a KMZ that shows:
- Exactly which 40-acre parcels they're claiming (green polygon)
- Exactly which parcels are occupied by active claims (red polygon)
- Which parcels are open (gray/white)
- Grid lines showing where to place corner cairns

**Fallback**: If no aliquots available, use the existing generic square method.
This is backward-compatible — old claims without MapServer data still work.

**For ADJACENT claims**: The KMZ becomes CRITICAL. It shows:
- YOUR green polygon: "Stake here"
- RED polygon next door: "Active claim — do NOT cross this line"
- Grid line between them: "This is the approximate quarter-section boundary"

---

## KEY PATTERNS (CRITICAL)

1. **DB safety**: `CASE WHEN col IS NULL THEN ? ELSE col END`
2. **Python execution**: `Desktop Commander:start_process` with `shell: cmd`
3. **Flask startup**: Wait for 3 index messages before testing
4. **BLM tenths**: T7N = 0070N. ALWAYS multiply by 10.
5. **No emojis in Python**: ASCII only.
6. **Aliquot reading order**: NESW = NE quarter OF SW quarter (outside-in).
   First 2 chars = inner, last 2 = outer. Legal form: NE1/4SW1/4.
7. **Section grid**: Standard section = 5,280ft per side. QQ = 1,320ft per side.
   Computed from section centroid, not surveyed points. Accurate to ~50ft in AZ.
8. **Template fallback**: If aliquots are empty, legal_description falls back to
   section-level. No regression for unenriched claims.
9. **ADJACENT exclusion**: Only include exclusion language when aliquot_overlap
   status is ADJACENT. CLEAR claims don't need it. OVERLAP shouldn't be filed at all.

---

## FILES YOU WILL CREATE

```
scripts/audit_claim_kit.py — preflight audit (10 checks + kit PDF validation)
```

## FILES YOU WILL MODIFY

```
backend/services/blm_mapserver.py — add aliquot_to_legal(), build_legal_description(),
                                     build_adjacent_exclusion(), compute_plss_grid()
backend/services/doc_generator.py — update ALL 4 templates with {{ legal_description }}
                                     and {{ adjacent_exclusion }}, update context builders
backend/services/map_generator.py — add legal_description row to MCF100a metadata
backend/services/kmz_builder.py — use PLSS grid for polygon when aliquots available,
                                   add grid overlay, color-code active vs target aliquots
backend/routes/claims.py — add GET /api/claims/audit/<serial> endpoint
frontend/index.html — add "Preflight Audit" button in Step 03
scripts/test_all_endpoints.py — add test 18: audit endpoint
```

---

## CLAUDE CODE EXECUTION SEQUENCE

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_23_PROMPT.md

# Step 1: Read key files
type backend\services\doc_generator.py
type backend\services\map_generator.py
type backend\services\kmz_builder.py
type backend\services\blm_mapserver.py

# Step 2: Add converter functions to blm_mapserver.py (Task 1a)
#   aliquot_to_legal(), build_legal_description(), build_adjacent_exclusion()

# Step 3: Update doc_generator.py templates (Task 1b)
#   All 4 templates get {{ legal_description }} + {{ adjacent_exclusion }}

# Step 4: Update map_generator.py MCF100a (Task 1c)

# Step 5: Create audit_claim_kit.py (Task 2)
# Step 6: Add /api/claims/audit/<serial> endpoint (Task 2b)

# Step 7: Add compute_plss_grid() + update kmz_builder.py (Task 3)

# Step 8: Test
python scripts\test_all_endpoints.py
python scripts\audit_claim_kit.py AZ106329833
python scripts\audit_claim_kit.py AZ102120786

# Step 9: Generate kit for Barking Irons, inspect PDFs
# Verify legal description shows aliquot subdivisions
curl -X POST "http://localhost:5000/api/export/kit" -d "serial_number=AZ106329833"
```

