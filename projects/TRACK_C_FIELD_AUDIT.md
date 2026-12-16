# Track C — Field/Copy Audit (Phase 2)
**Date:** 2026-03-14  
**Auditor:** Plato  
**Governing Law:** ASM-C01 (field meaning & dependency clarity)  
**Input:** TRACK_C_EXTRACTION.md (confirmed by Aaron)  
**Scope:** All user-facing fields across OmniCalculator  
**Constraints:** Preserve-first. No field removal. No calc changes. No Track D bleed. Audit only.

---

## REGISTERED DEFECTS

---

### DEF-C01 — Main Drain Run (ft): No measurement guidance
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances > Main Drain Run (ft)
- **CURRENT LABEL:** `Main Drain Run (ft)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional (UNMARKED — no visual indicator)
- **PROBLEM:** No indication of origin or destination. "Run" could mean trench length, pipe length, or straight-line distance. A designer doesn't know whether to measure from the main drain fitting to the equipment pad, to the manifold, through the trench, or as-the-crow-flies. No explanation of downstream impact (friction loss → TDH → pump load).
- **RECOMMENDATION:**
  - Label: `Main Drain Run (ft)`
  - Tooltip: `Pipe distance from main drain to equipment pad. Measure along the trench path, not straight-line. Longer runs increase friction loss.`
  - Badge: `Affects TDH`
- **SEVERITY:** P0

---

### DEF-C02 — Skimmer Run (ft): No measurement guidance
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances > Skimmer Run (ft)
- **CURRENT LABEL:** `Skimmer Run (ft)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional (UNMARKED)
- **PROBLEM:** Same ambiguity as DEF-C01. No origin/destination, no measurement method, no explanation of impact.
- **RECOMMENDATION:**
  - Label: `Skimmer Run (ft)`
  - Tooltip: `Pipe distance from skimmer to equipment pad. Measure along the trench path. Longer runs increase friction loss.`
  - Badge: `Affects TDH`
- **SEVERITY:** P0

---

### DEF-C03 — Return Loop (ft): Formula hint instead of measurement instruction
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances > Return Loop (ft)
- **CURRENT LABEL:** `Return Loop (ft)`
- **CURRENT DESCRIPTION:** `Perimeter + equipment distance`
- **REQUIRED/OPTIONAL:** Optional (UNMARKED)
- **PROBLEM:** Tooltip gives a formula ("Perimeter + equipment distance") instead of telling the designer what to measure. A designer asks: "Do I measure the actual pipe run? Or add those two numbers? What if my return lines don't follow the perimeter?"
- **RECOMMENDATION:**
  - Label: `Return Loop (ft)`
  - Tooltip: `Total pipe length of the return line from equipment pad, around the pool, and back. Typically ≈ pool perimeter + equipment pad distance. Longer loops increase friction loss.`
  - Badge: `Affects TDH`
- **SEVERITY:** P0

---

### DEF-C04 — Equipment Distance (ft): Ambiguous origin/destination
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances > Equipment Distance (ft)
- **CURRENT LABEL:** `Equipment Distance (ft)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional (UNMARKED)
- **PROBLEM:** Distance from what to what? Pool wall to pad? Nearest plumbing penetration to pad? Center of pool to pad? A designer standing on a job site with a tape measure doesn't know what two points to measure between.
- **RECOMMENDATION:**
  - Label: `Equipment Pad Distance (ft)`
  - Tooltip: `Distance from the nearest pool wall to the equipment pad. Used as the base distance for pipe run estimates when specific runs aren't entered.`
- **SEVERITY:** P0

---

### DEF-C05 — Infloor Gearbox Run (ft): Incomplete origin reference
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances > Infloor Gearbox Run (ft)
- **CURRENT LABEL:** `Infloor Gearbox Run (ft)`
- **CURRENT DESCRIPTION:** `PVC to infloor gear box`
- **REQUIRED/OPTIONAL:** Visible only if In-Floor System checked
- **PROBLEM:** Tooltip says "PVC to infloor gear box" but doesn't specify the origin point. From the equipment pad? From the valve manifold? "PVC" isn't a location.
- **RECOMMENDATION:**
  - Label: `Infloor Gearbox Run (ft)`
  - Tooltip: `Pipe distance from equipment pad to the in-floor cleaning system gearbox.`
- **SEVERITY:** HIGH

---

### DEF-C06 — Water Feature Run (ft): Incomplete origin reference
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances > Water Feature Run (ft)
- **CURRENT LABEL:** `Water Feature Run (ft)`
- **CURRENT DESCRIPTION:** `PVC to scupper/sheer/bubbler`
- **REQUIRED/OPTIONAL:** Visible only if Water Feature checked
- **PROBLEM:** Same as DEF-C05. "PVC to scupper/sheer/bubbler" doesn't specify origin. From equipment pad? From a dedicated pump?
- **RECOMMENDATION:**
  - Label: `Water Feature Run (ft)`
  - Tooltip: `Pipe distance from equipment pad to the water feature (scupper, sheer descent, or bubbler).`
- **SEVERITY:** HIGH

---

### DEF-C07 — Spa Main Drain Run (ft): No tooltip at all
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances > Spa Main Drain Run (ft)
- **CURRENT LABEL:** `Spa Main Drain Run (ft)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Visible only if Has Spa checked
- **PROBLEM:** Zero guidance. Not even the partial tooltips that other pipe runs have. Same origin/destination ambiguity.
- **RECOMMENDATION:**
  - Label: `Spa Main Drain Run (ft)`
  - Tooltip: `Pipe distance from spa main drain to equipment pad. Measure along the trench path.`
- **SEVERITY:** HIGH

---

### DEF-C08 — Pool Perimeter (ft): No purpose explanation
- **FIELD:** Hydraulics → Your Omni Build → Pool Stats > Pool Perimeter (ft)
- **CURRENT LABEL:** `Pool Perimeter (ft)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional (UNMARKED)
- **PROBLEM:** A designer doesn't know why a hydraulics calculator needs pool perimeter. It's not obvious that perimeter drives return loop length estimation. Also ambiguous what to measure — coping edge? tile line? bond beam? waterline?
- **RECOMMENDATION:**
  - Label: `Pool Perimeter (ft)`
  - Tooltip: `Measure at the waterline. Used to estimate return line loop length if you don't enter a specific Return Loop distance.`
- **SEVERITY:** HIGH

---

### DEF-C09 — Property Square Footage: Unexplained in context
- **FIELD:** Electrical → Main Service & Property Details > Property Square Footage
- **CURRENT LABEL:** *(not a direct field label — referred to as "House Size" or "Property Square Footage")*
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Required for baseline demand calc
- **PROBLEM:** A pool electrical calculator asking for house size with zero explanation. A designer has no idea why this matters. The connection — estimating existing home electrical load to determine if the panel can absorb pool equipment — is never stated. Missing value triggers `"House size missing — enter square footage to produce baseline estimate"` which says WHAT to do but not WHY.
- **RECOMMENDATION:**
  - Label: `Home Square Footage`
  - Tooltip: `Used to estimate existing home electrical load. This determines whether the current panel has enough capacity for pool equipment without a service upgrade.`
  - Missing message: `"Enter home square footage — needed to estimate existing electrical load and check panel capacity for pool equipment."`
- **SEVERITY:** P0

---

### DEF-C10 — Site Conditions badge "Optional" understates impact
- **FIELD:** Heat Cost → Site Conditions (section-level)
- **CURRENT LABEL:** Section badge: `Optional`
- **CURRENT DESCRIPTION:** NONE at section level
- **REQUIRED/OPTIONAL:** Explicitly marked Optional
- **PROBLEM:** "Optional" implies "doesn't matter much." Solar Blanket can reduce heat loss by 50-70%. Wind Exposure can shift it 30%+. These are among the highest-impact inputs in the calculator, but the badge tells designers to skip them.
- **RECOMMENDATION:**
  - Badge: `Optional — but high impact` or `Refines estimate`
  - Section description: `These optional settings significantly affect heating cost estimates. A solar blanket can reduce heat loss by up to 70%.`
- **SEVERITY:** P0

---

### DEF-C11 — Solar Blanket: No impact magnitude
- **FIELD:** Heat Cost → Site Conditions > Solar Blanket
- **CURRENT LABEL:** `Solar Blanket`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional
- **PROBLEM:** No indication that this single dropdown is one of the most impactful inputs in the calculator. A designer skipping it gets a dramatically different (worse) result without knowing.
- **RECOMMENDATION:**
  - Label: `Solar Blanket`
  - Tooltip: `A solar blanket/cover dramatically reduces overnight heat loss — up to 70% reduction. Select usage pattern for more accurate cost estimates.`
- **SEVERITY:** HIGH

---

### DEF-C12 — Wind Exposure: No impact magnitude
- **FIELD:** Heat Cost → Site Conditions > Wind Exposure
- **CURRENT LABEL:** `Wind Exposure`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional
- **PROBLEM:** No indication of impact magnitude. "Exposed" vs "sheltered" can mean 30%+ difference in evaporative heat loss. No guidance on how to assess site exposure.
- **RECOMMENDATION:**
  - Label: `Wind Exposure`
  - Tooltip: `Wind increases evaporative heat loss significantly. Sheltered = walled yard or dense landscaping. Exposed = open lot or hilltop. Can affect heating cost by 30% or more.`
- **SEVERITY:** HIGH

---

### DEF-C13 — Calculation Mode: Engineer label on designer tool
- **FIELD:** Hydraulics → Omni Equipment > Calculation Mode
- **CURRENT LABEL:** `Calculation Mode`
- **CURRENT DESCRIPTION:** Description of selected mode appears below (e.g., `"Standard daily operation ~60 GPM"`)
- **REQUIRED/OPTIONAL:** Required (has default)
- **PROBLEM:** "Calculation Mode" sounds like it controls the math engine. Actually it selects the pump operating scenario (circulation, cleaning, spillover, jets). The mode descriptions help but the label itself misdirects.
- **RECOMMENDATION:**
  - Label: `Operating Mode` or `Pump Duty`
  - Keep existing mode descriptions below the dropdown
- **SEVERITY:** HIGH

---

### DEF-C14 — Main Breaker Size: Label assumes retrofit
- **FIELD:** Electrical → Main Service > Main Breaker Size (from panel label)
- **CURRENT LABEL:** `Main Breaker Size (from panel label)`
- **CURRENT DESCRIPTION:** NONE (label is self-describing)
- **REQUIRED/OPTIONAL:** Required (defaults to 200A)
- **PROBLEM:** "from panel label" assumes the designer is looking at an existing panel. For new construction, there's no panel yet — it's the planned service size. Also, no explanation of WHY this matters (panel capacity vs pool load).
- **RECOMMENDATION:**
  - Label: `Main Breaker Size`
  - Tooltip: `The main breaker rating of the home's electrical panel (or planned service size for new construction). Determines whether the panel has capacity for pool equipment.`
- **SEVERITY:** HIGH

---

### DEF-C15 — Distance from Meter: Ambiguous meter type
- **FIELD:** Gas Line → Gas Line Sizing > Distance from Meter
- **CURRENT LABEL:** `Distance from Meter`
- **CURRENT DESCRIPTION:** Unit label: `ft`
- **REQUIRED/OPTIONAL:** Required
- **PROBLEM:** "Meter" could mean gas meter or electric meter. In context it's gas, but the field doesn't specify. On new builds, there may not be a meter yet.
- **RECOMMENDATION:**
  - Label: `Distance from Gas Meter (ft)`
  - Tooltip: `Pipe distance from the gas meter (or planned meter location) to the pool heater. Longer distances may require larger pipe sizes.`
- **SEVERITY:** HIGH

---

### DEF-C16 — Equipment textarea label: Sentence as label
- **FIELD:** Hydraulics Equipment Panel → Equipment Input > Auto-filled from Intake or paste/type equipment list:
- **CURRENT LABEL:** `Auto-filled from Intake or paste/type equipment list:`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional
- **PROBLEM:** Full sentence acting as a field label. Unclear what format to use, what "Intake" means, or whether to paste a spec sheet or type model numbers. The placeholder example helps but the label itself confuses.
- **RECOMMENDATION:**
  - Label: `Equipment List`
  - Tooltip: `Paste or type your equipment, one per line. Format: "Type: Model" (e.g., "Pump: IntelliFlo 3HP"). Auto-filled when intake data is available.`
- **SEVERITY:** MEDIUM

---

### DEF-C17 — Equipment A / Equipment B: Generic labels
- **FIELD:** Heat Cost → Equipment Comparison > Equipment A / Equipment B
- **CURRENT LABEL:** `Equipment A` / `Equipment B`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Required (UNMARKED — only disabled Calculate button indicates)
- **PROBLEM:** Labels don't convey comparison purpose. A designer doesn't know what they're comparing or why. "Equipment A vs B" is meaningless without context.
- **RECOMMENDATION:**
  - Labels: `Heater Option 1` / `Heater Option 2` (or `Proposed Heater` / `Alternative Heater`)
  - Section header: `Compare Heating Costs` with subtitle: `Select two heaters to compare operating costs side by side`
- **SEVERITY:** MEDIUM

---

### DEF-C18 — Therapy Jet Count: Cryptic tooltip
- **FIELD:** Hydraulics → Your Omni Build → Features > Therapy Jet Count
- **CURRENT LABEL:** `Therapy Jet Count`
- **CURRENT DESCRIPTION:** `~15 GPM per jet in jet mode`
- **REQUIRED/OPTIONAL:** Required if Therapy Jets checked
- **PROBLEM:** Tooltip "~15 GPM per jet in jet mode" is useful for a plumber but cryptic for a designer. What counts as "a jet"? Each nozzle? Each jet body? Each bank/group?
- **RECOMMENDATION:**
  - Label: `Therapy Jet Count`
  - Tooltip: `Number of individual jet nozzles in the spa. Each jet requires ~15 GPM when active, which affects pump sizing.`
- **SEVERITY:** MEDIUM

---

### DEF-C19 — Wall Returns / Floor Returns: No counting guidance
- **FIELD:** Plumbing → Returns > Wall Returns / Floor Returns
- **CURRENT LABEL:** `Wall Returns` / `Floor Returns`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Required (validation: 0-12)
- **PROBLEM:** No guidance on what counts as one return. Does a dual-port fitting count as 1 or 2? What about eyeball vs flush fittings? Validation allows 0-12 but doesn't explain the range.
- **RECOMMENDATION:**
  - Label: `Wall Returns` / `Floor Returns`
  - Tooltip (Wall): `Count of wall return fittings. Each fitting = 1, even if dual-port.`
  - Tooltip (Floor): `Count of floor return fittings (if applicable).`
- **SEVERITY:** MEDIUM

---

### DEF-C20 — Competitor Comparison Mode: Engineer-speak
- **FIELD:** Hydraulics → Competitor > Competitor Comparison Mode
- **CURRENT LABEL:** `Competitor Comparison Mode`
- **CURRENT DESCRIPTION:** Per option: `"Competitor calculates TDH perfectly (generous estimate)"` / `"Tech sets pump to ~3100 RPM — typical install behavior → ~2,350W (what homeowner actually pays)"`
- **REQUIRED/OPTIONAL:** Required (has default)
- **PROBLEM:** A designer picking equipment for a bid doesn't think in TDH or watts. "Physics-based" vs "field reality" are engineer categories. The option descriptions reference specific watts and RPMs that mean nothing to the target user.
- **RECOMMENDATION:**
  - Option 1: `Best-case for competitor` — tooltip: `Assumes the competitor installs perfectly. Generous comparison.`
  - Option 2: `Typical competitor install` — tooltip: `Based on how competitors actually install in the field. More realistic comparison.`
- **SEVERITY:** MEDIUM

---

### DEF-C21 — Competitor Pump Control: No guidance on which to pick
- **FIELD:** Hydraulics → Competitor > Competitor Pump Control
- **CURRENT LABEL:** `Competitor Pump Control`
- **CURRENT DESCRIPTION:** Per option: `"Pump adjusts RPM to deliver target flow (same as Omni method)"` / `"Fixed RPM operation - pump delivers whatever GPM is possible at [value] RPM"`
- **REQUIRED/OPTIONAL:** Required (has default)
- **PROBLEM:** A designer doesn't know whether to pick "Flow-based" or "RPM-based." No guidance on which competitors use which method, or which is more common.
- **RECOMMENDATION:**
  - Option 1: `Flow-based (Pentair IntelliFlow, etc.)` — tooltip: `Modern VS pumps that auto-adjust speed to hit a flow target. Use for newer competitor installs.`
  - Option 2: `RPM-based (traditional)` — tooltip: `Fixed-speed or manually set RPM. Use for older installs or competitors who don't program flow targets.`
- **SEVERITY:** MEDIUM

---

### DEF-C22 — Pipe Run distances: "Optional" hides accuracy impact
- **FIELD:** Hydraulics → Your Omni Build → Pipe Run Distances (all 7 fields)
- **CURRENT LABEL:** Various (see DEF-C01 through DEF-C07)
- **CURRENT DESCRIPTION:** Various (mostly NONE)
- **REQUIRED/OPTIONAL:** All Optional (UNMARKED)
- **PROBLEM:** All pipe runs are marked optional but directly drive TDH calculation accuracy. If a designer skips them, defaults are used — but there's no indication that defaults are being used, what the defaults are, or that results may be less accurate. "Optional" implies "safe to skip."
- **RECOMMENDATION:**
  - Section note: `Pipe runs are optional but improve accuracy. If left blank, estimates are based on Equipment Pad Distance and pool size.`
  - When defaults used, show indicator: `Using estimate` next to calculated TDH
- **SEVERITY:** HIGH (systemic — affects all 7 fields)

---

### DEF-C23 — Calculation Mode: Silent option visibility
- **FIELD:** Hydraulics → Omni Equipment > Calculation Mode (options)
- **CURRENT LABEL:** `Calculation Mode` (options vary)
- **CURRENT DESCRIPTION:** Mode description below dropdown
- **REQUIRED/OPTIONAL:** Required (has default)
- **PROBLEM:** Options (spillway, cleaning, jet_mode) appear/disappear based on feature checkboxes (Has Spa, In-Floor, Therapy Jets) with no indication that unlocking is possible. A designer who doesn't check "Has Spa" will never know spillover mode exists.
- **RECOMMENDATION:**
  - When a mode is unavailable, show it grayed out with tooltip: `Enable "Has Spa" to unlock spillover mode` (etc.)
  - Or add a note below dropdown: `More modes available when spa, in-floor, or therapy jet features are enabled.`
- **SEVERITY:** MEDIUM

---

### DEF-C24 — "From Intake" badge: Unexplained source
- **FIELD:** Pool Dimensions > Pool Volume (badge)
- **CURRENT LABEL:** Badge: `From Intake`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** N/A (informational badge)
- **PROBLEM:** A designer seeing "From Intake" for the first time doesn't know what "Intake" means or whether they can/should override the value. No indication of data source or editability.
- **RECOMMENDATION:**
  - Badge: `Auto-filled` or `From project data`
  - Tooltip on badge: `This value was auto-filled from your project intake data. You can override it by editing the field.`
- **SEVERITY:** MEDIUM

---

### DEF-C25 — Panel Size Mismatch: Hidden confidence threshold
- **FIELD:** Electrical → Main Service > Main Breaker Size (mismatch message)
- **CURRENT LABEL:** N/A (message, not field)
- **CURRENT DESCRIPTION:** `"Service size mismatch detected between entered value ({userValue}A) and panel label ({ocrValue}A); verify."`
- **REQUIRED/OPTIONAL:** N/A
- **PROBLEM:** Mismatch warning only fires if OCR confidence ≥ 60%. Below that threshold, no warning appears — creating false trust. A designer with no warning assumes their entry is correct, even though the OCR simply wasn't confident enough to flag it.
- **RECOMMENDATION:**
  - Below 60% confidence: `"Panel photo was unclear — could not verify breaker size automatically. Please double-check your entry."`
  - This turns a silent gap into an actionable message
- **SEVERITY:** MEDIUM

---

### DEF-C26 — Pipe Size Override labels: Dynamic label without context
- **FIELD:** Hydraulics → Competitor → Pipe Size Overrides > Main Drain / Skimmer
- **CURRENT LABEL:** `Main Drain {Infloor/No Infloor}` / `Skimmer {Infloor/No Infloor}` (changes dynamically)
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional override
- **PROBLEM:** Labels change between "(Infloor)" and "(No Infloor)" based on feature checkbox without telling the designer the label is dynamic or why it changes. The parenthetical appears without context.
- **RECOMMENDATION:**
  - Tooltip: `Pipe size defaults change based on whether in-floor cleaning is selected. Override here if your install differs.`
- **SEVERITY:** LOW

---

### DEF-C27 — Starting Water Temperature: No guidance on when to use each option
- **FIELD:** Heat Cost → Starting Water Temperature > mode toggle
- **CURRENT LABEL:** Options: `Use Month's Overnight Low` / `Enter Measured Temperature`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Required
- **PROBLEM:** Two options with no explanation of when each is appropriate. "Use Month's Overnight Low" is the conservative assumption for initial heatup; "Enter Measured Temperature" is for mid-season re-heats when water is already partially warm.
- **RECOMMENDATION:**
  - Option 1 tooltip: `Conservative estimate — assumes pool cooled to the overnight low. Best for initial spring heatup or overnight recovery calculations.`
  - Option 2 tooltip: `Use when you have an actual water temperature reading. Better for mid-season calculations when the pool is already partially warm.`
- **SEVERITY:** MEDIUM

---

### DEF-C28 — Main Breaker Size: No "why" for the whole field
- **FIELD:** Electrical → Main Service > Main Breaker Size
- **CURRENT LABEL:** `Main Breaker Size (from panel label)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Required
- **PROBLEM:** Tells the designer WHAT to enter but not WHY. The downstream effect — whether the panel can handle pool equipment without a service upgrade — is the entire point, but it's never stated.
- **RECOMMENDATION:** *(Covered by DEF-C14 label fix. Adding tooltip there addresses this.)*
- **SEVERITY:** *(Merged with DEF-C14)*

---

### DEF-C29 — Gas Type: No pipe sizing explanation
- **FIELD:** Gas Line → Gas Line Sizing > Gas Type
- **CURRENT LABEL:** `Gas Type`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Required
- **PROBLEM:** No explanation of why gas type affects pipe sizing. (Propane has different BTU content per cubic foot, requiring different flow rates and therefore different pipe sizes.)
- **RECOMMENDATION:**
  - Label: `Gas Type`
  - Tooltip: `Natural gas and propane have different BTU densities, which affects the required pipe size and flow rate.`
- **SEVERITY:** LOW

---

### DEF-C30 — Utility Rates: No required indicator for Custom mode
- **FIELD:** Heat Cost → Utility Rates > Gas Rate / Electric Rate
- **CURRENT LABEL:** `Gas Rate ($ / therm)` / `Electric Rate ($ / kWh)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Required (UNMARKED)
- **PROBLEM:** When preset is selected, rates auto-populate. When "Custom" is selected, rates become user-editable but have no required indicator. Empty custom rates = undefined behavior.
- **RECOMMENDATION:**
  - When Custom selected: show `*` or `required` marker on rate fields
  - Tooltip: `Enter your utility's current rate. Check your latest bill for accurate pricing.`
- **SEVERITY:** LOW

---

### DEF-C31 — Add Equipment modal: Optional fields create garbage records
- **FIELD:** Hydraulics Equipment Panel → Add Equipment modal > Voltage, Amps, Max GPM, Head Loss
- **CURRENT LABEL:** `Voltage (V)`, `Amps (Run)`, `Max GPM`, `Head Loss (ft)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** All Optional
- **PROBLEM:** Equipment added without Amps or Max GPM data creates records that produce inaccurate calculations downstream. The fields are optional but the consequences of skipping them aren't communicated.
- **RECOMMENDATION:**
  - Warning below optional fields: `Equipment with missing specs will use conservative estimates in calculations. Add Amps and Max GPM for best accuracy.`
- **SEVERITY:** MEDIUM

---

### DEF-C32 — Keywords field: No consequence communication
- **FIELD:** Hydraulics Equipment Panel → Add Equipment modal > Keywords
- **CURRENT LABEL:** `Keywords (comma-separated, for matching)`
- **CURRENT DESCRIPTION:** NONE
- **REQUIRED/OPTIONAL:** Optional
- **PROBLEM:** Without good keywords, the auto-matcher can't find the equipment from intake text. The field label describes format but not purpose or consequence.
- **RECOMMENDATION:**
  - Tooltip: `Used by auto-matching when equipment is entered from spec sheets or intake. Include common abbreviations and shorthand (e.g., "cc150, clean & clear"). Without keywords, this equipment won't be auto-detected.`
- **SEVERITY:** LOW

---

### DEF-C33 — RPM default "(typical: 3100)": Unsourced claim
- **FIELD:** Hydraulics → Competitor > RPM input
- **CURRENT LABEL:** `RPM:`
- **CURRENT DESCRIPTION:** `(typical: 3100)`
- **REQUIRED/OPTIONAL:** Required if RPM-based selected
- **PROBLEM:** "typical: 3100" is a specific claim about competitor installation behavior with no source. Could mislead if actual competitor defaults differ by region or brand. BLOCKED — determining correct typical RPM may require Track D field data analysis.
- **RECOMMENDATION:**
  - Tooltip: `Default RPM used by competitors who don't program specific flow targets. 3100 RPM is a common field observation but may vary by installer.`
  - Mark as: BLOCKED pending Track D validation of the 3100 RPM claim
- **SEVERITY:** LOW (BLOCKED on Track D)

---

### DEF-C34 — Pool Volume (gal): Same label in multiple calculators
- **FIELD:** Heat Cost + Hydraulics > Pool Volume
- **CURRENT LABEL:** `Pool Volume (gal)` / `Pool Volume (gallons)`
- **CURRENT DESCRIPTION:** NONE / NONE
- **REQUIRED/OPTIONAL:** Required / Required
- **PROBLEM:** Identical field appears in both calculators with no indication of whether values flow between them or need separate entry. A designer entering 15,000 gal in Heat Cost doesn't know if Hydraulics picks it up.
- **RECOMMENDATION:**
  - If values DO sync: show `Synced across calculators` badge
  - If values DON'T sync: tooltip on each: `Enter pool volume for this calculator. Other calculators maintain separate entries.`
- **SEVERITY:** LOW

---

## PASS LIST (Fields with no issues found)

| Section | Field | Current Label |
|---------|-------|---------------|
| Heat Cost → Calculation Scenario | Scenario selector | Options: One-Time Heat, Seasonal Plan, Spa Boost |
| Heat Cost → Pool & Spa Dimensions | Body of Water | Options: Pool, Spa, Pool & Spa |
| Heat Cost → Pool & Spa Dimensions | Pool Volume (gallons) | Pool Volume (gallons) |
| Heat Cost → Pool & Spa Dimensions | Average Depth (ft) — Pool | Average Depth (ft) |
| Heat Cost → Pool & Spa Dimensions | Desired Temperature (°F) — Pool | Desired Temperature (°F) |
| Heat Cost → Pool & Spa Dimensions | Spa Volume (gallons) | Spa Volume (gallons) |
| Heat Cost → Pool & Spa Dimensions | Average Depth (ft) — Spa | Average Depth (ft) |
| Heat Cost → Pool & Spa Dimensions | Desired Temperature (°F) — Spa | Desired Temperature (°F) |
| Heat Cost → Location & Weather | Temp Display Mode | Options: Overnight Low, Daily Average |
| Heat Cost → Location & Weather | Month Selection | Calendar grid, Jan–Dec |
| Heat Cost → Seasonal Planning | Swim Season Start | Select: January–December |
| Heat Cost → Seasonal Planning | Swim Season End | Select: January–December |
| Heat Cost → Seasonal Planning | Pool Usage | Options: Maintain Temp, Heat on Demand |
| Heat Cost → Seasonal Planning | Pool Sessions /mo | Number Input |
| Heat Cost → Seasonal Planning | Spa Sessions /mo | Number Input |
| Heat Cost → Utility Rates | Preset | Options: TEP, Trico, Unisource, Custom |
| Heat Cost → Print Report | Customer Name | Customer Name |
| Heat Cost → Print Report | Property Address | Property Address |
| Electrical → Equipment | Main Pump | Select |
| Electrical → Equipment | Booster Pump | Select + Qty |
| Electrical → Equipment | Heater | Select |
| Electrical → Equipment | Salt System | Select |
| Electrical → Equipment | Controller | Select |
| Electrical → Equipment | Light Type | Select + Qty |
| Electrical → Equipment | Cover Motor | Select |
| Electrical → View Controls | View Mode Selector | Designer/Manager/Client/Simple/Advanced/Permit |
| Hydraulics → Your Omni Build | Pool Volume (gal) | Pool Volume (gal) |
| Hydraulics → Features | In-Floor System | Checkbox |
| Hydraulics → Features | Has Spa | Checkbox |
| Hydraulics → Features | Therapy Jets | Checkbox |
| Hydraulics → Features | Water Feature | Checkbox |
| Hydraulics → Features | Spa Volume (gal) | Spa Volume (gal) |
| Hydraulics → Omni Equipment | Variable Speed Pump | Select pump... |
| Hydraulics → Equipment Comparison | All Omni Build equipment selects | Filter, Heater, Skimmer Type, Return Inlets, Main Drain |
| Hydraulics → Equipment Comparison | All Competitor Build equipment selects | Filter, Heater, Skimmer Type, Return Inlets, Main Drain |
| Hydraulics → Competitor | Pipe Size Overrides — Return Loop | Select |
| Hydraulics → Competitor | Pipe Size Overrides — Return Count | Select |
| Hydraulics → Competitor | Pipe Size Overrides — Spa Main Drain | Select |
| House Panel Analyzer | Upload panel photos | File Input + photo guidance |
| Plumbing → Pipe Config | Main Drain Line | Select: 2", 2.5", 3" |
| Plumbing → Pipe Config | Skimmer Line | Select: 1.5", 2" |
| Plumbing → Pipe Config | Return Line | Select: 1.5", 2" |
| Plumbing → Pipe Config | Equipment Pad Distance | Number + "ft from pool" |
| Pool Dimensions | Pool Volume | Number + "gal" |
| Pool Dimensions | Average Depth | Number + "ft" (2-12) |
| Pool Dimensions | Target Temperature | Number + "°F" (70-104) |
| Spa Dimensions | Spa Volume | Number + "gal" + "Typical spa: 300-600 gallons" |
| Spa Dimensions | Spa Depth | Number + "ft" (2-5) |
| Spa Dimensions | Spa Target | Number + "°F" (80-108) |
| Spa Dimensions | Volume warnings (801-2000, >2000) | Tiered validation messages |
| Pool Spa Input Card | Body of water toggle | Pool Only, Spa Only, Pool + Spa |
| Hydraulics Equipment Panel | Matched Equipment — Qty | Number per row |
| Hydraulics Equipment Panel | Matched Equipment — Equipment | Select (grouped by category) |
| Add Equipment Modal | Model Name * | Text Input |
| Add Equipment Modal | Model Number * | Text Input |
| Add Equipment Modal | Category * | Select (12 options) |
| Add Equipment Modal | Manufacturer | Select (6 options, defaults Pentair) |
| Data Health Panel | Auto toggle | Switch |
| Data Health Panel | Verify button | Button |
| Data Health Panel | All health indicators | Display only |
| Data Health Panel | Panel Capacity Gauge | Display only |
| Data Health Panel | Last Artifact | Display only |

---

## SUMMARY

| Category | Defect Count | Severity Distribution |
|----------|-------------|----------------------|
| Confusing fields | 13 | 4× P0, 5× HIGH, 4× MEDIUM |
| Misleading labels/placeholders | 6 | 2× HIGH, 3× MEDIUM, 1× LOW |
| Missing "why this matters" | 9 | 2× P0, 4× HIGH, 2× MEDIUM, 1× LOW |
| Required/optional ambiguity | 4 | 1× HIGH, 2× MEDIUM, 1× LOW |
| Misleading dependency wording | 5 | 1× HIGH, 3× MEDIUM, 1× LOW |
| Valuable-looking-redundant | 9 | 🟢 Info — preserve all |
| **BLOCKED on Track D** | 1 | DEF-C33 (RPM claim) |

**Total registered defects: 34** (DEF-C01 through DEF-C34, minus DEF-C28 merged into DEF-C14)

---

## TOP 5 PRIORITY FIXES

| Rank | Defect(s) | Fix Summary | Impact |
|------|-----------|-------------|--------|
| 1 | DEF-C01 through DEF-C07, DEF-C22 | **Add measurement guidance to all pipe run fields** — "from X to Y, measure along trench" + "Affects TDH" badge + section note about defaults | Eliminates the #1 confusion cluster. 7 fields, one pattern. |
| 2 | DEF-C09 | **Explain Property Square Footage** — tooltip connecting house size to panel capacity analysis | Removes the most jarring "why is this here?" moment in the entire app. |
| 3 | DEF-C10, DEF-C11, DEF-C12 | **Reframe Site Conditions** — change badge from "Optional" to "Optional — high impact" + add magnitude tooltips to Solar Blanket and Wind Exposure | Prevents designers from skipping inputs that shift results by 30-70%. |
| 4 | DEF-C04, DEF-C08 | **Clarify Equipment Distance and Pool Perimeter** — specify origin/destination for Equipment Distance, specify waterline measurement for Perimeter | Two high-confusion fields with simple tooltip fixes. |
| 5 | DEF-C13, DEF-C14 | **Fix Calculation Mode label + Main Breaker label** — rename to "Operating Mode" or "Pump Duty", remove "(from panel label)" assumption | Two label changes that align vocabulary with the designer audience. |

---

*This audit registers defects and proposes fixes. No fixes have been applied. Fixes require separate authorization. This is Track C Phase 1.*
