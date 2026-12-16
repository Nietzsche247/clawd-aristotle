# SESSION 19 PROMPT — AZ Claim Sniper
# Generated: March 23, 2026 (end of Session 18)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need specific details
about a module's internals or the DB schema. This file has your full build plan.

Sessions 3-18 complete. All 15 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.

---

## THE PROBLEM YOU ARE SOLVING

Currently the app hides ANY section that has active claims (986 of 1,773 claims hidden).
But a section = 640 acres with up to 32 quarter-quarter-sections (40-acre parcels).
A forfeited 20-acre claim might sit on NESW quarter while active claims sit on NWSE.
That means NO OVERLAP — the ground is open. But our blunt filter hides it.

**The goal**: Turn "9 active in section = STOP" into:
- "Active claim AZ102XXX covers NW¼SE¼, your target covers NE¼SW¼ = NO OVERLAP, proceed with caution"
- "Active claim AZ102XXX covers NE¼SW¼, your target covers NE¼SW¼ = DIRECT OVERLAP, do not stake"
- "No active claims share your aliquots = CLEAR, section is open at your location"

This is the Freeport-level intelligence that makes the tool actually useful in the field.

---

## BLM LR2000 MAP LAYERS (what the screenshots show)

We verified these visually on the BLM LR2000 Research Map:
- **Blue hatched (single diagonal)** = Active lode claims (miners currently paying $200/yr)
- **Blue cross-hatched (both diagonals)** = Active placer claims
- **Magenta/pink outlines** = Closed/forfeited claims (our targets)
- **Green bold outlines** = Access rights (ROW, easements, right-of-way)
- **Light blue solid fill** = Highlighted/selected claim (search result)
- **Yellow/tan fill** = State Trust or private land (not open to mineral entry)

---

## BLM MAPSERVER — YOUR PRIMARY DATA SOURCE FOR THIS SESSION

Base URL: https://gis.blm.gov/nlsdb/rest/services/Mining_Claims/MiningClaims/MapServer

### Layers:
| Layer | Name | Type | Use |
|-------|------|------|-----|
| 0 | Case | Polygon | All claims (active+closed), has geometry + SF_ID |
| 1 | Active Mining Claims | Polygon | **ACTIVE claims only**, queryable by CSE_META LIKE pattern |
| 2 | Closed Mining Claims | Polygon | Closed claims, has OPRTR (operator/owner!), CMMDTY, geometry |
| 3 | NLSDB_LND_HIST | Table (no geometry) | **ACTION HISTORY** — real dates per claim via SF_ID |

### Key Fields (Layers 0/1/2):
- `CSE_NR` — serial number (e.g. "AZ106329833")
- `CSE_NAME` — claim name (e.g. "BARKING IRONS")
- `SF_ID` — Salesforce ID (links to Table 3 action history)
- `CSE_META` — **THE CRITICAL FIELD** — contains full PLSS + aliquot codes
- `BLM_PROD` — product type ("Placer Claim", "Lode Claim")
- `RCRD_ACRS` — acreage (Case Group level, not individual)
- `CSE_DISP` — disposition status ("Closed", etc.)
- `ADMIN_STATE` — state code ("AZ")
- `OPRTR` — **OPERATOR/OWNER NAME** (Layer 2 only! — e.g. "Freeport-McMoRan")
- `CMMDTY` — commodity (Layer 2 only)

### Table 3 Fields (NLSDB_LND_HIST):
- `SF_ID` — links to Layer 0/1/2 SF_ID
- `ACTN_CD` — action code (e.g. "395", "239")
- `ACTN_DT` — action date as epoch milliseconds (divide by 1000 for Python datetime)
- `ACTN_DESC` — description (e.g. "LOCATION NOTICE RECD", "Claim Null and Void")
- `LND_STS_CD` — land status code
- `DOCUMENT_URL` — sometimes has document links

### CSE_META Format (THE ALIQUOT DATA):
```
"AZ 14 0130S 0060W 016 NESW | AZ 14 0130S 0060W 016 NWSE | AZ 14 0130S 0060W 017 SESW"
```
Fields per pipe-delimited segment:
  [STATE] [MERIDIAN] [TOWNSHIP_TENTHS] [RANGE_TENTHS] [SECTION] [ALIQUOT1] [ALIQUOT2?]

Aliquot codes are quarter-quarter-sections read OUTSIDE-IN:
- NESW = NE quarter of SW quarter = 40-acre parcel in south-center-west of section
- NWSE = NW quarter of SE quarter = 40-acre parcel in south-center-east
- A single claim can span MULTIPLE aliquots (multiple pipe segments with same section)
- A claim group can span MULTIPLE SECTIONS (different section numbers in segments)

BLM only requires claims be identified down to the affected quarter section(s).
This is the finest granularity available — and it's enough for overlap detection.

### Proven Query Patterns (from scripts/probe_blm_mapserver.py):

```python
# Get SF_ID for a closed claim by serial number
GET /MapServer/2/query?where=CSE_NR='AZ102120786'&outFields=SF_ID,CSE_NAME,CSE_META,OPRTR&returnGeometry=false&f=json

# Get action history by SF_ID
GET /MapServer/3/query?where=SF_ID='a023d000009k1g4AAA'&outFields=ACTN_CD,ACTN_DT,ACTN_DESC,LND_STS_CD&orderByFields=ACTN_DT ASC&returnGeometry=false&f=json

# Get active claims in a specific section (MTRS filter)
GET /MapServer/1/query?where=CSE_META LIKE '%0130S 0060W 016%' AND ADMIN_STATE='AZ'&outFields=CSE_NR,CSE_NAME,BLM_PROD,CSE_META,RCRD_ACRS&returnGeometry=false&f=json
```

MaxRecordCount = 2000. Rate limit: be polite (1 req/sec for batch, no limit for single lookups).

---

## SESSION 19 BUILD PLAN — 3 TASKS IN PRIORITY ORDER

---

### TASK 1: Aliquot-Level Overlap Detection (MOST IMPORTANT)

**New service module**: `backend/services/blm_mapserver.py`

**Step 1a — CSE_META parser function:**
```python
def parse_cse_meta(cse_meta: str) -> list[dict]:
    """Parse CSE_META into list of {state, meridian, township, range, section, aliquots}"""
    # Split on " | " (pipe with spaces)
    # Each segment: "AZ 14 0130S 0060W 016 NESW"  or  "AZ 14 0130S 0060W 016 NESW NWSE"
    # May have 1 or 2 aliquot codes after the section number
    # Return list of dicts with parsed components
    # Group by section — multiple segments with same section = multiple aliquots for that section
```

**Step 1b — Aliquot overlap comparison:**
```python
def check_aliquot_overlap(target_aliquots: set[str], active_aliquots: set[str]) -> str:
    """Compare two sets of aliquot codes.
    Returns: 'CLEAR' (no overlap), 'OVERLAP' (direct conflict), 'ADJACENT' (same section, no shared aliquots)
    """
    overlap = target_aliquots & active_aliquots
    if overlap:
        return 'OVERLAP'
    elif active_aliquots:  # active claims exist but no shared aliquots
        return 'ADJACENT'
    else:
        return 'CLEAR'
```

**Step 1c — Active claims query for a section:**
```python
def get_active_claims_in_section(twp_tenths: str, rng_tenths: str, section: str) -> list[dict]:
    """Query Layer 1 for active claims matching township/range/section.
    Returns list of {serial, name, product, aliquots, acreage, cse_meta}
    """
    # Build LIKE pattern from PLSS: '%0130S 0060W 016%'
    # Query: /MapServer/1/query?where=CSE_META LIKE '{pattern}' AND ADMIN_STATE='AZ'
    # Parse CSE_META from each result to extract aliquots
    # IMPORTANT: filter results to ONLY the target section (CSE_META may span multiple sections)
```

**Step 1d — Get our claim's aliquots:**
```python
def get_claim_aliquots(serial: str) -> list[dict]:
    """Query Layer 2 (closed) or Layer 0 (all) by CSE_NR to get our claim's CSE_META.
    Parse and return aliquots per section.
    Also extract: SF_ID, OPRTR (owner name), CMMDTY (commodity).
    Cache SF_ID in DB for Table 3 lookups later.
    """
```

**Step 1e — Master overlap analysis function:**
```python
def analyze_claim_overlap(serial: str, township: str, range_: str, section: str) -> dict:
    """Full aliquot-level overlap analysis for a claim.
    1. Get our claim's aliquots from Layer 2 (by CSE_NR)
    2. Get active claims in same section from Layer 1 (by MTRS LIKE pattern)
    3. Parse both sets of aliquots
    4. Compare: CLEAR / OVERLAP / ADJACENT
    5. Return detailed result:
       {
         "status": "OVERLAP" | "ADJACENT" | "CLEAR",
         "our_aliquots": ["NESW", "NWSW"],
         "active_claims": [
           {"serial": "AZ102XXX", "name": "FREEPORT 1", "aliquots": ["NESW"], "overlap": True},
           {"serial": "AZ102YYY", "name": "FREEPORT 2", "aliquots": ["SWNW"], "overlap": False}
         ],
         "overlapping_aliquots": ["NESW"],  # the specific parcels in conflict
         "open_aliquots": ["NWSW"],          # parcels that are open
         "operator": "Freeport-McMoRan"      # from OPRTR field if available
       }
    """
```

**Step 1f — Wire into existing systems:**

1. **New DB columns**: Add to `database.py` schema:
   - `aliquots TEXT` — comma-separated aliquot codes for this claim
   - `blm_sf_id TEXT` — Salesforce ID (cache for Table 3 lookups)
   - `aliquot_overlap TEXT` — JSON blob from analyze_claim_overlap()
   - `blm_operator TEXT` — operator/owner name from OPRTR field

2. **New API endpoint**: `GET /api/claims/aliquot-check/<serial>`
   - Calls analyze_claim_overlap()
   - Returns full overlap analysis JSON
   - Cache result in DB (aliquot_overlap column) to avoid repeated API calls
   - Add to claims.py blueprint

3. **Enrich pipeline** (enrich.py): Add as Step 6 after MRDS:
   - Call get_claim_aliquots() to populate aliquots + blm_sf_id + blm_operator
   - Call analyze_claim_overlap() and store result
   - Only if claim has GPS and township/range/section in DB

4. **Frontend (index.html)**:
   - Location context block: replace binary "STOP: N ACTIVE" with aliquot detail
   - OVERLAP = red banner: "DIRECT OVERLAP — Active claim [serial] ([owner]) covers [aliquots]"
   - ADJACENT = amber banner: "Active claims in section but YOUR aliquots are OPEN"
   - CLEAR = green banner (existing behavior)
   - Safety filter: ADJACENT claims shown (amber), OVERLAP still hidden by default
   - Step 01 table: new badge colors (red=OVERLAP, amber=ADJACENT, green=CLEAR)

**Step 1g — PLSS tenths conversion helper:**

Your DB stores township as "T30N" and range as "R17W". The MapServer CSE_META uses
tenths notation: "0300N" and "0170W". You already have conversion logic in plss_lookup.py
(_twp_to_csv_key). Reuse or copy that pattern:

```python
def _db_plss_to_tenths(township: str, range_: str) -> tuple[str, str]:
    """Convert DB format T30N/R17W to tenths format 0300N/0170W for MapServer queries."""
    # T30N -> strip T, extract digits and direction
    # Multiply digits by 10, zero-pad to 4 digits, append direction
    # T30N -> 0300N, R17W -> 0170W
    # CRITICAL: BLM tenths = value * 10. T7N = 0070N, NOT 0700N.
```

**Step 1h — Test with Barking Irons (AZ106329833):**

This is the test case from the screenshots. T30N R17W S26, Mohave.
- Our app says: 0 active in section, 21 active in township
- MapServer Layer 1 query: CSE_META LIKE '%0300N 0170W 026%' AND ADMIN_STATE='AZ'
- Should return 0 active claims (confirming our data)
- Then test AJO 244 (T13S R6W S16): should return 9 active Freeport claims
- Parse their CSE_META to get aliquots, compare against AJO 244's aliquots

---

### TASK 2: BLM MapServer Table 3 — Real Dates

**WHY**: Our CSV dates are WRONG. Created/Modified = record timestamps, not legal dates.
Users see incorrect location/forfeiture dates. Table 3 has the real ones.

**Add to blm_mapserver.py:**

```python
def get_case_details(serial: str) -> dict | None:
    """Query Layer 2 by CSE_NR. Returns SF_ID, CSE_META, OPRTR, CMMDTY, RCRD_ACRS.
    This is the single source-of-truth query for a closed claim.
    Cache SF_ID in DB to avoid re-querying.
    """
    # GET /MapServer/2/query?where=CSE_NR='{serial}'&outFields=SF_ID,CSE_META,OPRTR,CMMDTY,RCRD_ACRS&returnGeometry=false&f=json

def get_action_history(sf_id: str) -> list[dict]:
    """Query Table 3 by SF_ID. Returns list of {date, code, description, land_status}.
    Dates come as epoch milliseconds — convert: datetime.fromtimestamp(ms/1000)
    """
    # GET /MapServer/3/query?where=SF_ID='{sf_id}'&outFields=ACTN_CD,ACTN_DT,ACTN_DESC,LND_STS_CD&orderByFields=ACTN_DT ASC&returnGeometry=false&f=json

def extract_real_dates(history: list[dict]) -> dict:
    """From action history, extract:
    - location_date: first action with ACTN_CD='395' or '403' (LOCATION NOTICE RECD)
    - disposition_date: last action with 'Null and Void' or 'Closed' in ACTN_DESC
    Returns: {"location_date": "2021-11-18", "disposition_date": "2024-06-10"}
    """
```

**Wire into existing systems:**

1. **New DB columns** (add to database.py):
   - `blm_location_date TEXT` — real location date from Table 3
   - `blm_disposition_date TEXT` — real forfeiture/void date from Table 3

2. **Enrich pipeline** (enrich.py): After calling get_case_details() in Task 1:
   - If SF_ID obtained, call get_action_history(sf_id)
   - Call extract_real_dates(history) and store in DB
   - UPDATE claims SET blm_location_date=?, blm_disposition_date=? WHERE serial_number=?
   - Use CASE WHEN col IS NULL pattern to not overwrite existing real dates

3. **Doc generator** (doc_generator.py):
   - Update _get_claim_dates() or equivalent to prefer blm_location_date over disposition_date
   - Envelope text: use real forfeiture date for deadline calculation
   - Filing instructions: use real dates

4. **Frontend** (index.html):
   - Enrichment panel: show real dates with "(verified)" tag
   - If real dates differ from CSV dates by >7 days, show amber note explaining discrepancy
   - Location context: show real location date and forfeiture date

5. **Scorer** (scorer.py):
   - owner_tenure_days should use real dates when available
   - tenure = blm_disposition_date - blm_location_date (if both exist)

**Test**: Run on Rose Tungsten (AZ102120786) and AJO 244 (AZ105293258).
Compare results against probe_blm_mapserver.py output.

---

### TASK 3: Owner/Operator Name Display

**WHY**: Knowing the prior owner tells you everything. "Freeport-McMoRan" = major mining
company still active in the area = stay away. "John Smith" = individual prospector who
let maintenance lapse = much safer to re-stake.

**ALREADY SOLVED** — Layer 2 has the `OPRTR` field (Operator). No SRP scraping needed.

**Implementation** (mostly done as part of Task 1):

1. get_case_details() already fetches OPRTR — store in `blm_operator` DB column
2. **Frontend enrichment panel**: Show "Prior operator: Freeport-McMoRan Exploration Corp"
3. **STOP warning enhancement**: When active claims overlap, show WHO holds them:
   "OVERLAP — Active claim AZ102XXX held by **Freeport-McMoRan** covers your NESW aliquot"
4. **Step 01 table**: Optional operator column or tooltip on hover
5. **Scoring consideration** (OPTIONAL, future): Corporate operators with active claims
   in township = stronger negative signal than individual prospectors

**Test**: AJO 244 should show "Freeport-McMoRan Exploration Corp" as operator.
Rose Tungsten operator should match what BLM SRP shows.

---

## ALL NEW DB COLUMNS (add to database.py init_db)

```sql
ALTER TABLE claims ADD COLUMN aliquots TEXT;
ALTER TABLE claims ADD COLUMN blm_sf_id TEXT;
ALTER TABLE claims ADD COLUMN blm_operator TEXT;
ALTER TABLE claims ADD COLUMN blm_location_date TEXT;
ALTER TABLE claims ADD COLUMN blm_disposition_date TEXT;
ALTER TABLE claims ADD COLUMN aliquot_overlap TEXT;
```

Use the same pattern as existing ALTER TABLE additions in database.py —
wrap each in try/except to handle "duplicate column name" on restart.

---

## KEY PATTERNS (CRITICAL — follow these or things break)

1. **DB safety**: `CASE WHEN col IS NULL THEN ? ELSE col END` — never overwrite confirmed data
2. **Python execution**: Use `Desktop Commander:start_process` with `shell: cmd`, NOT PowerShell
   - PowerShell mangles embedded Python quote strings
   - Write temp .py files via write_file -> run via start_process -> delete after
3. **Flask debug reloader**: After ANY file change, server auto-restarts. Wait for
   "Serial index: 430,324" AND "Active claims index: 61,455" in console before testing.
   This takes ~15 seconds. If you test too early, you get 500 errors or stale data.
4. **BLM tenths notation**: ALWAYS multiply by 10, zero-pad to 4 digits.
   T7N = 0070N (NOT 0700N). T30N = 0300N. R17W = 0170W. No exceptions.
5. **No emojis/unicode anywhere**: Use ASCII only: [OK], [FAIL], [WARN], ->, ✓ is banned.
6. **MapServer rate limiting**: 1 request/sec for batch operations. Single enrichment calls
   don't need throttling but add 0.5s sleep between MapServer calls within one enrich.
7. **MaxRecordCount = 2000**: Both Layer queries and Table 3 queries cap at 2000 results.
   For sections with >2000 active claims (unlikely in AZ), you'd need pagination.
   For Table 3, 2000 actions per claim is more than enough.
8. **CSE_META parsing**: Split on " | " (space-pipe-space). Each segment has 6-7 space-delimited
   fields. The aliquot code(s) are the LAST 1-2 fields after the 3-digit section number.
   Some claims have NO aliquot codes (mapped to section only) — treat as "entire section".

---

## FILES YOU WILL READ (in this order)

```
1. This file (SESSION_19_PROMPT.md) — you're reading it now
2. backend/services/plss_lookup.py — _parse_cse_meta(), _twp_to_csv_key(), preload_csv()
3. backend/models/database.py — init_db() to see ALTER TABLE pattern for new columns
4. backend/routes/enrich.py — enrichment pipeline to see where to insert new steps
5. backend/routes/claims.py — to add new /api/claims/aliquot-check/<serial> endpoint
6. frontend/index.html — search for "active_in_section" to find safety filter + badges
7. scripts/probe_blm_mapserver.py — working proof of concept for MapServer queries
8. backend/services/active_claims.py — existing active claims index (you're enhancing it)
```

## FILES YOU WILL CREATE

```
backend/services/blm_mapserver.py — NEW: all MapServer query functions + aliquot parser
scripts/test_aliquot_overlap.py — NEW: test script to validate against known cases
```

## FILES YOU WILL MODIFY

```
backend/models/database.py — add 6 ALTER TABLE columns
backend/routes/enrich.py — add MapServer enrichment step (after MRDS, before rescore)
backend/routes/claims.py — add GET /api/claims/aliquot-check/<serial> endpoint
frontend/index.html — aliquot badges, OVERLAP/ADJACENT/CLEAR display, safety filter update
backend/services/doc_generator.py — prefer real dates from Table 3
backend/services/scorer.py — use real dates for tenure calculation
scripts/test_all_endpoints.py — add test 16: aliquot-check endpoint
```

---

## TEST VERIFICATION PLAN

After each task, run these checks:

### After Task 1 (aliquot overlap):
```
# 1. Unit test the CSE_META parser
python scripts/test_aliquot_overlap.py

# 2. Test Barking Irons (0 active in section — should be CLEAR)
curl "http://localhost:5000/api/claims/aliquot-check/AZ106329833"
# Expected: {"status": "CLEAR", "our_aliquots": [...], "active_claims": []}

# 3. Test AJO 244 (9 active Freeport claims — should be OVERLAP or ADJACENT)
curl "http://localhost:5000/api/claims/aliquot-check/AZ105293258"
# Expected: {"status": "OVERLAP", "active_claims": [...], "operator": "Freeport-McMoRan..."}

# 4. Test Rose Tungsten (2 active in section — check aliquot detail)
curl "http://localhost:5000/api/claims/aliquot-check/AZ102120786"
# Expected: either OVERLAP or ADJACENT depending on aliquot comparison

# 5. Full test suite still passes
python scripts/test_all_endpoints.py
# Expected: 16/16 PASS (was 15/15 + new aliquot test)
```

### After Task 2 (real dates):
```
# 1. Enrich Rose Tungsten and check dates
curl -X POST "http://localhost:5000/api/enrich/AZ102120786"
# Check response for blm_location_date and blm_disposition_date

# 2. Compare against probe script output
python scripts/probe_blm_mapserver.py
# Dates should match

# 3. Generate kit and check PDFs use real dates
curl -X POST "http://localhost:5000/api/export/kit" -d "serial_number=AZ102120786"
```

### After Task 3 (owner names):
```
# Already tested via Task 1 — blm_operator populated during get_case_details()
# Verify in enrichment panel UI
```

---

## CLAUDE CODE EXECUTION SEQUENCE

Run these commands IN ORDER when you start the session:

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_19_PROMPT.md

# Step 1: Read the files you need
type backend\services\plss_lookup.py
type backend\models\database.py
type backend\routes\enrich.py
type scripts\probe_blm_mapserver.py
type backend\routes\claims.py

# Step 2: Create backend/services/blm_mapserver.py (Task 1 + 2 + 3 combined)
# This is the main new module. Contains:
#   parse_cse_meta(), check_aliquot_overlap(), get_active_claims_in_section(),
#   get_case_details(), get_action_history(), extract_real_dates(),
#   analyze_claim_overlap()

# Step 3: Add DB columns to database.py

# Step 4: Add /api/claims/aliquot-check/<serial> to claims.py

# Step 5: Wire into enrich.py pipeline

# Step 6: Create test script and validate
python scripts\test_aliquot_overlap.py

# Step 7: Start server, run full test suite
python run.py
# (wait for "Serial index: 430,324" and "Active claims index: 61,455")
python scripts\test_all_endpoints.py

# Step 8: Test specific claims via curl
curl "http://localhost:5000/api/claims/aliquot-check/AZ106329833"
curl "http://localhost:5000/api/claims/aliquot-check/AZ105293258"

# Step 9: Update frontend (index.html) — safety filter + badges + enrichment panel

# Step 10: Final full test
python scripts\test_all_endpoints.py
```

---

## EDGE CASES AND GOTCHAS

1. **Claims with NO aliquot codes in CSE_META**: Some claims are mapped only to section level
   (BLM quality scores 8.1-10). These have CSE_META like "AZ 14 0300N 0170W 026" with NO
   aliquot suffix. Treat these as covering THE ENTIRE SECTION — worst case assumption.

2. **Claim groups spanning multiple sections**: A single serial may have CSE_META with
   multiple pipe segments across different sections. When checking overlap, only compare
   aliquots within the SAME section.

3. **MapServer downtime**: gis.blm.gov can be slow or down. Always use timeout=(15, 30)
   and return graceful None/empty on failure. Never let MapServer failure crash enrichment.
   The existing enrichment should still work even if MapServer is unreachable.

4. **CSE_META variations**: Some entries have extra whitespace, lowercase state codes, or
   different meridian numbers. Normalize: strip whitespace, uppercase, split on whitespace.

5. **Section number format**: Section is 3 digits zero-padded in CSE_META: "016" not "16".
   When building LIKE pattern from DB section_ (which stores "16"), zero-pad to 3: f"{int(sec):03d}"

6. **OPRTR field may be empty**: Not all Layer 2 records have operator data.
   Handle None/empty gracefully — show "Unknown" in UI.

7. **Active vs closed layer field differences**: Layer 1 (active) has different fields than
   Layer 2 (closed). Layer 1 does NOT have OPRTR or CMMDTY. For active claim owner names,
   you'd need to query Layer 0 (Case, all claims) which does have more fields.
   For now, just show serial + name + aliquots for active claims. Owner name is a bonus.

8. **Epoch milliseconds**: Table 3 ACTN_DT is epoch MILLISECONDS (13 digits), not seconds.
   Python: `datetime.fromtimestamp(actn_dt / 1000)`. If you forget /1000 you get year 65000.

---

## SUMMARY

Session 19 delivers ONE major capability: **aliquot-level overlap detection**.

This transforms the safety filter from a blunt section-level gate into a precision tool
that tells users exactly which 40-acre parcels within a 640-acre section are occupied
vs open. Combined with real dates from Table 3 and operator names from OPRTR,
users get Freeport-level intelligence on every claim.

The 986 hidden claims (56%) will be re-analyzed. Many will change from "HIDDEN" to
"ADJACENT (safe)" — potentially doubling the number of actionable claims shown to users.

Good luck. Run 15/15 tests before AND after your changes. If anything breaks,
check SESSION_HANDOFF.md for the module-specific notes on fragile systems.
