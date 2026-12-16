# E211 Conflict Ledger

This ledger prevents generated companion summaries from overriding verified source pages or deterministic calculation. The primary E211 PDF identified by hash in `source-manifest.json` is the course source; the companion Markdown is unverified working material.

| ID | Companion claim or pattern | Verified result / handling |
|---|---|---|
| E211-C01 | 42 gpm in nominal 2-inch Schedule 40 PVC is about 6.1 fps | With the book-profile 2.047-inch ID: 4.09455 fps and 3.05550 ft/100 ft. Recompute with the selected product's actual ID. |
| E211-C02 | 20,000 gallons at 42 gpm turns over in 6.8 hours / 3.5 times per day | 7.93651 hours and 3.024 theoretical turnovers/day. |
| E211-C03 | Cartridge filtration at 150 gpm needs tens of square feet | E211 printed p. 71 uses 0.375 gpm/ft², giving 400 ft². At the same flow: sand 7.5 ft² and DE 75 ft². Current lower rate/listing controls. |
| E211-C04 | Monitoring probes belong after chemical injection; chemical booster arrangements are disallowed | E211 printed pp. 99–102 place monitoring takeoff after filtration and before the heater, chemical feed downstream after the heater and monitoring takeoff, with chemical feed last; a booster is one valid cal-hypo arrangement. Manufacturer instructions control the selected system. |
| E211-C05 | NPSH is especially critical only at very low RPM | NPSHA is a system condition and must exceed pump NPSHr plus the required project/manufacturer margin across operating modes. Lower flow/speed can reduce NPSHr but does not erase suction-side defects. |
| E211-C06 | Pressure-test values of 30 psi/24 h or 50–60 psi are universal | Do not import either value. The Builder's Manual baseline and any project/AHJ/material/manufacturer requirements must be reconciled; the controlling approved requirement governs. |
| E211-C07 | Generic minimum flow switch, RPM, horsepower, trench spacing, pad elevation, or chemistry settings are universal | Treat as unsourced project-specific placeholders unless the exact source and applicability are verified. Do not transfer them into design criteria. |
| E211-C08 | Printed pp. 121–140 are primarily chemistry and pp. 141–168 are chemistry review | The verified map routes pp. 120–137 to advanced hydraulic topics, 138–140 to conclusion, 141–153 to reference tables, and 154–194 to position statements. |
| E211-C09 | A generic 20,000-gallon/42-gpm model is ready for direct construction | It is not a project design. Re-establish geometry, modes, actual products, current authority, operating point, interfaces, tests, and approvals. |

When a new discrepancy appears, preserve both claims, identify the exact source page or calculation that resolves it, and add a regression anchor before relying on the correction repeatedly.
