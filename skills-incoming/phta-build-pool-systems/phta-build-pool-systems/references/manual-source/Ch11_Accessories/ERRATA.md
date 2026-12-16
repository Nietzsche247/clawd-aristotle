<!-- Ch11 Accessories — errata & caveats found during independent recompute of every number/worked example (p478–p559). -->
# Chapter 11 — Accessories: ERRATA & Recompute Caveats

Legend: **BOOK ERROR** = a genuine misprint/inconsistency in the source text. **OCR CAVEAT** = likely an extraction (OCR) artifact, not confirmable as a book error without the source scan. **UNIT-CONVENTION** = legacy/gravitational unit expression, not an arithmetic mistake.

No worked-example arithmetic in this chapter was found to be *wrong* on recompute except where noted below; the great majority of conversions and formulas checked out exactly (heater sizing area×ΔT law, spa °F/hr efficiency model, gas pipe monotonicity, combustion-air ratios, salt-cell chemistry, solar velocity-cap breakpoints, fog feed-splitting, cover weight/ton estimate, and hundreds of SI↔imperial conversions).

## Confirmed / notable items

1. **p484 — Fig 11-2 spa sizing, °C cells "35/12"** — *OCR CAVEAT.* A 35 °F rise = ~19.4 °C, not 12. Two cells (185k BTU @ 500 gal; 335k BTU @ 900 gal) show "35/12"; the metric value is almost certainly an OCR misread of "19." The °F values and the underlying efficiency model (gas ≈ 0.80 × BTU_hr / (gal × 8.34); electric ≈ 1.0) are correct and internally consistent.

2. **p487 — Fig 11-7 natural gas composition sums to 103%** — *BOOK ERROR (minor).* "85% methane + 15% ethane + 3% other hydrocarbons" = 103%. Figures are illustrative (real NG ≈ 90–95% methane); the excess ~3% is an inconsistency. Transcribed verbatim; flagged.

3. **p488 — figure labeled "Figure 17-17"** — *OCR CAVEAT.* Context/sequence make this **Figure 11-11** (Stackless heater). OCR misread 11→17. Corrected in the teach page.

4. **p482 — "1 psi / 703 kg per m²"** — *UNIT-CONVENTION.* As a pressure, 1 psi = 6895 Pa; "703 kg per m²" only holds using kgf/m² (gravitational). Legacy expression, not an arithmetic error. Recurs on p551 ("½ psi / 351 kg per m²") and pressure-per-cm² figures (1000 psi ≈ 70 kg/cm², 6000 psi ≈ 422 kg/cm²), all of which are internally consistent under the kgf convention.

5. **p494 — heat-pump description "hot compressed AIR is pumped by the compressor"** — *BOOK WORDING SLIP.* In context this is the **refrigerant**, not air (the air was already discharged out the top). Minor clarity issue; the described cycle (evaporator→compressor→condenser→expansion valve) is otherwise correct.

6. **p498 — "PEX ... ½ or 5/8 in./3 or 16 mm"** — *OCR CAVEAT.* ½ in = 13 mm (not 3); the "3" is a dropped digit ("13"). 5/8 in = 16 mm is correct.

7. **p500 vs p505 — inconsistent ASHRAE edition citations** — *BOOK INCONSISTENCY.* p500 cites ASHRAE Std 55 "2013 or latest" + HVAC Applications Handbook "2023"; p505 cites Std 55 "2004 or latest" + Handbook "2007." Same standards, two different edition years across two pages. The substantive reference (ANSI/ASHRAE Std 55 + HVAC Applications "Places of Assembly") is consistent.

8. **p504 — per-area ventilation metric "1.32 L per minute per square meter"** — *SUSPECT (BOOK ERROR or OCR).* The U.S. figure 0.5 cfm/ft² converts to ≈152 L/min/m² (≈2.54 L/s·m²), not 1.32. The metric value appears off by ~100×. The per-person conversions on the same page (15–25 cfm = 425–708 Lpm) and CO₂ (0.1% = 1000 ppm) are correct. The governing U.S. value 0.5 cfm/ft² should be used; verify the metric against the source scan.

9. **p505 — figure labeled "Figure 17-32"** — *OCR CAVEAT.* Context = **Figure 11-32** (app connection). OCR misread 11→17.

10. **p512 — duplicated "flow sensors / passive ventilation" paragraph** — *OCR ARTIFACT.* The extract repeats the paragraph verbatim (twice). Transcribed once.

11. **p519 — WARNING "...SWIMMING POOLS, SPAS AND SPAS"** — *OCR CAVEAT.* The ASTM F-1346-91 title ends "...SPAS AND HOT TUBS"; "SPAS AND SPAS" is an OCR duplication. (Also appears garbled on p520 as "SHOUL MEET ... OS ASTM.")

12. **p533 — "the actuator must pass within ¼ in./13 mm of the sensor"** — *BOOK/OCR UNIT MISMATCH.* ¼ in = 6 mm, not 13 mm; 13 mm = ½ in. Either the imperial (¼→½ in) or metric (13→6 mm) value is a typo. Elsewhere the book correctly pairs ¼ in = 6 mm (e.g. p528).

## Recompute confirmations (no error found — recorded for audit)
- **p483 Fig 11-1** heater-sizing table: every row satisfies area × temp-rise = constant exactly (155k row 805/604/483/403/345 ↔ 15/20/25/30/35°). ✓
- **p484 Fig 11-2** spa table: reproduced by °F/hr = eff × BTU_hr / (gal×8.34), gas 0.80 / electric 1.00 (155k@250gal → 59.5 ✓; 5.5 kW@250 → 9.0 ✓). ✓
- **p489** combustion-air: 181,000/1000 = 181 sq in ✓; 186,000/4000 = 46.5 sq in ✓.
- **p491 Figs 11-15/16** gas pipe tables: monotonic in length, super-linear in diameter; worked sizings consistent. ✓
- **p496** solar pipe breakpoints hold velocity ≈ 8 fps (0.4085·gpm/d²): 45 gpm/1.5-in and 80 gpm/2-in both ≈8.2 fps. ✓
- **p510** salt-cell electrode chemistry (anode Cl₂/Br₂+O₂ acidic; cathode H₂+NaOH basic; net slightly basic) — correct. ✓
- **p513** UV bands (A 320–400, B 280–320, C 100–280 nm) contiguous & standard. ✓
- **p535** "a few inches of rain = a ton": ~1 in over a 400-ft² cover ≈ 1 ton (240 gal × 8.33 lb). ✓
- **p545** fog feed rule: 30 nozzles → 5 feeds (4 tees) ✓; 12 → 2 feeds (1 tee) ✓ (≤7/feed).
- **p547** buried fitting 6000 psi = 422 kg/cm² ✓ (6× the 1000-psi operating pressure).
