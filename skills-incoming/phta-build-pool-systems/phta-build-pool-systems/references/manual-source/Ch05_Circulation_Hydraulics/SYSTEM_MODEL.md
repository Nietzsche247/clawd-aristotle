<!-- source: derived from PHTA Builder's Manual 5th Ed © 2025, Ch.5 | INTERNAL USE -->
<!-- role: THE DEEPER SYSTEM — the coupled mental model an expert holds that the book assumes but never states. -->
<!-- Every per-page teach-first file must be written AGAINST this model so no page is taught as an island. -->

# Ch05 — SYSTEM MODEL: Pool Circulation & Hydraulics as ONE Coupled System

> **Why this file exists:** The book teaches hydraulics as ~54 pages of separate facts, formulas, and figures. But an expert doesn't hold 54 facts — they hold **one causal machine** in which every quantity is a link in a single chain. A learner who memorizes the pages but misses the machine will compute correct numbers in the wrong places and never *reason* about a system. This file is that machine, written down explicitly so it can be injected as context into every page's teaching and can never be "lost in translation" by page-by-page factoring.

---

## 1. The whole system in one breath
A pool is a **closed loop**. Dirty water must pass through the filter **often enough** to stay clean → that sets a **required flow rate**. Pushing that flow through real pipe, fittings, and equipment creates **resistance (head)**. A **pump** must produce *exactly* that head at that flow — the single point where the pump can supply what the system demands (the **operating point**). How hard the pump works (**energy**) climbs steeply with how fast it spins. **Design is choosing pipe sizes and a pump so the operating point lands on the flow your turnover needs, at a velocity that won't wreck the plumbing, for the least energy.** Every page in this chapter is one link in that chain.

## 2. The causal spine (what *drives* what — memorize this arrow chain)
```
pool VOLUME + required TURNOVER time
        │  (volume ÷ turnover minutes)
        ▼
   required FLOW RATE  (GPM) ───────────────┐
        │  (flow ÷ pipe cross-section)      │
        ▼                                   │
     VELOCITY (fps)  ── check selected baseline, code, and manufacturer limits
        │   → this constraint SIZES the pipe│  (too fast = noise, erosion, runaway friction;
        ▼                                   │   too slow may mean unnecessary pipe cost)
  FRICTION / HEAD LOSS  (grows steeply; Hazen-Williams uses Q^1.852) ◄┘
   • straight pipe → Hazen-Williams tables
   • fittings/valves → "equivalent length" of pipe
   • filters/heaters → fixed feet-of-head each
        │  (sum all resistance at the design flow)
        ▼
      TDH  (Total Dynamic Head, ft)  ── what the pump must overcome
        │
        ▼
  PUMP CURVE  ∩  SYSTEM CURVE  →  OPERATING POINT  (the ONE real GPM & head)
        │
        ▼
  PUMP SPEED (RPM) → flow, head, power via the AFFINITY LAWS
        (F∝N,  H∝N²,  Power∝N³)  → variable speed saves energy
```
Read it as: **turnover demands flow; flow (through resistance) demands head; the pump must meet that head at that flow; speed sets the energy cost.**

## 3. The four invariants — the physics *underneath* the book's numbers
These are never stated in the manual, but they're *why* the formulas look the way they do. Teach these and the magic numbers stop being magic.

1. **Head and pressure are the same thing in different clothes.** Both measure energy per unit weight of water. That's why psi, feet-of-water, and in.Hg all interconvert (1 psi = 2.31 ft) and why every resistance in the loop can be *added up in feet*. "Feet of head" is the universal currency.
2. **Pump-add = system-dissipate, always, at the operating point.** The pressure the pump creates is met by an equal resistance from the system. The loop self-balances to the one flow where "push" = "pushback." That's what the curve intersection *means* physically.
3. **Resistance grows nonlinearly with flow.** Velocity head scales with velocity squared, many system curves are usefully approximated as `H = C·F²`, and pump head follows the speed-squared affinity relation. Hazen-Williams pipe friction is closer to `Q^1.852`, so “flow squared” is a design approximation, not an exact universal exponent.
4. **Energy = power × time.** Under ideal affinity-law conditions, power scales with speed cubed; halving speed gives about one-eighth power and approximately doubles turnover runtime, suggesting about one-quarter energy per turnover. Real savings differ when static head, minimum flow, motor/pump efficiency, controls, equipment losses, or operating schedules matter. Verify the actual system and selected equipment.

## 4. What trades against what (there is no free lunch — the design tensions)
- **Pipe size ↔ energy:** bigger pipe → lower velocity → far less friction → lower TDH → smaller pump + less energy — but more material/space cost.
- **Turnover speed ↔ energy:** higher design flow raises velocity, friction, and energy demand steeply; water-quality requirements are not reduced to turnover alone.
- **Flow ↔ filtration quality:** more flow moves more water, but pushing a filter toward its selected design-rate limit can reduce performance. The book's high-rate-sand example is a baseline; current manufacturer and governing requirements control.
- **Velocity is a key governor:** selected code/design/manufacturer limits help size pipe, cap flow, and bound noise/erosion. Do not treat a single book range as universal.

## 5. The units web (so no constant is ever a guess)
- **0.4085** — converts GPM to ft/s inside a pipe (gpm → ft³/s ÷ pipe area in in²). Appears in `fps = 0.4085·gpm/d²`.
- **2.31 ft/psi** — from water's weight: 62.4 lb/ft³ → 0.433 psi per foot → 1 psi lifts water 2.31 ft.
- **1.13 ft/inHg, 0.491 psi/inHg** — mercury is ~13.6× denser than water, so an inch of it is a lot of pressure.
- **15 gpm/ft²** — a book baseline for high-rate sand-filter design flow; verify current governing and manufacturer limits for the selected filter.
- **3450 RPM** — the normal full speed of a single-speed centrifugal pool motor (the "N₁" in most affinity problems).
- **C ≈ .0167 (≤17k gal) / .0082 (>17k gal)** — ANSI/PHTA/ICC-15 energy-efficiency ceilings for the system-curve coefficient in `H = C·F²`.

## 6. Where each page hangs on the spine (page → its link in the chain)
- **Turnover / circulation requirements** (p195–196): sets *required flow*. Top of the chain.
- **Skimmers, inlets, returns, valves** (p197–220): the physical loop the water travels; each is a resistance element and a flow-distribution job.
- **Filters — sand / cartridge / DE** (p221–223): the *reason* for turnover; each has a max design flow rate that trades capacity vs polish.
- **Hydraulics core — flow/velocity/pressure** (p225): defines the currency (flow, velocity, head).
- **Pressure conversions + static/dynamic + TDH + pump curve** (p226): builds "feet of head" as universal currency; introduces the pump as a curve, not a number.
- **Pump curve vs system curve + operating point** (p227): the intersection = the heart of the whole model.
- **Measuring TDH with gauges + C coefficient** (p229): the empirical route — measure the loop instead of computing it.
- **System-curve simplification (equivalent length, Hazen-Williams) + Variable Speed + Affinity Laws** (p230): how you actually *compute* system resistance, and how speed sets energy.
- **Friction loss / elevation gain + Hazen-Williams tables** (p234, p235–247): the numeric backbone of "flow → head."

## 7. System-level danger zones (misconceptions that survive page-perfect memorization)
- ❌ **Flow = velocity.** No — same flow is fast in a skinny pipe, slow in a fat one. Confusing them breaks pipe sizing.
- ❌ **"The pump moves X GPM."** A pump has a *curve*, not a flow. Its actual GPM is set by the system it's on (the operating point).
- ❌ **Fitting a system curve to two pump-curve points.** The pump-curve points (e.g. 40 gpm@80 ft, 100 gpm@40 ft) describe the *pump*; a system curve starts at the origin and rises as F². Different animals.
- ❌ **Linear intuition.** "Double the flow, double the resistance / double the speed, double the energy." Resistance and power are nonlinear; use the applicable equation and actual system rather than a linear shortcut.
- ❌ **Treating turnover, filtration, and hydraulics as separate topics.** They're one loop: turnover sets flow, filtration is why, hydraulics is how the flow costs head and energy.

---
```json
{
  "artifact": "SYSTEM_MODEL", "chapter": 5, "book": "PHTA Builder's Manual 5th Ed",
  "purpose": "explicit coupled mental model injected into every page's teach-first layer so meaning is not lost to page-by-page factoring",
  "causal_spine": ["volume+governing criteria→required flow","flow÷area→velocity (sizes pipe)","flow→nonlinear friction/head loss (Hazen-Williams Q^1.852; Q² system approximation)","sum resistance→TDH","pump curve ∩ system curve→operating point","RPM→flow/head/power via affinity laws"],
  "invariants": [
    "head and pressure are the same quantity (energy/weight); everything adds in feet",
    "pump-add = system-dissipate at the operating point",
    "resistance grows nonlinearly with flow; equation and exponent depend on the modeled loss",
    "ideal affinity laws give power∝speed³, but actual energy depends on static head, efficiency, controls, and schedule"
  ],
  "design_tradeoffs": ["pipe size↔energy","turnover speed↔energy","flow↔filtration quality","velocity is the governing constraint"],
  "danger_zones": ["flow≠velocity","pump has a curve not a flow","don't fit system curve to pump-curve points","nonlinear approximations are not universal exponents","the loop is one system not three topics"]
}
```
