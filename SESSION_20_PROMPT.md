# SESSION 20 PROMPT — AZ Claim Sniper
# Generated: March 23, 2026 (end of Session 19)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need specific details
about a module's internals. This file has your full build plan.

Sessions 3-19 complete. All 16 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.
35 DB columns on claims table (29 original + 6 added in Session 19).

---

## WHAT WAS BUILT IN SESSION 19

Aliquot-level overlap detection — the biggest feature yet:
- `backend/services/blm_mapserver.py` — queries BLM MapServer Layers 0/1/2 + Table 3
- Three-tier badge system: OVERLAP (red/hidden), ADJACENT (amber/shown), CLEAR (green)
- Safety filter now hides only OVERLAP claims (not ADJACENT)
- Real dates from Table 3, operator names from OPRTR field
- 6 new DB columns: aliquots, blm_sf_id, blm_operator, blm_location_date,
  blm_disposition_date, aliquot_overlap

BUT: Only ~3 claims have MapServer data (Barking Irons, AJO 244, Rose Tungsten
from manual test runs). The other 1,770 claims still have NULL aliquot_overlap.

---

## SESSION 20 BUILD PLAN — 4 TASKS IN PRIORITY ORDER

---

### TASK 1: NURE Geochemistry Integration (NEW SCORING SIGNAL)

**WHY**: We have 7,633 USGS NURE stream sediment samples across AZ with 65 element
concentrations (gold, silver, copper, tungsten, uranium, lithium, REE, etc.).
A claim near a W=11.5ppm tungsten anomaly (like Rose Tungsten) is worth more than
a claim in geochemically barren desert. This becomes a new scoring signal.

**Data source**: `data/nure_reanalyzed.csv` (25MB, already downloaded)
- 54,157 total rows, 7,633 have State='AZ' (filter on load)
- Coordinates: `Lat_NAD27`, `Long_NAD27` (NAD27 datum — ~10-30m offset from WGS84,
  negligible for 5-mile radius searches, DO NOT bother converting)
- Key element columns (all in ppm unless noted):
  `Au_sq_ppm` (gold), `Ag_ppm` (silver), `Cu_ppm` (copper), `W_ppm` (tungsten),
  `U_ppm` (uranium), `Mo_ppm` (molybdenum), `Li_ppm` (lithium), `Be_ppm` (beryllium),
  `Pb_ppm` (lead), `Zn_ppm` (zinc), `Mn_ppm` (manganese), `Fe_pct` (iron, in percent),
  `As_ppm` (arsenic — pathfinder for gold), `Sb_ppm` (antimony — pathfinder for gold)
- Negative values (e.g. `-0.002`) = below detection limit. Treat as 0.
- `Primary_Class` = "sediment", `Sample_Source` = "stream/river" for all AZ records

**New service module**: `backend/services/nure_lookup.py`

```python
import pandas as pd
import numpy as np
from math import radians, cos, sin, asin, sqrt

# Load AZ samples once at import / startup
_nure_df = None

# Element columns we care about, mapped to mineral names
ELEMENT_MAP = {
    "Au_sq_ppm": "gold",
    "Ag_ppm": "silver",
    "Cu_ppm": "copper",
    "W_ppm": "tungsten",
    "U_ppm": "uranium",
    "Mo_ppm": "molybdenum",
    "Li_ppm": "lithium",
    "Be_ppm": "beryllium",
    "Pb_ppm": "lead",
    "Zn_ppm": "zinc",
    "Mn_ppm": "manganese",
    "As_ppm": "arsenic",
    "Sb_ppm": "antimony",
}

# Regional background thresholds for AZ stream sediments (approximate).
# Values above these indicate geochemical anomaly.
# Source: USGS Open-File Report 2004-1413 (National Geochemical Survey baseline)
ANOMALY_THRESHOLDS = {
    "Au_sq_ppm": 0.005,    # gold: 5 ppb is anomalous in stream sediment
    "Ag_ppm": 0.5,         # silver
    "Cu_ppm": 50,          # copper (AZ background ~20-30ppm in non-mineralized areas)
    "W_ppm": 2.0,          # tungsten (Rose Tungsten had 3.41ppm at 0.5mi)
    "U_ppm": 5.0,          # uranium
    "Mo_ppm": 5.0,         # molybdenum
    "Li_ppm": 50,          # lithium
    "Be_ppm": 3.0,         # beryllium
    "Pb_ppm": 30,          # lead
    "Zn_ppm": 100,         # zinc
    "Mn_ppm": 1000,        # manganese
    "As_ppm": 20,          # arsenic (gold pathfinder)
    "Sb_ppm": 3.0,         # antimony (gold pathfinder)
}

def _load_nure():
    """Load AZ NURE samples into memory. Called once at startup.
    Filter to State='AZ', clean negative values to 0, drop rows missing GPS."""
    global _nure_df
    # Read full CSV, filter to AZ
    # Replace negative values with 0 in all element columns
    # Store as _nure_df with float lat/lon columns ready for haversine

def _haversine_miles(lat1, lon1, lat2, lon2) -> float:
    """Great-circle distance in miles between two GPS points."""
    # Standard haversine formula, return miles (radius = 3959)

def get_nearby_samples(lat: float, lon: float, radius_miles: float = 5.0,
                       max_samples: int = 50) -> list[dict]:
    """Find NURE samples within radius_miles of a GPS point.
    Returns list of {distance_mi, lat, lon, elements: {Au_sq_ppm: 0.012, ...}}
    sorted by distance ascending.
    Use vectorized numpy for speed (7,633 rows, haversine on all at once)."""

def get_anomaly_summary(lat: float, lon: float, target_mineral: str = None,
                        radius_miles: float = 5.0) -> dict:
    """High-level geochemical summary for a claim location.
    Returns:
    {
        "sample_count": 73,           # NURE samples within radius
        "nearest_distance_mi": 0.5,   # distance to closest sample
        "anomalies": {                 # elements exceeding threshold
            "W_ppm": {"max": 11.5, "count_above_threshold": 3, "nearest_above": 0.5},
            "Cu_ppm": {"max": 27.3, "count_above_threshold": 1, "nearest_above": 0.5},
        },
        "target_mineral_match": True,  # does target_mineral have anomaly nearby?
        "anomaly_score": 0.75,         # 0-1 score for scorer integration
    }
    
    anomaly_score logic:
      - 0.0 = no samples within radius (no data)
      - 0.3 = samples exist but no anomalies for any element
      - 0.5 = anomalies exist but NOT for the claim's target mineral
      - 0.7 = anomalies exist for a gold pathfinder (As or Sb) when target is gold
      - 1.0 = direct anomaly for the claim's target mineral (W anomaly near tungsten claim)
    
    target_mineral param: pass the claim's mineral from DB. Map it to element column:
      "gold" -> "Au_sq_ppm", "tungsten" -> "W_ppm", "copper" -> "Cu_ppm", etc.
      "unknown" or None -> check all elements, score based on any anomaly found
    """
```

**Wire into existing systems:**

1. **Startup loading** (app.py or run.py):
   - Call `_load_nure()` in a background thread at startup (same pattern as active_claims index)
   - Should take <2 seconds for 7,633 rows
   - Print: "NURE index: 7,633 AZ samples loaded"

2. **New DB columns** (database.py):
   - `nure_sample_count INTEGER` — NURE samples within 5mi
   - `nure_anomaly_score REAL` — 0-1 anomaly score from get_anomaly_summary()
   - `nure_anomalies TEXT` — JSON summary of anomalous elements found

3. **Enrich pipeline** (enrich.py) — add as Step 7 (after MapServer Step 6):
   - Call `get_anomaly_summary(lat, lon, mineral)` where mineral = DB mineral column
   - Store nure_sample_count, nure_anomaly_score, nure_anomalies in DB
   - Skip if claim has no GPS (lat/lon is None)

4. **Scorer** (scorer.py) — add as 9th signal:
   ```
   Current formula (8 signals, weights sum to 1.0):
     tenure(0.25) + mrds_dev_stat(0.20) + claim_density(0.15) +
     critical_mineral(0.10) + deposit_count(0.10) + mineral_price(0.10) +
     lode_acreage(0.05) + assay(0.05)
   
   New formula (9 signals — redistribute weights):
     tenure(0.20) + mrds_dev_stat(0.20) + claim_density(0.15) +
     critical_mineral(0.10) + deposit_count(0.10) + mineral_price(0.10) +
     nure_anomaly(0.05) + lode_acreage(0.05) + assay(0.05)
   
   Only change: tenure drops 0.25 -> 0.20, nure_anomaly gets 0.05.
   nure_anomaly_score already returns 0-1, use directly.
   ```
   - Add `_nure_score()` function that reads nure_anomaly_score from DB
   - Update WEIGHTS dict in config.py or scorer.py

5. **Frontend** (index.html):
   - Enrichment panel: new "GEOCHEMISTRY" section after LOCATION CONTEXT
   - Show: "73 NURE samples within 5mi"
   - If anomalies found: green pills for each anomalous element ("W: 11.5ppm [ANOMALY]")
   - If target mineral match: "Tungsten anomaly confirmed by NURE data" (green bold)
   - If no samples: gray "No NURE geochemistry data in this area"

6. **API response** (enrich.py):
   - Include nure_sample_count, nure_anomaly_score, nure_anomalies in enrich response JSON
   - Frontend reads these from the enrich response

**Test with known data:**
- Rose Tungsten (34.033, -111.076): Should find ~73 samples within 10mi, W=3.41ppm at 0.5mi
  (use 5mi radius for default, should still find W anomalies)
- AJO copper claims (near 32.37, -112.86): Should find Cu anomalies (Ajo is a porphyry district)
- Barking Irons (T30N R17W): Check if any NURE coverage in NW Mohave (might be sparse)

---

### TASK 2: Batch Aliquot-Check for All Claims

**WHY**: Session 19 built the aliquot system but only ~3 claims have data.
The other 1,770 show the old "N active in section" fallback. We need to
populate aliquot_overlap for all claims so the ADJACENT/OVERLAP/CLEAR badges
appear everywhere.

**New script**: `scripts/batch_aliquot_check.py`

```python
"""
Batch populate aliquot_overlap for all claims with township/range/section.
Rate limited: 1 request/sec to be polite to BLM MapServer.
Commits every 25 claims. Skips claims that already have aliquot_overlap.
Graceful on errors — logs and continues.
"""
import sys, os, time, json, sqlite3
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from backend.services.blm_mapserver import analyze_claim_overlap, get_case_details
from backend.models.database import get_conn

def main():
    conn = get_conn()
    # Get all claims with township + range + section but NO aliquot_overlap
    rows = conn.execute("""
        SELECT serial_number, township, range_, section_
        FROM claims
        WHERE township IS NOT NULL
          AND range_ IS NOT NULL
          AND section_ IS NOT NULL
          AND (aliquot_overlap IS NULL OR aliquot_overlap = '')
    """).fetchall()
    
    total = len(rows)
    print(f"Claims to process: {total}")
    
    done = 0
    errors = 0
    for i, row in enumerate(rows):
        serial, twp, rng, sec = row
        try:
            result = analyze_claim_overlap(serial, twp, rng, sec)
            status = result.get("status", "UNKNOWN")
            
            conn.execute("""
                UPDATE claims SET
                    aliquot_overlap = ?,
                    aliquots = CASE WHEN aliquots IS NULL THEN ? ELSE aliquots END,
                    blm_sf_id = CASE WHEN blm_sf_id IS NULL THEN ? ELSE blm_sf_id END,
                    blm_operator = CASE WHEN blm_operator IS NULL THEN ? ELSE blm_operator END
                WHERE serial_number = ?
            """, (
                json.dumps(result),
                ",".join(result.get("our_aliquots", [])),
                result.get("sf_id"),
                result.get("operator"),
                serial
            ))
            done += 1
            print(f"  [{i+1}/{total}] {serial}: {status}")
        except Exception as e:
            errors += 1
            print(f"  [{i+1}/{total}] {serial}: ERROR - {e}")
        
        # Commit every 25
        if (i + 1) % 25 == 0:
            conn.commit()
            print(f"  -- committed {i+1}/{total} --")
        
        # Rate limit: 1 req/sec (analyze_claim_overlap makes 2-3 MapServer calls)
        time.sleep(1.0)
    
    conn.commit()
    conn.close()
    print(f"\nDone: {done} processed, {errors} errors, {total - done - errors} skipped")

if __name__ == "__main__":
    main()
```

**IMPORTANT NOTES for batch script:**

- `analyze_claim_overlap()` makes 2-3 HTTP requests to BLM MapServer per claim:
  Layer 0 (get SF_ID), Layer 1 (active claims in section), optionally Table 3 (dates)
- At 1 req/sec with ~2 calls per claim, 1,770 claims = ~60 minutes runtime
- BLM MapServer may throttle after hundreds of requests — add exponential backoff on HTTP errors
- Table 3 is unreliable (Session 19 discovery) — the script should NOT fail if Table 3 times out.
  analyze_claim_overlap() already returns [] for Table 3 failures (graceful fallback).
- If the script gets interrupted, re-running it skips claims that already have aliquot_overlap
- After batch completes, many "hidden" claims will become ADJACENT (amber) instead of hidden
- Run `python scripts/rescore_all.py` after batch to update scores

**Expected distribution after batch:**
- OVERLAP: claims where our aliquots directly conflict with active claims
- ADJACENT: claims where active claims exist in section but different aliquots (newly visible!)
- CLEAR: claims with 0 active claims in section (already visible)
- UNKNOWN: claims where MapServer returned errors (retry later)

---

### TASK 3: Batch MRDS Commodities (92 claims missing)

**WHY**: 92 claims still have NULL mrds_commodities from Session 16 throttling.

**Script already exists**: `scripts/batch_mrds_commodities.py`

**Fixes needed before running:**
- Add retry logic with exponential backoff (was hitting ConnectionReset after ~135 calls)
- Add 2-second sleep between calls (was too aggressive)
- Add `try/except` around each call with continue on failure

```python
# Retry pattern for MRDS WFS calls:
import time, random

def _retry_wfs(url, params, retries=3, base_delay=5):
    for attempt in range(retries):
        try:
            r = requests.get(url, params=params, timeout=25)
            r.raise_for_status()
            return r
        except Exception as e:
            if attempt < retries - 1:
                delay = base_delay * (2 ** attempt) + random.uniform(0, 2)
                print(f"    Retry {attempt+1}: {e}, waiting {delay:.1f}s")
                time.sleep(delay)
            else:
                raise
```

- Read `batch_mrds_commodities.py` first to understand existing structure
- Add the retry wrapper around the WFS call
- Add `time.sleep(2.0)` between claims (was probably 0.5s or less)
- After completion: run `python scripts/rescore_all.py`

---

### TASK 4: Rescore All Claims + Final Audit

**After Tasks 1-3 complete:**

```bash
# 1. Rescore all non-restricted claims with new NURE signal
python scripts/rescore_all.py

# 2. Run full audit
python scripts/_final_audit.py

# 3. Run test suite
python scripts/test_all_endpoints.py
# Expected: 17/17 or 18/18 (depending on new tests added)

# 4. Check score distribution
python -c "
import sqlite3
conn = sqlite3.connect('data/claims.db')
for row in conn.execute('''
    SELECT 
        CASE WHEN score = 0 THEN '0 (restricted)'
             WHEN score < 20 THEN '1-19'
             WHEN score < 40 THEN '20-39'
             WHEN score < 60 THEN '40-59'
             WHEN score < 80 THEN '60-79'
             ELSE '80+'
        END as bucket, COUNT(*)
    FROM claims GROUP BY bucket ORDER BY bucket
''').fetchall():
    print(f'  {row[0]}: {row[1]}')
conn.close()
"
```

---

## ALL NEW DB COLUMNS (add to database.py init_db)

```sql
ALTER TABLE claims ADD COLUMN nure_sample_count INTEGER;
ALTER TABLE claims ADD COLUMN nure_anomaly_score REAL;
ALTER TABLE claims ADD COLUMN nure_anomalies TEXT;
```

Wrap each in try/except for "duplicate column name" on restart (same pattern as existing).

---

## KEY PATTERNS (CRITICAL — follow these or things break)

1. **DB safety**: `CASE WHEN col IS NULL THEN ? ELSE col END` — never overwrite confirmed data
2. **Python execution**: Use `Desktop Commander:start_process` with `shell: cmd`, NOT PowerShell
   - PowerShell mangles embedded Python quote strings
   - Write temp .py files via write_file -> run via start_process -> delete after
3. **Flask debug reloader**: After ANY file change, server auto-restarts. Wait for
   "Serial index: 430,324" AND "Active claims index: 61,455" AND "NURE index: 7,633"
   in console before testing. Takes ~15 seconds.
4. **BLM tenths notation**: T7N = 0070N (NOT 0700N). T30N = 0300N. R17W = 0170W.
5. **No emojis/unicode in Python**: ASCII only: [OK], [FAIL], [WARN], ->.
   Frontend uses UTF-8 emoji sparingly for badge display only.
6. **MapServer rate limiting**: 1 req/sec for batch operations. BLM MapServer Layer 2
   requires LIKE with trailing % (equality queries return HTTP 400 — Session 19 discovery).
7. **NURE negative values**: Negative ppm values mean "below detection limit". Treat as 0.
8. **NURE datum**: NAD27, not WGS84. ~10-30m offset. Negligible for 5mi radius. Do NOT convert.
9. **Haversine for distance**: Use vectorized numpy for 7,633-row distance calculation.
   Do NOT loop with iterrows. Broadcast lat/lon arrays.
10. **rescore_claim() standalone vs Flask**: Standalone scripts use `township_claim_count`
    DB column as fallback (Flask uses in-memory _twp_index). Both give same results
    since Session 17 fix. Always run rescore_all.py after any data population batch.

---

## FILES YOU WILL READ (in this order)

```
1. This file (SESSION_20_PROMPT.md)
2. data/nure_reanalyzed.csv (first 5 lines — check column names)
3. backend/services/blm_mapserver.py — understand analyze_claim_overlap() signature
4. backend/routes/enrich.py — see enrichment pipeline steps 1-6, add step 7
5. backend/services/scorer.py — see current 8-signal formula + weights
6. backend/models/database.py — ALTER TABLE pattern for new columns
7. backend/config.py — score weights dict (if weights are defined there)
8. scripts/batch_mrds_commodities.py — needs retry logic before re-running
9. frontend/index.html — search "LOCATION CONTEXT" to find where GEOCHEMISTRY goes
```

## FILES YOU WILL CREATE

```
backend/services/nure_lookup.py — NEW: NURE geochemistry spatial query + anomaly scoring
scripts/batch_aliquot_check.py — NEW: batch populate aliquot_overlap for all 1,770 claims
scripts/batch_nure_enrich.py — NEW (OPTIONAL): batch populate nure columns for all GPS claims
```

## FILES YOU WILL MODIFY

```
backend/models/database.py — add 3 ALTER TABLE columns (nure_*)
backend/routes/enrich.py — add NURE enrichment Step 7
backend/services/scorer.py — add 9th signal (nure_anomaly), adjust weights
backend/config.py — add NURE weight to score weights (if defined there)
frontend/index.html — add GEOCHEMISTRY section to enrichment panel
scripts/batch_mrds_commodities.py — add retry logic + longer sleep
scripts/test_all_endpoints.py — add test 17: NURE data in enrich response
run.py or app.py — add _load_nure() to startup threads
```

---

## EDGE CASES AND GOTCHAS

1. **Claims with no GPS**: ~14 claims have no lat/lon. Skip NURE lookup for these.
   nure_sample_count = NULL, nure_anomaly_score = NULL.

2. **NURE coverage gaps**: Not all of AZ has NURE samples. The Ajo copper district
   (southwest AZ) has 0 NURE samples within 10mi (Session 17 finding).
   Score should be 0.0 (no data), NOT penalized. In scorer, treat NULL nure_anomaly_score
   as 0.3 (neutral) so claims in no-data areas aren't unfairly ranked down.

3. **Mineral name mapping**: DB `mineral` column has values like "gold", "copper",
   "tungsten", "manganese", "geothermal", "unknown". Map to NURE element columns:
   - "gold" -> Au_sq_ppm (also check As_ppm, Sb_ppm as pathfinders)
   - "copper" -> Cu_ppm
   - "tungsten" -> W_ppm
   - "lead" -> Pb_ppm
   - "zinc" -> Zn_ppm
   - "manganese" -> Mn_ppm
   - "uranium" -> U_ppm
   - "lithium" -> Li_ppm
   - "unknown" -> check all elements, return highest anomaly
   - "geothermal", "zeolite" -> no NURE equivalent, return 0.3 (neutral)

4. **Large haversine calculation**: 7,633 samples x 1,770 claims = 13.5M distance calcs
   if doing full batch. For the service module (single claim lookup), vectorized numpy
   on 7,633 rows is instant (<1ms). For batch script, loop claims and call
   get_anomaly_summary() per claim — still fast since numpy handles the 7,633 distances.

5. **Memory**: 7,633 rows x 65 columns x 8 bytes = ~4MB in memory. Trivial.

6. **Scorer weight redistribution**: When adding the 9th signal, ALL weights must
   still sum to 1.0. Don't just add 0.05 — reduce tenure from 0.25 to 0.20 to compensate.
   Update the weights dict in scorer.py AND in config.py if defined there.
   Update the scoring formula comment in SESSION_HANDOFF.md.

---

## CLAUDE CODE EXECUTION SEQUENCE

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_20_PROMPT.md

# Step 1: Read key files
type backend\services\scorer.py
type backend\routes\enrich.py
type backend\models\database.py

# Step 2: Check NURE CSV columns (first 2 lines)
python -c "import pandas as pd; df = pd.read_csv('data/nure_reanalyzed.csv', nrows=1); print(list(df.columns))"

# Step 3: Build nure_lookup.py (Task 1)
# Step 4: Add DB columns to database.py
# Step 5: Wire into enrich.py as Step 7
# Step 6: Update scorer.py (9th signal, weight redistribution)
# Step 7: Update frontend index.html (GEOCHEMISTRY section)
# Step 8: Wire _load_nure() into app startup

# Step 9: Start server, test
python run.py
# Wait for "NURE index: 7,633 AZ samples loaded"
python scripts\test_all_endpoints.py

# Step 10: Test NURE on known claims
curl "http://localhost:5000/api/enrich/AZ102120786"
# Check for nure_sample_count, nure_anomaly_score, nure_anomalies in response

# Step 11: Create batch_aliquot_check.py (Task 2)
# Step 12: Fix batch_mrds_commodities.py retry logic (Task 3)
# NOTE: batch scripts are LONG RUNNING (60+ minutes each).
# Build and test them but let Aaron decide when to run them.
# DO NOT start a 60-minute batch during the session.

# Step 13: Rescore all (Task 4) — only if NURE is wired into scorer
python scripts\rescore_all.py

# Step 14: Final test suite
python scripts\test_all_endpoints.py
```

---

## TEST VERIFICATION

After Task 1 (NURE integration):
```bash
# Rose Tungsten — should show W anomaly
curl -s "http://localhost:5000/api/enrich/AZ102120786" | python -m json.tool | findstr nure
# Expected: nure_sample_count > 0, nure_anomaly_score > 0.5, W_ppm anomaly

# A claim in Ajo — may have 0 NURE samples (known gap)
curl -s "http://localhost:5000/api/enrich/AZ105293258" | python -m json.tool | findstr nure

# Full test suite
python scripts\test_all_endpoints.py
```

After Tasks 2-3 (batch scripts built but NOT necessarily run):
```bash
# Verify batch_aliquot_check.py runs on first 5 claims without error
python -c "
import sys, os
sys.path.insert(0, '.')
from backend.services.blm_mapserver import analyze_claim_overlap
from backend.models.database import get_conn
conn = get_conn()
rows = conn.execute('''SELECT serial_number, township, range_, section_ FROM claims
    WHERE township IS NOT NULL AND (aliquot_overlap IS NULL OR aliquot_overlap = \"\")
    LIMIT 5''').fetchall()
for r in rows:
    print(f'Testing {r[0]}...')
    result = analyze_claim_overlap(r[0], r[1], r[2], r[3])
    print(f'  -> {result.get(\"status\", \"?\")}')
conn.close()
"
```

---

## CURRENT SCORING FORMULA (update this after adding NURE)

```
BEFORE (8 signals):
score = (tenure          x 0.25)  -- 15yr+ = 1.0
      + (mrds_dev_stat   x 0.20)  -- Producer=1.0
      + (claim_density   x 0.15)  -- 30+ claims in township = 1.0
      + (critical_mineral x 0.10) -- DOE list match = 1.0
      + (deposit_count   x 0.10)  -- 5+ MRDS deposits nearby = 1.0
      + (mineral_price   x 0.10)  -- live price vs baseline
      + (lode_acreage    x 0.05)  -- lode=0.6 + acreage bonus
      + (assay           x 0.05)  -- AZGS records

AFTER (9 signals):
score = (tenure          x 0.20)  -- reduced from 0.25
      + (mrds_dev_stat   x 0.20)
      + (claim_density   x 0.15)
      + (critical_mineral x 0.10)
      + (deposit_count   x 0.10)
      + (mineral_price   x 0.10)
      + (nure_anomaly    x 0.05)  -- NEW: NURE geochemical anomaly score
      + (lode_acreage    x 0.05)
      + (assay           x 0.05)
```

---

## SUMMARY

Session 20 delivers TWO capabilities:

1. **NURE geochemistry** — a new scoring signal that confirms (or denies) whether
   the ground beneath a claim actually contains the target mineral. Rose Tungsten
   gets a boost (W=11.5ppm anomaly at 2.4mi). Barren desert claims get neutral.
   This is the closest thing to assay data without actually drilling.

2. **Batch aliquot population** — the 1,770 claims without MapServer data get
   analyzed. The ADJACENT claims hidden behind the safety filter become visible
   with amber badges. The true number of stakeable claims becomes clear.

Bonus: MRDS commodities batch gets retry logic so the remaining 92 claims can
finally be populated.

After this session, every claim in the DB will have: aliquot overlap status,
NURE geochemistry score, MRDS commodities, real BLM dates (where Table 3 responds),
operator names, and a 9-signal composite score. The data layer is complete.

Session 21+ is Docker, online rollout, and user auth (see docs/ROLLOUT_PLAN.md).
