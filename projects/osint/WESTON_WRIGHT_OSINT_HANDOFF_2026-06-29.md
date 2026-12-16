# Weston Wright OSINT Handoff — 2026-06-29

## Purpose
Resume the Weston Wright / Doyon Drilling OSINT task on Empiricus without starting over.

## Original target extracted from Facebook screenshot
- **Name:** Weston Wright
- **Employer:** Doyon Drilling Inc. — RIG Welder
- **Education/location anchor:** Wasilla High School / Wasilla, Alaska / Mat-Su Valley
- **Known connections:** Peggy Babcock, Margaret Babcock

## Original instruction from Aaron
Email hunt first, then execute the larger OSINT search.

## Remote pipeline location
- **Host:** Empiricus / Nietzsche-i9
- **SSH:** `aaron@100.65.240.87`
- **Project root:** `C:\North_Star_Projects\osint-pipeline\`
- **API:** `http://100.65.240.87:3456/api/investigate/v2`
- **Current status:** API live on port `3456` as of 2026-06-29.

## Important local marker
- `projects/osint/OSINT_PIPELINE_MEMORY_MARKER_2026-06-24.md`
- MemOS shared memory ID: `5390b07b-848d-45a6-863c-cc791db9d5f6`

## Existing Empiricus artifacts found
These files exist on Empiricus and were produced on 2026-06-24 around 11:01–11:03 MST.

### Main investigation report
`C:\North_Star_Projects\osint-pipeline\reports\investigations\2026-06-24T18-02-10-919Z-investigation-1782323783082-wt58jwk93.json`

Key fields observed:
```json
{
  "success": true,
  "sessionId": "investigation-1782323783082-wt58jwk93",
  "input": {
    "name": "Weston Wright",
    "email": "wwright@doyondrilling.com",
    "username": "westonwright",
    "company": "Doyon Drilling, Inc.",
    "maxCascadeDepth": 1,
    "maxCredits": 50,
    "usernames": ["westonwright", "wwright"],
    "emails": ["wwright@doyondrilling.com"]
  }
}
```

### Identity resolution report
`C:\North_Star_Projects\osint-pipeline\reports\identity-resolution\identity-resolution-d54b5e5d-f701-4978-be6f-8bf407e7c565.json`

Observed summary:
- `success: true`
- `totalDataPoints: 226`
- `clustersFound: 1`
- cluster label: `Weston Wright (Doyon Drilling, Inc.) - Las Vegas, NV 89122`
- cluster confidence: `85`
- anchor count: `2`

### Review-mining report
`C:\North_Star_Projects\osint-pipeline\reports\review-mining\d232b607-3a98-4729-a2f4-acaef17b11ac_review_mining_1782324187581.json`

### Company / tool artifacts
- SEC/EDGAR company search:
  `C:\North_Star_Projects\osint-pipeline\reports\sec-edgar\company-search_Doyon_Drilling__Inc__2026-06-24T18-02-06-840Z.json`
  - `success: true`
  - query: `Doyon Drilling, Inc.`
  - totalHits: `969`
  - companiesFound: `8`
  - likely noisy/non-direct because Doyon Drilling is not the kind of SEC entity this tool handles well.

- AZ ROC search:
  `C:\North_Star_Projects\osint-pipeline\reports\roc\roc-search-Doyon-Drilling--Inc--1782324066757.json`
  - `success: true`
  - results: `[]`
  - not surprising; Doyon Drilling is Alaska drilling, not AZ contractor target.

## Key finding
The email-hunt step appears to have produced/used:

```text
wwright@doyondrilling.com
```

The full pipeline then ran using:
- name: `Weston Wright`
- email: `wwright@doyondrilling.com`
- usernames: `westonwright`, `wwright`
- company: `Doyon Drilling, Inc.`

## Caution / quality note
The identity cluster label includes `Las Vegas, NV 89122`, which may or may not be the same person as the Wasilla/Alaska Facebook target. Treat this as an identity-resolution item needing verification, not final truth.

Potential false-positive sources:
- common name ambiguity
- social usernames like `westonwrightofficial` may be unrelated
- location mismatch: Alaska/Wasilla anchor vs Las Vegas cluster label

## Recommended next steps for Empiricus
1. Open the main investigation JSON and identity-resolution JSON above.
2. Extract a concise human-readable report:
   - confirmed anchors
   - likely anchors
   - weak/noisy leads
   - contradictions/location mismatches
   - sources/URLs
3. Verify whether `wwright@doyondrilling.com` is deliverable/valid and whether it ties to the target.
4. Run a targeted follow-up, not broad scrape:
   - `"Weston Wright" "Doyon Drilling"`
   - `"Weston Wright" "Wasilla"`
   - `"Weston Wright" "RIG Welder"`
   - `"wwright@doyondrilling.com"`
   - `site:doyondrilling.com "Wright"`
   - LinkedIn / public employment references if accessible.
5. Produce final report to Aristotle with confidence levels.

## Related OSINT pipeline status
The larger OSINT pipeline remains shelved cleanly with known blockers:
- AZCC search still requires Chrome HAR capture.
- Acceptance test for Omni Pool Builders still not passing automatically.
- But Weston Wright/Doyon run did produce artifacts already, and Empiricus should resume from those files.
