# DEF-001 — Silent Address Overwrite

**Status:** FIX-VERIFIED / CLOSED
**Closed by:** Aaron Baker (2026-03-09)
**Governed by:** Aristotle

---

## Defect Summary
Reverse geocoder silently overwrote the designer's canonical Project Address with a normalized/different address. Street number mutated (8880 → 8881), city changed (Tucson → Oro Valley), all downstream data ran against wrong address.

## Fix (Plato)
- **Commit:** e0455d7
- **Guard:** `coordSource` field on ClientInfoOverrides — prevents reverse-geocode coordinate overwrite from replacing canonical address

## Validation (Empiricus)
- **Report:** Z:\DEF-001_15ADDRESS_VALIDATION.md
- 15/15 addresses: NO silent overwrite
- 13/15: full downstream cascade
- 2/15: geocode failed (Census coverage — separate issue, became DEF-005)
- Critical test: 8880 N Camino Coronado stayed as entered

## Governance Trail
- Opened: ~2026-03-09
- Fix deployed: 2026-03-09 (Plato, commit e0455d7)
- Empiricus validation: 2026-03-09 (15/15 PASS)
- Aaron caught governance drift: reported PASS before canonical doc updated — correction applied
- Close approved: 2026-03-09 (Aaron)
- Governed close: 2026-03-10 (Aristotle)
