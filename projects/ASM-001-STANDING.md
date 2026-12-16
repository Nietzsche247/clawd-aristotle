# ASM-001 — Canonical Address Law

**Status:** STANDING VALIDATED LAW
**Authority:** Aaron Baker
**Governed by:** Aristotle

---

## Law
> Downstream modules may NOT silently replace the canonical Project Address.
> Manual correction always wins.
> The designer's entered address is the source of truth.

## Enforcement
- **coordSource guard** (commit e0455d7) prevents reverse-geocode from overwriting canonical address
- Validated by DEF-001 closure (15/15 addresses, no silent overwrite)
- Re-validated during DEF-005 closure (16-address regression, canonical address preserved in all cases)

## Standing
This assumption remains validated and in force. Any future change to address handling must be tested against ASM-001 as a regression gate. Violation of ASM-001 constitutes a new governed defect.

## Last Validated: 2026-03-10
