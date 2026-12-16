# OSINT Pipeline — Known Bugs (Updated 2026-06-16)
**Source:** Manual comparison run on Michael Baker (admin@ambiancetucson.com)

---

## BUG 1 — Date strings still appearing as phone numbers (REGRESSION)
**Evidence:** Report shows 20260424, 20250515, 20250220, 20231016, etc. as "phone numbers"
**Note:** We committed a date filter fix (ddc9e3e6) — this suggests it regressed or the filter is incomplete
**Impact:** Critical — poisons identity resolver with fake phone anchors
**Fix needed:** Re-check identifyAnchors() date filter. The pattern `20XX(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])` may not cover all date formats being encountered.
**Also:** 12731744 (Searchbug account ID) and other non-phone numbers still showing as phones

---

## BUG 2 — Google Dorks returns wrong person for common names
**Evidence:** 234 Google Dork results all about "Michael Baker International" (engineering firm) — zero relevant to Michael Baker the pool entrepreneur
**Impact:** Critical — content analysis is completely poisoned with irrelevant data
**Fix needed:** Google Dork queries must include name disambiguation:
- Add location to query: `"Michael Baker" "Tucson" OR "Marana" OR "Arizona"`
- Add email domain: `"Michael Baker" "ambiancetucson.com"`
- Add phone: `"Michael Baker" "520-425-7272"`
- For very common names (Baker, Smith, Johnson), require at least 2 identifying anchors in dork query

---

## BUG 3 — Life Events fabricating "changed phone number" artifacts
**Evidence:** Timeline shows "Changed phone number" on exactly June 15 of every year 2021-2026
**Root cause:** Date strings from breach data (formatted as YYYYMMDD) are being parsed as phone change events. The June 15 pattern is an artifact of breach data timestamps.
**Impact:** High — report looks fabricated, destroys credibility
**Fix needed:** life-event-correlator.js needs to filter out:
- Events with exactly 1-year intervals (almost always artifacts)
- Events with identical summary text repeated multiple times
- "Changed phone number" events derived from date strings (not actual phone changes)

---

## BUG 4 — Country codes showing as locations (MX, CA, EG)
**Evidence:** Locations: MX, CA, EG — these are ISO country codes from breach records, not real locations
**Impact:** Medium — confusing and incorrect
**Fix needed:** Filter 2-letter strings from breach data out of locations array. Require location entries to be city/state/full names. ISO 3166 country codes should not be treated as meaningful location data.

---

## BUG 5 — Business intelligence completely missing
**Evidence:** 54 tools ran but missed:
- Ambiance Pool Service (founded 2009, sold to NPP 2021)
- Inc. 5000 national ranking
- Pool & Spa News Top 50 (3 years)
- Aquaman Pools LLC (AZ ROC filing)
- The NPP acquisition
**Root cause:** All 234 content aggregation sources were wrong person (Bug 2). Business intelligence requires a separate, disambiguated search strategy.
**Fix needed:** Business intelligence phase should query separately:
- AZ Corporation Commission search by owner name + location
- AZ ROC search by owner name
- LinkedIn/professional network search (if accessible)
- These searches are already in the pipeline but also rely on dorks — same disambiguation needed

---

## WHAT THE PIPELINE ACTUALLY GOT RIGHT
- Name: ✅
- Primary email: ✅  
- Primary phone: ✅
- Username: ✅
- Confidence: 100 (vacuously, since there's only 1 candidate)

## WHAT IT MISSED
- Business history (entire professional identity)
- Secondary email (admin@ambiancetucson.com not included as anchor)
- Real locations (Marana, Tucson, AZ)
- All public recognition and awards
- Company sale/acquisition (major life event)

---

## PRIORITY ORDER FOR FIXES
1. Bug 2 (Dork disambiguation) — most impactful, prevents wrong-person data poisoning
2. Bug 1 (Date→phone regression) — was supposedly fixed, needs re-verification
3. Bug 3 (Fabricated life events) — destroys report credibility
4. Bug 5 (Business intelligence) — requires Bug 2 fix first
5. Bug 4 (Country codes as locations) — minor cleanup
