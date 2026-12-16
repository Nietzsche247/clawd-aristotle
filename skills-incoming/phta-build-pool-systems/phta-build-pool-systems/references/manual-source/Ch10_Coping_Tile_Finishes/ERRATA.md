<!-- source: PHTA Builder's Manual 5th Ed © 2025, Chapter 10 | INTERNAL USE -->
<!-- role: log of misprints / arithmetic errors / internal inconsistencies found by the independent-check layer. -->

# Chapter 10 — ERRATA (Coping, Tile & Interior Finishes)

Misprints and inconsistencies caught by recomputing **every** printed number in the teach pages. The **faithful transcription preserves the book's printed value**; the correction lives here and in the page's Independent-check section. Metric conversions use 1 in = 25.4 mm, 1 gal = 3.785 L, 1 lb = 0.4536 kg, 1 ft = 0.3048 m, °C = (°F − 32)/1.8.

---

## 1. p.466 — Brown-coat band: "8–10 in. (203.2 – 245 mm)" — the 10-in. metric is wrong
- **Printed:** brown coat applied "from the edge of the coping to approximately **8–10 in. (203.2 –245 mm)** down."
- **Recompute:** 8 in × 25.4 = **203.2 mm** ✓ (correct, given to tenth-mm). But **10 in × 25.4 = 254 mm**, not **245 mm**.
- **Verdict:** ⚠️ **Misprint (minor).** Correct value = **254 mm**. Most likely a **254 → 245 digit transposition**. Tell: the low end (8 in) is given to unusual tenth-mm precision (203.2) while its pair is both *less* precise *and* wrong (245 vs 254) — a typo, not a rounding choice.
- **Teach correction:** use **8–10 in. = 203.2–254 mm** (≈ 203–254 mm). Do not learn "245 mm."
- **Page:** [[PAGES.md#p466]]

## 2. p.462 vs p.464 — coping/deck expansion-joint ¼ in. printed inconsistently (6.5 mm vs 6.4 mm)
- **Printed:** the ¼–½ in. coping/deck expansion joint is given as **"6.5–13 mm" on p.462** but **"6.4 – 13 mm" on p.464** — the same joint, two different metric values for ¼ in.
- **Recompute:** ¼ in × 25.4 = **6.35 mm** → rounds to **6.4 mm**; ½ in × 25.4 = 12.7 → **13 mm** ✓ (both pages agree on the ½-in. end).
- **Verdict:** ⚠️ **Internal inconsistency (minor).** **p.464's 6.4 mm is the accurate round**; **p.462's 6.5 mm is slightly high** (rounded up from 6.35). Not a safety issue — a 0.1 mm rounding discrepancy — but flagged for consistency.
- **Teach correction:** treat the joint as **¼–½ in. = 6.4–13 mm** (6.35–12.7 mm exact).
- **Pages:** [[PAGES.md#p462]], [[PAGES.md#p464]]

---

## Rounding conventions observed (NOT errors — logged so recompute isn't re-flagged)
The book rounds metric conversions to whole millimetres in several tile specs; these are acceptable, not misprints:
- **Thin-set 3/32–1/8 in. (2.4–3 mm):** 3/32 in = 2.38 → 2.4 ✓; 1/8 in = 3.175 → book prints **3 mm** (rounded down from 3.2). Acceptable rounding. (p.466, p.468)
- **Level tolerance ±1/8 in. (±3 mm) / ±1/4 in. (±6 mm):** 3.175 → 3; 6.35 → 6. Acceptable rounding. (p.468)
- **Epoxy joint <1/4 in. (6 mm) / tile >1/2 in. (13 mm):** 6.35 → 6; 12.7 → 13. Acceptable. (p.469)

## Numbers verified correct (no error)
- **p.459** 10 in = **25.4 cm** ✓
- **p.461** 90 °F = **32 °C** ✓ (32.2 rounded)
- **p.466** kiln >1,000 °F = **538 °C** ✓; batting 5/16 in = **8 mm** ✓, 12 ft = **3.7 m** ✓; tile-coping joint ¼ in = **6.4 mm** ✓
- **p.468** 2×2 in = **5.1×5.1 cm** ✓
- **p.471** pre-blended plaster 1½–2 gal = **5.7–7.6 L** ✓; 80 lb = **36 kg** ✓
- **p.472** EPA disposal window pH **6.0–8.0 (7.0 neutral)** ✓
- **p.473** calcium chloride ≤ **2% of cement weight** ✓ (chemically standard)

---

**Summary:** 1 confirmed misprint (p.466, 10 in should be 254 mm not 245 mm) + 1 minor internal inconsistency (p.462/p.464, ¼-in. joint 6.5 vs 6.4 mm). All other Chapter 10 numeric values recomputed correct within normal rounding.
