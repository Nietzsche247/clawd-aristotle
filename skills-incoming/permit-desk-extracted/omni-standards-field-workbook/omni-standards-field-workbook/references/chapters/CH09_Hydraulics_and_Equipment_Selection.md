<!-- source: Omni Pool Construction Systems Field Workbook v0.2 (2026-09-12) | Omni Pool Builders and Design | CC BY 4.0 for Omni-original material | section: Chapter 9 Hydraulics and Equipment Selection -->

# Chapter 9 Hydraulics and Equipment Selection


| Control | Value |
|---|---|
| Stable claim ID | OMNI-PCSFW-v0.2-C09-HYD-01 |
| Primary release gates | Gates 2 7 and 9 |
| Publication state | Evidence-supported open reference |
| Field authority | Requires stated Omni approval and project-specific controlling authority |


## Purpose

Size the water-moving and treatment system from transparent demand, actual pipe geometry, total resistance, manufacturer performance, operating modes, energy, and maintainability rather than from horsepower or habit.


## Correct Outcome

Each mode delivers its required flow at an acceptable velocity and actual operating point while equipment remains compatible, efficient, controllable, measurable, and serviceable across expected clean and dirty conditions.


## Whole System Logic

The causal chain is volume and use to required flow; flow and actual internal diameter to velocity; velocity, length, fittings, elevation, and equipment to TDH; pump curve intersecting system curve to the operating point; operating point to distribution, treatment, heat, energy, noise, and reliability.


## Authority Checkpoints


| Subject | Controlling question | Required record |
|---|---|---|
| Required flow | What circulation, filtration, heating, feature, cleaning, spa, overflow, backwash, and treatment demand applies in each mode? | Mode demand table |
| Velocity and pipe | Which current requirement, design criterion, actual internal diameter, and material define acceptable velocity? | Segment calculation |
| System resistance | Are straight length, fittings, valves, elevation, filters, heaters, sanitizers, cleaners, and dirty-state losses included? | TDH model |
| Equipment performance | Do current manufacturer curves and ratings cover the duty point, environment, controls, chemistry, and service conditions? | Selected submittals |
| Verification | Which flow, pressure, vacuum, temperature, power, and water-quality measurements prove field performance? | Commissioning plan |


## Required Inputs


| Input | Owner | Minimum content |
|---|---|---|
| Finished volumes and geometry | Designer | Pool, spa, basins, features, overflow length and displacement |
| Mode topology | Designer | Active sources, destinations, branches, valves and equipment |
| Line schedule | Designer and technician | Actual internal diameters, material, length, fittings, elevation and branch flow |
| Equipment data | Manufacturer | Pump curves, efficiency, filter loss, heater loss, ratings and control requirements |
| Operating criteria | Authority and owner | Turnover, water quality, feature appearance, heat-up, sound, energy and redundancy |


## Design and Field Controls


| Claim ID | Control | Field rule |
|---|---|---|
| C09-CTRL-01 | Show the demand | Calculate and document the required flow for every mode. Turnover is one demand, not the only demand. |
| C09-CTRL-02 | Use actual diameter | For water velocity use V = 0.4085 × Q ÷ d², where V is feet per second, Q is gallons per minute, and d is actual internal diameter in inches. |
| C09-CTRL-03 | Model each segment | Assign actual flow after every split or merge. Convert pipe and fitting friction plus equipment and elevation effects into a reproducible TDH model. |
| C09-CTRL-04 | Use system and pump curves | A pump has a curve, not one flow. Select where the manufacturer pump curve intersects the project's system curve at the required duty. |
| C09-CTRL-05 | Check every mode | Pool, spa, feature, cleaner, heating, overflow, filter-clean, filter-dirty, and alternate valve states may have different system curves and limits. |
| C09-CTRL-06 | Design measurement | Provide accessible flow indication, pressure and vacuum points, temperature sensing, filter baseline, power data, and labels needed to compare field operation with design. |


## Coordinated Sequence

1. Confirm finished volumes, use classification, operating modes, treatment, heat, feature, and owner performance criteria.

2. Build a flow-demand table and identify simultaneous versus mutually exclusive loads.

3. Lay out pipe segments and assign material, actual diameter, length, fittings, branch flow, and elevation.

4. Compute velocity and friction by segment; add manufacturer equipment loss and relevant static effects to form each system curve.

5. Overlay candidate pump curves and select controllable operating points that meet demand without exceeding system or component limits.

6. Check filter capacity, heating flow, chemical system limits, suction safety, return distribution, energy, sound, cavitation risk, and service access.

7. Commission the installed system in every mode and record measured flow, head indicators, settings, power, temperatures, and deviations.


## Interface and Evidence Matrix


| Interface | Must agree on | Release evidence |
|---|---|---|
| Volume to flow | Demand reflects actual finished water volume and use | Calculation trace |
| Topology to TDH | Every active segment and branch uses its actual mode flow | Annotated network |
| TDH to pump | Operating point lies on both current pump and system curves | Curve selection sheet |
| Flow to treatment | Filter, heater, sanitizer and cleaner operate within stated limits | Equipment compatibility matrix |
| Flow to distribution | Delivered water reaches all zones rather than short-circuiting | Return and skimmer commissioning |
| Design to field | Installed routes, valves and equipment match assumptions | Measured baseline and as-built update |


## Stop Conditions

STOP THE AFFECTED WORK when any condition below is present. Correct, retest, document, and obtain the required release before continuing.

[ ] A pump is selected from horsepower, nameplate maximum, or an isolated catalog flow without a system curve.

[ ] The calculation uses nominal pipe size where actual internal diameter materially changes velocity or loss.

[ ] Parallel or split segments are calculated at total flow rather than their actual branch flow.

[ ] Equipment losses, dirty-filter condition, elevation, feature demand, or an operating mode is missing.

[ ] Commissioning cannot measure enough of the system to confirm the intended operating point and safe limits.


## Release Evidence

[ ] Volume and demand calculations

[ ] Hydraulic line schedule

[ ] Segment velocity and head-loss model

[ ] System curves by mode

[ ] Manufacturer pump and equipment curves

[ ] Selection and compatibility record

[ ] Commissioning baseline and settings


## Common Failures and Diagnostic Direction


| Observed condition | Likely system disconnect | Safe diagnostic direction |
|---|---|---|
| Flow below design | System curve is steeper than modeled or pump state differs | Compare valves, filter, route, air, blockage, actual RPM and measured pressures |
| Noise or cavitation | Suction restriction, air entry, excessive demand or poor inlet condition | Stop damaging operation and diagnose suction availability and velocity |
| High energy use | Operating point or schedule exceeds actual need | Measure, then optimize speed, runtime and resistance within treatment requirements |
| One mode works another fails | Modes were treated as one system curve | Build and commission a separate network state for each mode |


## Competency Prompts

1. Where do the pump curve and system curve intersect in each mode?

2. Which single component contributes the most head and can it be improved?

3. What field measurements would disprove the design model?

Source note BOOK PHTA Builder's Manual Ch. 5, printed pp. 218-244, including p.227 operating-point logic and p.243 worked-example errata. PACK system model and current manufacturer curves support, but do not replace, project calculations.

Agent use rule. Preserve claim ID, version, source, applicability, and modification status; route contradictions through Chapter 0.
