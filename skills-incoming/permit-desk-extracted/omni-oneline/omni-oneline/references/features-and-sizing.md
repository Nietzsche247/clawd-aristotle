# Feature flow demands and line-size recommendations

The first move of a design interview: turn every requested feature into GPM. Then pick pipe
from the velocity table. Then solve. Only after that, ask questions.

## Feature demand table

| Feature | Demand | Basis | Verify against |
|---|---|---|---|
| Standard skimmer | 25-30 GPM suction | industry design | body port size: Pentair U-3 = 2" ports, so the skimmer leg and any in-body MD line are 2", never 3" |
| Venturi skimmer (QuickSkim class) | 10 GPM return-side drive | manufacturer | model sheet |
| Main drain pair (VGB) | carries whatever the mode needs | code | n/a |
| Suction vac cleaner port | 20 GPM | planning default | cleaner manual |
| Infloor head, 1/4" orifice (low-flow) | 6 GPM/head | A&A Cleaning Heads doc (SOURCED) | n/a |
| Infloor head, 3/8" orifice (standard) | 12 GPM/head; Omni zones 3-4 heads = 36-48 GPM | A&A Cleaning Heads doc (SOURCED) | n/a |
| Infloor head, 7/16" orifice (high-flow) | 18 GPM/head | A&A Cleaning Heads doc (SOURCED) | n/a |
| Infloor head, 9/16" orifice (max) | 30 GPM/head | A&A Cleaning Heads doc (SOURCED) | n/a |
| Infloor head placement density | 18 heads per 500 sq ft (27.8 sq ft/head) | A&A doc (SOURCED) | plan review |
| Infloor venturi wall returns | pool: one perimeter loop on the valve's LAST port, 5 GPM each; spa (combos): 2 x 5 GPM teed just before the spa valve, check valve (anti-trickle/calcium) | Omni field doctrine 2026-08-26 | model sheet |
| Spa therapy jet | 15 GPM each; >4 jets = aux pump | doctrine | jet internals |
| Sheer descent | ~1 GPM per inch of lip width for a clean 6-8" arc; 36" = ~36 GPM | manufacturer rule of thumb | THE model's spec sheet, always |
| Deck jet | 3-5 GPM each | planning default | model sheet |
| Bubbler | 5-15 GPM each by height | planning default | model sheet |
| Rock waterfall / spillway | ~15 GPM per linear ft of weir for 1/2" sheet | planning default | mockup or spec |
| Negative edge / perimeter overflow | separate engineering: catch basin sizing, surge, dedicated pump | do not wing this | engineer |

Sheer descents and large features: the manufacturer sheet also dictates the FEED. Typical
bottom-mount sheers call for 2-3 inlets fed from a balanced manifold so the sheet pulls even.
Recommend the trunk size from the table below, then the manifold split.

## Line-size recommendation (from velocity limits)

Pick the smallest pipe that keeps the segment under its limit, then say the velocity out loud
so the recommendation carries its own proof.

| Segment GPM | Suction (<= 6 fps) | Return (<= 8 fps, 6 preferred) |
|---|---|---|
| up to 38 | 1.5" ok, 2" preferred | 1.5" ok |
| 38-63 | 2" | 2" |
| 63-90 | 2.5" | 2" ok, 2.5" preferred |
| 90-120 | 3" | 2.5" |
| 120-140 | 3" | 3" |
| 140-185 | 4" | 3" |

Example phrasing: "I recommend a 2.5 inch trunk to the three sheer inlets: 50 GPM at 3.4 fps,
well inside the 8 fps return limit, and the manufacturer wants a balanced 3-way manifold at
the wall."

Upsizing one trade size on long runs (> 50 ft) is usually the cheapest watt you will ever buy:
friction falls ~4.9x per size. Run the solver both ways and show the wattage delta.

## Static head for open discharges

A raised feature does not cancel: static = waterline to discharge lip. A 4 ft raised sheer
adds 4 ft of TDH all day. Put it on the sheet's elevation line.

## FloVis flow meters (instrumentation doctrine)

Every sheet places FloVis flow meters at three points and prints the expected reading so a
tech can verify the build against the math at a glance: (1) after the equipment set (salt
cell / check valve), reading full mode flow; (2) on the venturi skimmer return line after its
split; (3) on the leg feeding any 6-port / 3-port / infloor valve. Format the note as
"FloVis: reads XX GPM <mode> / YY <mode>".

## A&A (Pentair) data, citation-tiered (prior-resolution sweep 2026-08-26)

DOC-SOURCED (three A&A comparison docs, 2012-2013, read directly and confirmed): orifice
family 1/4"=6 / 3/8"=12 / 7/16"=18 / 9/16"=30 GPM per head; 12 head stops per revolution;
8.72 revolutions in 8 hr at 85 GPM; laminar opening 1.13"; 18 heads per 500 sq ft; Eco
Valve 77% port-open at full throttle; closed-port bypass 0.125 GPM; average clean 54 min;
discharge fitting 200 GPM (small version 110); QuikSkim venturi drive 7 GPM; lifetime
warranty. No PSI column exists in any of the three docs.

DECK-CITED, DECK MISSING (System Comparison 2019 PP.pptx is not recoverable; treat as
uncitable until the deck is found): drain 220 GPM, AVSC pebble-top 200 GPM, Eco Valve 2"
port and 3.14 sq in area, Cyclone 80%, QuikPure 70%, 50% energy savings, market share.

FIELD NOTES, NOT MANUFACTURER (TFP-sourced): head activation "A&A general range 10-16
PSI", "test kit target 10-11 PSI for older heads". These SUPPORT the Omni 10 PSI design
assumption but do not verify it.

PLACEHOLDER (Omni guardrailed workbook, self-labeled): activation 15 PSI; Eco Valve loss
2 PSI at 85 GPM. The valve placeholder IS charged in the solver (square-law on branch
flow) so the restriction is not silently zero; it swaps out when the real curve arrives.

OMNI PRACTICE, UNSOURCED: venturi wall return drive 5 GPM per fitting.

RULE: 12 GPM per head is the 3/8" orifice value, not a universal constant. Every infloor
sheet must pin its orifice or it is under-specified. Head activation PSI and per-orifice
head-loss curves exist NOWHERE in Omni's archive or A&A's published material: they close
only via the rep/applications engineer or an FS-CAL-01 field measurement.
