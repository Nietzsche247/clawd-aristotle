---
name: "omni-load-calc"
description: "Produce an Omni Pool Builders non-access dwelling electrical load calculation and pool feeder design from house panel photographs, a pool equipment list, and a homerun length, and always deliver it as the print-ready 4-page legal-size VoltSpec PDF report (masthead, provenance chips, panel photo exhibit) whenever a report is requested. Use whenever Aaron asks to run, check, re-run, or regenerate a house panel load calc, verify what omnipoolsaz.com produced for a job, size a pool feeder, answer an AHJ plan-review deficiency (IRC E3602 / NEC 220), or build the electrical report for a homeowner or AHJ (Oro Valley, Pima County, Marana, Tucson). Triggers include \"run the load calc\", \"check the panel\", \"did the calculator get this right\", \"size the feeder\", \"make the electrical report\", \"produce the pdf\", \"update the report with this panel photo\", or an uploaded panel photo, site plan, or pool equipment spreadsheet or CRM screenshot."
---

# Omni Non-Access Electrical Load Calculation (v4, 2026-10-01)

**Brand: SITE INTELLIGENCE · VOLTSPEC, Service Capacity Analysis.** This report is the VoltSpec module of the Omni
Site Intelligence family (HydroSpec covers hydraulics, VoltSpec covers electrical). The masthead, strips, and attribution
language carry that brand. Do not revert to generic headers.

The job: read the panel from photographs, compute the dwelling demand under NEC 220 Part III / IRC E3602, add the pool
equipment demand, size or validate the feeder, and render a 4-page legal PDF with the panel photo as an exhibit.
Screening-level, unstamped.

## THE DELIVERABLE: THE VOLTSPEC PDF (REQUIRED)

**Whenever Aaron asks for a report in any form, the deliverable is the 4-page legal-size VoltSpec PDF in the Martin
#2602002 Rev 1 format (2026-10-01).** Report requests include "make the report", "produce the pdf", "generate a load calc
for this project", "update it with this panel photo", "make the electrical report", and an AHJ deficiency to answer.
Chat tables, a markdown worksheet, or a summary do not satisfy the request. The worksheet .md goes into the Project as the
record that sits next to the PDF. It never replaces the PDF.

**A missing input never blocks the PDF.** With no panel photos, render in DRAFT mode (below). With no homerun length,
carry the plan value as derived, or mark the feeder section pending and print the open question. The PDF ships every
time a report is requested. Missing inputs change only the status stamp.

### Status modes

| Mode | When | What changes |
|---|---|---|
| DRAFT | panel photos not in hand | Carry the dwelling at an all-electric, full-code assumed inventory: range 8,000, dryer 5,000, WH 4,500, HVAC from the sqft estimate (bounded), fastened set. Chip every row ASSUMED. Amber verdict "PASSES — ASSUMED-INVENTORY BASIS" (or the true outcome). Print the pass threshold (service VA − pool VA). Show DRAFT in the masthead, strip, and footer. Reserve §6 and Exhibit B, and print the 5-shot photo list. |
| REV n | any re-issue after inputs change | Stamp "REV n · PANEL VERIFIED" (or whatever changed). A stale-value grep against the previous issue's numbers is mandatory. |
| FINAL | every input measured, nothing reserved | Stamp FINAL. |

The status text appears in exactly three places: the masthead right block, the page 2–4 strip, and the footer left.
Filename: `VOLTSPEC_<CLIENT>_<PERMIT-or-JOB>_<DRAFT|REVn|FINAL>_<YYYY-MM-DD>.pdf`.

### Audience modes

| Mode | Trigger | Voice and method |
|---|---|---|
| Homeowner (5-HO), the default | no AHJ request | Lead page 1 with what the pool adds ("your pool adds 15.8 A"). Present bounds as methodology. Standard Method governs when it passes. Show a failure-looking tile only when the earned verdict really fails. The AHJ-grade rigor stays underneath as the credibility layer, because the math is the certainty product. Invoke Method C only when the audience needs it; a homeowner report can state the pool's amp adder and explain bound versus actual. |
| AHJ | plan-review deficiency, reviewer comment, or permit resubmittal | Quote the deficiency verbatim in §1 (reviewer, permit #, code section). Submit the method that passes on the earned basis. IRC E3602 permits either method, so this is usually E3602 Optional / NEC 220.82 when two A/C bounds plus a spa bound push Standard over on paper. Print Standard-at-bounds as a cross-check labeled "bound artifact". Print the NEC 220.87 recorded-demand threshold when the meter is AMI. Never print FAIL on a bound. |

Pima County does not require this document for homeowners. The Town of Oro Valley does issue E3602 deficiencies
(Martin #2602002, reviewer Erik).

### Fixed page architecture (do not reorder)

- **Page 1.** The masthead: espresso #16140E block, 3 px gold #C9A84C bottom rule, WHITE seal at 50 px,
  "SITE INTELLIGENCE · VOLTSPEC" in mono 12 pt with 3.2 px letterspacing in BONE #EDE7D8, "SERVICE CAPACITY ANALYSIS"
  in gold, and a right block in MUTED #8A8475 with client / permit / status (status in gold). **The masthead seal is the
  only logo on page 1.** The header below it carries the title, the sub line, and the Omni brand block, with no seal.
  Then six tiles: Pool Adds (acc) · Service · Dwelling · Combined · Utilization · Pool Feeder. Then the verdict bar,
  §1 Service & Panel of Record (a service-of-record box listing sources with chips, the deficiency box in AHJ mode, and a
  key-findings note), and §2 the measured appliance and large-load set (Load · Evidence · Basis · Provenance · VA).
- **Page 2.** Strip. §3 Dwelling Demand: the submitted-method table, a cross-check box, and either a 220.87 box or a
  sensitivity box. §4 Pool Equipment Demand. §5 Feeder Validation: landing, OCPD, ampacity, VD at both currents, EGC,
  and disconnect, each with a PASS chip.
- **Page 3.** Strip. §6 Panel Schedule as photographed (Pos · Label · Handle · Poles · Classification), with a counts
  note covering breakers, spaces occupied, open spaces, the adjacent-pair finding, and directory symmetry. §7 Service
  Utilization (submitted method in bold, cross-check muted, a 220.87 row). §8 Preparation & Review (the template ATTRIB
  block).
- **Page 4.** Strip. §9 NEC 680 & Jurisdictional Requirements. §10 Basis of Calculation, as a provenance table.
  §11 Exhibits: Exhibit B (panel photo) and Exhibit A (site plan) side by side. In DRAFT, the Exhibit B box is reserved.

Provenance chips go on every input row: MEASURED green · DERIVED blue · BOUNDED teal · ASSUMED amber · PENDING orange.

Verdict color: green when the submitted method passes on measured inputs (a bounded input counts as earned), worded
plainly with the utilization and headroom as the headline. Amber for DRAFT or assumed inventory, or for a bound-limited
case: label it "basis of approval" and name the method that closes it (for example the 220.87 threshold). Red only for a
genuine earned failure. Never print FAIL on a bound.

### Build procedure

1. **Pull the proven code from the Project (`claude/`):** `VOLTSPEC_REPORT_TEMPLATE_v4_2026-10-01.py` (save it as
   `report_template.py`), `VOLTSPEC_REPORT_BUILDER_REFERENCE_2026-10-01.py` (copy it once per job), and
   `VOLTSPEC_RENDER_VERIFY_2026-10-01.py`. Use `seal.b64` from the skill's assets. For the white seal, use
   `assets/seal_white.b64` if present. Otherwise build it from the Project file `omni_seal_white.png` as a
   `data:image/png;base64,…` URI.
2. **If the Project is unreachable, patch `assets/report_template.py` yourself.** (a) In `build()` on page 1, add
   `if cfg.get('masthead'): p.append(cfg['masthead'])` before `hdr()`. (b) After each
   `p.append('<div class="page pb">')`, add `if cfg.get('strip'): p.append(cfg['strip'])`. (c) Remove the
   `<div class="seal">` element from `hdr()`; the masthead carries the page-1 logo.
3. **Write the numbers block first.** Compute every value, then `assert` each headline number against an independent
   Python recomputation. Section HTML reads only from those variables. Type no number into prose unless it comes from a
   variable (code-section references excepted).
4. **Exhibits:** the panel photo and the site plan (rasterize the site plan page with `pdftoppm -r 110`). Thumbnail each
   to 1000×1400, save as JPEG q78, and inline as base64.
5. **Render with the helper's `render()`**, which uses `prefer_css_page_size=True` with margin 0. **Never pass margins
   to `pg.pdf`.** The template's `@page` rule already sets .4/.45 in, and the two stack: usable height drops to about
   12.4 in and page 3 spills onto a 5th page.
6. **`verify()` must print ALL PASS.** It checks 4 pages and `Page n of 4` on each page in order. The must-list is every
   headline number plus the identifiers (address, parcel, permit, main breaker, meter). The stale-list is the previous
   issue's numbers plus the known traps (12.4 A pump, 4,500 WH on a gas house, "DRAFT" on a REV or FINAL). Matching
   runs on whitespace-collapsed text because pypdf drops spaces.
7. **On overflow, run `page_heights()`** (budget about 13.2 in per page). Fix in this order: shrink the schedule table
   to 7.3 pt, tighten the notes, then move §9 NEC 680 onto page 4. If a page comes out blank, lower the exhibit photo
   max-height and keep break-inside.
8. **`rasterize()` pages 1 and 4 and look at them.** Confirm one logo on page 1, the masthead and strips present, the
   right verdict color, and both exhibits rendered.
9. **Deliver.** Send the PDF with SendUserFile. Write or update
   `claude/VOLTSPEC_<CLIENT>_<PERMIT>_LOADCALC_WORKSHEET_<YYYY-MM-DD_HHMM>.md` in the Project with the numbers of record,
   the panel read, the verdict text, the frozen fixture, and residual field items. Mirror it locally per the two-copy
   rule when the linked device has the workspace.

## Inputs required

| Input | Source | If missing |
|---|---|---|
| Panel photographs | Site visit | Render DRAFT mode, list the 5-shot set, finalize on receipt |
| Conditioned floor area | Aaron/homeowner > builder record > **web-search the address** (Redfin property pages carry living area, beds/baths, year, HVAC notes; Zillow/Trulia/Coldwell snippets) > county | Assumed value with ±2.2 A per 500 ft² sensitivity. **Cross-check any sourced sqft against the directory**: the bedroom/bath circuit map contradicts a wrong listing (a 2BR directory refutes a 2,663 ft² comp; 3 AFCI bedroom circuits corroborated Martin's 3BR record) |
| Pool equipment list | Omni .xlsx / CRM / Will Call screenshot | Read every row; **confirm quantities on duplicate part rows**, since cropped screenshots create phantom second pumps |
| Homerun length | Designer, or the site-plan electric-line note ("#8 AWG, 18" deep, SCH40, 40AMPs, 75 L.F.") | Ask; carry the plan value as derived until confirmed |
| Site plan / permit PDF | Permit set | Read it for the existing service rating, gas main, feeder route, pad location, and any AHJ markup (the markup summary page holds the reviewer's comment) |
| Jurisdiction | CRM / plan header | Default Town of Oro Valley. **Verify the CRM zip against the listing**; CRM zips are sometimes wrong (85757 vs 85747, Banducci) |

## Step 1 — Read the panel. Do not trust prior OCR.

Crop each breaker column and zoom 3–6×. Website output is a hypothesis, not evidence.

**Enhancement recipe (proven):** for shadowed handle stamps, brightness alone fails. Use **CLAHE (clipLimit 4, tile 8×8)
plus a gamma 0.5–0.8 shadow lift** in OpenCV (LAB L-channel), then read glyph shapes: 3 has a double bump, 4 an open
angular top, 5 a flat top. State which digits the glyphs *exclude*, not just the read. Crop the main, each column in
upper/mid/lower bands, and any stickers.

**Main breaker rating: don't fight a shadowed handle.** Two independent derivations beat one dark photo: the door-label
or breaker **catalog number encodes it** (Square D SC42M200PS → M200 = 200 A; Eaton BWH2200 = 200 A 2-pole, handle
stamped 200), and the meter class (Form 2S **CL200** = 200 A service class). Two sources make it measured; one makes it
derived. Say which. The site-plan "EXISTING 200AMP" note is a third source.

Record every breaker: position, label, handle amperage, poles. State three counts explicitly: **breakers** (a 2-pole
counts as one), **spaces occupied** (a 2-pole counts as two), and **spaces total and open**. **Look behind filler plates
and blank covers:** Martin's adjacent open pair sat behind a filler at the bottom of the right column. Whether an
**adjacent open pair** exists decides the feeder architecture (Step 4). CTL panels at their circuit limit take no tandems.

Tag every input with provenance (measured / derived / bounded / assumed / pending); these render as chips.

**Unlabeled circuits:** infer identity by directory symmetry before defaulting (a Next Gen directory mirroring every
appliance except the dishwasher names the unlabeled 20 A). Classify identically either way so the guess is calc-neutral,
and say so. A 15 A unlabeled GFCI-type circuit is carried at the dedicated convention (990 VA) and flagged for field ID.

Also read: manufacturer, meter make/class/AMI (Landis+Gyr FOCUS + Gridstream RF = recorded demand available for 220.87),
gas evidence, **job or installer stickers (they often carry the address: a panel-to-address match)**, and **any hand
markings**. "NON-BONDED" is a field-verify item against 250.24(B). "Non-metallic water plumbing / no water bond" is
informational under 250.52, since a plastic water service provides no water-pipe electrode.

## Step 2 — Classify, then apply NEC 220 Part III / IRC E3602

**A. General lighting.** Area × 3 VA + SA circuits × 1,500 + laundry × 1,500, with the 220.42 factor (first 3,000 @ 100%,
the rest @ 35%). Count SA and laundry circuits **from the directory**: two kitchen GFIs = 2 SA circuits; two kitchens =
4; two laundries = 2 (Next Gen homes). General lighting/receptacle, bath, garage, outside GFCI, AFCI bedroom, and smoke
circuits = 0 VA (all in the base).

**B. Appliances**

| Load | Rule |
|---|---|
| One range | Table 220.55 Col C = 8,000 VA |
| Separate oven + cooktop | Count appliances, index Col C **once**: two units = 11,000, not 8,000 each |
| Dryer(s) | 220.54, 5,000 VA each; Table 220.54 = 100% through 4 units |
| Fastened appliances | 220.53 nameplate; 75% only at four or more units |
| Dedicated non-general 120V circuit | amps × 120 × 55%: 20 A = 1,320, 15 A = 990 (fridge, jetted tub, disposal, microwave, irrigation, dedicated outlets). No double discount with 220.53 |
| **Existing spa / hot tub (2-pole, often GFCI)** | **Existing load.** Nameplate if available, else breaker × 240 × 0.80 (bounded). Martin: 50 A 2P GFCI = 9,600 VA. An AHJ asking for "all existing loads" means this one |

**Nameplate rule (Aaron-confirmed):** the nameplate wins when present. Nameplates are usually absent; that is normal, so
use the rules above without a flag. **A known model number substitutes for a missing nameplate**: pull MCA/MOCP from
the manufacturer spec sheet and tag it measured.

**C. HVAC.** 220.60, the larger of heating or cooling. With no condenser nameplate, use `breaker × 240 × 0.80` (a bound;
label it **bounded**). A detected breaker always caps a sqft estimate. Add a furnace-blower allowance (1,320 VA assumed)
when a split system's blower circuit is unlabeled. **Package-unit heuristic:** A/C 2-poles with *no* furnace or
air-handler circuit anywhere on a production build means gas or heat-pump package units, where each circuit already
feeds its own blower; add no allowance. (Martin: two 50 A 2P A/C, zero furnace circuits, listing "dual zoned heat pump".)
Field-confirm to refine, and never let the ambiguity block a verdict that passes either way.

**Vocabulary:** unqualified "blower" in this business means **spa/jet air blower** (pool side). Say "furnace blower"
explicitly. This collision has already burned one revision cycle.

**Water heater.** Count it only with a 240V 2-pole circuit in evidence. No WH circuit plus a gas main/gas circuits = gas
house: add nothing, chip it measured.

**Method choice and cross-checks.**
- Standard (E3602 / 220 Part III) governs when it passes.
- **Optional (E3602 / 220.82):** 10,000 @ 100% plus the remainder @ 40%, with **A/C at 100% after the factor**
  (220.82(C)). When multiple bounded 240V loads (2× A/C plus a spa) push Standard over on paper, submit Optional, which
  E3602 permits, and print Standard-at-bounds as the bound artifact. Martin: Standard-at-bounds 229.5 A; Optional
  174.2 A dwelling + 15.8 A pool = 190.0 A = 95.0% on 200 A, green.
- When both methods exceed the service **at bounds**, do not print FAIL. The bound is the artifact, not the house. Go to
  Method C.

**Method C (NEC 220.87, the no-nameplate closer).** 1.25 × the highest demand recorded over 12 months + the new load.
AMI meters (Landis+Gyr FOCUS, Gridstream RF; TEP/UniSource) record it, and the homeowner exports usage history from the
utility portal. Print the **pass threshold**, (service VA − new load VA) ÷ 1.25 ("passes at any recorded peak ≤ X kW"),
rather than an unearned verdict, and close it when the number arrives. In AHJ mode, print it whenever the meter is AMI.

## Step 3 — Pool equipment (NEC 430.24 / 440 / 680)

Pump × 1.25 (largest motor, continuous). **Use the 230V amp figure, not 208V:** IntelliFlo3 VSF 3HP (011075/011076) =
11.2 A @ 230 V. The 12.4 A figure is the 208 V rating and is a known trap (Equipment DB audit 2026-09-09).
**Heat pump at manufacturer MCA × 1.00** (MCA already carries the compressor 125%), with MCA from the spec sheet by model
number (UltraTemp 140/460934 = MCA 43 A, MOCP 50 A; ETi hybrid 460969 = MCA 42 A, not the DB's 15). IntelliChlor Power
Center (520556) = 220 W / 1.0 A @ 220–240 V × 1.25 (it runs with the pump). Light transformer VA × 1.25; LEDs live on
the secondary = 0. IntelliCenter controls ≈ 100 VA nominal. **No spa jet blower unless it appears on the equipment
list.** Sensors (COM-30-747), autofill/Levler, deck drains = 0.

## Step 4 — Feeder

Ampacity per 310.16 @ 75°C; EGC per 250.122, **insulated Cu per 680.25(B)** full length. VD = 2·L·I·R/1000 at **both**
the calc load and full OCPD, both under 3%. Cu R in Ω/kft: #10 1.24 · #8 0.778 · #6 0.491 · #4 0.308. Fill ≤ 40%. Add an
ambient note for sun-exposed runs: spec buried/shaded or upsize.

**When the site plan already specifies the feeder** (Martin: 40 A 2P, #8 Cu, Sch 40, 75 LF), §5 *validates* the plan
design row by row (landing · OCPD · ampacity · VD at both · EGC · disconnect) rather than redesigning it.

**Two architectures; the open-pair question decides:**
- **Open adjacent pair exists** → one feeder breaker direct to the pool panel. If the equipment list includes an
  automation load center (IntelliCenter i5P/i8P), **it is the pool panel**; no extra sub.
- **Panel full (42/42, no tandems)** → the **relocation play**: move two adjacent 1-pole circuits (garage GFCIs are the
  usual donors; check whether they already sit on an adjacent pair) to a small sub beside the main, land the 2-pole
  feeder in the freed pair, and extend to the pool sub. Spec both segments.

**Sizing intent:** code minimum vs future-proof is a design choice. A 50 A/#8 run on a pump-only job makes the pad
heat-pump-ready for trivial copper cost (the certainty upsell). Flag when the OCPD sits within about 2% of the calc load:
legal (all components pre-factored), but zero paper headroom for pad additions. Offer the next size up as a decision,
not a default.

## Step 5 — Verify before delivering

Recompute every total in Python and confirm:
- [ ] Every classified VA appears in the total. **240V loads are the drop risk**, existing spas included
- [ ] Subtotals sum; amps = VA ÷ 240; utilization = total ÷ service
- [ ] Spaces vs breakers vs open stated as three numbers
- [ ] Feeder architecture matches the open-pair finding
- [ ] The submitted method is stated, and the cross-check is labeled as a cross-check
- [ ] The PDF passes the build-procedure gate (steps 6–8): 4 pages, footers in order, must-list present, stale-list
  absent, previews inspected
- [ ] **On any revision, assert that the new PDF contains every revised value AND none of the stale ones** (grep both
  directions; silent stale numbers are silent-wrong)
- [ ] Freeze the job's dwelling/pool/combined VA as regression fixtures in the worksheet

Fixtures (±1 VA / ±0.1 A; fixture edits are never a fix): Mohrlock 28,391 · Morales 35,330 · **Banducci 58,542 dwl /
3,845 pool** · **Dunham 30,126 dwl / 14,265 pool / 185.0 A combined** · **Martin (Oro Valley #2602002) 41,807.2 dwl
Optional / 55,090.3 Standard-at-bounds / 3,785 pool / 45,592.2 combined / 190.0 A / 95.0% on 200 A / 220.87 threshold
35,372 VA**.

## Step 6 — Render

Follow the build procedure in "The Deliverable" above. Seals were rebuilt 2026-08-12 from the 6248 px vector master
(LOGO_-_OMNI_-_FOREST_vector-2024): the dark line-art seal for light backgrounds (`assets/seal.b64`, used on page 2–4
headers and the attribution block) and the white line-art seal for the espresso masthead. Both are analytically masked,
with mathematically zero pixels beyond the circle radius. **Do not regress to any prior raster seal.** The masthead
breadcrumb takes client ("THE MARTINS") and permit/job number ("PERMIT #2602002"). The template uses a system font stack
(offline-safe). Four legal pages, rendered with Chromium; never use the print dialog. Photos are JPEG q78 at 1000 px,
inline.

## Voice

No hedging and no confidence language. Basis of Calculation with provenance chips is engineering practice, not
disclaiming. One scope line ("Not a sealed engineering document."). Seal plus omnipoolsaz.com on every page; the
Preparation & Review block attributes the work to the Omni platform with management approval. AHJ mode is formal and
code-cited; homeowner mode leads with the pool's amp adder.

## Known failure modes in the omnipoolsaz.com calculator

1. KNOWN_240V classified but never summed (13,000–21,000 VA understatement)
2. Sqft default renders a headline number instead of suppressing it
3. Breakers counted as slots
4. 1-pole circuits classified 240V (no pole guard)
5. Laundry classified general (−1,500 VA)
6. HVAC markers at 0 VA while a sqft estimate overrides a detected breaker
7. 220.82 runs A/C through the 40% factor
8. Buffer mislabeled NEC 220.12

Status at 2026-08-13 on `nebula-organizer` main: #1 fixed (Batch 2), #6 fixed (B4-1), the WH phantom on gas houses fixed
(B4-2), and the buffer removed from permit math (B4-3). The rest are open. Always recompute a site output yourself before
trusting it.