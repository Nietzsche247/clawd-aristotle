<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
# Ch03 Preliminary Planning & Layout — Known Book Errata

Errors and inconsistencies found in the printed manual during capture. Each entry cites the printed page.
Any downstream trainer should treat the **corrected** value as authoritative and NOT propagate the book's misprint.
Every candidate below was **verified against the source page image** (not just the OCR) to separate genuine book errors from OCR noise.

| # | Printed page | Location | Book prints | Correct value | Notes |
|---|---|---|---|---|---|
| 1 | 144 | Rectangular Vinyl Liner Layout prose (working-space example) | "22 × 38 ft … to allow **2 ft** of working space on each side" | **3 ft** per side | 22 − 16 = 6 → 3 ft per side (and the next sentence correctly says "if 3 ft … is required, the pool excavation would be 22 × 38 ft"). A true 2-ft-per-side hole would be **20 × 36 ft**. Internal inconsistency; the "2 ft" clause is wrong. |
| 2 | 144 | Figure 3-6 "Layout of vinyl pool sides," 16 × 32′ column, **Lines 11 & 12** (diagonal) | **39′ 5⁵⁄₁₆″** | **35′ 9⁵⁄₁₆″** | Diagonal = √(32² + 16²) = √1280 = 35.78 ft = 35′ 9.3″ ≈ 35′ 9⁵⁄₁₆″. Digit transposition (35′9 → 39′5). The other three English diagonals check out (28′10⅛″, 40′3″, 44′8⅝″) and the metric 11.18 m is correct — only this English cell is misprinted. |
| 3 | 153 | Figure 3-19 "Calculating the weight of water," column-method rounded result (and the prose that restates it) | **199,536.4 lbs.** | **199,526.4 lbs.** | 4 ft × 0.433 lb/ft = 1.732 lb/in²; 1.732 × 115,200 in² = **199,526.4 lb** (off by exactly 10). Consequently the stated method-difference "**143.6 pounds**" (199,680 − 199,536.4) should be **153.6 pounds** (199,680 − 199,526.4). The cubic-foot method (199,680) and both full-precision results (199,766.1144) are correct. |
| 4 | 153 | "Notes on Rounding" prose (π example) | "Using **3.15159** is better." | π = **3.14159** | π = 3.14159265358979…; the printed 3.15159 is a digit typo — ironically inside a passage about numeric accuracy. (The following 50-digit string, 3.14159265358979323846264338327950288419716939937510, is correct.) |
| 5 | 154 | Velocity Calculation, pipe-diameter example (solve for D) | "D = √13.617 = **3.39-inch** diameter" | **3.69-inch** diameter | √13.617 = 3.690 (3.69² = 13.616; 3.39² = 11.49 ≠ 13.617). The final recommendation ("select a 4″ pipe, 3.998″ I.D.") is unaffected since both round up to a 4″ pipe, but the intermediate value is misprinted. |

## NOT logged (verified OCR noise, book is correct)
These looked like errors in the raw OCR extract but the **printed book is correct** (confirmed on the page image); listed here so they are not "re-found" later:
- **p.150, Octagon example:** OCR showed "= 98 ft²"; the book prints **96 ft²**, which is correct ((9×12) − (2×(3×2)) = 108 − 12 = 96). OCR misread 96 → 98.
- **p.150, Trapezoid metric:** OCR showed "= 27 m²"; the book prints **2.7 m²** (correct). OCR dropped the decimal.
- **p.150, Octagon metric operator:** OCR showed "(0.9 + 0.6)"; the book prints **(0.9 × 0.6)** (correct → 8.64 m²).
- **p.152, formula typos (answers correct):** oblong-oval formula printed "πr³" (intended πr²); circular-spa printed "(π × r₁)² × D₁" (intended π × r₁² × D₁). The worked numbers use the correct forms, so no answer is wrong — formula-printing slips, not arithmetic errata.
- **p.151, Avg.D:** printed "Avg.D = D₁ + D₂ ÷ 2" without parentheses; intended (D₁ + D₂) ÷ 2. All p.152 examples apply the correct grouping — typographic, not arithmetic.
- **Metric rounding convention (chapter-wide):** the book states "Metric measurements are not equivalent. They have been rounded for simplification" (Figs 3-6, 3-14, 3-18) and consistently rounds "10 ft" up to "3.1 m" (10 ft = 3.048 m). These are deliberate roundings, not errors.

<!-- Append new errata as capture continues. Always show the recompute; keep the correct value in bold. Verify against the page image before logging a book error vs. OCR noise. -->
