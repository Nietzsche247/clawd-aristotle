# Hydraulics rules and constants (portable doctrine)

Self-contained: everything the solver and the sheets need, no external systems required.
Where a number is a planning default rather than a measured/manufacturer value, it says so.

## Master formulas

- TDH = static + suction friction + return friction + equipment head + activation pressure
- Hazen-Williams (ft per run): hf = 0.2083 x (100/C)^1.852 x Q^1.852 / d^4.8655 x (L/100)
  C = 150 rigid PVC, 140 flex PVC/copper, 120 old steel. Q GPM, d ID inches, L ft.
- Velocity: V = 0.4085 x Q / d^2 (fps)
- Turnover: GPM = gallons / hours / 60
- Affinity: Q2 = Q1(R2/R1); H2 = H1(R2/R1)^2; P2 = P1(R2/R1)^3
- Activation pressure to head: PSI x 2.31 = ft
- Closed flooded loop: elevation cancels, static head 0. Open discharge (waterfall, sheer,
  negative edge): static = vertical lift from water surface to discharge point, it does NOT cancel.

## Pipe (Sch 40 PVC)

| Nominal | ID in | Max GPM @ 6 fps (suction) | Max GPM @ 8 fps (return) |
|---|---|---|---|
| 1.5" | 1.610 | 38 | 51 |
| 2" | 2.067 | 63 | 84 |
| 2.5" | 2.469 | 90 | 119 |
| 3" | 3.068 | 138 | 184 |
| 4" | 4.026 | 238 | 317 |

2" carries 6.8x the friction of 3" at equal flow: (3.068/2.067)^4.87.
Limits: suction <= 6.0 fps (cavitation), return <= 8.0 fps, 6.0 preferred (hammer, noise).

## Fitting equivalent lengths (ft)

| Fitting | 3" | 2.5" | 2" (and 1.5") |
|---|---|---|---|
| sweep_90 | 6.0 | 5.0 | 4.0 |
| hard_90 | 7.0 | 7.0 | 8.0 |
| 45_elbow | 2.5 | 2.0 | 2.0 |
| tee_branch | 7.0 | 7.0 | 8.0 |
| tee_straight | 2.0 | 2.0 | 2.0 |
| check_valve | 10.0 | 10.0 | 10.0 |
| ball_valve | 2.5 | 2.5 | 2.5 |
| three_way_valve | 7.0 | 7.0 | 7.0 |
| union | 1.5 | 1.5 | 1.5 |
| coupling | 0.5 | 0.5 | 0.5 |

Estimating counts when no plan exists: 2 sweep 90s per side minimum, +1 elbow per 25 ft of run,
1 coupling per 15 ft, 1 tee per branch takeoff. Say when counts are estimated.

## Component head: head_ft = base x (Q_each / base_gpm)^exp

| Component | base_gpm | base_ft | exp |
|---|---|---|---|
| main_drain | 30 | 0.8 | 2.0 |
| skimmer_standard | 30 | 1.5 | 2.0 |
| skimmer_venturi | 30 | 0.0 | 0 |
| wall_return_venturi | 15 | 0.5 | 1.85 |
| wall_return_eyeball | 15 | 1.5 | 1.85 |
| infloor_zone | 12 | 0.3 | 1.85 |
| therapy_jet | 10 | 0.8 | 1.85 |

Parallel fittings each see Q_total / count. Parallel suction paths: system sees the MAX path,
not the sum.

Equipment heads, design values in ft AT 60 GPM: cartridge filter clean 5.0 / dirty 8.0 (ALWAYS
design on dirty), gas heater 3.0, heat pump 4.0, salt cell 1.5, UV/ozone 2.0, check valve 2.0.
Equipment is a friction device: the solver scales these by (Q/60)^1.8 per mode. Never charge
the full design head to a low-speed mode.

## Flow floors and windows (interlocks that shape the design)

| Constraint | Value |
|---|---|
| Gas heater min flow while firing | 25 GPM |
| Salt cell window (IC40/IC60 class) | 25-80 GPM; chlorine only made inside the window |
| VGB | dual main drains or approved cover, always |
| Turnover code max (AZ) | 8 hr; quality target 5-6 hr |
| Pop-up floor head activation | 10 PSI = 23.1 ft Omni design value; field notes: A&A range 10-16, test kit target 10-11; NO manufacturer document exists |

## Infloor cleaning (A&A style gearbox systems, v4 workbook doctrine)

Orifice family (A&A Cleaning Heads doc, SOURCED): 1/4" = 6 GPM (low-flow), 3/8" = 12 (standard), 7/16" = 18, 9/16" = 30 GPM per head. 3 heads per active zone = 36 GPM active-zone
demand (zones of 4 = 48 GPM set the design point). Zones fire one at a time through the
water-driven valve. POOL venturi wall returns (5 GPM drive each) are plumbed as one perimeter
loop fed from the pool valve's LAST PORT: in the rotation, never simultaneous with a floor
zone. On pool/spa combos the SPA wall returns (typically 2 x 5 GPM) instead tee off the spa
return line JUST PRIOR to the spa's infloor valve, behind a check valve, and flow with every
spa zone. The check valve is the calcium defense: without it the idle spa keeps trickling
over the spillway and scales up. FloVis meters: after the equipment set, on the venturi
skimmer return line, and just before the gearbox. The QuikSkim venturi skimmer
rides its own always-open return line (7 GPM drive, SOURCED), so cleaning demand = active zone + 7.
Head families: standard 12 GPM; low-flow and high-flow venturi head models exist and change
every number, so confirm the head model against its spec sheet before certifying a sheet.
Charge the infloor valve restriction at its placeholder curve (2 PSI at 85 GPM,
square-law on the branch flow through the valve) until the manufacturer curve arrives.
Spa jet demand (jets x 15 GPM) usually exceeds a shared trunk: > 4 jets needs an aux pump.

## Suction-side vac pool doctrine

Suction lines COMPETE: flow follows the least-resistance path, so an open main drain steals
the vac cleaner's pull. On suction-vac pools the main drain feeds the skimmer body through a
diverter valve that stays normally CLOSED (opened only to drain or lower the pool); the pump
pulls skimmer + vac line. Draw the MD as a dashed closed line with the diverter marked.
Parallel suction paths: the system sees the MAX path's friction at its flow, not the sum
(solve.py: parallel_set). Vac hose is corrugated: C=120, not 150.

## Pool/spa combos: one heater, two bodies, and the jet circuit

Heating pool and spa on different days is VALVE POSITION, not plumbing. The heater sits in
the main loop between filter and salt cell; the paired suction and return 3-ways select
which body that loop serves. Both 3-ways to spa = the heater warms the spa; flip to pool =
it warms the pool; never both at once. Automation presets (Pool mode / Spa mode) move both
actuators together, and the interlock rule is absolute: never spa suction against pool
returns or the spa drains itself.

Spa therapy jets are their OWN circuit: dedicated spa suction line, dedicated aux pump,
straight to the jet fittings with an air venturi at each jet. Raw spa water, never through
the filter or heater, activated by the automation's Spa Jets button, running only while
someone soaks. The main pump in spa mode holds temperature through the heater loop while
the aux pump makes the bubbles. Draw it as a separate chain, never hanging off the main
return manifold.

## Aux pump rules of thumb

More than 4 therapy jets: aux pump (80 GPM class). Dedicated water feature: size on the
feature's GPM at its static lift, typical 4-6 hr/day evening schedule. Both: shared 100 GPM.

## Service bypasses (every build)

Heater and salt cell both get service bypasses, drawn on every sheet as a dashed
normally-closed loop. Heater: 3-way diverter on the inlet, tee on the outlet, check valve
between tee and heater outlet so bypassed flow cannot back-feed the exchanger. Reasons:
service without killing circulation, protecting the copper exchanger during low-pH
chemistry events, dropping heater back-pressure when not heating, winterizing. Salt cell:
3-valve bypass for cell service and acid washing, and to shunt flow above the cell's 80 GPM
window. Bypasses are hardware on the sheet, not head in the solver: normally closed.

## Energy

kWh/day = W x hours / 1000. Watts fall with roughly the cube of speed: half speed is about
one eighth the power; this is the whole variable-speed story. Present costs at the user's
utility rate; $0.14/kWh is the placeholder default. Multi-speed schedules: solve each mode
separately and sum kWh (the solver does this).

## VSF pumps are programmed by GPM

IntelliFlo3 VSF / IntelliFlo VSF drives take a FLOW setpoint: the installer programs GPM at
startup and the drive finds whatever speed holds it as filters load and valves shift. Sheets
therefore lead with the GPM setpoint per mode; RPM is reported as the solved operating speed
at computed TDH, verified against the FloVis meters. Bypass assemblies put real hardware in
the flow path (heater: 3-way + tee + check; salt: isolation valves + tees): include their
equivalent lengths in the friction totals, not just their glyphs on the drawing.

## Sheet branding

Masthead: dark Site Intelligence band with the Omni seal (assets/omni_seal_white.png),
"SITE INTELLIGENCE · HYDROSPEC", the sheet identity line, and the prepared-by line.
Foot: the engineering qualification paragraph naming the method, the curve source, the GPM
programming note, and "qualified under omnipoolsaz.com engineering." Set spec keys: brand,
doc_kind, date, qualification.

## Omni standard build geometry v1 (default when no plan exists)

Equipment pad 25 ft from the pool wall, at waterline: no elevation difference, static 0 in
every closed-loop scenario. Pool depth 5 ft. Dedicated pool main drain run = 25 + 5 down +
8 over = 38 ft with 2 sweeps (down-and-over) plus the VGB dual-drain tee. Every pool has 4
corners: 4 sweep 90s on the wall-return loop, one per corner. 2 or more sweeps at the
equipment. Spa main drain 30 ft. Zone feeds 40 ft (25 to pool + distribution). Wall loop
100 ft with the corner sweeps. Skimmer legs and venturi skimmer lines 25 ft, 2 sweeps.
Sheets built on these defaults carry the STANDARD BUILD badge, not DRAFT, when their
component models are pinned.

## The verification ladder (what the badge means)

DRAFT (red): the sheet contains numbers that are untraceable, or whose uncertainty is NOT
declared on the sheet and charged in the math. STANDARD BUILD (green): standard geometry,
and every value is either pinned to a named source or declared as a design basis with its
supporting evidence right on the sheet, placeholders charged in the solver; confirmed at
startup. A declared, evidence-bracketed assumption does not make a sheet red: hiding one
does. VERIFIED (no badge): startup measurements confirm the sheet:
FloVis readings at the three meter points match the printed setpoints, filter PSI recorded,
every head grouping pops at the calibration FloVis, both speeds inside limits. The
calibration FloVis just before the infloor valve is the primary tune point: it must read
the worst-zone demand with every head in that zone popped; a low reading means a head is
not popping or a leak is stealing flow.

## Honesty rules

1. Never quote an RPM or wattage that did not come off a digitized curve or a measured row.
2. Filter condition: design on dirty, say so.
3. If a number is a planning default (fitting counts, activation PSI, feature GPM), label it
   and list it on the sheet's draft note. The sheet's DRAFT badge stays on until every anchor
   traces to a spec sheet, a calculator workbook, or a field measurement.
