# Appendix — ERRATA (book misprints caught during independent checks)

Scope: PHTA Builder's Manual, 5th Ed © 2025 — Appendix (printed p.592–640 / PDF 594–642).
Each entry preserves the **printed** value (faithful transcription) and gives the **corrected** value with the recompute. Report via the Appendix 3 Change Request form (p.637, service@phta.org, subject "Builder's Manual Change Request").

---

## 1. ⚠️ MAJOR — p.593, Appendix 1, Metric→English conversion table, AREA block
All four AREA rows have the **"To Find" (output unit) and "Symbol" columns misprinted**. The "Multiply by" factors are the correct standard values, but they are paired with the wrong output units.

| Row (as printed) | Printed "To Find" | Correct "To Find" | Recompute |
|---|---|---|---|
| cm² × 0.16 | sq. centimeters (cm²) | **square inches (in²)** | 1 cm² = 0.155 in²; factor 0.16 is the cm²→in² factor |
| m² × 10.8 | square meters (m²) | **square feet (ft²)** | 1 m² = 10.76 ft²; factor 10.8 is the m²→ft² factor (m²→yd² would be 1.2) |
| km² × 0.4 | square meters (m²) | **square miles (mi²)** | 1 km² = 0.386 mi²; factor 0.4 is the km²→mi² factor |
| ha × 2.5 | square kilometers (km²) | **acres** | 1 ha = 2.471 acres; factor 2.5 is the ha→acres factor |

*Confidence: high.* Confirmed against the page image (`figures/page_0595.png`) — the errors are in the printed book, not the OCR. The LENGTH, MASS, VOLUME, and TEMPERATURE rows of the same table are correct.

---

## 2. ⚠️ MODERATE — p.597, Glossary, "BTU (British thermal unit)"
- **Printed:** "One BTU is capable of raising the temperature of 1 pound of water by 1 °F, or **1 kilogram of water by 1.22 °C**."
- **Correct:** 1 BTU raises 1 kg of water by **≈ 0.252 °C** (not 1.22 °C).
- **Recompute:** 1 BTU = 0.252 kcal; raising 1 kg of water 1 °C requires 1 kcal, so 1 BTU → 0.252 °C for 1 kg. (Raising 1 kg by 1.22 °C would take ≈ 4.85 BTU.) The "1 lb water by 1 °F" half is correct by definition.
- *Confidence: high (physics).* The stated metric equivalence cannot equal 1 BTU.

---

## 3. ⚠️ MINOR — p.609, Glossary, "gallons per day" entry abbreviated "gph"
- **Printed:** the day-rate entry reads **"gph: Gallons per day. 1 U.S. gallon per day = 3.79 liters per day,"** immediately followed by a second **"gph: Gallons per hour"** entry — so "gph" is printed twice with two different meanings.
- **Correct:** the day-rate entry's abbreviation should be **"gpd."** (The numeric equivalence 1 gal/day = 3.79 L/day is fine.)
- *Confidence: medium.* Could be an OCR misread of "gpd" as "gph," but the two adjacent identical abbreviations indicate a genuine print/label collision. Transcribed in the page file as **gpd** for clarity.

---

## Non-errors / notes (transcribed faithfully, not misprints)
- **p.610 / p.607 — "100 ft head = 296.47 kPa":** slightly low vs the exact 298.6 kPa, but *internally consistent* — the book rounds 43.3 psi → 43 psi first (43 × 6.895 = 296.5 kPa). Not flagged as an error.
- **p.620 — "pH meter" printed twice:** a duplicated glossary entry (identical definition). Harmless; transcribed once in the page file.
- **p.592/593 field-table factors** (e.g. in→cm = 2.5, gal→L = 3.8) are intentional **rounded approximations** for field use; the glossary uses the finer 3.79 L/gal, 2.54 cm/in, etc. Not errors.
