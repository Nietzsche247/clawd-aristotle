---
name: omni-oneline
description: Design pool/spa hydraulic systems and draw crisp one-line field sheets. Give it features, pumps, and distances ("6-jet spa, 36 inch sheer descent, infloor cleaning, pad 45 ft away") and it maps the system, sizes lines, solves TDH, RPM, and wattage on real digitized pump curves, asks only the few remaining easy questions, and renders overlap-free technical and homeowner diagrams. Use for any one-line drawing, field sheet, plumbing schematic, pump sizing, pipe sizing, TDH, or pool energy question.
---

# One-line hydraulic design and drawing

Programming is ground truth: numbers come from the solver and the curve library, drawings are
generated from a JSON spec. Nothing is hand-drawn and nothing is guessed, so the drawing can
never disagree with the math.

Ships complete: digitized curves for 12 common variable-speed pumps (Pentair, Hayward, Jandy)
in assets/pump_curves.json, full hydraulic doctrine in references/, four worked examples in assets/
(FS02 vacuum, FS03 infloor, FS04 pool+spa+vac, FS05 pool+spa+infloor), each a drawing spec
plus its matching solver input.
Needs python3 (stdlib only). PNG/PDF rendering needs node + playwright + chromium; without
them, deliver the SVG, which every browser opens.

## Three ways in

A. DESIGN INTERVIEW (features in, sheet out). User names features, pumps, distances, maybe a
   plan. Read references/interview.md and follow it exactly: map features to GPM
   (references/features-and-sizing.md), recommend line sizes from the velocity table, build a
   system JSON, run solve.py, THEN ask at most 4 easy multiple-choice questions (runtime
   hours, rate, verifications) while already showing a DRAFT-badged sheet.

B. FROM A CALCULATOR FILE OR PLAN (the verified path). If a workbook, calculator export, or
   dimensioned plan exists, read values row-for-row into the spec; set "verified": true only
   when EVERY anchor traces to it. This is the FS02 pattern and the strongest deliverable:
   change the workbook, regenerate the sheet. Cross-check the file's own RPM/watt claims
   against solve.py; when a source document disagrees with its own curve data, say so.

C. FROM KNOWN NUMBERS (just draw). User already has flows and equipment: build the drawing
   spec directly, still run solve.py as the sanity check on TDH and wattage.

## Workflow

1. Read references/hydraulics-rules.md before quoting any number.
2. Solve: write system.json (shape documented at the top of scripts/solve.py), then
   `python3 scripts/solve.py system.json` -> TDH breakdown, RPM, watts, kWh/yr, $/yr per
   mode, velocity warnings. Pump must exist in assets/pump_curves.json; if not, getting the
   manufacturer curve is a blocking question. Never invent curve points.
3. Draw: build the drawing spec (copy assets/example_fs02_vacuum.json and edit; field
   meanings are self-evident in the examples). Put solver outputs in the math columns and the
   tdh row. Set "verified" honestly: false prints a DRAFT badge and that is fine.
   `python3 scripts/oneline.py spec.json technical out_tech.svg`
   `python3 scripts/oneline.py spec.json homeowner out_home.svg`
4. Render and CHECK: `node scripts/render.mjs out_tech.svg out_tech.png out_tech.pdf`.
   ALWAYS view the PNG before delivering. If anything collides, shorten strings or adjust
   trunk_gap / per-node gap / math_h in the spec. Deliver both variants as PDF.

## Drawing conventions (built into oneline.py)

Blue = suction, gold = return, black = vac line; line width follows pipe size; arrows on every
segment; flow-meter flags at measurement points. Technical variant: pipe size, GPM, and
computed velocity on every segment, elevations line, engineer's TDH row, worked math with
formulas. Homeowner variant: GPM-only pills, plain-language math, no jargon. Fixed label
lanes mean text cannot overlap by construction.

## Content rules

- Speed is NOT the bare flow fraction when pressure-activated fittings exist: floor heads add
  ~10 PSI (23.1 ft) of activation before the first head pops. Show "solved on the curve at
  computed TDH", never a guessed percent.
- One canonical wattage per sheet family, labeled measured / digitized / nameplate.
- Design filters on dirty. State heater min-flow interlock (25 GPM) and salt cell window
  (25-80 GPM) wherever they bind a mode.
- Multi-speed schedules: solve every mode, sum the kWh; the cube law does the selling.
- Every anchor number traces to a spec sheet, workbook, or measurement, or it is listed in
  the sheet's draft note. No em dashes, no emoji, in anything client-facing.
