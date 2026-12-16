<!-- Ch08 ERRATA — misprints caught during independent recompute of the answer-key. -->
<!-- This is an answer-key: arithmetic is verified, not trusted. Every book number that fails recompute is logged here. -->

# Chapter 8 Errata — Vanishing Edge & Perimeter Overflow Pools

Log of printed values that do not survive independent recomputation. Each entry: printed page, what the book prints, what it should be, and the check.

| Printed page | Item | Book prints | Correct value | Note |
|---|---|---|---|---|
| p384 | Laminar edge flow, metric | 167 Lpm/m | ≈161 Lpm/m | 13 gpm/ft × 12.4194 = 161.5; 167 implies 13.45 gpm/ft, contradicting the book's own "13 gpm/ft" and "260 gpm over 20 ft." |
| p384 | Laminar total flow, metric | 3220 Lpm | ≈984 Lpm | 260 gpm × 3.78541 L/gal = 984 Lpm; 3220 Lpm would be ~850 gpm. |
| p400 | Fig 8-31 outlet table, middle column header | "7 In." | 8 In. | All capacities in that column match an 8-in outlet via Q=0.6·A·√(2gh) (109/154/189/218/267/308/377/436 gpm) and 8 in fits the standard size run 2, 2½, 3, 4, 6, **8**, 10; a 7-in outlet is non-standard and its values would be ~15% lower. |
| p403 | Example-1 pool area, metric | 73.4 m² | 74.3 m² | 800 ft² × 0.092903 = 74.32 m²; "73.4" is a digit transposition of 74.3. |
| p416 | Francis formula, metric end-contraction coefficient | 0.029 | ≈0.00035 | The metric contraction term must scale to the metric main term (3.49) the same way the US pair does (0.3 vs 36). US ratio 0.3/36 = 0.00833 corresponds to the physical 0.1·n·H/L with h in inches; the metric equivalent (h in mm) needs coeff = 3.49 × 0.0001 = 0.000349, not 0.029 (~83× too large). Immaterial for the chapter's long weirs (n = 0). May be an OCR digit-drop of 0.00029/0.000349. |

---

## Detailed entries

### p384 — laminar-edge metric conversions
- **Context:** "This can require as little as ½ in. (13 mm) weir head or 13 gpm per foot (167 Lpm per meter) of weir wall. Over a 20 ft. (6 m) length of weir, only 260 gpm (3220 Lpm) would be required."
- **Check 1 (per-foot):** 1 gpm/ft = 3.78541 L ÷ 0.3048 m = 12.4194 Lpm/m. So 13 gpm/ft = **161.5 Lpm/m**, not 167. (For reference, the tumbling figure on the same page checks out: 23 gpm/ft × 12.4194 = 285.6 ≈ 285 Lpm/m ✓, so the conversion factor is not in dispute.)
- **Check 2 (total):** 260 gpm × 3.78541 L/gal = **984 Lpm**, not 3220. Cross-check: 161.5 Lpm/m × 6.1 m ≈ 985 Lpm ✓.
- **Severity:** minor (imperial values 13 gpm/ft and 260 gpm are self-consistent and correct; only the metric conversions are misprinted). Teach the imperial figures; use ≈161 Lpm/m and ≈984 Lpm for metric.
