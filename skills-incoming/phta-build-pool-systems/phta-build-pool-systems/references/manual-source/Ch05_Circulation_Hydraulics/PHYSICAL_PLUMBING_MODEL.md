<!-- source: Omni Pool Builders field reality + PHTA Builder's Manual 5th Ed Ch.5 | INTERNAL USE -->
<!-- role: THE PHYSICAL / SPATIAL machine. SYSTEM_MODEL.md is the ENERGY machine (why the numbers are what they are). -->
<!-- THIS file is the SPATIAL machine (where the pipe physically goes and why it CANNOT go elsewhere). -->
<!-- Written to fix a specific failure: a trainer that computes turnover/TDH/friction perfectly but cannot picture -->
<!-- the plumbing in a real pool body — "the math maths, but the reality doesn't make sense." -->

# Ch05 — PHYSICAL PLUMBING MODEL: How a Circulation System Actually Lives in a Real Pool Body

> **Why this file exists.** You (the learner) can already do the hydraulics math. The gap is *spatial*: you keep imagining the plumbing wrong — a pipe running straight through the pool from one side to the other, returns placed anywhere, equipment "in" the pool. This file is a teaching model layered over `[BOOK]` content and an `[OMNI]` reference topology. Treat project geometry, approved design, current authority, and manufacturer instructions as controlling.

Provenance boundary: sections 0–8 mix `[BOOK]` and `[PACK]` concepts and must be checked against the actual vessel/system. Sections 9–10 are `[OMNI]` reference patterns and one project review; they are not universal construction requirements.

---

## 0. The single idea everything else hangs on
For a concrete/gunite pool, **the shell is a sealed structural vessel**. Plumbing is coordinated outside the open water and crosses the shell only at purpose-built, sealed penetrations. Other vessel types use their approved penetrations and manufacturer details. Do not route an uncoordinated pipe through the water-retaining shell.

Analogy that fixes it: *You cannot drill a pipe in through one wall of a filled bathtub and out the other wall underwater. Every pipe enters only through a fitting molded into the tub, then runs behind/under the tub to the pump in the next room.* A pool is that bathtub, poured in place, with the pipes laid in the dirt **before** the concrete is shot.

If you ever picture a pipe cutting across the open water of the pool, or passing straight through the shell from side to side — **stop. That is physically impossible.** It would breach the watertight structural vessel and there would be nothing holding the water in.

---

## 1. The two loops (this is the whole system, spatially)
Water makes a closed loop, but the loop has two physically distinct halves that live on opposite sides of the pump:

### SUCTION side (low pressure — the pump PULLS water OUT of the pool)
- **Skimmer(s)** — mouth at the **waterline**, on the wall. Pulls the top film of water (leaves, oils, bugs) as the surface is dragged toward it.
- **Submerged suction outlet(s), if used** — location, configuration, separation, cover, and anti-entrapment strategy are project- and authority-specific. Do not infer that every pool uses a “main drain,” that it is dead center, or that one verbal pattern proves current compliance.
- These join through a **suction line / valve manifold** and run **through the ground** to the **pump**. A valve lets you balance how much you pull from the skimmer vs. the drain.
- Because this side is under **vacuum**, a leak here **sucks air in** (often no visible drip) and kills the pump's prime — that is the p.215 lesson, and it is a *spatial* fact: it's true only on this half of the loop.

### RETURN / PRESSURE side (high pressure — the pump PUSHES clean water BACK IN)
- A common equipment path is **pump → filter → heater → sanitizer**, but selected equipment, check valves, bypasses, chemical-feeder instructions, modes, and current requirements control the final order.
- The approved design distributes return water through selected trunks/loops/branches and purpose-built inlets. An Omni reference topology uses a perimeter loop; do not impose it universally.

> **[OMNI] Operator guidance for the cited reference topology:**
> *"the skimmer / main drain run through the pool and are placed \[on the suction side]. The pool returns run in ONE line all the way around the pool perimeter, with return inlets going into the pool from the perimeter, in order to equalize return water pressure. The return loop and the spa jet loop work the same fashion."*
> Apply that pattern only when the Omni reference topology is selected and current project design has not approved an exception.

---

## 2. Why an approved design distributes return flow
This is the thing that "doesn't make sense" until you hold the **geometric body** in mind.

A pool is a 3-D body of water with a **shape** (rectangle, kidney, freeform, L). If you dumped all the clean water back in through **one** inlet, most of the body would never move — you'd get a jet in one spot and **dead zones** everywhere else. Dead water = algae, cloudiness, uneven chemistry and heat. The turnover math says "circulate the whole volume every N hours," but the volume is **spread across a geometric shape**, so you must **deliver the return everywhere at once.**

The `[OMNI]` reference topology behaves like a **lawn sprinkler loop**: one supply line rings the yard, with distributed heads. In that selected pattern:
- The **trunk rings the perimeter** so it can feed inlets on multiple sides.
- The inlets are **distributed** so every region of the geometric body gets fresh water — **no dead spots.**
- Running them off one loop **equalizes the pressure** at each inlet, so the near inlets don't hog all the flow and starve the far ones (your operator's "equalize return water pressure").
- Inlets are usually **aimed** (angled, often pointing along the wall / slightly down) to set the whole body **rotating** — this herds floating debris toward the **skimmers** and turns the entire shape over, corner to corner.

The general lesson is that the hydraulic calculation does not by itself choose topology. Geometry, water quality, approved design, operating modes, and serviceability determine distribution; the Omni pattern is one reference solution.

---

## 3. WHY plumbing cannot go straight through the shell (the buildability truth)
Three independent reasons, any one of which is fatal to the "pipe straight across" picture:
1. **Structural / watertight.** The shell **is** the thing holding the water. A pipe punched through it from side to side is a hole in the vessel — a leak path and a structural breach. Penetrations exist **only** at engineered fittings, sealed into the gunite and plaster.
2. **Sequence of construction.** `[BOOK]` p.215 presents a pressure-test baseline of at least 30 minutes at 25 psi before gunite. Use the current approved specification, code/AHJ, pipe/material rating, and trade procedure for the actual test. Concealed work must pass the required test before correction becomes expensive.
3. **Everything goes to the pad.** All pipe runs converge **outside** the pool at the **equipment pad** (pump/filter/heater/sanitizer). There is **no equipment and no through-pipe inside the pool** — only the fittings on the wall/floor.

---

## 4. The equipment pad — the "off to the side" that the pool diagram always has
Every circulation diagram has a cluster of boxes **outside the pool outline**: **pump → filter → heater → sanitizer**, wired to valves. That cluster is the **equipment pad**, sitting on a slab near the pool. The two loops both terminate there:
- suction lines come **IN** to the pump from the skimmer + main drain,
- the return trunk goes **OUT** from the sanitizer to the perimeter ring.
The pool end has only **holes with fittings**; all the machinery is on the pad. When you read a plan, trace: **pool wall fitting → pipe through ground → pad → back through ground → pool wall fitting.** It never crosses the water.

---

## 5. The spa is the same machine, smaller and higher-pressure
A spa uses the same supply/suction/return concepts, but its approved modes, jet system, air system, suction strategy, and equipment topology are project-specific:
- A **jet loop**: a pressurized ring feeds **multiple jets** spaced around the spa seats — same "one loop, many evenly-fed outlets, equalized pressure" idea as the pool returns, just at higher pressure (jets entrain air for the massage feel, so they run harder).
- A spa **suction** (and safety dual-suction, same anti-entrapment rule).
- Usually a **spillover** back to the pool and shared/diverted circulation via valves.
Your operator's note — *"the return loop and the jet loop in the spa all work the same fashion"* — means: **don't learn the spa as a new thing. It's the perimeter-loop-of-distributed-outlets pattern again.** Recognize the pattern and the spa is free.

---

## 6. Bridge: map every number you already trust to a physical, spatial thing
This is how the math and the reality finally shake hands:

| The number you compute | The physical/spatial thing it decides |
|---|---|
| **Turnover → required flow (GPM)** | total water the loop must move → **size of trunk + how many returns** to spread it over the surface |
| **Pool perimeter (geometry)** | **length of the return trunk** and the **spacing/count of inlets** around the ring |
| **Surface area / shape** | **dead-spot risk** → where inlets aim and how many, to rotate the *whole* body |
| **Selected velocity limit** | **pipe diameter** after current code/design/manufacturer limits are checked; book examples are baselines, not universal caps |
| **Suction vs. pressure side** | which leaks **suck air** (skimmer/drain side) vs. **weep water** (return side) — same hole, opposite behavior, decided by *which physical half* it's on |
| **TDH (feet of head)** | sum of the **real pipe runs + fittings + elevation** from pad to pool and back — a *route*, not a scalar |

**Punchline for the learner:** the equations size a system whose **shape is already fixed by physics you can't see**: a sealed vessel, fed by a distributed perimeter ring, drained from a few suction points, all routed outside the water to a pad. Compute *into* that reality, never derive the reality from the compute.

---

## 7. The exact wrong mental models to kill (say these back correctly)
- ❌ *"A pipe runs straight through the pool from one side to the other."* → **Impossible.** The shell is a sealed vessel; pipe routes **around/under/behind** it and only enters at sealed fittings.
- ❌ *"One return (or a return placed anywhere) is automatically fine."* → **No.** The approved design must prove circulation/distribution; a perimeter loop is an Omni reference option, not a universal mandate.
- ❌ *"The skimmer and main drain push water into the pool."* → **No.** They are the **suction (pull-out)** side. Only the **returns/jets** push water in.
- ❌ *"The math determines the layout."* → **No.** The math **sizes** it; the **layout is fixed by physical constraints** (sealed shell, build sequence, even distribution, anti-entrapment code). The reality leads; the math follows.
- ❌ *"The plumbing is inside the pool."* → **No.** It's **buried/encased outside** the shell; only **fittings** are visible in the pool. All machinery is on the **equipment pad**.
- ❌ *"A small leak is a small problem anywhere."* → Only on the **pressure** side. On the **suction** side even a pinhole draws air and kills prime (p.215).

---

## 8. Top-down plan view (schematic Omni reference pattern)
```
                         RETURN TRUNK  (buried, rings the perimeter)
        ┌───────────◄●───────────◄●───────────◄●───────────┐
        │   inlets push IN & aim along wall → whole body rotates → │
   [skimmer]                                                       │
      ║  mouth at waterline (SUCTION)      ◦ main drain(s)          │
      ║                                      on deep floor (SUCTION)│
        │                          POOL = sealed shell (the vessel)│
        └───────────◄●───────────◄●───────────◄●───────────┘
              suction  │                         │  return
              lines    │                         │  trunk
        (skimmer+drain)▼                         ▲(to perimeter ring)
                 ┌──────────┐  ┌───────┐  ┌────────┐  ┌───────────┐
   PULL from pool│   PUMP   │─▶│ FILTER│─▶│ HEATER │─▶│ SANITIZER │─▶ PUSH to ring
                 └──────────┘  └───────┘  └────────┘  └───────────┘
                        └──────── EQUIPMENT PAD (outside the pool) ───────┘

   ●=return inlet (push, distributed)   ◄=flow into pool   ‖=skimmer   ◦=main drain
   Trace any drop of water: main drain/skimmer ─(suction, through ground)→ pad
   ─(filter/heat/sanitize)→ perimeter trunk ─→ one of many inlets ─→ back into the body.
   The pipe NEVER crosses the open water. It rings the outside and enters only at fittings.
```

---
## 9. OMNI REFERENCE DESIGN (approved company pattern, subject to project-specific design)
This is an `[OMNI]` reference topology drawn from operator guidance. Apply it only when selected for the project, and preserve documented approved exceptions.

- **Skimmer position:** the skimmer sits **just OUTSIDE the perimeter line of the pool** — it is a box that pulls surface water from the pool into a skimmer basket. ❌ It is **not** drawn inside the pool body. If a skimmer appears inside the water outline, the drawing is wrong.
- **Flow meter (Flow-Vis):** a meter that reads the flow rate through the pipe. It sits **on top of the plumbing line**, at the point in the run where it is designed to be — it is an inline device on a pipe, not a floating object.
- **No line runs through or on top of a structure.** Pipes must be routed around/under. ❌ Example error: **in-floor lines drawn running through the spa body (the concrete shell)** — impossible; the shell is solid structure. Re-route around it.
- **The 6-port valve (circular "gear box"):** has **6 independent lines** off it.
  - **5 lines → the pool**, each line feeding **4 in-floor (cleaning) heads** (≈ 20 in-floor heads total), sequenced by the valve.
  - **The 6th line → the return line**, which **loops around the pool** and feeds **4 equally-spaced venturi return inlets** (even distribution / equal pressure).
- **Spa jets — same pattern:** **one line becomes a loop around the spa**, feeding **8 equally-spaced jets** so each wall inlet delivers **equal jet pressure**. (This is the perimeter-loop-of-evenly-fed-outlets idea again, §1–2 above.)
- **No auxiliary/booster pump for the jets.** The **circulation pump** does the work: it switches from **circulation mode → spa mode** to power the spa jets, and in spa mode it does **not** use the heater-bypass plumbing.

**Why this is the reality (ties to the model above):** the 6-port valve is the physical embodiment of "one loop, many evenly-fed outlets, equalized pressure" — both for the pool (venturi returns) and the spa (jets). The skimmer-outside-the-shell and no-line-through-the-shell rules are §0/§3: plumbing lives *outside* the sealed vessel. The single circ-pump-in-spa-mode shows the same pump serving two modes by valve position, not a second machine in the pool.

## 10. PROJECT DESIGN-REVIEW CORRECTIONS (KANT case evidence, not universal standards)
These corrections were made on one reviewed plan. Reuse the reasoning, but do not promote its exact counts/topology without an Omni approval decision:
1. ❌ Skimmer drawn **inside** the pool → ✅ move it **just outside** the perimeter line (it pulls surface water in through the wall).
2. ❌ Flow meter floating / mis-placed → ✅ seat it **inline on the plumbing run** where designed.
3. ❌ Lines drawn **through/on top of** other elements (e.g. **in-floor lines crossing the spa concrete shell**) → ✅ **re-route around** the structure; nothing passes through the shell.
4. ❌ Return/jet outlets lumped or unevenly placed → ✅ **6-port valve topology**: 5 pool lines × 4 in-floor heads + 6th line → **perimeter return loop with 4 evenly-spaced venturi inlets**; spa = **loop with 8 evenly-spaced jets** for equal pressure.
5. ❌ Assuming a separate **aux pump** powers the spa jets → ✅ the **circulation pump switches to spa mode** and powers them (no booster; heater bypass not used in spa mode).

---
```json
{
  "artifact": "PHYSICAL_PLUMBING_MODEL", "chapter": 5, "companion_to": "SYSTEM_MODEL.md",
  "purpose": "explicit spatial/topological model of a pool circulation system so a math-capable trainer stops mis-picturing the physical plumbing",
  "prime_invariant": "the pool shell is a sealed structural vessel; plumbing lives OUTSIDE it and crosses the boundary only at purpose-built sealed fittings",
  "topology": {
    "nodes": ["pool_body(shell)","skimmer(waterline)","main_drain(deep_floor)","suction_line","pump","filter","heater","sanitizer","return_trunk(perimeter_ring)","return_inlets(distributed)","spa_jet_loop","equipment_pad"],
    "suction_side": ["skimmer","main_drain"],
    "pressure_side": ["return_trunk","return_inlets","spa_jet_loop"],
    "flow_path": "skimmer+main_drain -> suction_line -> pump -> filter -> heater -> sanitizer -> return_trunk(perimeter) -> many return_inlets -> pool_body",
    "boundary_crossings_only_at": ["skimmer throat","main-drain sump","return inlets","light niches"]
  },
  "constraints_that_fix_the_layout": [
    "shell is watertight structural vessel -> no through-shell piping; penetrations only at sealed fittings",
    "concealed plumbing is tested to the current approved requirement before gunite/concealment",
    "whole geometric body needs approved circulation/distribution; topology is project-specific",
    "Omni reference option -> perimeter loop feeding distributed inlets",
    "anti-entrapment strategy -> verify current authority and approved project design"
  ],
  "spa_rule": "spa jet loop = same 'one loop, many evenly-fed, pressure-equalized outlets' pattern as pool returns, higher pressure",
  "math_to_reality_bridge": {
    "turnover_flow": "size of trunk + number of returns spread over surface",
    "perimeter": "return trunk length + inlet spacing/count",
    "surface_area_shape": "dead-spot risk -> inlet aim & count to rotate whole body",
    "selected_velocity_limit": "pipe diameter after current code/design/manufacturer checks",
    "suction_vs_pressure": "suction leaks draw air/kill prime; pressure leaks weep water"
  },
  "misconceptions_to_kill": [
    "pipe runs straight through the pool/shell side to side",
    "one return, or a return placed anywhere, is fine",
    "skimmer/main drain push water in",
    "the math determines the physical layout",
    "plumbing is inside the pool",
    "a small leak is minor anywhere (false on suction side)"
  ],
  "omni_reference_design": {
    "skimmer": "box just OUTSIDE the pool perimeter line; pulls surface water into basket (never inside the pool body)",
    "flow_meter": "Flow-Vis inline ON the plumbing run at its design point",
    "no_line_through_structure": "pipes route around/under; e.g. in-floor lines must NOT cross the spa concrete shell",
    "six_port_valve": "6 independent lines: 5 to pool (each feeds 4 in-floor heads, ~20 total), 6th to a return line looping the pool with 4 evenly-spaced venturi return inlets",
    "spa": "one line loops around the spa feeding 8 evenly-spaced jets for equal pressure",
    "pump": "single circulation pump; switches circulation->spa mode to power jets (no aux/booster pump; heater bypass unused in spa mode)"
  },
  "real_review_corrections": [
    "skimmer inside pool -> move just outside perimeter line",
    "flow meter mis-placed -> seat inline on the plumbing run",
    "lines through/over structures (in-floor through spa concrete shell) -> re-route around",
    "outlets uneven -> 6-port topology: 4 venturi returns + 8 spa jets evenly spaced",
    "assumed aux pump for jets -> single circulation pump in spa mode powers them"
  ]
}
```
