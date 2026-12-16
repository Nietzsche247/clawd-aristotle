# Track B — Intake Trigger Chain + Jurisdiction

**Status:** CLOSED WITH KNOWN EXTERNAL LIMITS
**Date:** 2026-03-10
**Owner:** Aristotle (governance), Plato (implementation), Empiricus (validation)

---

## Track B Acceptance Criteria (from Project Packet)
> Verify canonical trigger chain (CRM paste → canonical address → geocode → site intel → downstream).
> Three writers: CRM parse, Locate Me, manual entry — all converge on Project Address.
> Acceptance: CRM paste populates address, geocode triggers reliably, Locate Me writes same path, manual edit re-triggers, no misleading dependency wording.

## Defect Register

| ID | Summary | Status | Fix Commit | Validation |
|----|---------|--------|-----------|------------|
| DEF-001 | Silent address overwrite by reverse geocoder | FIX-VERIFIED / CLOSED | e0455d7 | 15/15 PASS (Empiricus) |
| DEF-005 | Geocode failure UX — no error, no retry for city-mismatch | FIX-VERIFIED / CLOSED | bfeecc7 | 7/7 + 16-addr regression PASS (Empiricus) |

## Track B Verdict: CLOSED WITH KNOWN EXTERNAL LIMITS

### What's proven:
- CRM paste → canonical address → geocode → site intel → downstream: **WORKING**
- coordSource guard prevents silent overwrite: **PROVEN**
- City-stripping retry covers USPS city-mismatch: **PROVEN**
- Actionable error feedback on geocode failure: **DEPLOYED**
- Canonical address law intact across all test scenarios: **PROVEN**
- 15/16 addresses geocode successfully: **CLOSED WITH KNOWN EXTERNAL LIMITS**

### Known external limits (NOT app defects):
1. **Census Bureau DB gaps:** Sahuarita not in Census geocoder database. No code fix possible — external data issue.
2. **Nominatim rural AZ coverage:** Poor coverage for some rural addresses. External dependency.
3. **Property data gaps:** Some addresses lack sqft/year data in Estated/RentCast. Separate from geocode.

### Decision authority:
- Aaron: "Do not treat remaining Sahuarita/Census/Nominatim limitations as DEF-005 reopening. Record them as external provider/data limitations, not active app defects, unless we later choose to add another provider."

## Directive
- Plato: **STOP work on DEF-005** unless a new governed defect is opened
- Track B is closed for implementation purposes
- Any new geocode-related issues require a **new governed defect registration** through Aristotle
