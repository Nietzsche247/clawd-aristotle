<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
# Ch01 Safety — Known Book Errata & Source Artifacts

Errors, misprints, and probable OCR/source artifacts found during TEACH-FIRST capture of Chapter 1 (Safety). Each entry cites the printed page.
Any downstream trainer should treat the **corrected** value as authoritative and NOT propagate the book's/scan's misprint.

Two kinds of entries are tracked:
- **Book misprint** — an error in the printed manual itself (propagate the correction).
- **OCR / source artifact** — a scanning/recognition error in the raw extract that was corrected in transcription (the printed book is likely fine; noted for auditability).

| # | Printed page | Location | Prints | Correct value | Type | Notes |
|---|---|---|---|---|---|---|
| 1 | 57 | Pool Stairs — handrail-equipped stair tread depth | tread depth **8 in. (203 cm)** | **8 in. (20.3 cm)** | book misprint / OCR | 8 in × 2.54 = 20.32 cm. Printed "203 cm" is off by 10× (a dropped decimal). All other conversions on p.57 verify correct. Correct = **20.3 cm**. |
| 2 | 55 | Suction Entrapment — original VGB standard designation | **ASTM A119.12.8** | **ASTM A112.19.8** | probable OCR/source error | The historical VGB drain-cover standard is **ASTM A112.19.8**; the digits appear transposed in the extract. Superseding standard **ANSI/APSP/ICC-16** is named correctly. |
| 3 | 42 | Driver's Inspection Report, step 3 — LOW AIR warning threshold | "air pressure is below **60 pounds / 27 kg**" | **60 psi** (pounds per square inch) | unit error | Air-brake pressure is measured in **psi**, not mass. 60 psi is the standard low-air alarm point. The parenthetical "27 kg" is an invalid unit for pressure (it is merely 60 lb-mass converted, ≈27.2 kg). Read as **60 psi**. |
| 4 | 39 | Hazardous Material Placarding — placard-kit vendor line | "The **National Federal Transportation Safety Board** sells placarding kits" | (see note) | probable source misstatement | There is no agency by that exact name; the **NTSB** (National Transportation Safety Board) is an investigative body that does **not** sell placards. U.S. hazmat placarding is governed by **DOT/PHMSA**; placards are obtained from commercial suppliers/manufacturers. Verify the actual vendor before relying on this line. |
| 5 | 30 | DANGER callout (oxidizers) | "OXIDIZERS CAN ... **ICREASE THEIR BURNINGGRATE**" | "**INCREASE THEIR BURNING RATE**" | OCR artifact | Scan-level typo (missing/merged letters). Corrected in transcription; not a substantive book error. |

## Independent numeric checks that PASSED (no errata)
The following numbers/conversions were recomputed during capture and verified **correct** as printed (documented here so downstream users know they were checked):
- p.22 ladder overhang **36 in = 0.9 m** ✓ (36 × 2.54 = 91.44 cm ≈ 0.9 m)
- p.31 placarding thresholds **1,000 lb = 450 kg**, **100 gal = 380 L**; docs threshold **10,000 lb = 4,535 kg** ✓
- p.35 ignitable-waste flashpoint **140°F = 60°C** ✓ (exact)
- p.48 altitude **8,000 ft = 2.4 km**, **6,000 ft = 1.8 km**, descend **1,000–3,000 ft = 305–914 m**, hydration **4–5 qt = 3.8–4.7 L** ✓
- p.50 hantavirus bleach recipe **1½ cups ≈ .4 L** (rounded up from 0.35 L), **1 gal = 3.8 L**; ~8.6% vs CDC 10% — consistent ✓
- p.51 killer-bee pursuit **300 ft = 91 m** ✓
- p.56 entry/exit **24 in = 61 cm**, **5 ft = 1.5 m**, **30 ft = 9.1 m** ✓; two-drain 100%-flow redundancy logic sound ✓
- p.57 (all except item #1 above): **10 in = 25.4 cm**, **240 in² = 1548 cm²**, **192 in² = 1239 cm²**, **12 in = 30.5 cm**, **48 in = 122 cm**, **18 in = 45.7 cm**, rail **1 in = 25 mm / 1.9 in = 48 mm**, ladder **3–6 in = 7.6–15.2 cm**, **17–24 in = 43.2–61 cm**, **7 in = 17.8 cm**, **2 in = 5.1 cm** ✓
- p.58 wall slope **11° ≈ 5:1** (arctan(1/5)=11.3°) ✓; **20 in = 50.8 cm**, **8 in = 20.3 cm**, **42 in = 106.7 cm**, **5 in = 12.7 cm**, handhold **4 ft = 1.2 m / 8 ft = 2.4 m** ✓
- p.52/p.53 electrical: GFCI trips at **4–6 mA imbalance**, below the **18–60 mA** lethal range — internally consistent ✓

<!-- Append new errata as capture continues. Keep the corrected value in bold and always show the recompute. -->
