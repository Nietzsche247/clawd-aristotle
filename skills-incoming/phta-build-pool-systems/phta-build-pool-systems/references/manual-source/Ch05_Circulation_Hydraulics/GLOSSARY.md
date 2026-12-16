<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
# Ch05 Hydraulics — GLOSSARY (zero assumed knowledge)

Purpose: KANT (or any learner without pool-hydraulics training) can look up **every** term used in this chapter here, defined from scratch in plain language, so nothing has to be guessed. Terms are grouped, not alphabetized, so related ideas sit together. Each entry: plain meaning → unit (if any) → why it matters. Grows as capture continues.

## Core quantities
- **Flow rate (GPM):** how much water moves past a point per minute. Unit: gallons per minute. The "how much water" number. (LPM = liters per minute, metric.)
- **Velocity (FPS):** how *fast* the water itself is moving. Unit: feet per second. Different from flow rate — the same GPM moves fast in a skinny pipe, slow in a fat pipe. High velocity (>~6–8 fps) causes noise, wear, and excess friction.
- **Head / Feet of head / Feet of water:** a way of measuring pressure as the height of a water column that would produce it. Unit: feet. 1 psi = 2.31 feet of head. Pool hydraulics measures pressure in "feet" so much that "head" and "pressure" are used interchangeably.
- **Pressure (PSI):** force per unit area. Unit: pounds per square inch. Interchangeable with head via 1 psi = 2.31 ft.
- **Inches of mercury (in.Hg):** a pressure unit used by *vacuum* (suction-side) gauges. 1 in.Hg = 1.13 feet of water = 0.491 psi.
- **TDH (Total Dynamic Head):** the *total* resistance the pump must overcome when water is moving, in feet of water. It is the sum of the suction-side head + the discharge-side head. This is THE number that sets what pump you need. Measured with two gauges (see p.229) or calculated by adding up all pipe/fitting/equipment resistance.
- **Turnover / Turnover rate:** the time it takes to pump the pool's entire water volume through the filter once. Unit: hours. Code minimum for a residential inground pool is 12 hours; many are designed for 8 or 6.

## Pressure types
- **Static pressure:** pressure from water that is NOT moving (e.g. the weight of the pool water pressing down). "Static" = at rest.
- **Dynamic pressure / dynamic head:** pressure from water that IS moving, created by the pump. "Dynamic" = in motion.
- **Suction head:** the portion of dynamic head on the *inlet* side of the pump (where water is pulled in). Read by a vacuum gauge in in.Hg.
- **Discharge head:** the portion of dynamic head on the *outlet* side of the pump (where water is pushed out). Read by a pressure gauge in psi.
- **Resistance:** the pushback the system gives against flow. Measured in the same units as pressure (feet/psi). More flow forced through → more resistance.

## Pump & system
- **Centrifugal pump:** the standard pool pump. A spinning wheel (**impeller**) flings water outward, turning motor rotation into flow + pressure.
- **Impeller:** the spinning bladed wheel inside the pump that actually moves the water.
- **RPM:** revolutions per minute — how fast the impeller/motor shaft spins. Normal single-speed pool motor = 3450 RPM.
- **Variable speed pump:** a pump whose RPM can be dialed up/down for efficiency. Required by code for pumps ≥ 1.15 total horsepower.
- **Total horsepower (THP):** pump power rating = motor HP × service factor. The variable-speed code threshold is stated in THP.
- **Pump curve / pump performance curve:** a manufacturer graph of how much flow (GPM) a pump delivers at each head (feet). Slopes downward — more resistance, less flow.
- **System curve / resistance curve:** a graph of how much resistance (TDH) the plumbing produces at each flow rate. Starts at zero, slopes upward as a parabola (H = C·F²).
- **Operating point:** the single place where the pump curve and system curve cross — the ONLY flow + head a given pump can actually produce on a given system.
- **Coefficient C:** the number in H = C·F² that captures how restrictive a particular pool's plumbing is. Bigger C = more restrictive = more energy to move water.
- **Shutoff head:** the head at zero flow — the far-left top of a pump curve (pump pushing against a closed valve).
- **Pump Affinity Laws:** the physics of speed change: flow ∝ RPM, head ∝ RPM², power ∝ RPM³.

## Plumbing & fittings
- **Equivalent length:** a design shortcut — treat a fitting (elbow, valve, tee) as the length of straight pipe that would cause the same friction. E.g. a 2" 90° elbow ≈ 8.5 ft of 2" pipe.
- **Friction loss / head loss:** head (feet) lost to pipe-wall friction as water flows. Grows with flow rate and with smaller/longer pipe.
- **Hazen-Williams tables:** published lookup tables of PVC pipe friction loss at each pipe size and flow rate (Figures 5-45/46/47). The standard way to size pipe.
- **Hair and lint trap (strainer basket):** the basket in front of the pump that catches debris so it doesn't jam the impeller. Sits on the suction side.

## Filtration (equipment terms — expand as those pages are captured)
- **Backwash:** reversing flow through a sand/DE filter to flush trapped dirt out to waste.
- **DE (diatomaceous earth):** a fine powder filter media coating grids; filters the finest particles of the three media types.
- **Separation tank:** a tank that catches DE/backwash so it isn't dumped to the sewer.
- **High-rate sand filter:** a filter using a sand bed, sized at a design rate of 15 gpm per square foot of filter area.
- **Cartridge filter:** a filter using a pleated cartridge element instead of sand or DE.

## Pressure sources & conversion constants (p.231–233)
- **Static water pressure:** pressure from *non-moving* water — the weight of pool water pressing on the shell. Depends **only on depth** (not surface area or volume). Static pressure at a point = depth (ft) × 0.433.
- **0.433 psi/ft:** the static-pressure constant — pressure added per foot of water depth. Comes from water weighing 62.4 lb/ft³ ÷ 144 in²/ft² = 0.433 psi/ft. Its reciprocal is 2.31 ft/psi.
- **Atmospheric pressure:** the weight of the air column above the pool. At sea level = **14.7 psi = 30 in.Hg = 33.9 ft of head.** It's what pushes water up into an above-water pump (priming) — the pump makes a vacuum, the atmosphere does the lifting.
- **Priming (atmospheric feed):** a pump doesn't "pull" water up; it lowers pressure at its inlet and atmospheric pressure pushes pool water up the suction pipe to fill the space.
- **1.13 ft/in.Hg:** conversion constant, inches of mercury → feet of head. Derived 33.9 ÷ 30 = 1.13; also reflects mercury being ~13.6× denser than water.
- **2.31 ft/psi:** conversion constant, psi → feet of head. Derived 33.9 ÷ 14.7 = 2.31; = reciprocal of 0.433. The universal "everything in feet" exchange rate.
- **Dynamic water pressure:** the pressure the **pump** creates by moving water. Must be *greater than* the system's total resistance or no flow occurs.
- **Real-world suction lift (25–28 ft):** the practical maximum a pump can lift water on the suction side, below the 33.9-ft theoretical atmospheric ceiling (friction + cavitation eat the difference).

## System curve details (p.228)
- **Solve for C (reverse equation):** rearrange H = C·F² to **C = H ÷ F²** to extract a pool's resistance coefficient from one measured (head, flow) operating point. E.g. 20 ft at 65 gpm → C = 20/4225 = 0.00473.
- **Significance / steepness of the system curve:** how fast the curve rises with flow. A **gradual** slope (small C) lets a **smaller** pump reach a target flow; a **swift** slope (large C = restrictive plumbing) forces a **larger** pump for the same flow.
- **Combination pump-and-system curve:** the pump curve and system curve drawn on one graph; their single crossing is the operating point (the only achievable GPM & TDH).

## Resistance & its measurement (p.233)
- **Resistance:** total pushback of the system to flow = **friction loss + elevation gain (lift)**, measured in feet of head.
- **Pressure drop (P1 − P2):** the head difference across a pipe run or component (upstream gauge P1 minus downstream gauge P2) — equals the friction loss caused by that segment. Grows with flow rate.
- **Elevation gain / lift:** resistance from *raising* water, on **either** side of the pump — suction lift (suction outlet up to pump center) and discharge lift (pump up to a return above the waterline).
- **TDH (dual meaning):** on the **pump** = the pressure head it can produce at a given flow; on the **system** = the total resistance head at that flow. The two are equal at the operating point (the curve crossing).

## Valves, gauges & controllers (p.211–213, 217)
- **Multiport valve:** one valve bundling several flow paths (Filter, Backwash, Rinse, Waste, Bypass, Off), replacing many single valves. Two families: slide and rotary.
- **Slide (push/pull) valve:** two-position multiport valve worked by pushing/pulling a piston; O-ring-sealed pucks separate influent from effluent. Positions: Filter, Backwash. Reverse only with the pump OFF.
- **Rotary valve:** multiport valve rotated to ~6 positions (Off, Rinse, Bypass, Waste, Filter, Backwash).
- **Rinse / Bypass / Waste (positions):** Rinse = forward to waste (resettle bed after backwash); Bypass = straight to pool skipping media (fast spa heat); Waste = straight to drain skipping media (heavy-debris vacuuming).
- **Influent / effluent:** water flowing into (influent) vs. out of (effluent) a valve or filter.
- **Pressure gauge:** discharge-side dial (psi/kPa) on every filter; rises as the filter loads with dirt → tells you when to backwash (compare to clean-pressure baseline).
- **Vacuum gauge:** suction-side dial reading vacuum (in.Hg); with the pressure gauge gives total system resistance/TDH.
- **Clean operating pressure (baseline):** the pressure reading with a freshly cleaned filter; the reference for the backwash threshold.
- **System controller / sub-panel:** automation (touchpads, apps, remotes, sensors) that switches and schedules equipment; how a variable-speed pump is commanded.

### Circulation design (p.213–216)
- **Constant grade (suction piping):** steady up- or down-slope with no reversals; humps trap air and prevent priming.
- **Prime / loss of prime:** establishing (or losing) the water column that lets an above-water pump draw from the pool; broken by trapped air or a dropped water level.
- **Resistance per foot:** friction head a pipe size loses per foot at a given flow; total resistance = length × this.
- **Net elevation gain / loss:** pump-center-referenced vertical difference between suction lift and discharge drop; net lift **adds** head to TDH, net drop **subtracts** it.
- **Parallel plumbing circuit:** branches off one pump sharing start/end; **flow splits and adds, pressure is constant** across branches.
- **Series plumbing circuit:** circuits end-to-end; **flow is constant, pressures add** (e.g. three 3-HP pumps in series ≈ one 9-HP).

### Safety: velocity, entrapment & leaks (p.214–215)
- **Suction entrapment:** a bather held against/into a suction outlet by fast-flow vacuum/turbulence (body or hair).
- **Velocity limits:** branch pipe between balanced drains ≤ 6 fps with one blocked (3 fps normal); other suction pipe ≤ 6 fps public / ≤ 8 fps residential.
- **Balanced suction outlets:** a pair of drains sharing flow so either can carry the load within limits if the other is blocked.
- **Maximum system flow:** the greatest flow the system could produce; found via full TDH, simplified TDH (lowest resistance → highest flow), or the pump's max rating. Must be known before choosing entrapment protection.
- **Single unblockable drain:** a drain too large for a body to seal, so lethal suction can't build.
- **SVRS (Safety Vacuum Release System):** device that senses a suction blockage and releases the vacuum / shuts the pump off.
- **SOFA (Suction Outlet Fitting Assembly):** the standardized drain cover/fitting required on every outlet (ANSI/APSP/ICC-16).
- **Suction (air) leak:** a hole on the vacuum side that draws air in (little/no water out) yet causes major pressure/prime loss; the most common circulation fault.
- **Pressure test:** fill new pipe with water (never compressed air on plastic) ≥ 30 min at 25 psi to find leaks before covering.
- **Automatic fill device:** valve that tops up evaporation loss; protects prime on skimmer-only pools.

### Filtration equipment & sizing (p.217–220, 224)
- **PVC / CPVC:** standard rigid circulation pipe (PVC); its hot-water-tolerant grade (CPVC, for water above ~110–125 °F).
- **ASTM / CSA standard numbers:** stamped designations proving a pipe/fitting meets the required material standard.
- **Creep (rupture tendency):** slow distortion of plastic pipe under pressure, worse when warm.
- **Filtration:** physically screening insoluble matter (dirt, debris, algae) out of the water.
- **Filter area:** total media surface (ft²) water can pass through. **Filter rate:** flow allowed per ft² (gpm/ft²).
- **flow rate = filter rate × filter area:** the filter-sizing formula (gpm/ft² × ft² = gpm).
- **Pressure filter / vacuum filter:** filter after the pump (pushed) vs. before it (pulled; larger, slower, mostly commercial).
- **Design filter rate:** the gpm/ft² ceiling for sizing each media — high-rate sand **15**, DE **2**, cartridge **0.375**.
- **Sand filter types:** slow-rate/gravity (very low flow, layered sand/gravel), rapid-rate (2–5 gpm/ft²), high-rate (15 gpm/ft², even distribution).
- **Bed channeling / sand migration:** fast unfiltered paths / bed shifting from excessive or uneven flow.
- **Coagulation (in sand):** oils/gels clinging to grains, boosting fine-particle capture.
- **Diatom / diatomaceous earth (DE):** silica-shelled algae; its fossilized skeletons form DE, the finest, disposable medium.
- **DE filter cake:** the thin DE-plus-dirt coating that filters; discarded at backwash (DE is disposable, unlike reusable sand).
- **Septa (septum):** surfaces (cloth/fabric or metal mesh) that support and hold the DE.
- **Vertical grid filter:** DE filter with a grid of vertical septa in a pressure tank, fed through a baffle for equal velocity.
- **Baffle (in a filter):** internal deflector that spreads incoming water evenly across the filtering surfaces.
- **Air gap:** physical gap (≥ 3 in) between backwash discharge and a sewer inlet to prevent back-siphonage.
- **Filter capacity table:** pre-computed chart mapping filter area → flow (area × design rate) → max pool size per turnover time (6/8/12 hr), rounded to nearest 500 gal.

### Teach-pass v2 additions (p195–234 depth upgrade)
- **Hydraulics:** the study of fluids in motion; the design basis for energy-efficient, quiet, sanitary vessels (p.225).
- **Circulation system:** all the equipment that (usually) removes debris, heats, and sanitizes the water as one closed loop (p.195).
- **Suction side:** the leg of the loop *before* the pump (skimmers/drains → pump); runs under vacuum (below atmospheric). **Pressure / discharge / return side:** the leg *after* the pump (pump → filter → heater → sanitizer → returns); runs under pressure (above atmospheric) (p.195).
- **Inside diameter (ID):** a pipe's actual bore (2" Sch-40 PVC = 2.047 in), used in the velocity formula — *not* the nominal size (p.225).
- **Return inlet / eyeball fitting:** where filtered water re-enters the pool; an eyeball fitting has an aim-able ball to steer the jet (p.208). **Floor return inlet:** a base-mounted return aimed toward the deep end, bottom-to-surface (p.208).
- **Flow pattern:** the circulation the return jets create across the whole vessel; adjustable via eyeball aim (p.208). **Dead spot:** a region the flow never reaches → stagnation, poor sanitizer distribution, algae (p.208).
- **Perpendicular penetration:** new returns pierce the finish at 90° so adjustable eyeballs can be fitted (vs old fixed-angle penetrations) (p.208).
- **Chemical injection point:** the tie-in on the pool side of *all* equipment (after pump/filter/heater), protecting metal and finish from concentrated sanitizer (p.208).
- **Deep heat return:** a return placed in the deep end to spread heat uniformly through the body; common in spas (p.209).
- **Venturi tube:** a pipe narrowing that accelerates water and draws air in (spa aeration). **Blower:** a device that forces air into spa returns for bubbling (p.209).
- **Valve:** a device that regulates flow — stop, throttle, or full-open; *always* adds some resistance (p.209). **Valve actuator:** a small 24-volt motor that turns an automatic (electric) valve under a control system (p.209).
- **Diverter valve:** a suction-side valve setting the skimmer-vs-main-drain suction ratio (center = even split; full drain = brushing; full skimmer = vacuuming) (p.210). **Three-port valve:** a pad-mounted diverter splitting suction between two lines or proportioning return flow (p.210). **Backwash valve:** reverses flow through the filter to expel trapped DE/dirt; pump must be OFF to change direction (p.210).
- **Maximum Filtration Flow Rate:** pool volume ÷ 360 min (6-hr turnover); the upper design flow. **Minimum Filtration Flow Rate:** pool volume ÷ 720 min (12-hr turnover); the lower design flow. **36 gpm floor:** mandated minimum design flow even when the formulas compute less (p.196).
- **ANSI/PHTA/ICC-15 C caps:** maximum system-curve coefficient by pool size — ≤17,000 gal → C = 0.0167; >17,000 gal → C = 0.0082 (stricter for bigger pools) (p.229).
- **Measured TDH (two-gauge method):** discharge pressure head (psi×2.31) + suction head (in.Hg×1.13), *added*, on a running pump (p.229). **Flow meter:** an instrument reading flow directly; accuracy depends on correct install + stated tolerance (p.229). **Constant analysis flow rate:** the single flow at which every component's resistance is summed to compile TDH (need not be the final flow) (p.229).
- **Bump / regenerative filter:** a DE filter whose braided elements compress to shed and redistribute the DE cake, extending time between backwashes; DE still needs periodic replacement (p.221).
- **Pleated media:** fabric folded to pack large filtering area into a small tank, enabling a low face velocity (p.222). **Skimmer-mounted cartridge:** a small-pool/spa cartridge seated just below the skimmer basket (p.222).
- **Turnover-dependent capacity:** the same filter serves a bigger pool at 12-hr turnover than at 6-hr (more time, more pool) (p.223).
- **Capacity:** the pool/spa water volume in gallons (numerator of the flow formula) (p.198). **Deep-end visibility rule:** a water-clarity acceptance test — the deepest floor point must be visible from the deep-end edge (ANSI/PHTA/ICC-5) (p.198). **ANSI/APSP/ICC-3:** Standard for Permanently Installed Residential Spas (source of spa turnover recommendation) (p.198).
- **Equivalent (feet of) pipe:** a fitting/valve's friction expressed as the straight-pipe length with the same loss (added to real pipe length, then converted to head) (p.234). **Equipment head loss:** a device's resistance (filter/heater/valve) published by the manufacturer in feet of head; must be summed into TDH; varies clean/dirty and normal/backwash (p.234).
- **Static Suction Lift (SSL):** vertical distance from pool water level up to the impeller; positive (adds) if pump above water, negative (helps) if below (p.234). **Static Discharge Head (SDH):** vertical distance from impeller up to the free-discharge point; negative (subtracts) if discharge below pump, positive (adds) if above — raised spa/waterfall/backwash (p.234). **Closed-loop elevation cancellation:** SSL and SDH cancel when the loop starts and ends at the same water level; net elevation gain ≈ 0 except for gravity flow (gutter) or elevated discharge (p.234).

### Hazen-Williams tables & TDH calculation (p.235–244)
- **Hazen-Williams (Williams & Hazen) friction table:** a lookup grid of pipe friction loss (ft per 100 ft), velocity, and pressure drop by flow rate and pipe size, for smooth PVC at **C = 150** (p.235–236). **Friction loss per 100 ft:** the table's core output — feet of head lost to pipe-wall friction per 100 ft of that pipe at that flow; scale by (equivalent length ÷ 100). **Carrying capacity:** the flow a pipe passes at acceptable velocity/friction.
- **C = 150 (Hazen-Williams roughness coefficient):** the smoothness rating of PVC; higher C = smoother = less friction; the constant the friction tables assume (p.235).
- **Schedule 80 vs Schedule 40:** wall-thickness grades; Sch-80 is thicker-walled → *smaller* inside diameter → higher friction/velocity for the same nominal size. Never interchange their friction tables (p.236).
- **Fittings equivalent-length table (Figure 5-47):** each fitting/valve's friction as feet of straight pipe, by type and size (2″: 90° ell 8.5, tee-line 7.7, tee-branch 12.0, gate 1.5, globe 54) (p.236). **Tee line flow vs branch flow:** straight-through a tee (low loss) vs turning into/out of the branch (much higher loss).
- **Copper velocity limit (6 fps):** the tighter velocity ceiling for copper pipe (vs ~8 fps PVC), set by erosion-corrosion (p.237). **Actual inside diameter (ID):** the true bore from manufacturer specs (1½″ Sch-40 ≈ 1.59 in); the only diameter valid in the velocity formula.
- **TDSL (Total Dynamic Suction Loss):** the summed suction-side resistance (suction lift + main-drain + pipe friction + bend turbulence + constriction + strainers + suction valves), feet of water (p.237). **TDDH (Total Dynamic Discharge Head):** the summed discharge-side resistance (discharge lift + friction + turbulence + constriction + filter/filter-valve/heater/valve losses), feet of water. **TDH = TDSL + TDDH.**
- **ASTM D1785:** the PVC pipe material standard (Schedules 40, 80, 120) referenced for flow/friction data (p.237).
- **TDH (dual identity):** for the pump = pressure it makes at a flow; for the system = resistance at that flow; equal at the operating point; varies with flow (p.238). **Design point / operating point:** the intersection of the plotted system curve and pump curve. **System-curve construction:** compute TDH at two flows plus the origin (0,0) → draw the parabola. **Curve shift:** adding resistance (length, smaller pipe, more fittings) shifts the system curve left (↑head, ↓flow); removing it shifts right (↓head, ↑flow). Any plumbing change **invalidates the TDH curve** — recalculate.
- **TDSL atmospheric ceiling (~25–28 ft):** the hard maximum suction-side resistance; set by atmospheric pressure (33.9 ft sea-level budget minus suction friction + cavitation margin), **not** pump size — a bigger pump cannot exceed it; lower at altitude (p.239). **Cavitation:** water flashing to vapor at the impeller when inlet pressure falls too low; the mechanism behind the suction ceiling. **System head curve:** the graph of TDH vs flow (rises steeply, ∝ flow²).
- **Simple TDH estimate:** friction head loss + equipment head loss (omitting elevation) — adequate for many residential designs (p.239).
- **Visual-inspection TDH calculation:** summing the largest-loss branch's pipe/fitting friction + equipment losses at the design flow, for same-elevation inlet/outlet (p.240). **Pipe & fitting loss recipe:** (total pipe ft + fitting equivalent lengths) ÷ 100 × chart friction-at-flow = feet of head. **Parallel-branch rule:** for parallel pipelines add only the **greatest-resistance** (usually longest) branch — never the sum (pressure is equal across branches; flow splits). **Both-numbers rule:** pump selection needs *both* TDH and flow rate.
- **Design flow rounding:** round the turnover-required flow *up* (38.3 → 40 gpm), then verify against the filter's clean-media max (p.241). **Splitting discharge:** a single discharge pipe dividing to inlets; each split branch carries a fraction (½) of the flow, so its friction is read at that lower flow. **True TDH vs estimated TDH:** true adds/subtracts static suction lift and discharge head; estimated omits elevation. **Backwash TDH:** the (often larger) TDH during backwash — different path, heater/chlorinator/inlets out of circuit, plus vertical lift; some makers size the pump to this max.
- **Sample TDH calculation (Figure 5-49):** the full line-item worked TDH for the 16×32 example pool (TDSL 3.54 + TDDH 17.92 = TDH 21.46 ft) (p.243). **Flow-dependent friction basis:** read chart friction at the *actual* flow in each segment (40 gpm single section, 20 gpm split branch). **Dominant-component insight:** one high-resistance device (here the multiport valve, 11 ft) can exceed all pipe losses combined.
- **Pump selection:** choosing the pump whose curve crosses the system curve at the design flow and least energy (p.244). **Pump curve family:** one manufacturer chart of several pump sizes' head-vs-flow curves (e.g. ½–2 HP), used as a template to overlay a system head curve. **Clean-vs-dirty system curves:** two system curves (low-C clean, high-C dirty) bracketing the operating point over a filter cycle. **HP ≠ performance:** same-horsepower pumps can differ in flow at a given TDH; select by curve, not HP.

<!-- Append terms as each page is captured. Never assume the reader already knows a term — if a page uses it, it belongs here. -->
