# OSINT Pipeline — State & Handoff Doc
**For:** Empiricus (or any agent picking up OSINT work)
**Updated:** 2026-06-17
**Location:** C:\North_Star_Projects\osint-pipeline\ on aaron@100.65.240.87

---

## CURRENT PIPELINE STATE

**Version:** v2.0 post-fixes
**Latest commit:** 23b814e6 (June 16, 2026)
**Server:** port 3456 (node server.js, start with `Start-Process node -ArgumentList 'server.js' -WorkingDirectory 'C:\North_Star_Projects\osint-pipeline' -WindowStyle Hidden`)
**API:** POST http://localhost:3456/api/investigate/v2

---

## WHAT WORKS (verified)

- 22 tools running (2 broken: searchbug needs credits, thatsthem email-input broken)
- 5 analysis phases: cascadingIntake, reviewMining, contentAggregation, personalityProfiling, lifeEventCorrelation
- HTML + JSON report output
- Async job pattern (POST returns jobId, GET /api/jobs/:jobId polls)
- Multi-email support (email2, email3 fields all processed)
- NANP phone validation (no more dates as phone numbers)
- Google Dork disambiguation (common names use email domain + location)
- Life event artifact filtering (no more fabricated annual events)
- UI accessible at http://100.65.240.87:3456/ (on LAN)

---

## HOW TO SUBMIT AN INVESTIGATION

```json
POST /api/investigate/v2
{
  "name": "Full Name",
  "email": "primary@email.com",
  "email2": "business@domain.com",    ← IMPORTANT: include business email if known
  "phone": "5205551234",
  "username": "username123",
  "address": "123 Main St",
  "city": "Tucson",
  "state": "AZ"
}
```

**Key rule:** Always include the business email domain if you have it. The pipeline uses it for:
- Company name disambiguation in Google Dorks
- Domain-specific theHarvester/WHOIS scraping
- Business profile discovery

---

## KNOWN BUGS STILL OPEN

### Bug 5 — Country codes as locations (minor)
**Symptom:** Locations field shows MX, CA, EG (ISO country codes from breach data)
**Impact:** Cosmetic — misleading but not harmful
**Fix needed:** Filter 2-letter ISO country codes from location extraction

### Architecture Gap A — No iterative discovery
**Symptom:** Pipeline finds company `ambiancetucson.com` from email domain but doesn't then search for "Ambiance Pool Service" as a new search anchor
**Impact:** Misses business history, press releases, acquisitions
**Fix needed:** After domain extraction, automatically generate company-name dorks: `"Ambiance Pool Service" "Michael Baker"`, search AZ Corp Commission by company name, etc.

### Architecture Gap B — No company name discovery
**Symptom:** Domain is extracted but no "what company is this?" lookup
**Impact:** Misses business profile on every investigation
**Fix needed:** Add a step: domain → WHOIS registrant name → Google "site:domain.com" → extract company name → run company-specific tools

### Architecture Gap C — No relevance filter
**Symptom:** All tool results accepted regardless of whether they match the target person
**Impact:** For common names, wrong-person results still contaminate analysis phases
**Fix needed:** After dork results gathered, filter: check if results contain email/phone/username match before including in content analysis

---

## WHAT EMPIRICUS SHOULD KNOW

When running an investigation:
1. **Always use email2 for business email** — this is the highest-value anchor for professional searches
2. **Google Dorks are now disambiguated** — but still check the dork queries are specific enough
3. **Phone numbers are validated** — but manually verify any unexpected numbers in the report
4. **Life events are more conservative** — only shows events with real dated sources now
5. **If investigation seems to return wrong person** — the name disambiguation helps but isn't perfect for extremely common names. Check the Google Dorks source count vs other tool counts.

---

## TEST CASE (known good)

```json
{
  "email": "aaron@omnipoolbuilders.com",
  "name": "Aaron Baker"
}
```
Expected: dataPointCount > 100, profile populated, no fabricated life events

```json
{
  "email": "michaelbaker3509@gmail.com",
  "email2": "admin@ambiancetucson.com", 
  "name": "Michael Baker",
  "phone": "520-425-7272"
}
```
Expected: ambiancetucson.com domain scraped, Dorks reference ambiancetucson.com + Tucson/Marana, no fake phones

---

## GIT LOG (recent)
```
23b814e6 fix: 4 critical bugs — dork disambiguation, phone validation, life event artifacts, multi-email anchors
cebd7377 fix(synthesizer): correct field names for HTML report rendering
6310ed87 fix: extractDataPoints() corrected for google-dorks, thatsthem, court-records
83bd0443 fix(identity-resolver): force-merge clusters for single-target investigations
ddc9e3e6 fix(identity-resolver): filter YYYYMMDD date strings from phone anchors
```

---

## NEXT PRIORITIES (in order)
1. Run Michael Baker test case with new fixes — verify disambiguation + business domain pickup
2. Bug 5: filter country codes from locations (quick cosmetic fix)
3. Architecture Gap B: company name discovery from domain
4. Architecture Gap A: iterative anchor expansion (chain discoveries)
5. Architecture Gap C: relevance filter on content before analysis phases
