# SESSION 26 PROMPT — AZ Claim Sniper
# Generated: March 24, 2026 (end of Session 25)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need module internals.

Sessions 3-25 complete. All 19 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.
40 DB columns. Scorer v3 (9 signals). 15-check audit. All data layers populated.
Aliquot batch complete: 676 OVERLAP, 206 ADJACENT, 885 CLEAR, 6 UNKNOWN.

---

## THE PROBLEMS THIS SESSION SOLVES

The app is data-complete but the USER EXPERIENCE makes bad decisions easy.
Three major issues emerged from real-world usage:

1. **Non-stakeable claims clutter the list.** Private land (199), State Trust (175),
   Tribal (7), Bureau of Reclamation (11), and no-county (15) claims show up with
   score=0 but still take up space and create confusion. Private land CANNOT be staked
   under the Mining Law. State/Tribal/BR require completely different processes.
   These need to be hidden by default or removed entirely.

2. **ADJACENT doesn't mean "safe to stake."** The C-series Cochise claims (T13S R31E)
   have 273 claims, 169 OVERLAP, 53 ADJACENT. Those 53 ADJACENT are surrounded by
   active mining — practically useless even though technically open. The app needs to
   flag "ADJACENT in a heavily overlapped area" differently from "ADJACENT in a
   mostly open section."

3. **Claim groups with unknown mineral and low scores flood the results.** Hundreds of
   claims score 29-30 with "unknown" mineral and neutral NURE. These are desert parcels
   where the prior owner found nothing worth maintaining. The user needs the app to
   answer: "Where should I drive THIS WEEKEND?" — not "here are 800 technically
   possible claims, figure it out."

ALSO: The field-return GPS update flow, staking tracker, and deadline calendar are
the remaining workflow gaps before the first filing.

---

## SESSION 26 BUILD PLAN — 6 TASKS

---

### TASK 1: Land Status Filters + Data Cleanup

**Step 1a — Remove private land claims from visible results:**

Private land (199 claims, land_status='Private') CANNOT be staked under the Mining Law.
The mineral rights belong to the landowner. These claims exist in the BLM CSV because
they were once federal land that was later transferred. They are NOT actionable.

**Implementation:**
- Add a default WHERE clause to list_claims() in claims.py:
  `WHERE land_status NOT IN ('Private')` unless user explicitly overrides
- OR: add a "Show Private Land" checkbox (OFF by default) — but honestly,
  there's no reason a mining claim app should show private land at all.
  **Recommendation: filter them out server-side. No checkbox. Just gone.**

**Step 1b — Filter buttons for State/Tribal/BR (hidden by default, toggleable):**

State Trust (175), Indian Lands (7), and BR (11) are NOT stakeable under the
Mining Law but have different legal paths:
- State Trust: mineral lease through AZ State Land Department (different app/workflow)
- Indian Lands: tribal council consent + BIA lease (completely different)
- BR (Bureau of Reclamation): withdrawn from mineral entry (impossible)

**Implementation:**
- Add preset filter checkboxes in Step 01 filter row:
  [ ] Show State Trust land (175 claims — requires AZ State Land Dept lease, not Mining Law)
  [ ] Show Tribal/Indian land (7 claims — requires BIA lease, not Mining Law)
  [ ] Show Bureau of Reclamation land (11 claims — withdrawn from mineral entry)
- ALL three OFF by default. When off, these claims are excluded from the table.
- When toggled ON, show with a colored banner explaining the different process.

**Step 1c — Handle NULL land status / no county:**

15 claims have NULL land_status (no GPS or BLM SMA API couldn't classify).
14 of these also have NULL county (the "Nevada Nickel" series at T25N R36E plus
a few others). These are data quality problems — BLM CSV artifacts.

**Implementation:**
- Claims with NULL county: hide by default (bad data, not actionable)
- Claims with NULL land_status but valid county: show with amber "UNVERIFIED" badge
- Add a "Show unverified/no-county claims" toggle (OFF by default)

**Net effect**: The default view goes from ~1,100 visible claims to ~1,100 minus
~407 (199 private + 175 state + 7 tribal + 11 BR + 15 null) = ~700 ACTIONABLE claims.
Combined with the OVERLAP filter hiding 676, the user sees the ~400-500 claims
that are actually worth looking at.

---

### TASK 2: Smart ADJACENT Warning — Section Saturation Score

**THE PROBLEM**: 53 C-series claims in Cochise show "ADJACENT" but they're in a
township where 169 of 273 claims are OVERLAP. Being "adjacent" to 169 overlapping
active claims means you're surrounded — practically useless.

Meanwhile, a claim that's ADJACENT with only 1-2 active claims in the section
is a genuinely different situation (mostly open ground with one neighbor).

**Implementation — Section saturation metric:**

```python
def compute_section_saturation(aliquot_overlap_json: str) -> str:
    """From the aliquot_overlap JSON, compute how saturated the section is.
    
    Count: our_aliquots vs active_aliquots vs total 16 QQ-sections in a section.
    
    Returns:
      'LOW'  — 1-3 active aliquots in section (mostly open, safe ADJACENT)
      'MEDIUM' — 4-8 active aliquots (some competition, proceed with caution)
      'HIGH' — 9+ active aliquots (section is heavily mined, ADJACENT = surrounded)
    """
```

**Wire into UI:**
- ADJACENT claims with HIGH saturation: show red-amber badge "ADJACENT (SURROUNDED)"
  with note: "Your aliquots are technically open but this section is heavily mined.
  Recommend Google Maps satellite review before committing."
- ADJACENT claims with LOW saturation: green-amber badge "ADJACENT (SAFE)"
  with note: "Only 1-2 active claims in section. Your ground appears open."
- ADJACENT claims with MEDIUM: standard amber "ADJACENT"

**New DB column**: `section_saturation TEXT` ('LOW', 'MEDIUM', 'HIGH')
Compute from existing aliquot_overlap JSON during enrichment or as a batch script.

**Safety filter update**: The existing "Hide OVERLAP" checkbox stays.
Add option: "Also hide ADJACENT (SURROUNDED)" — ON by default.
This removes the C-series-type claims from the default view.

---

### TASK 3: "Best Bets" Smart Filter — Answer "Where Do I Go?"

**THE PROBLEM**: 800+ claims visible, mostly score 20-39 with unknown mineral.
The user can sort by score, but claim groups (BR 1-10, QT 1-12, BS 32-67)
all have the same score and flood the list. The user wants: "Show me the 10
BEST places to drive to this weekend."

**Implementation — "Best Bets" mode:**

A new toggle button in Step 01: **"Best Bets Only"**

When ON, the list collapses claim groups and applies smart filters:

1. **Collapse claim groups**: Claims with sequential names in the same section
   (BR 1, BR 2, BR 3... or C 001, C 002, C 003...) are grouped into a single row:
   "BR 1-10 (10 claims) · Pima · T13S R17E S12 · CLEAR · score=29"
   The row shows the GROUP, not 10 individual rows. Click to expand.

   Detection: claims sharing the same township+range+section AND having sequential
   names (strip trailing digits, if base name matches = same group).

2. **Minimum score threshold**: Only show claims with score >= 40 (or user-adjustable).
   This cuts the 800 claims down to the ~350 with actual geological signal.

3. **Known mineral only**: Filter out "unknown" mineral claims.
   The ones with unknown mineral scored 29-30 because they have no MRDS data,
   no NURE anomaly, and no price signal. They're desert noise.

4. **NURE preference**: Sort NURE-confirmed claims (anomaly_score >= 0.7) to top.
   These are claims where the ground chemistry actually shows the target mineral.

5. **Proximity dedup**: If 15 claims are all in the same section, show the
   highest-scored one as the representative with "(+14 more in this section)".

The result: a clean list of 20-50 "best bet" locations, each representing a
distinct geographic area with actual mineral potential.

---

### TASK 4: Field Return GPS Update Flow

**THE GAP**: User stakes claim, records actual GPS on paper, comes home.
The app has estimated GPS. No way to enter actual coordinates and regenerate
a clean final kit with real positions.

**Implementation:**

**New endpoint**: `PATCH /api/claims/<serial>/field-gps`
```json
{
  "discovery_lat": 35.642134,
  "discovery_lon": -113.891245,
  "ne_lat": 35.643400, "ne_lon": -113.889700,
  "se_lat": 35.640800, "se_lon": -113.889700,
  "sw_lat": 35.640800, "sw_lon": -113.892700,
  "nw_lat": 35.643400, "nw_lon": -113.892700,
  "staking_date": "2026-03-28"
}
```

**New DB columns:**
```sql
ALTER TABLE claims ADD COLUMN field_discovery_lat REAL;
ALTER TABLE claims ADD COLUMN field_discovery_lon REAL;
ALTER TABLE claims ADD COLUMN field_ne_lat REAL;
ALTER TABLE claims ADD COLUMN field_ne_lon REAL;
ALTER TABLE claims ADD COLUMN field_se_lat REAL;
ALTER TABLE claims ADD COLUMN field_se_lon REAL;
ALTER TABLE claims ADD COLUMN field_sw_lat REAL;
ALTER TABLE claims ADD COLUMN field_sw_lon REAL;
ALTER TABLE claims ADD COLUMN field_nw_lat REAL;
ALTER TABLE claims ADD COLUMN field_nw_lon REAL;
ALTER TABLE claims ADD COLUMN staking_date TEXT;
ALTER TABLE claims ADD COLUMN staking_status TEXT DEFAULT 'NOT_STAKED';
```

**When field GPS is submitted:**
1. Store actual coordinates in field_* columns
2. Set staking_status = 'STAKED'
3. Set staking_date
4. `get_claim_geometry()` should CHECK for field_* coordinates first:
   - If field_discovery_lat is populated, use it as Discovery_Monument
   - If field_ne_lat populated, use it as NE_Corner
   - Etc. Fall back to computed positions if field GPS not yet entered.
5. "Regenerate Kit (Final)" button appears in UI when staking_status='STAKED'
6. Final kit PDFs have ACTUAL GPS (not "estimated"), date filled in, ready to notarize

**Frontend (Step 03 enrichment panel or new Step 04):**
- "Update Field GPS" form: 5 lat/lon fields + staking date
- Pre-fill with estimated GPS (user only changes what differs)
- "Save & Regenerate Final Kit" button
- After save: kit files now show "FINAL" tag, actual GPS, real date

---

### TASK 5: Staking Status Tracker + Filing Deadlines

**New DB column**: `staking_status TEXT DEFAULT 'NOT_STAKED'`
Values: NOT_STAKED → STAKED → FILED_COUNTY → FILED_BLM → ACTIVE

**Frontend:**
- Dropdown in Step 03 per claim: update status
- Dashboard summary at top: "3 STAKED (need filing), 1 FILED_COUNTY (need BLM), 0 ACTIVE"
- Color coding in claims table: gray=not staked, blue=staked, amber=filed county, green=active

**Filing deadline auto-computation:**
When staking_date is set:
- County recorder deadline = staking_date + 90 days
- BLM MLRS deadline = staking_date + 90 days
- Annual maintenance = next September 1 after staking
- Show as: "County filing due: June 26, 2026 (67 days remaining)"

**Deadline alert colors:**
- >30 days: green
- 15-30 days: amber
- <15 days: red
- Overdue: red pulse

**New view**: "My Claims" or "Filing Status" — sorted by nearest deadline.
Only shows claims where staking_status != 'NOT_STAKED'.

---

### TASK 6: Photo Documentation + Claim Group Warning

**Photo prompt** — add to field prep checklist in filing instructions:
```
[ ] Photograph each monument with phone camera (GPS-tagged photos prove staking date)
[ ] Photograph any visible mineral showing at discovery point
[ ] Take a panoramic photo from each corner showing adjacent terrain
[ ] Keep all photos — they are your proof of staking if challenged
```

**Claim group context warning** — when a user selects a claim that's part of a large
group (>10 claims with same base name in same township), show:

"This claim is part of the [NAME] group (X claims in TOWNSHIP).
Y are OVERLAP, Z are ADJACENT, W are CLEAR.
Large claim groups often indicate a prior mining operation.
Check Google Maps satellite for active equipment, roads, or structures."

This prevents the user from selecting one C-004 claim without understanding
it's one of 273 claims in a heavily contested area.

---

## KEY PATTERNS

1. **DB safety**: CASE WHEN col IS NULL pattern for all UPDATEs.
2. **No emojis in Python**: ASCII only.
3. **Frontend filters**: Apply in JavaScript (allClaims array filter), not SQL.
   The server sends all claims; the frontend hides what the user doesn't want.
   This keeps filtering instant and avoids re-fetching.
4. **Claim group detection**: Strip trailing digits from name. If 5+ claims share
   the same base name + township + range, they're a group.
   "C 001", "C 002" → base name "C". "BR 1", "BR 2" → base name "BR".
   "QT-1", "QT-2" → base name "QT". Regex: name.replace(/[\s-]*\d+$/, '').trim()
5. **Section saturation**: Count unique active aliquots from aliquot_overlap JSON.
   16 QQ-sections per section. 9+ active = HIGH, 4-8 = MEDIUM, 1-3 = LOW.
6. **Field GPS columns**: 10 new REAL columns. Only populated when user enters actual data.
   get_claim_geometry() checks field_* first, falls back to computed positions.
7. **staking_status**: Simple text column, dropdown in UI. Drives deadline computation.

---

## DATA DISCOVERED DURING AUDIT

Specific claims Aaron flagged with analysis results:

**Nevada Nickel #300-311 (AZ10631710X series)**: 12 claims at T25N R36E S32.
  No county, no land_status. Near AZ/UT border. BLM CSV data quality issue.
  Action: hide by default (null county filter).

**C-series Cochise (T13S R31E)**: 273 claims. 169 OVERLAP, 53 ADJACENT, 51 CLEAR.
  Massive historical claim group, likely prior copper operation.
  The 53 ADJACENT are surrounded by active mining.
  Action: section saturation = HIGH. Hide ADJACENT (SURROUNDED) by default.

**BR 1-10 Pima (T13S R17E S12)**: 10 claims, ALL CLEAR, score=29, unknown mineral.
  Low-value desert claims. Previous owner let them lapse (nothing found).
  Action: collapsed into single group row in "Best Bets" mode. Low priority.

**QT-1 to QT-12 Gila (T5N R14E S12)**: 12 claims, ALL CLEAR, score=29, NURE=0.50.
  Same situation — unknown mineral, neutral geochemistry. Low priority.
  Action: collapsed into group row.

**BS 32-67 Mohave (T17N R13W S10)**: 20 claims, ALL CLEAR, score=30, NURE=0.50.
  Unknown mineral, neutral. Low priority. Action: collapsed into group row.

---

## FILES YOU WILL MODIFY

```
backend/routes/claims.py — land status filter in list_claims(), PATCH /field-gps endpoint,
                            staking_status update endpoint
backend/services/kmz_builder.py — get_claim_geometry() field_* GPS priority
backend/services/doc_generator.py — field prep checklist photo prompt, claim group warning
backend/models/database.py — 12 new columns (field_gps x10 + staking_date + staking_status
                              + section_saturation)
frontend/index.html — filter checkboxes (State/Tribal/BR/null), "Best Bets" mode,
                       claim group collapsing, section saturation badges, field GPS form,
                       staking status dropdown, deadline display, "My Claims" view
scripts/test_all_endpoints.py — new tests for field-gps, filters
```

## CLAUDE CODE EXECUTION SEQUENCE

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_26_PROMPT.md

# Step 1: Read key files
type backend\routes\claims.py
type frontend\index.html | more +1

# Step 2: Add DB columns (Task 4+5)
# Step 3: Land status filters (Task 1) — server-side + frontend checkboxes
# Step 4: Section saturation computation (Task 2)
# Step 5: Best Bets mode (Task 3) — claim group detection + smart filters
# Step 6: Field GPS update endpoint + UI (Task 4)
# Step 7: Staking status + deadlines (Task 5)
# Step 8: Photo prompt + claim group warning (Task 6)

# Step 9: Test
python scripts\test_all_endpoints.py

# Step 10: Verify filters
# With all filters ON: should see ~400-500 actionable claims
# "Best Bets" mode: should see 20-50 distinct locations
# C-series Cochise ADJACENT claims: should show "SURROUNDED" warning
```

---

## SUMMARY

Session 26 transforms the app from "here are 1,773 claims, good luck" to
"here are the 30 best places to stake THIS WEEKEND":

1. **Land status filters** — Private land removed entirely. State/Tribal/BR hidden
   by default with toggle. Null-county claims hidden. Default view drops from
   ~1,100 to ~700 actionable claims.

2. **Section saturation** — ADJACENT claims in heavily mined areas (>9 active aliquots)
   flagged as "SURROUNDED" and hidden by default. C-series problem solved.

3. **Best Bets mode** — Claim groups collapsed into single rows. Score threshold.
   Known mineral filter. NURE-confirmed priority. Proximity dedup.
   Result: 20-50 distinct "go here" locations.

4. **Field GPS update** — User enters actual monument coordinates after staking.
   Kit regenerated with real GPS. Closes the pen-and-paper gap.

5. **Staking tracker + deadlines** — Status pipeline from NOT_STAKED to ACTIVE.
   Auto-computed filing deadlines with countdown colors.

6. **Photo prompt + claim group warnings** — Legal protection and context.

After this session: pick S-49 (manganese, Mohave, score=69, CLEAR, NURE confirmed,
7 producers within 0.7mi), run the audit, print the kit, and go stake it.


---

## CRITICAL BUG DISCOVERED — ADD TO TASK 1

### FIX 0 (CRITICAL): Contradicting CLEAR vs OVERLAP Display

**THE BUG**: AZ105293458 (AJO 439, T13S R6W S2) shows:
- TOP of Location Intel: "Active in section: ✓ CLEAR — no active claims in section"
- BOTTOM of Location Context: "⛔ DIRECT OVERLAP — active claim covers your aliquots"

The top line uses the **CSV-based active claims index** (downloaded once, searched by text).
The bottom uses **BLM MapServer aliquot_overlap JSON** (live query, authoritative).

The MapServer found 17 active claims in the section (including AJO 416 with ENTIRE_SECTION).
The CSV index found 0. The CSV is WRONG for this section — probably a format mismatch
in the MTRS text matching.

**THIS IS DANGEROUS.** A user sees "CLEAR" in green at the top, stops reading,
and drives to stake on Freeport-McMoRan's active ground.

**THE FIX**: The aliquot_overlap status from BLM MapServer is the SINGLE SOURCE OF TRUTH.
When aliquot_overlap exists in the DB:
1. The "Active in section" line in Location Intel MUST read from aliquot_overlap status,
   NOT from the CSV-based active claims index.
2. If aliquot_overlap.status == "OVERLAP": show "⛔ OVERLAP" in red (NOT "CLEAR")
3. If aliquot_overlap.status == "ADJACENT": show "⚠ ADJACENT" in amber
4. If aliquot_overlap.status == "CLEAR": show "✓ CLEAR" in green
5. ONLY fall back to CSV-based "active_in_section" count when aliquot_overlap is NULL
   (claim not yet enriched via MapServer)

This means the `renderLocationIntel()` function in index.html must check
`claim.aliquot_status` FIRST, before falling back to `claim.active_in_section`.

**ALSO**: The location-context endpoint (`/api/claims/location-context/<serial>`) should
include the aliquot status in its response so the [?] expand panel uses it too.

**Test case**: After fix, AZ105293458 must show OVERLAP in ALL locations on the page:
- Step 01 table badge: red OVERLAP
- Step 03 Location Intel: "Active in section: ⛔ OVERLAP"
- Step 03 Location Context: "⛔ DIRECT OVERLAP"
- [?] expand panel: red OVERLAP banner
All four must agree. Zero contradictions.

**SCOPE OF THE BUG**: 185 claims with score > 40 have MapServer OVERLAP status but
the CSV-based "Active in section" counter may show 0 (CLEAR). This includes:
- AJO 423 (score=70, 17 active claims in section) — TOP SCORING CLAIM
- Rose Tungsten (score=70, 2 active)
- AJO 244/246/247 (score=70, 9 active)
- AJO 581 (score=68, 24 active!)
- Multiple 68-score claims in active mining districts

The user sees GREEN "CLEAR" at the top, stops reading, and drives to stake on
ground with 9-24 active claims. This is the #1 priority fix in this session.

**OVERLAP hotspot townships** (where the CSV index is most wrong):
  T13S R31E: 169 OVERLAP claims (C-series Cochise copper area)
  T12S R31E: 69 OVERLAP
  T12S R5W: 47 OVERLAP (Ajo copper district)
  T7N R3W: 39 OVERLAP
  T13S R6W: 24 OVERLAP (more Ajo claims)

The fix in renderLocationIntel() + location-context endpoint + [?] expand panel
must be TASK 0 — done BEFORE anything else in this session.
