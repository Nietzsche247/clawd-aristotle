# DEF-005 — Geocode Failure UX

**Status:** FIX-VERIFIED / CLOSED
**Closed by:** Aaron Baker (2026-03-10)
**Governed by:** Aristotle

---

## Defect Summary
Geocode failures produced no user feedback and lacked retry logic for USPS city-mismatch addresses.

## Sub-Issues
1. **Provider/city mismatch:** Census geocoder returned 0 matches for addresses where the designer-entered city differs from the USPS-canonical city (e.g., Sahuarita → Vail)
2. **Missing retry:** No fallback when primary geocode failed
3. **Missing feedback:** Generic error message with no actionable guidance

## Fix (Plato)
- **Commit:** bfeecc7
- **Frontend bundle:** CGSiOmgA (deployed)
- **Edge function:** Deployed via Lovable Supabase integration

### Changes
1. `stripCityFromAddress` helper + retry insertion in `supabase/functions/geocode-address/index.ts`
2. Error message branching in `src/components/intake/ParsedClientInfo.tsx`
3. Retry chain expanded to 6 steps: Census Geo(orig) → Census Basic(orig) → Nominatim(orig) → Census Geo(city-stripped) → Census Basic(city-stripped) → FAIL

## Validation (Empiricus)
- **Report:** Z:\DEF-005_VALIDATION_REPORT.md, Z:\DEF-005_EMPIRICUS_VALIDATION.md
- 7/7 DEF-005 specific tests: **PASS**
- 16-address regression suite: **PASS** (15/15 geocode + 1 expected failure)
- DEF-001 guard intact (no regression)
- Canonical address preserved in all cases
- Green Valley confirmed false negative — now resolves fine

## External Limitations (NOT app defects)
Per Aaron's decision — do NOT reopen DEF-005 for these:

| Limitation | Root Cause | Impact |
|-----------|-----------|--------|
| Sahuarita geocode failure | Census Bureau database gap — city not in their DB | 1 address in test suite |
| Rural AZ Nominatim coverage | Nominatim external data gaps | Low — most addresses resolve via Census |
| sqft null for some properties | Estated/RentCast data gaps | Separate from geocode — not DEF-005 scope |

If we later choose to add another geocode provider to cover Census gaps, that would be a **new feature request**, not a DEF-005 reopening.

## NorthStar Framing
- The chain was **hardened, not cut**
- Canonical address law remains intact
- DEF-001 stays CLOSED
- ASM-001 stays VALIDATED

## Governance Trail
- Opened: ~2026-03-09
- Fix deployed: 2026-03-10 (Plato, commit bfeecc7)
- Empiricus validation: 2026-03-10 (PASS)
- Close approved: 2026-03-10 (Aaron)
- Governed close: 2026-03-10 (Aristotle)
