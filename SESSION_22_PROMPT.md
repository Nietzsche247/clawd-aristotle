# SESSION 22 PROMPT — AZ Claim Sniper
# Generated: March 23, 2026 (end of Session 21)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need module internals.

Sessions 3-21 complete. All 17 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.
38 DB columns. Scorer v3 (9 signals). Docker files created.

---

## WHAT'S COMPLETE (the data layer is DONE)

Every enrichment signal is now populated for all claims:
- Aliquot-level overlap: OVERLAP/ADJACENT/CLEAR for all claims with PLSS data
- NURE geochemistry: 1,759/1,773 claims have anomaly scores (14 skip, no GPS)
- MRDS commodities: batch completed (92 missing claims filled)
- Real BLM dates: from MapServer Table 3 (where available)
- Operator names: from MapServer Layer 2 OPRTR field
- District stats: 14,002 AZ MRDS deposits indexed
- Land status: 1,758/1,772 populated
- Scorer v3: 9 signals, all data flowing

Docker files created but NOT YET TESTED:
- Dockerfile, docker-compose.yml, .dockerignore
- run.py has FLASK_DEBUG/HOST/PORT env vars for production mode

---

## SESSION 22 BUILD PLAN — 3 TASKS

---

### TASK 1: Docker Build + Test

**WHY**: Files exist but nobody has run `docker build` yet. Validate it works.

**Step 1a — Check if Docker Desktop is installed:**
```bash
docker --version
docker-compose --version
```
If not installed: SKIP this task entirely. Tell Aaron to install Docker Desktop
and run these commands manually. Do NOT install Docker during the session.

**Step 1b — If Docker is available, build and test:**
```bash
cd C:\North_Star_Projects\AZ_Claim_Sniper

# Build image
docker build -t az-claim-sniper .

# Check image size
docker images az-claim-sniper

# Run container (maps port 5000, mounts data volume)
docker run -d --name azclaim -p 5000:5000 --env-file .env -v ./data:/app/data az-claim-sniper

# Wait 30-60s for startup (index builds)
# Check logs for all three index messages:
docker logs azclaim --follow
# Look for:
#   "Serial index: 430,324 AZ rows indexed"
#   "Active claims index: 61,455 AZ active claims"
#   "[NURE] 7,633 AZ samples loaded"

# Test from host
curl http://localhost:5000/health
python scripts\test_all_endpoints.py

# Stop and remove
docker stop azclaim && docker rm azclaim
```

**Step 1c — Fix any Docker build failures:**

Common issues:
- Missing system package: add to `apt-get install` in Dockerfile
- Missing Python dependency: add to requirements.txt
- Path issues: container uses `/app/` not `C:\North_Star_Projects\...`
- BLM CSV too large for image: move to volume mount instead of COPY
  (data/ is already volume-mounted in docker-compose.yml, but Dockerfile also COPYs it
  as a fallback — the volume mount takes priority at runtime)

---

### TASK 2: Field-Ready Top Claims Report

**WHY**: The data layer is complete. Aaron needs to know: what are the absolute best
claims to stake RIGHT NOW? Generate a ranked report with everything needed to go.

**New script**: `scripts/top_claims_report.py`

```python
"""
Generate a ranked report of the top stakeable claims.
Filters: CLEAR or ADJACENT aliquot status, open land (BLM/USFS), score >= 50.
Outputs: terminal summary + exports/top_claims_report.txt
"""
import sys, os, json, sqlite3
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from backend.models.database import get_conn

def main():
    conn = get_conn()
    conn.row_factory = sqlite3.Row
    
    rows = conn.execute("""
        SELECT serial_number, name, county, township, range_, section_,
               mineral, score, claim_type, acreage, land_status,
               aliquot_overlap, aliquots, blm_operator,
               nure_anomaly_score, nure_anomalies,
               mrds_dev_stat, district_deposit_count, district_producer_count,
               nearest_producer_miles, mrds_commodities,
               blm_location_date, blm_disposition_date,
               active_neighbor_count
        FROM claims
        WHERE score >= 50
          AND land_status IN ('BLM', 'USFS')
        ORDER BY score DESC, district_producer_count DESC
    """).fetchall()
    
    # Parse aliquot_overlap JSON, filter to CLEAR or ADJACENT
    results = []
    for row in rows:
        row = dict(row)
        overlap_json = row.get("aliquot_overlap")
        if overlap_json:
            try:
                overlap = json.loads(overlap_json)
                status = overlap.get("status", "UNKNOWN")
            except:
                status = "UNKNOWN"
        else:
            status = "UNKNOWN"
        
        # Include CLEAR, ADJACENT, and UNKNOWN (not yet checked)
        # Exclude OVERLAP (confirmed conflict)
        if status == "OVERLAP":
            continue
        
        row["aliquot_status"] = status
        results.append(row)
    
    # Print report
    print(f"\n{'='*80}")
    print(f"TOP STAKEABLE CLAIMS — AZ Claim Sniper")
    print(f"{'='*80}")
    print(f"Total qualifying: {len(results)} claims (score>=50, open land, not OVERLAP)\n")
    
    for i, r in enumerate(results[:30]):  # top 30
        nure = r.get("nure_anomaly_score") or 0
        nure_tag = " [NURE CONFIRMED]" if nure >= 0.7 else ""
        dev = r.get("mrds_dev_stat") or "unknown"
        prod = r.get("district_producer_count") or 0
        near = r.get("nearest_producer_miles")
        near_str = f"{near:.1f}mi" if near else "?"
        operator = r.get("blm_operator") or "unknown"
        
        print(f"#{i+1:2d}  {r['serial_number']}  {r['name'] or '?':25s}  "
              f"Score={r['score']:2d}  {r['mineral'] or '?':12s}  "
              f"{r['county'] or '?':10s}  {r['aliquot_status']:8s}{nure_tag}")
        print(f"     {r['claim_type'] or '?'} | {r['township']} {r['range_']} S{r['section_']} | "
              f"{dev} | {prod} producers within 5mi (nearest {near_str}) | "
              f"Prior: {operator}")
        if r.get("aliquots"):
            print(f"     Aliquots: {r['aliquots']}")
        print()
    
    # Save to file
    report_path = os.path.join("exports", "top_claims_report.txt")
    os.makedirs("exports", exist_ok=True)
    with open(report_path, "w") as f:
        f.write(f"TOP STAKEABLE CLAIMS — Generated by AZ Claim Sniper\n")
        f.write(f"Total: {len(results)} claims\n\n")
        for i, r in enumerate(results):
            f.write(f"#{i+1} {r['serial_number']} {r['name'] or '?'} "
                    f"Score={r['score']} {r['mineral'] or '?'} {r['county'] or '?'} "
                    f"{r['aliquot_status']}\n")
    
    print(f"Full report saved to: {report_path}")
    conn.close()

if __name__ == "__main__":
    main()
```

**Step 2b — Add /api/reports/top-claims endpoint (OPTIONAL):**

If time allows, expose the same data via API so the frontend can show a "Top Claims" view.
But the script alone is useful — Aaron can print it and take it to the field.

---

### TASK 3: Deployment Prep (Railway/Render)

**WHY**: Docker works locally. Next step is getting it online.
See `docs/ROLLOUT_PLAN.md` Stages 4-5.

**Step 3a — Choose deployment platform:**
- **Railway.app**: Free tier, Docker support, easy deploy from GitHub
- **Render.com**: Free tier, Docker support, persistent disk
- Both support: custom domains, SSL, env vars, health checks

**Step 3b — Prepare for deployment:**

1. **Create `Procfile`** (for Railway/Render without Docker):
```
web: python run.py
```

2. **Create `runtime.txt`** (specifies Python version):
```
python-3.13
```

3. **Postgres migration path** (for online deployment):
   SQLite doesn't support concurrent writes (multiple users = problems).
   For now, SQLite is fine for single-user or read-heavy workloads.
   When ready for multi-user: swap DB_PATH to DATABASE_URL in config.py,
   use sqlalchemy or psycopg2. This is a Session 23+ task.

4. **Static file serving**:
   Currently Flask serves frontend/index.html directly.
   For production: consider nginx in Docker or use Render's static site feature.
   For alpha: Flask serving is fine.

5. **Environment variables for deployment**:
   - METALS_API_KEY (metals.dev)
   - FLASK_DEBUG=0
   - FLASK_HOST=0.0.0.0
   - FLASK_PORT=5000 (or $PORT for Railway/Render)
   - BLM_PULL_SCHEDULE=weekly (or disabled for free tier to avoid background jobs)

**Step 3c — Git setup (if not already done):**
```bash
cd C:\North_Star_Projects\AZ_Claim_Sniper
git init
git add -A
git commit -m "AZ Claim Sniper v1.0 — Sessions 3-21"
# Push to GitHub for deployment
git remote add origin https://github.com/YOURUSER/az-claim-sniper.git
git push -u origin main
```

DO NOT push .env (contains API keys). The .gitignore should exclude it.
Create `.gitignore` if not present:

```
.env
__pycache__/
*.pyc
data/blm_closed_az.csv
data/blm_closed_az.raw.csv
data/blm_active_az.csv
data/nure_reanalyzed.csv
data/claims.db
data/mlrs_debug/
exports/
flask_out.txt
aliquot*.txt
*.log
scripts/_diag_*.py
scripts/_tmp_*.py
```

NOTE: The BLM CSV (1.75GB), NURE CSV (25MB), and SQLite DB should NOT be in git.
They're regenerated by the app (BLM pull + batch scripts). For deployment,
either pre-seed the DB or run the pull + enrichment pipeline on first start.

---

## KEY PATTERNS (CRITICAL)

1. **DB safety**: `CASE WHEN col IS NULL THEN ? ELSE col END`
2. **Python execution**: `Desktop Commander:start_process` with `shell: cmd`
3. **Flask startup**: Wait for 3 index messages before testing
4. **BLM tenths**: T7N = 0070N. ALWAYS multiply by 10.
5. **No emojis in Python**: ASCII only.
6. **MapServer quirks**: Layer 2 requires LIKE with trailing %. Table 3 is unreliable.
7. **Docker host**: `0.0.0.0` inside container, not `127.0.0.1`.

---

## FILES YOU WILL CREATE

```
scripts/top_claims_report.py — ranked report of best stakeable claims
.gitignore — exclude .env, data files, cache from git
Procfile — for Railway/Render deployment
runtime.txt — Python version spec
```

## FILES YOU WILL MODIFY

```
Dockerfile — fix any build failures discovered during test
docker-compose.yml — fix any runtime issues
run.py — handle $PORT env var for Railway/Render (port = int(os.getenv("PORT", "5000")))
```

---

## CLAUDE CODE EXECUTION SEQUENCE

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_22_PROMPT.md

# Step 1: Check Docker availability
docker --version
# If available: build + test (Task 1)
# If not: skip to Task 2

# Step 2: Build + test Docker (if available)
docker build -t az-claim-sniper .
docker run -d --name azclaim -p 5000:5000 --env-file .env -v ./data:/app/data az-claim-sniper
# Wait 60s, then:
docker logs azclaim
curl http://localhost:5000/health
python scripts\test_all_endpoints.py
docker stop azclaim && docker rm azclaim

# Step 3: Create top_claims_report.py (Task 2)
python scripts\top_claims_report.py

# Step 4: Create deployment files (Task 3)
# .gitignore, Procfile, runtime.txt
# Fix run.py PORT handling

# Step 5: Final tests
python scripts\test_all_endpoints.py
# Expected: 17/17 PASS
```

---

## SUMMARY

Session 22 delivers THREE things:

1. **Docker tested and working** (or files verified if Docker not installed) —
   the app runs identically in a container as it does locally.

2. **Top claims report** — a ranked list of the best stakeable claims with
   all enrichment data, filterable by aliquot status. This is what Aaron
   takes to the field.

3. **Deployment prep** — .gitignore, Procfile, runtime.txt, PORT env var.
   Ready to push to GitHub and deploy to Railway/Render.

After this session, the app is field-ready AND deployment-ready.
Session 23+: deploy online, add user auth (Google OAuth), Stripe for paid access.
