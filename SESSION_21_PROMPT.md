# SESSION 21 PROMPT — AZ Claim Sniper
# Generated: March 23, 2026 (end of Session 20)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need module internals.

Sessions 3-20 complete. All 17 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.
38 DB columns on claims table (29 original + 6 Session 19 + 3 Session 20).

---

## WHAT'S DONE vs WHAT'S NOT

DONE (Sessions 19-20):
- Aliquot-level overlap detection (blm_mapserver.py) -- OVERLAP/ADJACENT/CLEAR
- NURE geochemistry (nure_lookup.py) -- 7,633 samples, 13 elements, anomaly scoring
- Scorer v3 (9 signals) -- NURE added at 0.05 weight, tenure dropped 0.25->0.20
- batch_aliquot_check.py -- BUILT, ready to run (~45 min)
- batch_mrds_commodities.py -- HARDENED with retry logic, ready to run

NOT DONE:
- 1,770 claims have NULL aliquot_overlap (only 3 tested manually)
- 1,760+ claims have NULL nure_anomaly_score (only Rose Tungsten + AJO tested)
- 92 claims have NULL mrds_commodities
- No batch_nure_enrich.py script yet (needs to be created)
- Scores are stale for most claims (need rescore after batch data population)
- SESSION_HANDOFF.md has stale REMAINING WORK + SCORING FORMULA sections
- No Docker/containerization yet

---

## SESSION 21 BUILD PLAN — 3 TASKS

This session is half batch-operations, half Docker. The batches populate data
for all 1,773 claims. Docker gets the app ready for deployment.

---

### TASK 1: Create batch_nure_enrich.py + Run All 3 Batches

**Step 1a — Create `scripts/batch_nure_enrich.py`:**

```python
"""
Batch populate NURE geochemistry data for all claims with GPS coordinates.
Fast — no HTTP calls, all local CSV lookups. Should complete in <60 seconds.
"""
import sys, os, json, sqlite3
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from backend.services.nure_lookup import get_anomaly_summary, _load_nure
from backend.models.database import get_conn

def main():
    _load_nure()  # ensure loaded
    conn = get_conn()
    rows = conn.execute("""
        SELECT serial_number, latitude, longitude, mineral
        FROM claims
        WHERE latitude IS NOT NULL AND longitude IS NOT NULL
          AND (nure_anomaly_score IS NULL)
    """).fetchall()
    
    total = len(rows)
    print(f"Claims to NURE-enrich: {total}")
    
    done = 0
    for i, (serial, lat, lon, mineral) in enumerate(rows):
        try:
            summary = get_anomaly_summary(lat, lon, target_mineral=mineral)
            conn.execute("""
                UPDATE claims SET
                    nure_sample_count = ?,
                    nure_anomaly_score = ?,
                    nure_anomalies = ?
                WHERE serial_number = ?
            """, (
                summary.get("sample_count", 0),
                summary.get("anomaly_score", 0.0),
                json.dumps(summary.get("anomalies", {})),
                serial
            ))
            done += 1
            if (i + 1) % 100 == 0:
                conn.commit()
                print(f"  [{i+1}/{total}] committed")
        except Exception as e:
            print(f"  [{i+1}/{total}] {serial}: ERROR - {e}")
    
    conn.commit()
    conn.close()
    print(f"\nDone: {done}/{total} claims NURE-enriched")

if __name__ == "__main__":
    main()
```

**Step 1b — Run batches IN THIS ORDER:**

```bash
# 1. NURE enrichment FIRST (fastest — pure local, ~60 seconds)
python scripts/batch_nure_enrich.py
# Expected: ~1,760 claims enriched, <60s total

# 2. MRDS commodities (remote WFS calls, ~30 min for 92 claims at 2s/call)
python scripts/batch_mrds_commodities.py
# Expected: ~92 claims, 2s sleep between, ~3-5 min
# If it throttles (ConnectionReset), re-run — it skips already-populated

# 3. Aliquot check LAST (slowest — 2-3 MapServer HTTP calls per claim)
python scripts/batch_aliquot_check.py
# Expected: ~1,770 claims, 1s rate limit, ~45-60 min
# Can be interrupted and re-run safely (skips existing)
# If BLM MapServer is slow/down, partial results are fine — re-run later

# 4. Rescore ALL after batches complete
python scripts/rescore_all.py
# This recalculates all 9-signal scores with fresh NURE + aliquot data

# 5. Final audit
python scripts/_final_audit.py
python scripts/test_all_endpoints.py
```

**IMPORTANT TIMING**: The aliquot batch takes 45-60 minutes.
- Start it, let it run, and move on to Task 2 (Docker) while it executes.
- Use `Desktop Commander:start_process` to run it in background if possible.
- Or run it in a separate terminal and continue coding Docker in the Claude Code session.
- The script commits every 25 claims, so partial runs are safe.

**Step 1c — Expected results after all batches:**
- aliquot_overlap: populated for all ~1,770 claims with PLSS data
  - Many previously hidden claims will become ADJACENT (amber) instead of hidden
  - The real OVERLAP count will be much smaller than the 986 that were hidden before
- nure_anomaly_score: populated for all ~1,760 GPS claims
  - Claims near NURE anomalies get score boost
  - Claims in NURE gaps (SW AZ) get 0.0 (neutral in scorer, not penalized)
- mrds_commodities: 92 missing claims filled in
- After rescore: max score likely >72 (claims with NURE confirmation + all other signals)
- Score distribution will shift upward (NURE + complete data)

---

### TASK 2: Docker Containerization

**WHY**: The app is localhost-only. Docker makes it portable and deployable.
See `docs/ROLLOUT_PLAN.md` for the full Stage 4 checklist.

**Create these files in project root:**

**File 1: `Dockerfile`**

```dockerfile
FROM python:3.13-slim

# System deps for PDF generation (reportlab) and data processing
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements first (cache layer)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY backend/ backend/
COPY frontend/ frontend/
COPY scripts/ scripts/
COPY run.py .
COPY .env.example .env.example

# Copy data files (BLM CSV cache, NURE, SQLite DB)
# NOTE: In production, these would be volumes, not baked in
COPY data/ data/

EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:5000/health', timeout=5).raise_for_status()"

# Start server (wait for index builds before accepting requests)
CMD ["python", "run.py"]
```

**File 2: `docker-compose.yml`**

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    volumes:
      # Persist DB and data cache across container restarts
      - ./data:/app/data
      # Persist generated exports
      - ./exports:/app/exports
    env_file:
      - .env
    environment:
      - FLASK_ENV=production
      - FLASK_DEBUG=0
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "python", "-c", "import requests; requests.get('http://localhost:5000/health', timeout=5).raise_for_status()"]
      interval: 30s
      timeout: 10s
      start_period: 60s
      retries: 3
```

**File 3: `requirements.txt`** (if not already present — generate from current environment)

requirements.txt already exists (56 lines). Check that it includes all current deps:
- numpy (needed for nure_lookup.py vectorized haversine)
- apscheduler (for weekly BLM pull cron)

Run this to verify nothing is missing:
```bash
python -c "
import flask, pandas, requests, numpy, reportlab, simplekml, gpxpy
print('All critical imports OK')
"
```

If numpy isn't in requirements.txt, add it: `numpy>=1.24.0`

**File 4: `.dockerignore`**

```
__pycache__/
*.pyc
.env
*.log
flask_out.txt
data/*.raw.csv
exports/
.git/
scripts/_diag_*.py
scripts/_tmp_*.py
scripts/_audit.py
scripts/_final_audit.py
scripts/_db_snapshot.py
docs/
```

**Step 2b — Production-mode fixes in `run.py`:**

The current run.py uses `app.run(debug=True)` which:
- Enables the Werkzeug reloader (watches all files, restarts on changes)
- Shows stack traces in browser
- Runs APScheduler jobs twice (once per reloader process)

For Docker, when `FLASK_DEBUG=0`:
- Disable reloader
- Disable debug mode
- Use `0.0.0.0` as host (not `127.0.0.1`) so Docker port mapping works

Check run.py and ensure it respects environment:
```python
debug = os.getenv("FLASK_DEBUG", "1") == "1"
host = os.getenv("FLASK_HOST", "127.0.0.1")
port = int(os.getenv("FLASK_PORT", "5000"))
app.run(host=host, port=port, debug=debug)
```

In Docker, the env vars are set in docker-compose.yml (FLASK_DEBUG=0),
so it runs in production mode with `0.0.0.0:5000`.

For real production deployment (Stage 5+), swap to gunicorn:
```dockerfile
# In Dockerfile CMD:
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "run:app"]
```
But for now, Flask's built-in server is fine for alpha/Docker.

**Step 2c — Test Docker build (if Docker Desktop is installed):**

```bash
cd C:\North_Star_Projects\AZ_Claim_Sniper

# Build
docker build -t az-claim-sniper .

# Run (mounts data volume so DB persists)
docker run -p 5000:5000 --env-file .env -v ./data:/app/data az-claim-sniper

# Wait for startup messages:
#   "Serial index: 430,324 AZ rows indexed"
#   "Active claims index: 61,455 AZ active claims"
#   "NURE index: 7,633 AZ samples loaded"

# Test from host
curl http://localhost:5000/health
python scripts/test_all_endpoints.py
```

If Docker Desktop is NOT installed on NIETZSCHE2025, just create the files
and verify they're syntactically correct. Aaron can test Docker later.
DO NOT spend time installing Docker Desktop during this session.

---

### TASK 3: Clean Up Stale Handoff Sections

SESSION_HANDOFF.md has several stale sections that will confuse future sessions.

**Fix 1 — SCORING FORMULA section** (around line 1000):
Currently shows v2 (8 signals, tenure=0.25). Update to v3:
```
score = (tenure          x 0.20)  -- 15yr+ = 1.0 (was 0.25)
      + (mrds_dev_stat   x 0.20)  -- Producer=1.0, Past Producer=0.8
      + (claim_density   x 0.15)  -- 30+ claims in township = 1.0
      + (critical_mineral x 0.10) -- DOE list match = 1.0
      + (deposit_count   x 0.10)  -- 5+ MRDS deposits nearby = 1.0
      + (mineral_price   x 0.10)  -- live price vs baseline
      + (nure_anomaly    x 0.05)  -- NURE geochemical anomaly (NEW, Session 20)
      + (lode_acreage    x 0.05)  -- lode=0.6 + acreage bonus
      + (assay           x 0.05)  -- AZGS records
```

**Fix 2 — DATABASE SCHEMA section** (around line 980):
Add the 9 columns from Sessions 19-20:
```sql
  -- Session 19 (aliquot overlap)
  aliquots, blm_sf_id, blm_operator, blm_location_date, blm_disposition_date, aliquot_overlap,
  -- Session 20 (NURE geochemistry)
  nure_sample_count, nure_anomaly_score, nure_anomalies,
```

**Fix 3 — REMAINING WORK section** (around line 1010):
Replace the entire section with:
```
### Priority 1 -- Run batch scripts (batch_nure_enrich.py, batch_aliquot_check.py, batch_mrds_commodities.py)
### Priority 2 -- Docker containerization (Dockerfile, docker-compose.yml)
### Priority 3 -- Field test a CLEAR claim (Barking Irons or FE# series)
### Priority 4 -- Online rollout (Railway/Render, Postgres, domain, auth)
### Priority 5 -- Google Drive sync
```

**Fix 4 — KEY FILES table**: Add new files:
```
| backend/services/blm_mapserver.py | BLM MapServer aliquot overlap, SF_ID, operator, real dates |
| backend/services/nure_lookup.py | NURE geochemistry spatial query + anomaly scoring |
| scripts/batch_aliquot_check.py | Batch populate aliquot_overlap for all claims |
| scripts/batch_nure_enrich.py | Batch populate NURE scores for all GPS claims |
| scripts/test_aliquot_overlap.py | 10-test aliquot overlap validation suite |
```

**Fix 5 — KEY COMMANDS**: Update test count and add new scripts:
```
python scripts/test_all_endpoints.py       # run 17 tests (all passing as of Session 20)
python scripts/batch_aliquot_check.py      # populate aliquot_overlap (~45 min, 1 req/sec)
python scripts/batch_nure_enrich.py        # populate NURE scores (~60 sec, all local)
```

**Fix 6 — NEXT SESSION PROMPT section**: Replace entirely with updated summary
that reflects Sessions 19-20 work (aliquots, NURE, scorer v3, batch scripts ready).

DO NOT rewrite the entire handoff file. Make targeted edits to the specific sections
listed above. Use `str_replace` or `edit_block` style operations on the specific lines.

---

## KEY PATTERNS (CRITICAL)

1. **DB safety**: `CASE WHEN col IS NULL THEN ? ELSE col END` — never overwrite confirmed data
2. **Python execution**: `Desktop Commander:start_process` with `shell: cmd`, NOT PowerShell
3. **Flask debug reloader**: Wait for ALL THREE index messages before testing:
   - "Serial index: 430,324 AZ rows indexed"
   - "Active claims index: 61,455 AZ active claims"
   - "[NURE] 7,633 AZ samples loaded"
4. **BLM tenths notation**: T7N = 0070N (NOT 0700N). ALWAYS multiply by 10.
5. **No emojis/unicode in Python**: ASCII only. Frontend UTF-8 emoji OK for badges.
6. **MapServer rate limiting**: 1 req/sec for batch. Layer 2 requires LIKE with trailing %.
7. **NURE negatives**: Negative ppm = below detection limit. Treat as 0.
8. **Docker host binding**: Use `0.0.0.0` not `127.0.0.1` inside container.
9. **rescore after batch**: Always run rescore_all.py after any data population batch.

---

## FILES YOU WILL READ

```
1. This file (SESSION_21_PROMPT.md)
2. run.py — check FLASK_DEBUG/host/port env handling for Docker
3. backend/services/nure_lookup.py — understand _load_nure() and get_anomaly_summary()
4. backend/services/blm_mapserver.py — understand analyze_claim_overlap() for batch script
5. scripts/batch_aliquot_check.py — already built, review before running
6. scripts/batch_mrds_commodities.py — review retry logic from Session 20
7. docs/ROLLOUT_PLAN.md — Docker checklist (Stage 4)
8. requirements.txt — verify numpy is listed
9. SESSION_HANDOFF.md lines 950-1126 — stale sections to fix (Task 3)
```

## FILES YOU WILL CREATE

```
scripts/batch_nure_enrich.py — batch NURE enrichment for all GPS claims
Dockerfile — container definition
docker-compose.yml — service orchestration
.dockerignore — exclude unnecessary files from build
```

## FILES YOU WILL MODIFY

```
run.py — add FLASK_DEBUG/HOST/PORT env var support for Docker
requirements.txt — ensure numpy is listed
SESSION_HANDOFF.md — fix stale SCORING, SCHEMA, REMAINING WORK, KEY FILES, KEY COMMANDS sections
```

---

## EDGE CASES

1. **Docker on Windows**: Docker Desktop must be installed. If not present, just create
   the files and move on. DO NOT install Docker during the session.

2. **Batch interruption**: All batch scripts commit periodically and skip existing data
   on re-run. Safe to interrupt with Ctrl+C and restart.

3. **BLM MapServer downtime**: The aliquot batch will get UNKNOWN status for claims
   when MapServer is down. These can be re-run later with `--recheck` flag.

4. **NURE batch is LOCAL ONLY**: No HTTP calls. Should never fail unless CSV is corrupt.
   If a claim has no GPS, it's skipped (nure columns stay NULL).

5. **Score changes after rescore**: Max score will likely change (currently 72).
   Claims with NURE confirmation get a boost. Don't be alarmed if distribution shifts.

---

## CLAUDE CODE EXECUTION SEQUENCE

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_21_PROMPT.md

# Step 1: Read what you need
type run.py
type scripts\batch_aliquot_check.py
type backend\services\nure_lookup.py
type requirements.txt

# Step 2: Create batch_nure_enrich.py (Task 1a)
# Step 3: Run NURE batch FIRST (fastest, ~60 sec)
python scripts\batch_nure_enrich.py

# Step 4: Run MRDS batch (92 claims, ~5 min)
python scripts\batch_mrds_commodities.py

# Step 5: Start aliquot batch in background (~45 min)
# Use start_process or separate terminal
python scripts\batch_aliquot_check.py

# Step 6: While aliquot batch runs, create Docker files (Task 2)
#   Dockerfile, docker-compose.yml, .dockerignore
#   Fix run.py for FLASK_DEBUG/HOST/PORT env vars

# Step 7: Fix stale SESSION_HANDOFF.md sections (Task 3)
#   Scoring formula v2->v3
#   DB schema (add 9 new columns)
#   Remaining work (update priorities)
#   Key files + key commands (add new entries)

# Step 8: After aliquot batch completes, rescore
python scripts\rescore_all.py

# Step 9: Final audit + tests
python scripts\_final_audit.py
python scripts\test_all_endpoints.py
# Expected: 17/17 PASS

# Step 10: Check new score distribution
python -c "import sqlite3; c=sqlite3.connect('data/claims.db'); [print(r) for r in c.execute('SELECT CASE WHEN score=0 THEN \"0\" WHEN score<40 THEN \"1-39\" WHEN score<60 THEN \"40-59\" WHEN score<80 THEN \"60-79\" ELSE \"80+\" END, COUNT(*) FROM claims GROUP BY 1 ORDER BY 1').fetchall()]"

# Step 11: If Docker Desktop is available, test build
docker build -t az-claim-sniper .
docker run -p 5000:5000 --env-file .env -v ./data:/app/data az-claim-sniper
```

---

## TEST VERIFICATION

After Task 1 (batch runs):
```bash
# Check NURE coverage
python -c "
import sqlite3
c = sqlite3.connect('data/claims.db')
total = c.execute('SELECT COUNT(*) FROM claims WHERE latitude IS NOT NULL').fetchone()[0]
nure = c.execute('SELECT COUNT(*) FROM claims WHERE nure_anomaly_score IS NOT NULL').fetchone()[0]
anomaly = c.execute('SELECT COUNT(*) FROM claims WHERE nure_anomaly_score > 0.5').fetchone()[0]
print(f'NURE coverage: {nure}/{total} GPS claims')
print(f'Claims with anomalies (score>0.5): {anomaly}')
"

# Check aliquot coverage (after batch completes)
python -c "
import sqlite3
c = sqlite3.connect('data/claims.db')
total = c.execute('SELECT COUNT(*) FROM claims WHERE township IS NOT NULL').fetchone()[0]
done = c.execute('SELECT COUNT(*) FROM claims WHERE aliquot_overlap IS NOT NULL AND aliquot_overlap != \"\"').fetchone()[0]
overlap = c.execute('SELECT COUNT(*) FROM claims WHERE aliquot_overlap LIKE \"%OVERLAP%\"').fetchone()[0]
adjacent = c.execute('SELECT COUNT(*) FROM claims WHERE aliquot_overlap LIKE \"%ADJACENT%\"').fetchone()[0]
clear = c.execute('SELECT COUNT(*) FROM claims WHERE aliquot_overlap LIKE \"%CLEAR%\"').fetchone()[0]
print(f'Aliquot coverage: {done}/{total}')
print(f'OVERLAP={overlap}, ADJACENT={adjacent}, CLEAR={clear}')
"
```

After Task 2 (Docker):
```bash
# Verify Dockerfile syntax
docker build --check . 2>&1 || echo "Docker not installed or syntax error"

# If Docker runs, test health endpoint
curl http://localhost:5000/health
```

---

## SUMMARY

Session 21 delivers THREE things:

1. **Complete data population** — every claim in the DB gets NURE geochemistry scores,
   aliquot overlap status, and MRDS commodities. The fallback "N active in section"
   badges disappear, replaced by precision OVERLAP/ADJACENT/CLEAR for every claim.
   The number of visible stakeable claims will likely increase significantly as
   many "hidden" section-level conflicts resolve to ADJACENT at aliquot level.

2. **Docker containerization** — Dockerfile + docker-compose.yml + .dockerignore.
   The app becomes portable. `docker-compose up` runs it anywhere with Docker.
   Data persists via volume mounts. Production mode (no reloader, 0.0.0.0 binding).

3. **Clean handoff state** — stale sections in SESSION_HANDOFF.md updated to reflect
   the v3 scorer, 38-column schema, and current priorities.

After this session, the data layer is COMPLETE and the app is containerized.
Session 22+ is deployment: Railway/Render, Postgres migration, domain + SSL,
user auth (Google OAuth), and Stripe for paid access.
See docs/ROLLOUT_PLAN.md Stages 4-5.
