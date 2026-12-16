<!-- Ch09 ERRATA — misprints caught during independent recompute of the answer-key. -->
<!-- This is an answer-key: arithmetic is verified, not trusted. Every book number that fails recompute is logged here. -->

# Chapter 9 Errata — Deckwork

Log of printed values that do not survive independent recomputation. Each entry: printed page, what the book prints, what it should be, and the check. Deckwork is mostly procedural, so there are few numeric errors — the recurring one is a **temperature-difference vs. absolute-temperature** conversion slip (converting a °F *change* into °C using the −32 offset, which only applies to absolute temperatures).

| Printed page | Item | Book prints | Correct value | Note |
|---|---|---|---|---|
| p431 | Severe-exposure water-cement ratio, by-volume | "0.45 by weight (**0.25 by volume**)" | basis unstated; not 0.25 | A mass ratio → volume ratio multiplies by (ρcement ÷ ρwater): 0.45 × 3.15 ≈ **1.42** (particle SG) or 0.45 × 1.5 ≈ **0.68** (loose bulk). Neither is 0.25, and a water-to-cement volume ratio cannot be *lower* than the weight ratio. Use **w/c = 0.45 by weight**; disregard the parenthetical. Likely misprint/undefined basis. |
| p434 | Seasonal temperature **change** of the deck slab | "up to 100°F/**37.8°C** of seasonal change" | ≈ **55.6 °C** | 37.8 °C is what 100 °F reads as an *absolute* temperature ((100−32)×5/9). But this is a temperature **difference**, which converts ×5/9 with **no −32 offset**: 100 °F × 5/9 = **55.6 °C**. (A 100 °F swing, e.g. 20→120 °F, is −6.7→48.9 °C = 55.6 °C.) |
| p445 | No. 4 sieve size (appears **twice**) | "No. 4 (**1.87 in.**/5 mm)" | **0.187 in** / 4.75 mm | A No. 4 sieve opening is 4.75 mm = **0.187 in**. "1.87 in" (≈ 47.5 mm) is 10× too large — a dropped leading zero / misplaced decimal. The paired "5 mm" is 4.75 rounded (≈ correct). |
| p449 | Composite end-gap temperature **difference** | "for every 20°F/**10°C** of temperature difference" | ≈ **11 °C** | A 20 °F *difference* = 20 × 5/9 = **11.1 °C**, not 10 °C (10 °C ⇔ an 18 °F difference). Same delta-vs-absolute slip as p434. Minor — it's a rule-of-thumb spacing; the 1/16 in ↔ 1.5 mm length conversion is correct. |

---

## Detailed entries

### p431 — severe-exposure w/c "0.25 by volume"
- **Context:** "…use entrained air (6-8% total air content) and a 0.45 water-cement ratio by weight (0.25 water-cement ratio by volume)."
- **Check:** Converting a **weight** ratio to a **volume** ratio: (w/c)ᵥ = (w/c)ᵥᵥ × (ρ_cement / ρ_water).
  - Cement particle specific gravity ≈ 3.15 → 0.45 × 3.15 = **1.42**.
  - Cement loose bulk density ≈ 1.5 g/cm³ → 0.45 × 1.5 = **0.68**.
  - A water-to-cement ratio expressed *by volume* is necessarily **larger** than by weight (water is far less dense than cement), so it cannot be **0.25** (which is *smaller* than 0.45).
- **Verdict:** the parenthetical figure is either a misprint or uses an unstated non-standard basis; it is not recoverable from the given data. **Teach and use w/c = 0.45 by weight.** Severity: minor (the authoritative spec — 0.45 by weight — is correct and unambiguous).

### p434 — 100 °F seasonal change → 37.8 °C (should be ~55.6 °C)
- **Context:** "Concrete slabs expand and contract with temperature change (in many areas, up to 100°F/37.8°C of seasonal change can be expected)."
- **Check:** The number describes a **range/difference**, not a thermometer reading. Temperature *differences* convert with the factor 5/9 only (the +32/−32 offset cancels): ΔT = 100 °F × 5/9 = **55.56 °C**. The book's 37.8 °C is (100 − 32) × 5/9 — the formula for an **absolute** temperature, wrongly applied to a delta.
- **Cross-check:** a swing from 20 °F to 120 °F = −6.67 °C to 48.89 °C = a **55.56 °C** swing. ✓
- **Severity:** minor–moderate. The imperial figure (100 °F) is fine; only the metric is wrong, but it understates the thermal movement by ~32%, which matters when reasoning about joint width in metric.

### p445 — "No. 4 (1.87 in./5 mm)"
- **Context:** gap-grading sizes — "…the No. 4 (1.87 in./5 mm) and 3/8 inch/9.5 mm particles can be omitted…" and again "…the No. 4 (1.87 in./5 mm) and ¼ inch/6 mm sizes should be omitted."
- **Check:** The US Standard **No. 4 sieve** has a **4.75 mm** opening = **0.187 in**. Printed **1.87 in** (≈ 47.5 mm) is a full order of magnitude too large and would place "No. 4" *above* the ¾-in and 1½-in sizes discussed alongside it — internally impossible. The metric "5 mm" is 4.75 rounded and is essentially correct.
- **Verdict:** dropped leading zero (0.187 → 1.87). **Read as No. 4 ≈ 0.187 in / 4.75 mm.** Occurs twice on the page. Severity: minor (metric value correct; the sieve is standard and unambiguous).

### p449 — "20 °F / 10 °C of temperature difference"
- **Context:** composite decking end gaps — "For every 20°F/10°C of temperature difference between the installation temperature and the highest temperature expected, allow 1/16 inch/1.5 mm."
- **Check:** 20 °F expressed as a **difference** = 20 × 5/9 = **11.11 °C**. The book's 10 °C corresponds to an **18 °F** difference, not 20 °F. The 1/16 in → 1.5 mm length conversion is correct (0.0625 × 25.4 = 1.5875 ≈ 1.5 mm).
- **Severity:** minor. It's a rounded rule-of-thumb spacing; using "per 10 °C" slightly over-provisions gap in metric (harmless direction). Same class of slip as p434.

---

## OCR artifacts (NOT book errors — corrected inline, logged here for transparency)
- **p443:** OCR "**sweat fish**" = "**sweat finish**" (the standard fine-swirl trowel texture). Corrected in the teaching text.
- **p451:** OCR "**4-6/100-152 mm inches**" is a garbled ordering of "**4–6 inches / 100–152 mm**"; the values are correct (4 in = 101.6 mm, 6 in = 152.4 mm). Also "**pitch ¼ inch away from the pool**" omits "per foot"; standard deck pitch is ¼ in/ft (consistent with the exposed-aggregate slope on p.436).
- **Various figure pages:** OCR emitted placeholder `images/N.jpg` crops; the authoritative figure for each page is the full page image `figures/page_0<pdf_index>.png`, linked in every teach file.

---
*All other numeric values in Ch.9 (psi↔MPa strength conversions, slope conversions 1/8"/ft↔10 mm/m and 1/4"/ft↔20 mm/m, cement 564 lb/yd³↔33.5 kg/100 L and 6 bags/yd³↔7.8 bags/m³, Vebè 9-3/8"↔238 mm, hot-weather ½ bag/yd³↔2/3 bag/m³ and 10 yd³↔7.6 m³, all inch↔mm dimensions) were independently recomputed and **check out** — see each page's "Independent check" section.*
