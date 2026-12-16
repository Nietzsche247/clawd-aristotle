<!-- source: derived from PHTA Builder's Manual 5th Ed © 2025, Ch.6 (Electrical Requirements) | INTERNAL USE -->
<!-- role: zero-assumed-knowledge glossary for every electrical term introduced in the Ch.6 teach-first pack (p.245–p.305). -->

# Ch06 — GLOSSARY (Electrical Requirements)

> Every term a zero-knowledge learner meets in Chapter 6, in plain language. Page numbers point to where the term is first taught. Cross-links use [[wiki]] style to related teach files.

## Core physics (the four quantities + their water twins)
- **Electron** (p.253): a tiny negative particle that orbits an atom's nucleus; its atom-to-atom movement is electric current.
- **Electric current / ampere (amp, A) / I** (p.255): the *rate* of electron flow past a point — the electrical "gallons per minute." Needs a closed loop. Symbol **I** ("intensity").
- **Voltage / volt (V) / electromotive force (emf) / E** (p.254): the electrical "pressure" — a *difference in potential* between two points that pushes current. **kV** = 1,000 V; **mV** = 1/1,000 V; **µV** = 1/1,000,000 V.
- **Voltage drop** (p.255): potential *used up* by a load/resistance; source volts = sum of all drops around a loop.
- **Resistance / ohm (Ω) / R** (p.256): opposition to current; burns potential as heat. **kΩ** = 1,000 Ω. Water twin: pipe friction/head.
- **Impedance** (p.256): AC "resistance" = resistance + inductance + capacitance; measured in ohms; can be a complex number.
- **Power / watt (W) / P** (p.265): the *rate* of doing electrical work. **kW** = 1,000 W.
- **Energy / kilowatt-hour (kWh)** (p.266): power × time — the unit the utility bills.
- **Horsepower (hp)** (p.266): U.S. motor rating; **1 hp = 746 W = 550 ft-lb/s**.
- **Real power vs apparent power (V×A) / power factor** (p.279): true AC watts ≤ volts×amps because current and voltage can be out of phase (inductive loads).

## Current types & supply
- **Direct current (DC)** (p.255): steady one-direction flow (batteries, solar cells, thermocouples).
- **Alternating current (AC)** (p.255): direction-reversing flow; a **sine** waveform; **frequency** in **hertz (Hz)**; U.S. = 60 Hz.
- **Rectifier / inverter** (p.255): AC→DC / DC→AC converters.
- **Inductance / capacitance** (p.255): AC-only effects from changing magnetic/electric fields.
- **Single-phase AC (1Ø)** (p.260): residential supply; two hots + ground; power pulsates to zero twice per cycle.
- **Three-phase AC (3Ø)** (p.260): industrial supply; three hots + ground; combined power is constant.
- **Source voltage vs potential reading** (p.260): true voltage measured energized *and under load*, vs. a no-load "potential" reading.
- **±10% voltage window** (p.260): allowed variation; a 120 VAC circuit must stay 108–132 V.
- **240 VAC (two-hot)** (p.262): 240 V appears across two 120 V hots (+ ground).

## Conductors, wires & insulation
- **Conductor** (p.256): low-resistance material (copper, silver, gold, aluminum) — and the human body.
- **Insulator** (p.258): high-resistance material (rubber, glass, plastic, ceramic, mica) that contains current.
- **American Wire Gauge (AWG)** (p.256): wire-size scale; **lower number = thicker wire = more current, less resistance** (No.10 > No.14).
- **Cable** (p.256): several small wires twisted together.
- **Wire color code** (p.258): **hot** = black/red/bright; **neutral** = white/gray (or 3 white stripes); **ground** = green; **bond** = bare #8 copper.
- **Conduit / raceway** (p.258): protective tubing for wiring (rigid metal, rigid nonmetallic/plastic, IMC).
- **360° bend rule (NEC 352.24(B))** (p.300): max total conduit bends between pull points → add pull/junction boxes.
- **Four resistance factors** (p.257): material, surface area/diameter, length, temperature.

## The circuit
- **Electric circuit** (p.259): a complete closed loop for continuous current.
- **Source / load / conductive pathway** (p.259): the three required parts (produces / uses / carries).
- **Resistive load** (p.261): converts current to heat/light (lights, heaters).
- **Inductive / capacitive load** (p.261): stores energy in magnetic/electric fields (motors, transformers, relays, capacitors, solenoids).
- **Continuity** (p.259, p.262): an unbroken path current can pass through.
- **Series circuit** (p.262): single path; one break stops all.
- **Parallel circuit / branch** (p.262): multiple paths; current divides (most through least resistance); each branch sees full voltage.
- **Combination (series-parallel) circuit** (p.262): a series section + a parallel section.
- **Open circuit** (p.263): broken/disconnected path; no current.
- **Short circuit** (p.263): near-zero-resistance path bypassing the load; excessive current + heat.
- **Grounded circuit / improper ground condition** (p.263, p.264): a fault energizing equipment metal.
- **Path of least resistance** (p.263): where most current flows.

## Laws & formulas
- **Ohm's Law (E = IR)** (p.264): volts = amps × ohms (resistive loads). Forms: E=IR, I=E÷R, R=E÷I.
- **Power Equation (P = IE)** (p.265): watts = amps × volts. Forms: P=IE, I=P÷E, E=P÷I.
- **The electrical wheel (12 forms)** (p.267): combine Ohm's Law + Power Equation to get any of E/I/R/P from any two. Key derived forms: **P=I²R**, **P=E²÷R**.

## Components
- **Panelboard (panel)** (p.268): main service panel, equipment sub-panel, controller panel, or remote control.
- **Main service panel / grounding electrode** (p.269): utility entry panel; earth-ground rod (or city water pipe).
- **Equipment sub-panel** (p.269): pool/spa breaker panel fed from the main.
- **Overloading** (p.269): too much current for the conductor → overheating.
- **Circuit breaker** (p.269): resettable overcurrent switch (magnetic/thermal).
- **Fuse** (p.269, p.270): one-time overcurrent element (melts; replace after blowing).
- **GFCI (ground-fault circuit interrupter)** (p.270): trips on a ~4–6 mA hot/neutral imbalance (leakage to ground); protects people.
- **Ground wire / equipment grounding conductor (EGC)** (p.270, p.291): green wire to equipment metal; low-impedance path for fault current; insulated copper ≥#12.
- **Bonding / bond wire** (p.270, p.288): tying all metal to one common voltage (equal potential).
- **Polarity / polarity tester** (p.271): correct hot/neutral/ground slot assignment; plug-in checker.
- **Transformer / primary / secondary winding** (p.271): two-coil voltage converter via electromagnetic induction (needs AC/pulsating DC).
- **Shielded (isolated) transformer** (p.271, p.282): grounded metal barrier between windings (required for underwater lights).
- **Switch / pole / throw** (p.272): opens/closes a circuit; poles = inputs, throws = outputs per input (SPST, DPST, 3-way).
- **Relay** (p.272): a switch thrown by a separate (isolated) control circuit — low-power controls high-power.
- **Capacitor / dielectric** (p.273): stores charge on plates; a start capacitor gives a single-speed pump motor starting torque.
- **Thermocouple (Type J / Type K)** (p.273): two dissimilar metals generating a millivolt DC signal from heat; not interchangeable.

## Testing & meters
- **Test meter / multimeter** (p.274): instrument(s) measuring volts/amps/ohms/watts; analog (needle) or digital (DMM).
- **Voltmeter** (p.275): measures voltage; connect in **parallel, power ON**; 0 V across a good part, line voltage across an open.
- **Ammeter / amp clamp** (p.276): measures current; clamp **one** wire (AC only); double-wrap & ÷2 for tiny readings (p.277).
- **Milliamp leakage test** (p.277): meter **in series** with the ground wire; good = 0 or <4–6 mA.
- **Ohmmeter / continuity tester** (p.277, p.278): measures resistance; connect **parallel, power OFF**, disconnect one side; ∞ = open, finite = continuity.
- **Wattmeter** (p.279): measures power; connect **in series, power ON**.
- **Infinity (∞) reading** (p.278): open/broken path (no continuity).
- **Meter-testing review (Fig 6-21)** (p.279): voltmeter parallel/ON; ohmmeter parallel/OFF; ammeter clamp/ON; milliamp & wattmeter series/ON.

## Safety
- **Electrical shock / fire hazard** (p.250): current through a person / conductor overheating.
- **Milliamp (mA) / let-go threshold** (p.251): shock scale; muscles lock at 9 mA (men)/6 (women)/5 (children); 18–60 mA injures/kills.
- **Body resistance** (p.251): low, mostly skin-surface; drops sharply when wet.
- **Lockout/Tagout (LOTO)** (p.252): OSHA 29 CFR 1910.147 — padlock + tag a disconnect so it can't be re-energized.
- **Arc / arcing** (p.252): current jumping an air gap (heat, sparks, soot).
- **Portable GFCI / GFCI cord set** (p.252): plug-in ground-fault protection for temporary power.

## Code (NEC / NFPA 70, Article 680)
- **NEC / NFPA 70** (p.281): the National Electrical Code (model standard, 3-yr cycle); adopted (sometimes amended) locally.
- **Article 680** (p.281): the NEC section for pools/spas/fountains.
- **Authority Having Jurisdiction (AHJ)** (p.281): the local body enforcing the adopted edition.
- **Voltage gradient in water** (p.281, p.288): differing potentials across water that can shock a non-contacting swimmer.
- **Listed (for pool/spa use)** (p.282): evaluated/certified (e.g., by UL) for the purpose.
- **Class A GFCI** (p.282): 4–6 mA trip; ≤150 V to ground, ≤60 A; pool-suitable.
- **SPGFCI** (p.282): special-purpose GFCI; >150 V (≤480 V), ≤20 mA trip.
- **Class B GFCI** (p.282): >20 mA trip; underwater lighting fixtures only.
- **Receptacle placement (680.22)** (p.283): general ≥6 ft; pump ≥6 ft (locking/grounding/GFCI); required 125 V outlet 6–20 ft, ≤6.5 ft high; all within 20 ft GFCI.
- **Cord-and-plug connection (680.8)** (p.284): ≤20 A serviceable gear; cord ≤3 ft, #12 copper EGC, grounding plug (non-storable).
- **Overhead conductor clearance (680.9 / Fig 6-27)** (p.284, p.286): vertical distances scale with voltage (22.5/25/27 ft; 14.5/17/18 ft).
- **NESC / ANSI C2** (p.284): the utility code (distinct from the NEC).
- **Electric water heater sizing (680.10)** (p.285, p.295): elements ≤48 A, protected ≤60 A, conductors/OCPD ≥125% nameplate.
- **Underground 5-ft standoff (680.11)** (p.285): no underground wiring under pool or within 5 ft horizontally.
- **Equipment room/pit drainage (680.12)** (p.285): no equipment where water can accumulate.
- **Maintenance disconnecting means (680.13)** (p.286): readily accessible, in sight, ≥5 ft; disconnects all ungrounded conductors.
- **Wet-/dry-/no-niche fixture; forming shell (niche)** (p.286, p.296): underwater light types; >15 V needs GFCI; niche = the housing.
- **Junction box requirements (680.24)** (p.287): listed, threaded hubs, corrosion-resistant, continuity; ≥4 in above deck / ≥8 in above water / ≥4 ft from wall.
- **Equipotential bonding / bonding grid (680.26)** (p.288): low-resistance metallic path tying all conductive parts (incl. water & deck, >4 in, penetrating >1 in) to equal voltage.
- **Grounding ≠ bonding** (p.288): grounded = feet on earth (fault path); bonded = holding hands (equal potential).
- **Stray current** (p.289): unwanted current (utility/wiring faults) that can energize the pool; electrocution hazard.
- **Exothermic weld (cadweld) / listed clamp** (p.289): permanent/approved bonding connections to rebar.
- **Coated-rebar hazard** (p.289): epoxy/plastic-coated rebar is non-conductive — cannot bond; needs a copper grid.
- **Bonding recipes (#3 bar / #8 bare copper; depths/setbacks)** (p.289): per pool/deck type.
- **Underwater audio (680.27)** (p.290): identified for the purpose; bonded metal forming shell + captive screen.
- **Equipment grounding conductor (680.7)** (p.291): insulated copper ≥#12; low-impedance path; earth ≠ conductor.
- **Electrically operated pool cover (680.27(B))** (p.291): ≥5 ft, totally enclosed if below grade, GFCI.
- **Deck heating (680.27(C))** (p.292): unit/permanently-connected radiant heaters only, 5–20 ft; no embedded deck cables.
- **Double-insulated pump (680.21(B))** (p.292): two insulation layers; still needs a #8 bond for future substitution.
- **Storable pool** (p.292): small/non-permanent pool; safety by GFCI + distance (no bonding grid).
- **Integral GFCI (in plug/cord)** (p.292): GFCI built into a storable pump's plug or ≤1 ft away.
- **Storable-pool lighting assembly (680.33)** (p.293): cord/plug, no exposed metal, ≤15 V lamp, polymeric, listed; open-neutral protection option.
- **Spa/hot tub 680.43** (p.294): outdoor = pool rules (+ exceptions); indoor = + Art. 300–398; overhead fixtures ≥7.5 ft (or ≥12 ft) + GFCI.
- **5-ft reach zone (spa)** (p.295): conductive parts within 5 ft must be bonded/grounded (small-surface exception).
- **Spa outlet protection (680.44)** (p.296): GFCI unless a listed/marked integral-GFCI unit.
- **Pump-motor GFCI (680.21(C))** (p.299): 120–240 V 1Ø pump outlets/direct connections need GFCI.
- **ANSI/PHTA/ICC-5 (and -4, -7)** (p.250, p.305): residential inground (and above/onground, suction-entrapment) standards.

## Lighting, installation & automation
- **Dry-niche / wet-niche / nicheless light** (p.296, p.297): light behind a sealed porthole / sealed water-cooled fixture in a niche / submersible needing only a 4-in hub.
- **Thermal cutoff sensor / 12 o'clock orientation** (p.297): overheat protection at the fixture's top (niche screw at 12:00).
- **Junction box (J-box) height** (p.297): ≥8 in above mean water; 4/8 in above deck (higher wins); never buried.
- **12 V voltage-drop compensation** (p.298): transformer output >12 V (or larger wire) so 12 V reaches the fixture.
- **Fiber-optic lighting** (p.298): legacy remote-illuminator color lighting; disconnect ≥5 ft.
- **LED (light-emitting diode) lighting** (p.298): semiconductor light; digital color; some need no supplemental bonding.
- **Service assessment / obsolete panels** (p.299): lifting the panel cover; Stab-Lok/Zinsco/Bulldog often need replacement.
- **Wire counts / conduit sizing / low-high voltage separation** (p.300): pump = 3, AC light = 3, controller-subpanel = 4; 1"/1.25"+ conduit; low & high voltage in separate conduits.
- **Pump timer ("Time Clock")** (p.301): scheduled filter-pump on/off; being absorbed into variable-speed pumps.
- **Powerline-carrier control / X10 (1975) / UPB (1999)** (p.301): commands over house power wiring.
- **Air button / air switch** (p.301, p.302): pneumatic poolside control (air down a tube to a diaphragm relay); 2-/4-function; ≤150 ft.
- **"Spa ready" mode** (p.302): pump + diverter valves + heater sequence for spa use.
- **Cloud/Wi-Fi controller** (p.302): internet-connected automation via phone/computer.
- **Sanitizer interlock (ICC-5)** (p.302): flow-dependent feeders locked to run only with the circulation pump on.

---
*Companion files: [[INDEX]] (page map), [[ERRATA]] (book errors found), and the Ch.5 [[SYSTEM_MODEL]] / [[PHYSICAL_PLUMBING_MODEL]] the electrical layer wraps around.*
