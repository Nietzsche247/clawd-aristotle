# AI Context Handoff — OmniCalculator Site Intelligence System

> **Purpose:** This document captures everything an AI needs to know to work on this codebase.
> **Last Updated:** 2026-02-03 by Plato (post-Empiricus blind test review)
> **Status:** COMPLETE — core documentation finished

---

## 🎯 WHAT THIS SYSTEM IS

**One-sentence:** Electrical capacity screening tool that tells pool builders if a home's panel can handle new pool equipment BEFORE signing contracts.

**Problem it solves:** Pool projects get delayed or killed when electrical capacity issues are discovered late. This tool catches those issues early.

**What it produces:** 
- **Proceed** (≤80% utilization, ≥50% confidence) — Good to go, permit outputs available
- **Deferral Required** (80-100% utilization OR low confidence OR missing data) — Need more info
- **Professional Required** (>100% utilization) — Licensed electrician evaluation needed

**What it is NOT:**
- NOT a certification of electrical capacity
- NOT a replacement for licensed electrician evaluation
- NOT a permit approval guarantee

---

## 👥 AUDIENCES

| Audience | Needs | Tech Level | View |
|----------|-------|------------|------|
| Designer | Quick input, clear next steps, equipment specs | Low-medium | S-DS |
| Client/Homeowner | Plain-language summary, no jargon, trust | Very low | S-HO |
| Manager | Audit trail, confidence scores, override history | Medium | S-MA |
| Permit Office | Equipment list, scope, methodology (NO confidence %) | Technical | S-PU |
| Field Tech | Installation specs | Medium | S-FT |
| Drafter | Permit submission details | Medium | S-DR |

---

## 📁 FILE LOCATIONS

### Pages (src/pages/)
| Page | URL | Purpose |
|------|-----|---------|
| Index.tsx | / | Main intake/entry point |
| SystemAudit.tsx | /system-audit | Architecture diagram, connection status, issues |
| TestScenarios.tsx | /test-scenarios | Test runner, scenarios, validation |
| StoryDemo.tsx | /story-demo | Narrative generation testing |
| BaselineTest.tsx | /baseline-test | Intake functionality tests |
| ToolFlow.tsx | /tool-flow | Conceptual documentation (AI context) |
| HeatCostCalculator.tsx | /heat-cost-calculator | Heater sizing calculations |
| HydraulicsCalculator.tsx | /hydraulics-calculator | ❓ Plumbing/hydraulics calculations |
| PoolElectricalDemand.tsx | /pool-electrical-demand | Pool equipment load calculation |
| ControllerSpec.tsx | /controller-spec | Controller/automation specs |

### Components (src/components/)
| Folder | Purpose |
|--------|---------|
| intake/ | CRM parsing, panel photo upload, pool stats input |
| heater/ | Heater calculation UI components |
| hydraulics/ | ❓ Hydraulics calculation components |
| layout/ | Common layout components (footer, nav) |
| ui/ | Shadcn UI components |

### Hooks (src/hooks/)
| Hook | Purpose |
|------|---------|
| useIntake.ts | ❓ Main intake state management |
| useIntakeReader.ts | ❓ Read intake data from localStorage |
| useHeaterCalculations.ts | Heater sizing calculations |
| useHydraulicsAssumptions.ts | ❓ Hydraulics defaults and assumptions |
| useElectricalDefaults.ts | ❓ Electrical calculation defaults |

### Lib (src/lib/)
| File | Purpose |
|------|---------|
| intake/schema.ts | ❓ Intake data schema definitions |
| intake/plumbingParserV2.ts | Parse plumbing specs from text |
| hydraulicsCalculations.ts | ❓ Hydraulics calculation engine |
| heaterCalculations/ | Heater calculation modules |

### Data Storage
- **localStorage key:** `omni-intake-v1`
- **Database:** Supabase (managed via Lovable)
  - Lovable Project: https://lovable.dev/projects/9fa15993-9935-4246-836e-f9339bd7b451
  - ❓ Tables: equipment, calculation_assumptions, omni_whitegoods_master, others?

---

## 🔄 DATA FLOW (9 Stages)

```
1. CRM Input (paste project notes, address, client info)
       ↓
2. Address Resolution (geocode → lat/long anchor)
       ↓
   ┌───────────────┴───────────────┐
   ↓                               ↓
3. Structure Resolution         5. Panel Evidence
   (sqft from records OR           (photos → OCR analysis)
    manual entry)                        ↓
       ↓                          6. Panel Resolution
4. Baseline Demand                 (confirm main breaker
   (sqft → amps estimate)           OR manual selection)
   └───────────────┬───────────────┘
                   ↓
7. Screening Calculation (baseline + pool equipment → utilization %)
                   ↓
8. Output Resolver (utilization + confidence → Proceed/Deferral/Professional)
                   ↓
9. Output Rendering (same data, different views per audience)
```

**Key Principle:** Progressive resolution — each stage produces partial outputs, never blocks on missing data.

---

## 🧪 TESTING INFRASTRUCTURE

### Test Scenarios Page (/test-scenarios)

**Tabs:**
1. **Interactive Scenarios** — 15 manual test cases
2. **Automated Tests** — Tier Validation (59) + Data Flow (13)
3. **Heater Story** — 15 heater-specific scenarios
4. ❓ **Hydraulics Story** — NOT YET IMPLEMENTED

**Tier Validation Tests (59 total):**
- Tier Validation: 15 tests
- Behavior Flags: 15 tests
- Trigger Validation: 10 tests (1 failing as of today)

**Data Flow Tests (13):**
| Test | Flow |
|------|------|
| CRM Address → Site Intelligence | CRM → Geocoder → Site Intel |
| CRM Pool Size → Heat Calculator | CRM → Pool Stats → Heat Calc |
| Panel OCR → House Panel Electric | Panel → M:H-P-E |
| Panel OCR Low Confidence → Manual Required | Panel → M:H-P-E |
| Equipment OCR → Pool Electric | Equipment → M:P-P-E |
| Equipment Fuzzy Match → DB Lookup | Equipment → M:P-P-E |
| Pool Stats → Heat Calc + Controller | Pool Stats → Heat Calc → Controller |
| Site Intelligence Clean → Proceed | Site Intel → Feasibility |
| Site Intelligence Floodway → Block | Site Intel → Feasibility |
| Manual Override Panel OCR | Override precedence |
| Manual Override CRM Pool Size | Override precedence |
| Missing Panel Data → Partial Output | Graceful degradation |
| Missing Equipment → Partial Output | Graceful degradation |

---

## 📊 SYSTEM AUDIT PAGE (/system-audit)

### What It Shows:
- **Parser Cascade Chain:** CRM Notes → Geocoder → Site Intel → Panel Photo → Baseline Demand → Utilization → Equipment → Pool Subpanel → Feeder Sizing
- **Data Flow Architecture:**
  - INPUT LAYER (Parsers): CRM Notes, Address Geocoder, Panel Photo OCR, Equipment Image OCR, Pool Utilities
  - PROCESSING LAYER (Modules): Site Intelligence, House Panel Electric, Pool Panel Electric, Comparison/Story Layer, Pool/Spa, Heating, Plumbing/Hydraulics, Gas Line
  - OUTPUT LAYER (Audiences): S-HO, S-DS, S-DR, S-MA, S-PU, S-FT
- **Issues Detected:** Lists modules awaiting data or missing implementation

### Module Status Codes:
- **CODE ●** = Edge function deployed
- **DATA ●** = Data flowing in current session
- **CODE ○** = Not implemented yet
- **DATA ○** = No data in this session

---

## ⚖️ DECISION RULES

### Output State Resolution (Priority Order)
| Priority | Condition | Result |
|----------|-----------|--------|
| 1 | utilization > 100% | Professional Required |
| 2 | confidence < 50% | Deferral Required (insufficient evidence) |
| 3 | missingSqft === true | Deferral Required (cap) |
| 4 | utilization > 80% | Deferral Required |
| 5 | utilization ≤ 80% AND confidence ≥ 50% | Proceed |

### Confidence Caps
| Condition | Max Confidence | Reason |
|-----------|----------------|--------|
| Single photo submission | 79 | Cannot exceed Likely (Medium) |
| High quality but incomplete coverage | 59 | Capped at Uncertain (Low) |
| Coverage < 30% | 59 | Capped at Uncertain |
| Main breaker not visible AND not manually entered | — | Blocks utilization finalization |
| Confidence < 40 | — | Forces Preliminary Screening mode |

### Confidence Tiers
| Tier | Score | Description |
|------|-------|-------------|
| Detected (High) | 80-100 | Clear photos, complete coverage |
| Likely (Medium) | 60-79 | Usable photos, main breaker readable |
| Uncertain (Low) | 40-59 | Quality/coverage issues |
| Insufficient | 0-39 | Need more photos or manual entry |

---

## 🚫 PROHIBITED OUTPUTS (NEVER BREAK THESE)

### Never Display
- 0A, 0%, or negative values
- Empty cards or zeroed outputs

### Never Label
- Breaker sums as "demand" (they're reference only)
- Reference data as "calculations"

### Never Show
- Utilization when panel size unknown
- Permit outputs unless Proceed state

### System Invariant
**Electrical screening informs design direction. It NEVER certifies capacity, guarantees permit approval, or replaces licensed electrical evaluation.**

---

## 📚 GLOSSARY

| Term | Definition |
|------|------------|
| **Utilization** | (Baseline demand + Pool equipment) ÷ Panel capacity × 100 |
| **Baseline Demand** | Estimated existing electrical load from sqft (NOT breaker sums) |
| **Panel Capacity** | Main breaker amperage (100A, 150A, 200A typical) |
| **Confidence Score** | 0-100 indicating reliability of panel data; affects output state, not calculations |
| **Preliminary Screening** | Mode when data incomplete; shows what's known, hides what isn't |
| **Proceed** | Utilization ≤80%, confidence ≥50%; design can continue |
| **Deferral Required** | Utilization 80-100% OR low confidence; need more info |
| **Professional Required** | Utilization >100%; licensed electrician evaluation required |
| **M:H-P-E** | Module: House Panel Electric |
| **M:P-P-E** | Module: Pool Panel Electric |
| **M:COMP** | Module: Comparison/Story Layer |
| **S-HO** | View: Homeowner |
| **S-DS** | View: Designer |
| **S-MA** | View: Manager |

---

## 🧮 CORE CALCULATION CODE LOCATIONS

### Where the Math Lives

| Calculation | File | Function |
|-------------|------|----------|
| **Baseline Demand** | `src/lib/baselineDemand/calculateBaselineDemand.ts` | `calculateBaselineDemand()` |
| **Service Utilization** | `src/lib/serviceUtilization/calculateServiceUtilization.ts` | `calculateServiceUtilization()` |
| **Escalation Tiers** | `src/lib/electricalTierLogic.ts` | Tier determination logic |
| **Confidence Scoring** | `src/lib/panelPhotoConfidence/calculateConfidence.ts` | `calculateConfidence()` |
| **Comparison/Story** | `src/lib/storyLayer/calculateComparison.ts` | Story generation |

### Type Definitions
- `src/lib/baselineDemand/types.ts` — Baseline constants and types
- `src/lib/serviceUtilization/types.ts` — Utilization constants and types
- `src/lib/electricalRules/types.ts` — Escalation types

---

## 📐 THE ACTUAL FORMULAS

### Baseline Demand (from sqft)

```
baseAmps = (squareFootage × 3.0 W/sqft) ÷ 240V
```

**Constants** (in `src/lib/baselineDemand/types.ts`):
| Constant | Value | Purpose |
|----------|-------|---------|
| `BASE_WATTS_PER_SQFT` | 3.0 | Conservative W/sqft estimate |
| `VOLTAGE` | 240 | Standard residential voltage |
| `MIN_BASELINE_AMPS` | 30 | Floor (never zero if sqft exists) |
| `MAX_BASELINE_FROM_SQFT` | 150 | Ceiling from sqft alone |
| `OLDER_HOME_MULTIPLIER` | 1.15 | Pre-1990 homes |
| `MODERN_HOME_MULTIPLIER` | 1.10 | Post-2010 homes |
| `MULTI_STORY_MULTIPLIER` | 1.08 | Multi-story adjustment |
| `ATTACHED_DWELLING_MULTIPLIER` | 0.90 | Condo/townhome adjustment |

**Adjustments applied in order:**
1. Base calculation from sqft
2. Year built multiplier (if known)
3. Dwelling type multiplier (if known)
4. Clamp to min/max bounds
5. Cross-reference with panel size (cap at 65% of panel)

### Service Utilization

```
utilization = ((baselineDemand + poolEquipment × 1.25) ÷ panelCapacity) × 100
```

**Why 1.25?** NEC (National Electrical Code) requires continuous loads (running >3 hours) to be calculated at 125% of their rated amperage. Pool pumps run continuously, so we multiply pool equipment by 1.25.

**Constants** (in `src/lib/serviceUtilization/types.ts`):
| Constant | Value | Purpose |
|----------|-------|---------|
| `CONTINUOUS_LOAD_FACTOR` | 1.25 | NEC continuous load factor |
| `PROCEED_THRESHOLD_STRONG` | 80 | Max % for Proceed (good evidence) |
| `PROCEED_THRESHOLD_WEAK` | 75 | Max % for Proceed (weak evidence) |
| `LOW_CONFIDENCE_THRESHOLD` | 40 | Auto-cap to Deferral below this |
| `MIN_QUALITY_EVIDENCE_FOR_PROCEED` | 2 | Min items with Detected/Likely |

**CRITICAL INVARIANT:**
> Panel observations (breaker sums, OCR) affect CONFIDENCE only, never DEMAND values.
> Demand comes ONLY from: (1) baseline sqft model, (2) pool equipment load.

---

## 🚨 ERROR HANDLING BEHAVIOR

### Missing Data Behavior (Graceful Degradation)

| Missing Field | Behavior | Output State |
|---------------|----------|--------------|
| `squareFootage` | Baseline = 0, triggers flag | Deferral Required |
| `panelSizeAmps` | Utilization cannot compute | Deferral Required |
| `poolEquipmentAmps` | Equipment portion = 0 | Continues (warns) |
| Panel photos | Confidence = baseline only | Continues (lower confidence) |
| Equipment specs in DB | Uses generic fallback | Deferral Required |

### Never Block, Always Show Something

The system follows "progressive resolution" — each stage produces partial outputs. The UI:
1. **Shows what it knows** (green indicators)
2. **Hides what it doesn't** (collapsed sections)
3. **Explains gaps** (inline warnings)
4. **Never shows 0A, 0%, or empty cards**

### Error Propagation

```
Input Error → Calculation receives null/undefined → Returns safe defaults → UI shows "Not available" or warning banner
```

Errors do NOT throw exceptions. They return result objects with:
- `isComputed: false`
- `missingReason: "explanation"`
- Safe default values (usually 0)

---

## 🔧 HOW TO ADD NEW MODULES

### Step 1: Define the Module

1. Create types in `src/lib/<moduleName>/types.ts`
2. Create calculation in `src/lib/<moduleName>/calculate<ModuleName>.ts`
3. Export from `src/lib/<moduleName>/index.ts`

### Step 2: Connect to Data Flow

1. **Input source:** Where does data come from?
   - localStorage intake? Add to `src/lib/intake/schema.ts`
   - Supabase? Add to types and query hooks
   - User input? Add to a component

2. **Processing:** Create a hook in `src/hooks/use<ModuleName>.ts`
   - Read from intake via `useIntakeReader()`
   - Call your calculation function
   - Return computed results

3. **Output:** Create display components
   - Add to appropriate audience view in `src/components/output/views/`

### Step 3: Update System Audit

1. Add module to `src/lib/systemAudit/auditTypes.ts`:
   ```typescript
   // In ModuleAuditItem type
   module: '...' | 'your-new-module'
   ```

2. Add to `src/lib/systemAudit/runSystemAudit.ts`:
   - Add module to the modules array
   - Define its connections (inputs/outputs)
   - Define status checks

3. Add data flow connection in the `dataFlowConnections` array

### Step 4: Add Tests

1. Add test scenarios to `src/lib/testScenarios.ts`
2. Add data flow tests covering your module
3. Verify in `/test-scenarios` page

### Step 5: Update This Document

1. Add your module to FILE LOCATIONS
2. Add to DATA FLOW diagram
3. Add any new terms to GLOSSARY
4. Document any new decision rules

### Connection Pattern

```
[Parser/Input] → localStorage → useIntakeReader → use<Module>Hook → [Output Component]
                                      ↓
                              Supabase queries (if needed)
```

### DON'T BREAK EXISTING CONNECTIONS

Before adding a module:
1. Run `/test-scenarios` — note passing tests
2. Make your changes
3. Run `/test-scenarios` again — same tests should still pass
4. Add NEW tests for your module

---

## ❓ GAPS / UNKNOWN / NEEDS CONFIRMATION

### Database Schema (Supabase) ✅ DOCUMENTED
See "DATABASE SCHEMA" section below.

### Intake System ✅ DOCUMENTED
See "LOCALSTORAGE INTAKE SCHEMA" section below.
- [ ] How does CRM parsing work exactly? (edge function details)
- [ ] What triggers each parser?

### Hydraulics Module ✅ EXTENSIVELY DOCUMENTED
**READ THESE FILES:**
- `HYDRAULICS_BOOTSTRAP.md` — Start here every session (critical rules, 20 scenarios)
- `HYDRAULICS_MODULE_CONTEXT.md` — Full architecture (18KB)
- `HYDRAULICS_SCHEMA_AUDIT.md` — Schema mismatches found
- `HYDRAULICS_STORY.md` — User journey & semantic test spec
- `hydraulics/context/01-scenario-plumbing-specs.md` — Plumbing specs CSV
- `hydraulics/context/02-scenario-library-json.md` — 20 scenarios JSON
- `hydraulics/context/03-component-head-database.md` — Component head values
- `hydraulics/context/04-assumption-schema-additions.sql` — DB additions

**Still TODO:**
- [ ] Integrate Hydraulics into Test Scenarios page (no "Hydraulics Story" tab yet)
- [ ] Add hydraulics data flow tests
- [ ] Wire up the 20-scenario JSON data

### Heater Story (15 scenarios)
- [ ] What are the 15 scenarios?
- [ ] What does each one test?

### Failing Tests (as of today)
- [ ] Why is Trigger Validation failing 1 test?
- [ ] What specific scenario is failing?

### Edge Functions
- [ ] Which parsers use edge functions?
- [ ] CRM Notes Parser — deployed?
- [ ] Panel Photo OCR — deployed?
- [ ] Equipment Image OCR — deployed?

### Story Generation
- [ ] How does raw data → narrative work?
- [ ] What's the STORY → SECURITY → SYSTEM → SAVINGS structure?
- [ ] How are variants (Standard, Value Sell, Summary) generated?

---

## 🗄️ DATABASE SCHEMA (Supabase)

Source: `src/integrations/supabase/types.ts`

| Table | Key Columns | Purpose |
|-------|-------------|---------|
| **omni_projects** | project_id, client_name, lat/lng, flood_zone, soil_type, pool_volume_gallons, has_spa, equipment model numbers, address_*, site_intel_* | Main project records |
| **omni_site_intel_cache** | cache_id, lat_rounded/lng_rounded, fema_response_json, usda_response_json, climate_response_json | Cached API responses for site intelligence |
| **intake_sessions** | id, user_id, state_json (full Intake), pool_gallons, has_spa, crm_parsed, panel_parsed, client_name, status | Persisted intake sessions |
| **equipment** | id, category, manufacturer, model, model_number, voltage, amps_run, watts, btu_output, cop_*, pump_curve_json | Equipment specs database |
| **omni_whitegoods_master** | part_id, part_type, category, manufacturer, k_value, equiv_length_ft, headloss_curve_json | Plumbing parts database (pipes, fittings, valves) |
| **calculation_assumptions** | id, category, key, value, unit, source_note | Configurable calculation defaults |
| **electrical_equipment_defaults** | id, key, category, default_model_number, condition_description | Electrical equipment fallbacks |
| **artifacts** | id, project_id, artifact_type, input_hash, payload, generator_version | Generated outputs (reports, etc.) |
| **test_runs** | id, run_type, passed_tests, failed_tests, results_json | Test execution history |
| **profiles** | id (user uuid), username, full_name, avatar_url | User profiles |
| **user_roles** | user_id, role (admin enum) | Role-based access |
| **projects/tasks/task_columns** | Generic task board tables | Project management |

### Key Relationships
- `omni_projects` → `artifacts` (project_id)
- `intake_sessions` → `profiles` (user_id)
- `equipment` used by calculation hooks for equipment specs
- `omni_whitegoods_master` used by hydraulics calculations
- `calculation_assumptions` provides fallback values when data missing

---

## 📦 LOCALSTORAGE INTAKE SCHEMA (omni-intake-v1)

```typescript
Intake {
  schemaVersion: number,
  createdAt/updatedAt: ISO datetime,

  // ===== RAW INPUT =====
  siteInfoText: string,  // Pasted CRM notes

  // ===== CRM PARSER OUTPUT =====
  crmData: {
    client,      // Client name, contact info
    address,     // Parsed address
    project,     // Project details
    electrical,  // Electrical info from notes
    rawText,     // Original text
    confidence   // Parse confidence score
  } | null,
  crmStatus: 'idle' | 'parsing' | 'success' | 'error',
  clientInfoOverrides: {
    name?, phone?, email?,
    street?, city?, state?, zip?,
    lat?, lng?,
    squareFootage?
  },

  // ===== PANEL PARSER =====
  panelImages: UploadedImage[],  // Panel photos
  panelAnalysis: {
    mainBreakerAmps,  // Main breaker size (key value!)
    circuits[],       // Detected circuits (reference only)
    confidence        // OCR confidence score
  } | null,
  panelStatus: 'idle' | 'parsing' | 'success' | 'error',
  panelError: string | null,

  // ===== EQUIPMENT PARSER =====
  equipmentFiles: UploadedFile[],  // Equipment bid sheets
  equipmentAnalysis: {
    items[],     // Parsed equipment list
    totalAmps    // Total equipment load
  } | null,
  equipmentStatus: 'idle' | 'parsing' | 'success' | 'error',
  equipmentError: string | null,

  // ===== POOL STATS =====
  poolStats: {
    perimeter?,
    surfaceArea?,
    gallons?,       // Pool volume (key value!)
    hasSpa,         // Boolean
    spaVolume?,
    notes
  },
  poolStatsFiles: PoolStatsFile[],

  // ===== SITE INTELLIGENCE =====
  siteIntelligenceReport: {
    fema,        // FEMA flood zone data
    soil,        // Soil type
    geology,     // Geological data
    narrative,   // Generated narrative
    canBuild,    // Boolean - proceed or block?
    ...
  } | null,
  siteIntelligenceStatus: 'pending' | 'approved' | 'review' | 'rejected',

  // ===== MANUAL OVERRIDES =====
  manualMainBreakerOverride: number | null,     // User override for panel size
  manualSquareFootageOverride: number | null,   // User override for sqft
  explicitHouseExistingDemandAmps: number | null,
  explicitPoolEquipmentDemandAmps: number | null,
  breakerCategoryOverrides: Record<string, any>,

  // ===== AUTO-POPULATED FROM GEOCODING =====
  autoSquareFootage: number | null,   // From property records
  autoYearBuilt: number | null,
  autoLotSizeAcres: number | null,

  // ===== GENERATED ARTIFACTS =====
  artifacts: ArtifactMeta[]  // References to generated reports
}
```

### Key Fields for Calculations
| Field | Used By | Critical? |
|-------|---------|-----------|
| `panelAnalysis.mainBreakerAmps` OR `manualMainBreakerOverride` | Utilization calculation | YES - denominator |
| `autoSquareFootage` OR `manualSquareFootageOverride` | Baseline demand | YES - if missing, caps at Deferral |
| `equipmentAnalysis.totalAmps` | Pool equipment load | YES - numerator component |
| `panelAnalysis.confidence` | Output state resolution | YES - low confidence = Deferral |
| `poolStats.gallons` | Heater sizing | YES for heater calc |
| `poolStats.hasSpa` | Equipment selection | Affects equipment list |
| `siteIntelligenceStatus` | Build feasibility | 'rejected' = hard stop |

### Override Precedence
1. Manual override ALWAYS wins over parsed/auto values
2. This is by design — user input is authoritative
3. Test cases verify this: "Manual Entry Overrides Panel OCR", "Manual Entry Overrides CRM Pool Size"

---

## 🔧 INTEGRATION MAP

### Data Flow: Input → Storage → Calculation → Output

```
USER INPUT                    STORAGE                      CALCULATIONS                OUTPUT
───────────                   ───────                      ────────────                ──────
                                                           
CRM Notes paste ──────────┐                                
                          │                                
Panel Photos ─────────────┼──→ localStorage ──→ useIntakeReader ──→ useHeaterCalculations ──→ S-HO view
                          │    'omni-intake-v1'            │        useHydraulics...        S-DS view
Equipment Files ──────────┤                                │        useElectrical...        S-MA view
                          │                                │                                ...
Pool Stats ───────────────┤                                ↓
                          │                           Supabase queries
Plumbing Specs ───────────┘                           - equipment specs
                                                      - calculation_assumptions
                                                      - omni_whitegoods_master
```

### What Connects to What (Detailed)
| From | To | Data | Trigger |
|------|-----|------|---------|
| **CRM Parser** | localStorage `crmData` | client, address, project, electrical | User pastes text |
| **Panel OCR** | localStorage `panelAnalysis` | mainBreakerAmps, circuits, confidence | User uploads photos |
| **Equipment OCR** | localStorage `equipmentAnalysis` | items[], totalAmps | User uploads bid sheets |
| **Pool Stats Parser** | localStorage `poolStats` | gallons, hasSpa, perimeter, surfaceArea | User pastes/enters |
| **Plumbing Parser** | localStorage (via intake) | plumbingSpecs (pipe sizes, runs) | User pastes specs |
| **Geocoding** | localStorage `auto*` fields | sqft, yearBuilt, lotSize | Address resolved |
| **Site Intel API** | localStorage `siteIntelligenceReport` | fema, soil, geology, canBuild | Address geocoded |
| **localStorage** | `useIntakeReader.ts` | Full Intake object | Any calculator page loads |
| **useIntakeReader** | Calculation hooks | Parsed + validated values | Component renders |
| **Supabase: equipment** | Calculation hooks | Equipment specs, amps, BTU | Equipment lookup |
| **Supabase: calculation_assumptions** | Calculation hooks | Fallbacks, thresholds | Hook init |
| **Supabase: omni_whitegoods_master** | Hydraulics calculations | Pipe k-values, head loss | Hydraulics calc |
| **Calculation hooks** | Output components | Computed results | State changes |
| **Output components** | View renderers | Audience-specific formatting | View selection |

### Critical Warning
**Changes to localStorage schema or intake parsers affect ALL downstream calculators.**

### Parser → Module Mapping
| Parser | Feeds Module(s) | Key Output |
|--------|-----------------|------------|
| CRM Parser | Site Intelligence, Geocoder | Address, client info |
| Panel OCR | House Panel Electric (M:H-P-E) | mainBreakerAmps, confidence |
| Equipment OCR | Pool Panel Electric (M:P-P-E) | equipment list, totalAmps |
| Pool Stats | Heat Calculator, Hydraulics | gallons, hasSpa, perimeter |
| Plumbing Parser | Hydraulics | pipe sizes, run lengths |
| Site Intel | Feasibility check | canBuild, flood zone, soil |

---

## 🏗️ WHAT NEEDS TO BE BUILT

### Immediate (System Audit Enhancement)
1. Add Hydraulics module to System Audit architecture diagram
2. Add Hydraulics data flow connections
3. Add "Hydraulics Story" tab to Test Scenarios
4. Add hydraulics-specific test scenarios
5. Add hydraulics data flow tests

### Conceptual Layer (for AI Context)
1. Add glossary to System Audit (collapsible)
2. Add decision rules to System Audit (collapsible)
3. Add file location index to System Audit
4. Add database schema visualization

---

---

## 📖 EXISTING CONTEXT FILES (READ THESE!)

Previous sessions created these — **DO NOT RECREATE, READ THEM:**

| File | Purpose | Priority |
|------|---------|----------|
| `HYDRAULICS_BOOTSTRAP.md` | Hydraulics "read first" — critical rules, 20 scenarios | 🔴 HIGH if touching hydraulics |
| `HYDRAULICS_MODULE_CONTEXT.md` | Full hydraulics architecture (18KB) | 🔴 HIGH if touching hydraulics |
| `HYDRAULICS_SCHEMA_AUDIT.md` | Schema mismatches found | 🟡 MEDIUM |
| `HYDRAULICS_STORY.md` | User journey & semantic test spec | 🟡 MEDIUM |
| `INTAKE_PARSER_SPEC.md` | Parser specification (13KB) | 🔴 HIGH if touching parsers |
| `hydraulics/context/*.md` | Raw data: plumbing specs, scenarios, components | 🟡 Reference |
| `AI_CONTEXT_HANDOFF.md` | This file — system overview | 🔴 START HERE |

### Reading Order for Fresh AI
1. **This file** (AI_CONTEXT_HANDOFF.md) — system overview
2. **HYDRAULICS_BOOTSTRAP.md** — if working on hydraulics
3. **INTAKE_PARSER_SPEC.md** — if working on parsers
4. **Visit /system-audit** — see live architecture
5. **Visit /test-scenarios** — run tests, see what's broken

---

## 🎬 HOW TO USE THIS DOCUMENT

**If you're an AI starting fresh:**
1. Read this document completely
2. Go to `/system-audit` — see architecture, connections, issues
3. Go to `/test-scenarios` — run tests, see what's passing/failing
4. Before making ANY changes, understand what you'll affect downstream
5. After making changes, run tests again to verify nothing broke
6. Update this document with new learnings

**If you're fixing a bug:**
1. Find the failing test in `/test-scenarios`
2. Use System Audit to understand what connects to the broken module
3. Fix surgically — don't rewrite schemas that exist
4. Run tests to verify fix
5. Check that downstream modules still work

---

## 📝 NOTES FROM TODAY'S SESSION (2026-02-03)

1. Tool Flow page was created with AI context (glossary, rules, test cases) — may be redundant with System Audit, consider merging
2. Dev server requires Windows short path due to `&` in folder name: `C:\NORTH_~1\OMNICA~1\omnipoolsaz.com\github_clone_omnipoolsaz`
3. Vite dev server command: `node "$repoPath\node_modules\vite\bin\vite.js" --host`
4. Bug fixes were applied to intake parsers (decimal parsing, state clearing, status badge, camelCase labels) — NOT YET COMMITTED
5. Hydraulics module exists but not integrated into Test Scenarios or System Audit

---

*This document should be updated every time significant work is done on the system.*
