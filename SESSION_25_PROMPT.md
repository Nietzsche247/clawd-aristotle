# SESSION 25 PROMPT — AZ Claim Sniper
# Generated: March 23, 2026 (end of Session 24)
# Machine: NIETZSCHE2025
# Use with: Claude Code (cd C:\North_Star_Projects\AZ_Claim_Sniper && claude)

## INSTRUCTIONS

Read this file first. Refer to SESSION_HANDOFF.md ONLY when you need module internals.

Sessions 3-24 complete. All 19 endpoint tests passing.
Server: localhost:5000. Python 3.13. SQLite DB with 1,773 real BLM claims.
40 DB columns. Scorer v3 (9 signals). 15-check audit. Docker ready.

---

## THE PROBLEM THIS SESSION SOLVES

A master compliance audit against BLM federal regulations (43 CFR 3830-3838),
Arizona state law (ARS Title 27), and a "blue-collar user in the field" walkthrough
found 9 issues ranging from legal flags to UX confusion. This session fixes all of them.

These are the final polish items before the first real filing.

---

## SESSION 25 BUILD PLAN — 9 FIXES

---

### FIX 1 (LEGAL): MCF100a Question 3 — Dynamic Overlap Instead of Hardcoded "NONE"

**THE BUG**: map_generator.py line ~403 hardcodes:
```python
"...overlapped by, the following valid existing claims (if none, write 'none'):  NONE"
```
But for ADJACENT claims, the COL has exclusion language listing the active claims.
The MCF100a says "NONE" while the COL says "these claims are excluded." A BLM
reviewer comparing both documents in the same filing would flag the contradiction.

**FIX**: Read aliquot_overlap JSON. If status == "ADJACENT" or "OVERLAP", list the
active claim serials. If "CLEAR" or no data, keep "NONE".

```python
# In generate_mcf100a(), before the Q3 line:
overlap_raw = claim.get("aliquot_overlap")
overlap_text = "NONE"
if overlap_raw:
    import json
    try:
        ov = json.loads(overlap_raw)
        active = ov.get("active_claims", [])
        if active:
            parts = [f"{ac.get('serial','?')} ({ac.get('name','')})" for ac in active]
            overlap_text = "; ".join(parts)
    except: pass

# Then use overlap_text in the Q3 string:
f"...overlapped by, the following valid existing claims (if none, write 'none'):  {overlap_text}"
```

---

### FIX 2 (LEGAL): "Serial (Prior)" Label Clarification

**THE BUG**: The COL says "Serial (Prior): AZ106329833". BLM assigns a NEW serial
when you file your new claim. Showing the old serial prominently could confuse BLM
into thinking you're re-filing an existing (forfeited) claim.

**FIX**: Change label in both COL templates (placer + lode):

OLD: `Serial (Prior): {{ serial }}`
NEW: `Reference Serial (prior claim on this ground): {{ serial }}`

This makes clear the serial is historical context, not the current filing number.
Also add a note to the filing instructions: "BLM will assign your new serial number
when you complete the MLRS filing. The reference serial above is the forfeited claim
you researched — keep it for your records."

---

### FIX 3 (LEGAL): Discovery Statement — Separate Personal Discovery from Historical Records

**THE BUG**: The discovery statement currently says:
"...including evidence of {{ mineral }} mineralization consistent with BLM historical
records for Serial Number {{ serial }}."

This could be read as "I didn't actually discover anything — I'm just citing old records."
Under the Mining Law, YOU must make a personal discovery of valuable mineral.

**FIX**: Rewrite discovery statements in ALL 4 templates (COL placer, COL lode,
Notice placer, Notice lode):

COL PLACER — OLD:
```
Locator discovered and located valuable placer mineral deposits on the
above-described ground on the date stated above, including evidence of
{{ mineral }} mineralization consistent with BLM historical records for
Serial Number {{ serial }}.
```

COL PLACER — NEW:
```
Locator personally discovered valuable placer mineral deposits on the
above-described ground on the date stated above. Evidence of {{ mineral }}
mineralization was observed at the discovery monument location.
Historical BLM records for prior Serial Number {{ serial }} further
confirm mineral presence in this area.
```

COL LODE — NEW:
```
Locator personally discovered a valuable lode or vein of {{ mineral }}
bearing rock on the above-described ground on the date stated above.
Mineral-bearing material was observed at the discovery monument location.
Historical BLM records for prior Serial Number {{ serial }} and USGS
MRDS deposit data further confirm mineral presence in this area.
```

Key change: "Locator personally discovered" + "Evidence was observed" comes FIRST.
Historical records are SUPPORTING context, not the basis of the discovery.

---

### FIX 4 (LEGAL): Monument Description — Flexible Language

**THE BUG**: The COL says "each a stone cairn not less than 3 feet high and 3 feet
in diameter at the base." This is pre-printed BEFORE you've actually built the cairns.
If your actual cairns are shorter (rocky terrain, limited stones), or you use PVC posts
instead, the document doesn't match what's on the ground.

ARS 27-202 allows either: "a conspicuous monument of stones not less than three feet
in height, or an upright post securely fixed and projecting at least four feet above
the ground." Both are legal.

**FIX**: Update monument text in ALL 4 templates:

OLD:
```
Four (4) corner monuments were established at the NE, SE, SW, and NW corners of
the claim: each a stone cairn not less than 3 feet high and 3 feet in diameter
at the base, as authorized under Arizona Revised Statutes.
```

NEW:
```
Four (4) corner monuments were established at the NE, SE, SW, and NW corners of
the claim: each a conspicuous monument of stones not less than 3 feet in height
and 3 feet in diameter at the base, or a durable post projecting at least 4 feet
above the ground, as authorized under ARS 27-202 and 27-203.
```

This gives the locator flexibility to use whichever method the terrain allows.

---

### FIX 5 (UX): KMZ Monument Text — Match Document Flexibility

**THE BUG**: KMZ corner waypoint descriptions say "Hammer PVC stake at this corner."
But the COL says stone cairns. The user reads one thing on the phone and another on
paper. This is confusing and potentially a legal issue if the document describes
cairns but only PVC posts exist on the ground.

**FIX**: Update KMZ corner waypoint descriptions in build_kmz() (kmz_builder.py):

OLD:
```python
f"STAKE MONUMENT HERE — {label}\n"
f"Serial: {serial} | GPS: {pt_lat:.6f}, {pt_lon:.6f}\n"
f"Hammer PVC stake at this corner."
```

NEW:
```python
f"BUILD MONUMENT HERE — {label}\n"
f"Serial: {serial} | GPS: {pt_lat:.6f}, {pt_lon:.6f}\n"
f"Build a stone cairn (3ft high x 3ft base) OR\n"
f"hammer a durable PVC post (4ft above ground).\n"
f"Either method is legal under ARS 27-202."
```

---

### FIX 6 (UX): Bold Date Warning on All Field Documents

**THE BUG**: The user fills in the location date on the COL, Notice, AND MCF100a.
If the dates don't match across all three documents, the filing is inconsistent.
A first-timer might write different dates (e.g. staked Saturday, filled paperwork
Sunday) without realizing they ALL need to match.

**FIX**: Add a prominent warning line to each document that has a blank date:

In COL templates (both placer + lode), right before the date line:
```
*** IMPORTANT: Write today's date below. This MUST match the date on your
    Notice of Location AND MCF-100a map. All three dates must be identical. ***
```

In NOTICE templates, after "Date of Location: {{ date_located }}":
```
(This date MUST match the date on your Certificate of Location and MCF-100a.)
```

In MCF100a (map_generator.py), Q4 and metadata date fields — add parenthetical:
```
"Date of Location: ______________, 20____  (must match COL and Notice dates)"
```

---

### FIX 7 (UX): GPS Inaccessible Point Guidance + Estimated Coordinates

**THE SITUATION**: The app gives you GPS coordinates for 5 monument points. You drive
out and discover the exact Discovery Monument GPS is on a cliff face, in the middle
of a dry wash, on private property edge, or behind a locked gate. You can't stand
on the exact point.

**WHY THIS MATTERS**: The GPS coordinates on your legal documents MUST describe where
the monuments ACTUALLY ARE, not where the app calculated they should be. The Mining Law
requires that monuments be "on the ground" and that "boundaries can be readily traced."
If your COL says the discovery monument is at 35.642100N but you actually placed it
150 feet away at 35.641800N because of terrain, your paperwork doesn't match reality.

The app provides ESTIMATED coordinates based on PLSS grid math — best guesses for
where the quarter-section boundaries and centroids fall. The actual PLSS survey
monuments on the ground may differ by 50-200 feet due to terrain, survey corrections,
and the approximations inherent in coordinate-based PLSS grid computation.

**FIX — Three parts:**

**Part A: Add "ESTIMATED" label to all GPS coordinates on documents:**

In COL templates, change:
```
Discovery Monument: {{ disc_lat }}N, {{ disc_lon }}W
Corner Monuments (GPS per attached site map):
  NE Corner: {{ ne_lat }}N, {{ ne_lon }}W
```
TO:
```
Discovery Monument (estimated): {{ disc_lat }}N, {{ disc_lon }}W
Corner Monuments (estimated GPS — verify and update in field):
  NE Corner: {{ ne_lat }}N, {{ ne_lon }}W
```

In NOTICE templates, same change:
```
Discovery Monument (estimated): {{ disc_lat }}N, {{ disc_lon }}W
```

In MCF100a coordinate table (map_generator.py), add a header note above the table:
```
"GPS coordinates below are computed estimates based on PLSS quarter-section grid.
 Record your ACTUAL placement coordinates in the field and update before filing."
```

In KMZ waypoint descriptions, add to each point:
```
f"GPS: {pt_lat:.6f}, {pt_lon:.6f} (ESTIMATED)\n"
f"If this exact point is inaccessible, place monument\n"
f"at nearest accessible point WITHIN claim boundary.\n"
f"Record your actual GPS from your phone and write it\n"
f"on the COL/Notice before filing."
```

**Part B: Add blank "ACTUAL GPS" fields to COL and Notice templates:**

After the estimated coordinates block, add:
```
ACTUAL PLACEMENT (fill in after staking — use your phone's GPS reading):
  Discovery Monument: ____________N, ____________W
  NE Corner: ____________N, ____________W
  SE Corner: ____________N, ____________W
  SW Corner: ____________N, ____________W
  NW Corner: ____________N, ____________W
  (If actual placement matches estimated GPS above, write "SAME")
```

**Part C: Add inaccessible point guidance to filing instructions:**

In FILING_INSTRUCTIONS_TEMPLATE, add after the Discovery Monument step:

```
   NOTE ON GPS ACCURACY: The GPS coordinates in this kit are ESTIMATES
   computed from the PLSS quarter-section grid. They represent our best
   calculation of where the legal boundaries fall, but actual PLSS survey
   monuments on the ground may differ by 50-200 feet.

   IF THE GPS POINT IS INACCESSIBLE (cliff, wash, locked gate, dense brush):
   - Place your monument at the nearest accessible point WITHIN the claim boundary.
   - Open your phone's GPS/compass app and record the ACTUAL lat/long where you
     placed the monument.
   - Write the actual coordinates on your COL and Notice (use the blank lines
     provided in the "ACTUAL PLACEMENT" section).
   - The legal description (NE1/4NW1/4 of Section 26) is what legally defines
     your claim — the GPS coordinates are supplemental reference points.
   - As long as your monument is within the described aliquot, you are fine.

   WHY ESTIMATED: The app computes coordinates from the section centroid using
   standard PLSS grid geometry (1,320ft per quarter-quarter-section). The actual
   PLSS survey monuments set by government surveyors in the 1800s may not align
   perfectly with modern GPS — this is normal and expected. The legal description
   (quarter-section subdivision) is the controlling document, not the GPS.
```

---

### FIX 8 (UX): Rename Kit Files for Clarity

**THE BUG**: A blue-collar worker opening 10 PDFs doesn't know which one to staple
to the post vs mail to the county. Filenames like "notice.pdf" and "mcf100a.pdf"
don't self-describe their purpose.

**FIX**: Update filenames in export.py kit ZIP generation:

| OLD filename | NEW filename | WHY |
|---|---|---|
| `{serial}_Notice.pdf` | `{serial}_FIELD_NOTICE_post_at_stake.pdf` | Tells user this goes in the field |
| `{serial}_mcf100a.pdf` | `{serial}_BLM_claim_map_upload_to_MLRS.pdf` | Tells user this goes to BLM online |
| `{serial}_county_filing.pdf` | `{serial}_COUNTY_FILING_mail_to_recorder.pdf` | Tells user this gets mailed |
| `{serial}_Envelope.pdf` | `{serial}_ENVELOPE_address_label.pdf` | Clear |
| `{serial}_Filing_Instructions.pdf` | `{serial}_READ_FIRST_filing_instructions.pdf` | Encourages reading first |
| `{serial}_site_map.pdf` | `{serial}_site_map_field_reference.pdf` | Clear |

The KMZ/GPX/SHP filenames are fine — those are for technical users who know what they are.

Also update internal references in filing_instructions template that mention these filenames.

---

### FIX 9 (UX): Google Earth Requirement + Field Prep Checklist

**THE BUG**: The KMZ file requires Google Earth on the user's phone. If they don't
have it installed, they're standing in the desert with a ZIP file they can't open.
Also missing: a practical "what to bring to the field" checklist.

**FIX**: Add to filing instructions, BEFORE Step 1 (Field Work):

```
============================================================
BEFORE YOU LEAVE: FIELD PREPARATION CHECKLIST
============================================================

PHONE SETUP (do this at home with WiFi):
[ ] Install Google Earth app (free) — needed to open the KMZ file
[ ] Open the KMZ file in Google Earth and verify it loads 5 waypoints
[ ] Download the area for offline use (Google Earth > Menu > Offline areas)
    Coverage may be limited in remote AZ — download in advance!
[ ] Install a GPS/compass app that shows lat/long (e.g. GPS Essentials, Compass)
    You'll need this to record actual monument placement coordinates

DOCUMENTS TO PRINT:
[ ] Notice of Location (FIELD_NOTICE) — 2 copies (1 for post, 1 backup)
[ ] Filing Instructions — 1 copy to carry for reference
[ ] Site map — 1 copy for field reference (also in county_filing.pdf)

WHAT TO BRING:
[ ] PVC pipe or post, 4+ feet long (for discovery monument)
[ ] Hammer or mallet
[ ] Stapler + staples (to attach Notice to PVC post)
[ ] Plastic bag or lamination (weather protection for posted Notice)
[ ] Pen (blue ink) for signing and dating documents in the field
[ ] Camera or phone (photograph each monument after building)
[ ] Water, hat, sunscreen (AZ desert — plan for no shade, no services)
[ ] Physical map backup (print Google Maps satellite view of the area)
[ ] Vehicle rated for dirt roads (most BLM claims are off-pavement)
```

---

## KEY PATTERNS

1. **Template changes**: All 4 COL/Notice templates are in doc_generator.py as string constants.
   Each fix that touches templates needs to hit ALL relevant templates (placer + lode).
2. **MCF100a**: Generated procedurally in map_generator.py using reportlab canvas, not templates.
   Text changes require finding the exact `c.drawString()` or string literal line.
3. **KMZ descriptions**: In build_kmz() in kmz_builder.py, waypoint `.description` strings.
4. **Filing instructions**: Single FILING_INSTRUCTIONS_TEMPLATE in doc_generator.py.
5. **Filenames**: Set in export.py where the kit ZIP is assembled.
6. **No emojis in Python**: ASCII only.
7. **DB safety**: CASE WHEN col IS NULL pattern for all UPDATE statements.

---

## FILES YOU WILL MODIFY

```
backend/services/doc_generator.py — Fixes 2,3,4,6,7(Parts A+B),9
  - COL_PLACER_TEMPLATE: serial label, discovery statement, monument text, date warning,
    estimated GPS labels, actual placement fields
  - COL_LODE_TEMPLATE: same changes
  - NOTICE_PLACER_TEMPLATE: discovery statement, date note, estimated GPS
  - NOTICE_LODE_TEMPLATE: same
  - FILING_INSTRUCTIONS_TEMPLATE: GPS accuracy note (Fix 7C), field checklist (Fix 9)

backend/services/map_generator.py — Fixes 1,6,7(Part A)
  - generate_mcf100a(): Q3 dynamic overlap, date match note, GPS estimate header

backend/services/kmz_builder.py — Fixes 5,7(KMZ descriptions)
  - build_kmz(): corner waypoint text, inaccessible point guidance

backend/routes/export.py — Fix 8
  - Kit ZIP filename changes

scripts/test_all_endpoints.py — verify new filenames in kit
```

---

## CLAUDE CODE EXECUTION SEQUENCE

```bash
# Step 0: Orient
cd C:\North_Star_Projects\AZ_Claim_Sniper
type SESSION_25_PROMPT.md

# Step 1: Read all files being modified
type backend\services\doc_generator.py
type backend\services\map_generator.py | more +380
type backend\services\kmz_builder.py | more +300
type backend\routes\export.py

# Step 2: Apply Fix 1 (MCF100a Q3 overlap)
# Step 3: Apply Fix 2 (serial label)
# Step 4: Apply Fix 3 (discovery statement rewrite) — ALL 4 templates
# Step 5: Apply Fix 4 (monument flexibility) — ALL 4 templates
# Step 6: Apply Fix 5 (KMZ monument text)
# Step 7: Apply Fix 6 (date warning) — COL, Notice, MCF100a
# Step 8: Apply Fix 7 (estimated GPS + actual placement + inaccessible guidance)
#   Part A: "estimated" labels on coordinates in templates
#   Part B: blank "ACTUAL PLACEMENT" fields in COL + Notice
#   Part C: GPS accuracy note in filing instructions
#   KMZ descriptions updated
# Step 9: Apply Fix 8 (rename filenames in export.py)
# Step 10: Apply Fix 9 (Google Earth note + field checklist in filing instructions)

# Step 11: Test
python scripts\test_all_endpoints.py

# Step 12: Generate a kit and inspect EVERY PDF
curl -X POST "http://localhost:5000/api/export/kit" -d "serial_number=AZ106329833"
# Manually inspect:
#   - county_filing: legal description, discovery statement, monument text,
#     date warning, estimated GPS, actual placement fields, PLSS tie
#   - notice: discovery statement, date note, estimated GPS
#   - mcf100a: Q3 overlap text, date match note, GPS estimate header
#   - filing instructions: GPS accuracy note, field checklist, Google Earth note

# Step 13: Run audit
python scripts\audit_claim_kit.py AZ106329833
```

---

## SUMMARY

Session 25 is the final polish before first filing. Nine fixes that ensure:

- Every document is internally consistent (MCF100a Q3 matches COL exclusions)
- The serial number is clearly labeled as historical reference, not active filing
- The discovery statement establishes PERSONAL discovery (not just citing records)
- Monument descriptions match across paper and phone (cairns OR posts, both legal)
- All three date fields are loudly warned to match
- GPS coordinates are labeled "ESTIMATED" with blank fields for actual placement
- Inaccessible points have clear guidance (move to nearest accessible point, record actual GPS)
- Filenames tell the user exactly what each document is for
- A field prep checklist prevents showing up without Google Earth or a hammer

After this session: print the S-49 kit, run the audit, and go stake it.
