# OSINT Pipeline / Onsite Search Status — Memory Marker
**Date captured:** 2026-06-24
**Primary location:** `projects/osint-pipeline-status.md`
**Remote implementation location:** Empiricus / Nietzsche-i9: `C:\North_Star_Projects\osint-pipeline\`
**Remote API:** `http://100.65.240.87:3456/api/investigate/v2`
**Empiricus host:** `aaron@100.65.240.87`

## Current status
OSINT pipeline is shelved cleanly until Aaron is ready to resume.

Known working:
- Pipeline works.
- Narrative synthesis works.
- Relevance filtering works.
- AZ ROC CSV works.

Known blockers:
- AZCC search still limited; needs HAR capture from Chrome F12.
- Acceptance test not passing yet: Omni Pool Builders not found automatically.

## Resume plan
When ready:
1. Aaron captures AZCC HAR in Chrome DevTools/F12.
2. Wire AZCC search into pipeline.
3. Run acceptance test for Omni Pool Builders.
4. Register as Skill 13 if acceptance passes.

## Related prior state from STATE.md
As of earlier STATE:
- OSINT server on Empiricus port 3456.
- Latest known bug-fix commit: `23b814e6` fixed:
  1. Google Dorks name disambiguation.
  2. NANP phone validator.
  3. Life events fabrication filter.
  4. Secondary email anchor processing.
- Remaining issues:
  - Country code false locations from breach data.
  - Pipeline is parallel, not iterative.
  - No company discovery step.
  - No confidence filter on content.
  - Reddit HTTP 403.
  - BERT/deep profiler timeouts.

## Weston Wright task marker
Aaron asked to hunt email first, then run larger search.
Extracted target from Facebook screenshot:
- Name: Weston Wright
- Employer: Doyon Drilling Inc. — RIG Welder
- School/location anchor: Wasilla High School / Wasilla, Alaska / Mat-Su Valley
- Connections: Peggy Babcock, Margaret Babcock
Task was dispatched to Empiricus to email hunt first, then POST to OSINT v2 API once email found.

## Important distinction
This should be called OSINT pipeline/search in future notes. Aaron typed “onsit search”; likely meant OSINT search.
