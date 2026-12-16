# Track C — Field Extraction (Pure Inventory)
**Date:** 2026-03-14  
**Author:** Plato  
**Scope:** Every user-facing field across OmniCalculator as it exists today  
**Nature:** Catalog only. No judgments. No recommendations.

---

## HEAT COST CALCULATOR (`HeatCostCalculator.tsx`)

### Section: Calculation Scenario

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| *(implicit: "What are you calculating?")* | Segmented Control | NONE | Required — controls section visibility | NONE |
| **Options:** `One-Time Heat`, `Seasonal Plan`, `Spa Boost` | | | | |

### Section: Pool & Spa Dimensions

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Body of Water | Button Group | NONE | Required | NONE |
| **Options:** `Pool`, `Spa`, `Pool & Spa` | | | | |
| Pool Volume (gallons) | Number Input + Slider | NONE | Required if body includes Pool | e.g., 15,000 |
| Average Depth (ft) | Number Input | NONE | Required if body includes Pool | e.g., 4.5 |
| Desired Temperature (°F) | Number Input | NONE | Required if body includes Pool | e.g., 85 |
| Spa Volume (gallons) | Number Input | NONE | Required if body includes Spa | e.g., 400 |
| Average Depth (ft) | Number Input | NONE | Required if body includes Spa | e.g., 3 |
| Desired Temperature (°F) | Number Input | NONE | Required if body includes Spa | e.g., 102 |

### Section: Location & Weather (badge: "Regional")

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| *(implicit: temperature view toggle)* | Button Toggle | NONE | Required | NONE |
| **Options:** `Overnight Low`, `Daily Average` | | | | |
| *(implicit: "Month")* | Calendar Grid of Buttons | "Data: NOAA 1991-2020 Climate Normals, Tucson International Airport" | Required | NONE |
| **Options:** `Jan` through `Dec` | | | | |

### Section: Site Conditions (badge: "Optional")

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Solar Blanket | Select | NONE | Optional | NONE |
| **Options:** `none`, `night_only`, `day_and_night` | | | | |
| Wind Exposure | Select | NONE | Optional | NONE |
| **Options:** `sheltered`, `normal`, `exposed` | | | | |

### Section: Starting Water Temperature

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| *(implicit: starting temp mode)* | Radio/Toggle Group | NONE | Required | NONE |
| **Options:** `Use Month's Overnight Low`, `Enter Measured Temperature` | | | | |
| Measured Water Temp (°F) | Number Input | NONE | Required if mode = Enter Measured | e.g., 70 |

### Section: Seasonal Planning (visible only when scenario = Seasonal Plan)

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Swim Season Start | Select | NONE | Required in seasonal mode | NONE |
| **Options:** `January` through `December` | | | | |
| Swim Season End | Select | NONE | Required in seasonal mode | NONE |
| **Options:** `January` through `December` | | | | |
| Pool Usage | Select | NONE | Required if body includes Pool | NONE |
| **Options:** `Maintain Temp`, `Heat on Demand` | | | | |
| Pool Sessions /mo | Number Input | NONE | Required if body includes Pool | e.g., 4 |
| Spa Sessions /mo | Number Input | NONE | Required if body includes Spa | e.g., 8 |

### Section: Equipment Comparison

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Equipment A | Select (searchable) | NONE | Required for calculation | "Select a heater..." |
| Equipment B | Select (searchable) | NONE | Required for calculation | "Select a heater..." |

### Section: Utility Rates

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Preset | Select | NONE | Required | NONE |
| **Options:** `TEP`, `Trico`, `Unisource`, `Custom` | | | | |
| Gas Rate ($ / therm) | Number Input | NONE | Required | e.g., 1.50 |
| Electric Rate ($ / kWh) | Number Input | NONE | Required | e.g., 0.14 |

### Section: Print Report Modal

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Customer Name | Text Input | NONE | Optional | "e.g., John Smith" |
| Property Address | Text Input | NONE | Optional | "e.g., 123 Main St, Tucson, AZ" |

---

## ELECTRICAL LOAD SECTION (`ElectricalLoadSection.tsx`)

### Section: Main Service & Property Details

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Main Breaker Size (from panel label) | Select | NONE (label itself serves as guidance) | Required (defaults to 200A) | Shows selected value |
| **Options:** `100A`, `125A`, `150A`, `200A`, `225A`, `400A` | | | | |
| Property Square Footage | Number (override) + Text (override reason) | NONE | Required for baseline demand calc | NONE |

**Messages on Main Breaker Size:**
- Panel ≤ 100A → escalation trigger: `SERVICE_100A_WARNING`
- Panel ≤ 100A + pool load > 40A → trigger: `100A service with significant pool load`
- OCR mismatch (≥60% confidence): `"Service size mismatch detected between entered value ({userValue}A) and panel label ({ocrValue}A); verify."`

**Messages on Square Footage:**
- Missing value: `"House size missing — enter square footage to produce baseline estimate"` (triggers Deferral Required)

### Section: Equipment Selection

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Main Pump | Select | NONE | Optional | NONE |
| Booster Pump | Select + Number (qty) | NONE | Optional | NONE |
| Heater | Select | NONE | Optional | NONE |
| Salt System | Select | NONE | Optional | NONE |
| Controller | Select | NONE | Optional | NONE |
| Light Type | Select + Number (qty) | NONE | Optional | NONE |
| Cover Motor | Select | NONE | Optional | NONE |

**Messages (all equipment):**
- Database/model not found fallback: `"Generic Equipment Assumptions Applied"` + detail listing each affected piece and reason (e.g., `"Equipment database unavailable"` or `"Model 'MODEL_NUMBER' not found in database"`)
- Triggers Deferral Required escalation

### Section: UI/View Controls

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| *(view mode selector)* | Button Group / Tabs | NONE | N/A (presentation control) | NONE |
| **Options:** `Designer`, `Manager`, `Client`, `Simple`, `Advanced`, `Permit Support` | | | | |
| Show details | Collapsible trigger | NONE | N/A | NONE |
| Audit Trail (Internal Precision View) | Collapsible trigger | NONE | N/A | NONE |

---

## HYDRAULICS CALCULATOR (`HydraulicsCalculator.tsx`)

### Section: Your Omni Build — Pool Stats

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Pool Volume (gal) | Number Input | NONE | Required (Calculate button disabled if ≤ 0) | NONE |
| Pool Perimeter (ft) | Number Input | NONE | Optional | NONE |

**Messages:**
- Pool Volume missing: `"Enter pool volume to calculate"` (at Calculate button)

### Section: Your Omni Build — Features

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| In-Floor System | Checkbox | NONE | Optional | NONE |
| Has Spa | Checkbox | NONE | Optional | NONE |
| Therapy Jets | Checkbox | NONE | Optional | NONE |
| Water Feature | Checkbox | NONE | Optional | NONE |

### Section: Your Omni Build — Conditional Feature Details

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Spa Volume (gal) | Number Input | NONE | Required if Has Spa checked | NONE |
| Therapy Jet Count | Number Input | `"~15 GPM per jet in jet mode"` | Required if Therapy Jets checked | NONE |

### Section: Your Omni Build — Pipe Run Distances

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Main Drain Run (ft) | Number Input | NONE | Optional | NONE |
| Skimmer Run (ft) | Number Input | NONE | Optional | NONE |
| Return Loop (ft) | Number Input | `"Perimeter + equipment distance"` | Optional | NONE |
| Equipment Distance (ft) | Number Input | NONE | Optional | NONE |
| Infloor Gearbox Run (ft) | Number Input | `"PVC to infloor gear box"` | Visible only if In-Floor checked | NONE |
| Water Feature Run (ft) | Number Input | `"PVC to scupper/sheer/bubbler"` | Visible only if Water Feature checked | NONE |
| Spa Main Drain Run (ft) | Number Input | NONE | Visible only if Has Spa checked | NONE |

### Section: Omni Equipment

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Variable Speed Pump | Select | Summary box below selection showing Pump Model, Max GPM, Max Head, competitor auto-mapping | Required (Calculate disabled without) | "Select pump..." |
| Calculation Mode | Select | Description of selected mode appears below (e.g., `"Standard daily operation ~60 GPM"`) | Required (has default) | Defaults to "Circulation (Daily)" |

**Messages:**
- No pump selected: `"Select a pump above to calculate"` (at Calculate button)
- Calculation Mode options dynamically added/removed based on Features checkboxes

### Section: Competitor Comparison

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Competitor Comparison Mode | Radio Group | NONE | Required (has default) | NONE |
| **Option:** `Calculated (physics-based)` | | `"Competitor calculates TDH perfectly (generous estimate)"` | | |
| **Option:** `Typical Install (field reality)` | | `"Tech sets pump to ~3100 RPM — typical install behavior → ~2,350W (what homeowner actually pays)"` | | |
| Competitor Pump Control | Radio Group | NONE | Required (has default) | NONE |
| **Option:** `Flow-based (like Pentair)` | | `"Pump adjusts RPM to deliver target flow (same as Omni method)"` | | |
| **Option:** `RPM-based (traditional)` | | `"Fixed RPM operation - pump delivers whatever GPM is possible at [value] RPM"` | | |
| RPM: | Number Input | `"(typical: 3100)"` | Required if RPM-based selected | NONE |

### Section: Competitor — Pipe Size Overrides (Advanced, collapsible)

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Main Drain {Infloor/No Infloor} | Select | NONE (label changes dynamically based on In-Floor checkbox) | Optional override | NONE |
| Skimmer {Infloor/No Infloor} | Select | NONE (label changes dynamically) | Optional override | NONE |
| Return Loop | Select | NONE | Optional override | NONE |
| Return Count | Select | NONE | Optional override | NONE |
| Spa Main Drain | Select | NONE (visible only when Has Spa checked) | Optional override | NONE |

### Section: Equipment Comparison (Omni & Competitor Builds, collapsible)

**Omni Build Equipment:**

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Filter | Select | NONE | Required (has default) | NONE |
| Heater | Select | NONE | Required (has default) | NONE |
| Skimmer Type | Select | NONE | Required (has default) | NONE |
| Return Inlets | Select | NONE | Required (has default) | NONE |
| Main Drain | Select | NONE | Required (has default) | NONE |

**Competitor Build Equipment:** *(identical structure)*

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Filter | Select | NONE | Required (has default) | NONE |
| Heater | Select | NONE | Required (has default) | NONE |
| Skimmer Type | Select | NONE | Required (has default) | NONE |
| Return Inlets | Select | NONE | Required (has default) | NONE |
| Main Drain | Select | NONE | Required (has default) | NONE |

---

## HOUSE PANEL ANALYZER (`HousePanelAnalyzer.tsx`)

### Section: Panel Photo Upload

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Upload panel photos | File Input | Header: `"Upload up to 6 photos of the electrical panel for best accuracy"` | Required (≥1 image to enable Analyze) | NONE |

**Help text (displayed when no images present):**
- "Include the main breaker and panel label/placard"
- "Capture all breaker rows (multiple photos if needed)"
- "Minimize glare — use indirect lighting when possible"
- "Close-up shots of unclear labels improve accuracy"

**Additional help (when images present):**
- "Upload multiple angles for better accuracy. Different photos help read unclear labels."

**Error messages:**
- `"Please select only image files"`
- `"Each image must be less than 10MB"`
- `"Please upload at least one image"`
- `"No electrical panel visible in provided images"`

**Actions:** Analyze Panel, Clear and Try Again, Apply to Form, Export JSON, Clear

---

## GAS LINE SECTION (`GasLineSection.tsx`)

### Section: Gas Line Sizing

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Gas Type | Select | NONE | Required | NONE |
| **Options:** `Natural Gas`, `Propane` | | | | |
| Distance from Meter | Number Input | Unit label: `"ft"` | Required | NONE |

**Messages:**
- Long distance note: `"(for runs 50-100 ft, may need larger)"`
- High BTU warning (from calculation): `"High BTU heaters require significant gas flow."`

---

## PLUMBING HYDRAULICS SECTION (`PlumbingHydraulicsSection.tsx`)

### Section: Pipe Configuration

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Main Drain Line | Select | NONE | Required | NONE |
| **Options:** `2"`, `2.5"`, `3"` | | | | |
| Skimmer Line | Select | NONE | Required | NONE |
| **Options:** `1.5"`, `2"` | | | | |
| Return Line | Select | NONE | Required | NONE |
| **Options:** `1.5"`, `2"` | | | | |
| Equipment Pad Distance | Number Input | `"ft from pool"` | Required | NONE |

### Section: Returns

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Wall Returns | Number Input | NONE | Required | NONE |
| *(validation: 0-12)* | | | | |
| Floor Returns | Number Input | NONE | Required | NONE |
| *(validation: 0-12)* | | | | |

---

## POOL DIMENSIONS INPUT (`PoolDimensionsInput.tsx`)

### Section: Pool Dimensions

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Pool Volume *(customizable via labelPrefix)* | Number Input | Unit: `"gal"`. Displays calculated: `"Surface: ~X sq ft"` | Required | NONE |
| Average Depth | Number Input | Unit: `"ft"` | Required | NONE |
| *(validation: min 2, max 12)* | | | | |
| Target Temperature | Number Input | Unit: `"°F"` | Required | NONE |
| *(validation: min 70, max 104)* | | | | |

**Badges:** `"From Intake"` appears if data sourced from intake parser.

---

## SPA DIMENSIONS INPUT (`SpaDimensionsInput.tsx`)

### Section: Spa Dimensions

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Spa Volume *(customizable)* | Number Input | Unit: `"gal"`. Guidance: `"Typical spa: 300-600 gallons"` | Required | NONE |
| Spa Depth *(customizable)* | Number Input | Unit: `"ft"` | Required | NONE |
| *(validation: min 2, max 5)* | | | | |
| Spa Target *(customizable)* | Number Input | Unit: `"°F"` | Required | NONE |
| *(validation: min 80, max 108)* | | | | |

**Spa Volume warnings (spa-only mode):**
- 801-2000 gal: `"Volume exceeds typical spa range (300-600 gal). Did you mean Pool + Spa?"`
- >2000 gal: `"Volume too large for spa. Select 'Pool Only' or 'Pool + Spa' for volumes over 2,000 gallons."`

---

## POOL SPA INPUT CARD (`PoolSpaInputCard.tsx`)

### Section: Pool & Spa Dimensions

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| *(implicit: body of water type)* | Segmented Control / Button Group | NONE | Required | NONE |
| **Options:** `Pool Only`, `Spa Only`, `Pool + Spa` | | | | |

**Note:** Control can be disabled/locked if a Preset is selected elsewhere.

---

## HYDRAULICS EQUIPMENT PANEL (`HydraulicsEquipmentPanel.tsx`)

### Section: Equipment Input

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Auto-filled from Intake or paste/type equipment list: | Textarea | NONE | Optional | `"Pump: IntelliFlo 3HP\nFilter: Clean & Clear 150\nHeater: MasterTemp 400K"` |

### Section: Matched Equipment Table

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Qty *(column header)* | Number Input | NONE | Required per row | NONE |
| Equipment *(column header)* | Select | Grouped by category (e.g., "Filter", "Pump-VS") | Required per row | NONE |

### Section: Add Equipment to Database (Modal)

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Model Name * | Text Input | NONE | Required | "Clean & Clear Plus 150" |
| Model Number * | Text Input | NONE | Required | "160315" |
| Category * | Select | NONE | Required | NONE |
| **Options:** `Filter`, `Pump-VS`, `Pump-SS`, `Pump-2SP`, `Pump-Booster`, `Heater-Gas`, `Heater-Heat Pump`, `Salt System`, `Controller`, `Light`, `Blower`, `Cover Motor` | | | | |
| Manufacturer | Select | NONE | Optional (defaults to "Pentair") | NONE |
| **Options:** `Pentair`, `Hayward`, `Jandy`, `Zodiac`, `Sta-Rite`, `Other` | | | | |
| Voltage (V) | Number Input | NONE | Optional | "240" |
| Amps (Run) | Number Input | NONE | Optional | "5.4" |
| Max GPM | Number Input | NONE | Optional | "75" |
| Head Loss (ft) | Number Input | NONE | Optional | "4.5" |
| Keywords (comma-separated, for matching) | Text Input | NONE | Optional | "clean clear 150, cc150, clean & clear" |

**Error message:** `"Model, Model Number, and Category are required"`

---

## DATA HEALTH PANEL (`DataHealthPanel.tsx`)

### Section: Controls

| Label | Type | Tooltip/Help | Required/Optional | Placeholder |
|-------|------|-------------|-------------------|-------------|
| Auto | Switch/Toggle | NONE (refresh icon displayed alongside) | Optional | NONE |
| Verify | Button | Opens Data Flow Verification Modal | N/A | NONE |

### Section: Health Indicators (display only)

| Indicator | Status Messages |
|-----------|----------------|
| System | OK: `"Up to date"` · Warning: `"v{schemaVersion}"` + `"Update available"` |
| Last Updated | Timestamp, e.g., `"Jul 4, 10:30 AM"` |
| Panel Confidence | Percentage, e.g., `"85%"` · Low: `"Low confidence - verify manually"` |
| Unknown Breakers | Count · High (≥3): `"May need manual classification"` |
| Subpanel Detected | Count · Warning: `"Verify subpanel inventory"` |
| Square Footage | `"Using default"` · Warning: `"Set manual override for accuracy"` |

### Section: Panel Capacity Gauge (display only)

| Display | Values |
|---------|--------|
| Panel Capacity | Percentage gauge |
| Status text | `"Good"`, `"Moderate"`, `"Near Capacity"`, `"Over Capacity"` |
| Load | Total amps, e.g., `"170A"` |
| Panel | Capacity amps, e.g., `"200A"` |

### Section: Last Artifact (display only)

| Display | Values |
|---------|--------|
| Type | e.g., `"PoolElectricalDemand"` |
| Generated | Timestamp |
| Version | e.g., `"v1.2.0"` |
| Hash | Truncated, e.g., `"a1b2c3d4..."` |
| Empty state | `"Ready for your data"` |

**Parsing status messages:**
- `"Parsing CRM..."`
- `"Analyzing panel..."`
- `"Parsing equipment..."`
- `"Parsing pool stats..."`
- `"Parsing in {x.x}s..."`

---

*End of extraction. This is a pure inventory — no judgments, no recommendations.*
