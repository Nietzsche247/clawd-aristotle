---
name: "omni-pool-plan-audit"
description: "Audit a residential in-ground pool plan (PDF or image) against ISPSC Chapter 3 and 8, A.R.S. 36-1681, and the adopted code of the specific southern Arizona AHJ. Use when reviewing an Omni plan before submittal or a competitor plan a homeowner brought in, when asked about pool barrier height, setbacks, step and riser geometry, shade structure or pool house setbacks, when running a CodeSpec feasibility report, or when resolving which jurisdiction and zoning district govern a job address."
---

# Omni Residential Pool Plan Audit

## WHERE EVERYTHING LIVES. Read this block before doing anything else.

Aaron will not remember these paths and should not have to. Any session that opens this
skill starts here.

**Engine and data, on nietzsche2025:**

| What | Path |
|---|---|
| AHJ, zoning and setback resolver | `C:\Users\aaron\clawd-shared\pool-code\ahj_resolve.py` |
| What sets back and what does not | `C:\Users\aaron\clawd-shared\pool-code\structures.py` |
| Code tracker workbook, source of truth | `C:\Users\aaron\clawd-shared\pool-code\OMNI_Residential_Pool_Code_Tracker_v6.xlsx` |
| CodeSpec report engine | `C:\Users\aaron\clawd-shared\site-intelligence\codespec\codespec.py` |
| CodeSpec CSS and PDF template | `C:\Users\aaron\clawd-shared\site-intelligence\codespec\codespec_report.py` |
| Seal assets, pre-colored PNG base64 | `...\codespec\assets\seal_gold.b64`, `seal_golddark.b64` |
| Generated reports | `...\codespec\out\` |

**Google Drive mirror, reachable from Aaron's phone:**
`G:\My Drive\NorthStar Projects\pool-code\` and `G:\My Drive\NorthStar Projects\site-intelligence\codespec\`

**TRAP, already cost one session:** `C:\Users\Aaron\My Drive` is a DEAD local folder, not
Drive. The live Drive is the `G:` drive. Never mirror to the `C:` path.

**Decision and correction record.** These live in the claude.ai Project "Omni-The Company"
under `claude/`, mirrored to `C:\North_Star_Projects\claude\` and
`G:\My Drive\NorthStar Projects\claude\`. Read the relevant one BEFORE working the topic,
not after:

| Doc | Read it when |
|---|---|
| `CODESPEC_INTEGRATION_READINESS_2026-09-10.md` | ANY talk of putting CodeSpec on omnipoolsaz.com, a server, a form or a CRM. Carries the target architecture, the readiness checklist, and what NOT to do yet. |
| `CORRECTION_Marana_Pool_Setback_2026-09-10.md` | Before touching anything Marana. Explains why Marana has no pool setback and why the Tortolita Preserve lots are the exception. |
| `CODESPEC_Structures_Page_2026-09-10.md` | Before touching the accessory or shade structure logic. Carries the walls hinge, the Pima 3 ft rule and the Oro Valley gap. |
| `CODESPEC_v1_Feasibility_2026-09-10.md` | Before changing the report layout or the Site Intelligence design system. |
| `DESIGNER_SOP_AHJ_Setback_Resolution_2026-09-10.md` | When a designer, not an agent, needs the manual procedure. |
| `CHANGELOG_Pool_Code_Tracker_v6_2026-09-10.md` | Before editing the workbook. |

**How to run it:**

```
python ahj_resolve.py "8880 N Camino Coronado, Tucson AZ 85704"
python structures.py "8880 N Camino Coronado, Tucson AZ 85704"
python codespec.py "8880 N Camino Coronado, Tucson AZ 85704" --client "The Bakers" --names "Michael and Jennifer Baker" --job 2026-1204
python codespec.py --apn 22509014D --out out\CODESPEC_Name_YYYY-MM-DD
```

Aaron's PDF viewer holds output files open, which throws `PermissionError: [Errno 13]` on
rerun. Use `--out` with a fresh name rather than asking him to close anything.

---

Source of truth for code data: the v6 workbook above. Current as of the v6 verification pass
of 2026-09-10, the v6.1 Marana setback correction, and the accessory-structure pass of the
same date. If the workbook is reachable via Desktop Commander, read the JURISDICTIONS tab and
let it override anything here. If it is not reachable, this file stands alone.

## 0. Resolve the site first. Do not guess the jurisdiction.

`ahj_resolve.py` returns the authority, zoning district or PAD, barrier DESIGN TO height and
all three pool setbacks. `structures.py` returns the second half of the answer: what every
OTHER improvement on the lot has to hold. Run both before any audit where the address is
known. Stdlib only, no API key, no install.

How it resolves, and the traps:

- Geocode: Pima County official address points, which are rooftop. Census `onelineaddress` is the fallback and is street-centerline interpolated, so it can land in the right of way and return no zoning. When that happens, re-run with the APN.
- One call does most of it: Pima `LandRecords/MapServer/12` returns `PARCEL`, `JURIS_OL` and `CURZONE_OL` together.
- Jurisdiction fallback: Pima `Boundaries/MapServer/11`, fields `NAME` and `INCORP`.
- Oro Valley: `Find_My_Zoning` FeatureServer layer 3 is BASE zoning only. PAD land is a hole in that layer and lives on layer 1, which carries `PAD_NAME` and `DSGNATION`. Query layer 1 whenever layer 3 comes back empty.
- Outside Pima: Pinal `Zoning_2010/MapServer/0`. Its `ZONING` field is an integer with a coded-value domain. Integer codes 51 through 62 are city names, not districts, and mean the lot sits inside an incorporated city where Pinal County has no authority.
- On the Pima parcel layer, `MAIL1` through `ZIP` are the OWNER'S mailing address, not the job site. Never use them.
- The Marana portal 403s a request with no User-Agent. Send one.

Output fields that change how you report:

- `no_pool_setback: true` means the jurisdiction publishes NO pool-to-property-line setback. That is a finding, not a gap. Report it VERIFIED, never UNRESOLVED.
- `setback_datum` is what the authority itself says the setback is measured to. If it is absent, the authority did not say. Write that.

## 1. Scope gate. Run this second.

Residential in-ground pools only.

If the plan is a public, semipublic, commercial, HOA common-area, apartment or hotel pool, STOP. Those are governed by A.A.C. Title 18 Ch. 5 Art. 2 and permitted through ADEQ. None of the rules below apply. Say so and stop.

## 2. Order of operations

1. Resolve the site (section 0).
2. Confirm residential in-ground.
3. Confirm the REAL AHJ from section 3.
4. Read the DESIGN TO barrier figure and the pool setbacks for that AHJ and district.
5. Read the ACCESSORY structure line from section 4B. It is almost never the same number, and it is where plans get denied.
6. Extract the values named in section 7 from the plan.
7. Evaluate. Report in the format in section 9.

What beats what: the AHJ row beats the generic rule. A specific plan or PAD beats the base district. A dimension on the plan beats an assumption. A value not on the plan is MISSING, not FAIL.

## 3. AHJ table, v6 verified 2026-09-10

DESIGN TO is the barrier height plan review enforces.

| Jurisdiction | Real AHJ | ISPSC edition | DESIGN TO (in) | Pool setback, side and rear |
|---|---|---|---|---|
| Pima County | Pima Co. Development Services | 2024 | 48 | 4 ft, plus the zone front yard. PC Zoning 18.07.030(D)(1)(a) |
| Tucson | City of Tucson PDSD | 2024 | 48 | UNRESOLVED. Ask PDSD |
| Oro Valley | Town of Oro Valley CED | 2024 | 60 | 5 ft rear; front and side per zone, see section 4 |
| Marana | Town of Marana Dev. Services | 2024 | 60 | NONE PUBLISHED. Specific plan lots are the exception. See section 4A |
| Sahuarita | Town of Sahuarita | 2024 | 60 | 4 ft to the EDGE OF WATER |
| South Tucson | City of South Tucson | 2018 family, edition not stated | 60 | UNRESOLVED. Zoning Ch. 24 |
| Pinal County | Pinal Co. Building Safety | 2018 | 60 | UNRESOLVED and ambiguous. Do not design from it |
| SaddleBrooke | Pinal Co. Building Safety | 2018 | 60 | See Pinal County |
| Eagle Crest Ranch | Pinal Co. Building Safety | 2018 | 60 | See Pinal County |
| Cochise County | Cochise Co. Dev. Services | 2024, eff. 2026-09-01 | 60 | 7 ft, edge of POOL to any line, side and rear only |
| Sierra Vista | City of Sierra Vista | 2018 | 60 (no number published) | 4 ft to any lot line, not in a required front or side yard |
| Benson | City of Benson | 2024 | 60 | 5 ft to any lot line, not in a required front or side yard |
| Santa Cruz County | SC Co. Community Development | NONE ADOPTED. Zoning Sec. 1600 governs | 60 | 7.5 ft R zones, 15 ft GR-40/GR/SR/B-1/B-2/M-1, side and rear only |
| Rio Rico | SC Co. Community Development | NONE ADOPTED | 60 | See Santa Cruz County |
| Tubac | SC Co. Community Development | NONE ADOPTED | 60 | See Santa Cruz County |

Only Pima County and Tucson are 48 in jurisdictions. Everything else is 60. Never carry one jurisdiction's figure into another.

### Communities that are not authorities

- SaddleBrooke is an unincorporated Pinal County CDP with a Tucson mailing address. Not Pima County, not Oro Valley.
- SaddleBrooke Ranch (Oracle 85623 addresses) is inside the same SaddleBrooke CDP and is also Pinal County. It is NOT on the Oro Valley side (verified 2026-11-13, Census TIGERweb and geocoder). Oracle is an unincorporated Pinal CDP.
- ZIP and mailing city never decide the AHJ: 85739 = SaddleBrooke (Pinal) or Catalina (unincorporated Pima, 48 in); 85713 = Tucson or the City of South Tucson; 85629 "Sahuarita" can be unincorporated Pima; 85602 "Benson" can be unincorporated Cochise. Street names never map ("Oracle Rd", "Benson Hwy", "S Tucson Blvd", "Sahuarita Rd").
- Pinal incorporated towns (Mammoth, San Tan Valley, Kearny, Superior) and tribal land are not Pinal County or county jurisdiction: resolve them separately.
- Benson: the City issues, reviews and inspects with its own staff (2024 ISPSC and 2023 NEC by Ord. 645, applications after 2026-05-13); a 2021 Cochise IGA is a backstop only.
- For HOW to submit, book inspections, phone numbers, logins and cutoffs per AHJ, read claude/omni-permit-desk/references/jurisdictions.md (verified 2026-11-13). This skill decides what the plan must show; that file decides how it gets filed.
- Eagle Crest Ranch, 966 homes north of Edwin Road, is ENTIRELY Pinal County. Not split. Its own HOA page says Pima County and is wrong.
- Rio Rico and Tubac are unincorporated Santa Cruz County CDPs.
- Sierra Vista, Benson and Sahuarita are their own AHJs and do NOT follow their county.

### Jurisdiction quirks that get missed

- Cochise County: Zoning Sec. 2.51.140 (legacy Sec. 1816) requires ALL NEW POOLS to have a cover, used when the pool is not in use, as a water conservation measure. Submittal item.
- Sierra Vista: UDO 151.04.009(E) requires new pools, spas and hot tubs to have a cover of SOLID, not mesh, design. Stricter than Cochise.
- Sahuarita: the barrier must be in place before a fiberglass pool is set.
- Santa Cruz County: no ISPSC adoption at all. Every Chapter 8 geometry rule below is NOT EVALUATED there. Zoning Sec. 1600 governs barriers and lists unacceptable materials by name, including natural hedgerow with no exceptions.
- Oro Valley: its ISPSC amendment ADDS 809.9.1 on underwater seats, benches and tanning ledges. See section 8.
- Pima County: equipment must be 4 ft minimum from a required barrier, and no pool structure may fall inside a 45 degree line from the bottom of any footing.
- Marana: publishes no pool setback at all. Read section 4A first.

### Regulated-pool width trigger, by jurisdiction

Water 18 in or more deep at any point, intended for swimming, AND wider than:

- 8 ft: Tucson, Pima County, Sahuarita
- 4 ft: South Tucson
- 8 ft: A.R.S. 36-1681 statewide default
- Santa Cruz County Sec. 1600 has no width trigger, depth only

## 4. Oro Valley setbacks. The zone is the answer.

ZC 25.2.F: no in-ground pool or spa closer than 5 ft to any REAR line; aboveground spa 3 ft rear; and pools are subject to the **FRONT AND SIDE** setbacks of the zone. Front binds too, which is easy to miss, and in R1-144 that is 50 ft.

Base districts, ZC Table 23-2A at s.23.4:

| District | Side | Rear | Front |
|---|---|---|---|
| R1-300 | 20 | 50 | 50 |
| R1-144 | 20 | 50 | 50 |
| R1-72 | 35 | 50 | 50 |
| R1-43 | 20 | 40 | 30 |
| R1-36 | 15 | 40 | 30 |
| R1-20 | 15 | 30 | 30 |
| R1-10 | 10 | 25 | 25 |
| R1-7 | 7.5 | 20 | 20 |
| R-6 | 20 | 20 | 30 |
| SDH-6 | 15 first side / 5 second side | 25 | 20 |
| R-4, R-4R, R-S | perimeter driven, no flat number | | |

The REAR column is reference only. For a pool the rear is 5 ft.

SDH-6 caution: Table 23-2A does not say which side takes the 15. ZC 23.6.J.4.d.ii says 5 right and 15 left as viewed from the front, but only for replacement dwellings. Confirm with the PZA before siting on SDH-6.

Perimeter-driven districts: R-4 is 30 ft abutting R-1, 10 ft abutting others, 20 ft minimum from a street (23.7.B.3). R-4R is 100 ft from perimeter streets and from any R-1 line, 50 ft other, 30 ft minimum at all perimeters (23.7.C.3). R-S is 40 ft abutting R-1 or R-4, 20 ft abutting others (23.7.D.5).

### PAD lots. The PAD text overrides.

ZC 24.4.C.3.a and 24.4.C.4.g: the PAD sets its own yards and beats the base district wherever it speaks.

Rancho Vistoso PAD III.B, the biggest PAD in town:

| Category | Side | Rear | Front |
|---|---|---|---|
| VLDR, Very Low Density 0-1 RAC | 20 | 40 | 30 |
| LDR, Low Density 1-3 RAC | 8 | 25 | 20 (15 with a side-entry garage) |
| MDR, Medium Density 3-6 RAC | 5, or 0 common wall / zero lot line | 10 | 20 |
| MHDR, Medium High 6-8 RAC | 5, or 0 common wall / zero lot line | 5 | 20 |
| HDR, High Density 8-17 RAC | 5, or 0 common wall / zero lot line | 5 | 20 |

La Reserve PAD 1.6: Area B side 10, rear 10, front 20. Area C detached side 5, rear 15, front 15; attached units carry no yard but a site setback of 25 ft one story or 35 ft two story where Area C abuts Area B, 10 ft elsewhere.

Rancho Vistoso also carries dozens of parcel-level amendment ordinances that reduce yards below the category figure. Check the recorded final plat and any amendment for the parcel.

Other OV PADs with no published table on file: Capella, Catalina Shadows, El Conquistador Country Club, El Corredor, Monterra Hills, Mastro, Nakoma Sky, Oro Valley Town Centre, Rivers Edge, Rooney Ranch, Steam Pump Ranch, Villages of La Canada, Vista del Oro, Westward Look. For these, name the PAD and its designation and route to PAD TEXT REQUIRED at orovalley.town.codes/AreaPlans/PAD_Map. There is no separate Stone Canyon PAD; it sits inside Rancho Vistoso.

### Four things that beat the district number in Oro Valley

1. **ESOS.** Where Environmentally Sensitive Open Space is mapped on the lot, pools take **20 ft** (ZC 27.10.F.3.b), reducible to no less than 5 ft at PZA discretion, and the MORE RESTRICTIVE setback wins. Not in the GIS resolver. Check it every time.
2. **Multiple frontage.** 20 ft must be held adjacent to ANY public or private street (ZC 23.5.C.1.b), reducible by the PZA and Town Engineer but never below the district side setback. On an R1-7 corner lot that is 20 ft, not 7.5.
3. **Sight visibility triangle.** Nothing over 2 ft tall inside the triangle formed by 25 ft along both the front and side lot lines (ZC 23.5.A.2).
4. **PAD.** See above.

Other Oro Valley items: a wall built as a required pool barrier may be 5 ft tall within the front yard setback, above the normal 4 ft 6 in limit (ZC 23.6.A.3.a.i.d); side and rear walls up to 7 ft may sit on the property line. ZC 25.2.F.4, a pool wall closer to the line than the pool is deep, is a discretionary plan-review hook with no published number: budget the engineer for a surcharge and lateral earth pressure analysis and a thickened wall and footing, and expect a separate retaining wall permit if a property line wall falls in the influence zone. Setbacks are measured to the nearest element INCLUDING ROOF OVERHANGS (23.5.C.1.a). A 2024 administrative reduction exists at ZC 23.5.C.2.i, under 10 percent to a minimum of 5 ft, unopposed only; any unresolved written objection is a mandatory denial, and it cannot be used to increase coverage for a detached accessory structure.

## 4A. Marana. There is no pool setback. Corrected 2026-09-10.

### Base-zoned Marana lots

Marana publishes NO pool-to-property-line setback. The chain:

- 17-1-6 defines **Setback** as the minimum distance a **BUILDING** must be set back from a property line.
- 17-1-6 defines **Building** as a structure having a **roof and walls**. A pool has neither.
- 17-1-6 defines **Yard** as unoccupied and unobstructed **from the ground upward to the sky**. An in-ground pool does not obstruct upward.
- 17-1-6 writes **on-grade slabs, walks, driveways, landscaping and fences OUT of the definition of Structure entirely**. Pool decking is reached by nothing. Note the asymmetry: a masonry WALL is a structure, a non-cementitious FENCE is not.
- The Town's Pool and Spa submittal checklist, rev. 3/24/2021, publishes no pool-to-line setback. Its only property-line number is **3 ft for equipment providing a means to climb**.

On a base-zoned Marana lot, report the pool setback as **NONE PUBLISHED, VERIFIED**, cite 17-1-6 and the checklist, and move to what actually binds: recorded easements, a platted building envelope, the recorded CC&Rs (usually the only document with a number in it), the 3 ft equipment rule, 17-11-7 which excludes pools from a platted landscape buffer, 17-6-2(A) sight visibility at 45 ft, and 17-6-2(B) which measures front and side from the PLANNED right of way on a lot abutting a general-plan or specific-plan street.

Marana publishes **no maximum wall height** for single-family anywhere in Title 17, so the CC&Rs and the subdivision theme wall are the real limit. 18-4-2(B) references a "Town of Marana fencing height standard" that is not published in Title 17; it may be a Development Services handout. Barbed, razor and electrified fencing are prohibited on residential land, 18-4-2.

### Specific plan lots are the exception

Under 17-4-15(A) and (C) a specific plan carries its own development standards. Where the SP setback block is **unqualified**, it reaches the pool AND every shade structure on the lot.

**The Estate Lots at Tortolita Preserve**, Marana Ord. 2003.11, adopted 2003-06-03:

| Item | Figure | Cite |
|---|---|---|
| Side | 10 ft | SP III.D.1.d(3) |
| Rear | 20 ft | SP III.D.1.d(3) |
| Front | 20 ft | SP III.D.1.d(3) |
| Perimeter, at the project boundary | 30 ft | SP III.D.1.d(4) |
| Disturbance cap per lot | 15,000 sq ft | SP III.D.1.d(2) |

Why it reaches the pool: the block sits under heading "d. Development Standards," which governs all of III.D.1 "Residential" including the accessory uses in III.D.1.b that expressly list swimming pools. The block does not say building, while item (5) of the same list DOES say "Maximum BUILDING Height: 30 feet." The plan drew the distinction where it meant one. Its stated rationale ties setbacks to ground disturbance: minimal standards "in order to allow flexibility in setting individual lot clearing limits."

**The 15,000 sq ft disturbance cap binds harder than any yard.** About 13.8 percent of a 2.5 acre lot, drawn on the recorded final plat rather than in the code, and III.D.1.b states no accessory use may increase it. Pull the plat, Garden Estates Amended, Pima County Map and Plat Bk 60 Pg 43, measure what is already disturbed, and size the pool and decking to what is left. A pool that clears every yard can still fail here.

**HOA is a permitting step on these lots.** SP V.D requires Design Review Committee approval BEFORE submittal to the Town, and III.D.1.d(8) requires HOA committee approval "in addition to the normal Town of Marana approval process." Final plat approved by Marana Resolution 2004-145, 2004-10-19, Garden Estates, 25 lots, conditioned on the Town accepting the CC&Rs. Sequence the job ARC first, Town second.

Parts of some lots sit inside the 100-year floodplain limits; Marana's amended ISPSC 304 requires floodplain authorization where that is the case.

For any other Marana specific plan with no table on file, route to SPECIFIC PLAN TEXT REQUIRED and pull the plan from archiverecords.maranaaz.gov, Specific Plans folder.

### History, know it before arguing it

Ord. 93.05 (1993) said "building **or structure**." Ord. 2003.16 (2003) carried dual setback definitions. The current text is building only. That reads as an omission that hardened, not a deliberate deregulation, so a plans examiner can push back. 17-6-2(B) is the one place the code speaks of a setback for a "building or structure," which a reviewer can use. Where a design depends on being within a few feet of a line, get a written zoning interpretation from Marana Development Services, permits@maranaAZ.gov, 520-382-2600, and keep it in the job file.

### Lot coverage

17-1-6 defines lot coverage as "the area of a site occupied by structures and other buildings," with no pool carve-out, so as written the pool shell counts: 40 percent in R-180 through R-36, 50 percent in R-16 through R-6, 75 percent in R-5 to R-3. Confirm how Marana administers it before it bites on a small lot.

## 4B. What sets back, and what does not

**The pool is the easy part. The shade structure is what gets denied.** Every jurisdiction draws the line in a different place and none of them draw it where a homeowner expects. Answer this at feasibility, before a contract, not at plan review. `structures.py` emits this table per site.

### Marana: the hinge is the number of walls

Table 4 at 17-4-5(B)(7) has a dedicated row: **"Rear and side - covered patio structure open on at least three sides."** That is the ramada row. A ramada is NOT a building in Marana, because Building requires a roof AND walls.

| What is built | Row it lands on | R-16 to R-3 | R-36 | R-180/144/80 |
|---|---|---|---|---|
| Pool shell, spa | none exists | None published | None published | None published |
| Decking, slabs, walks at grade | not even a structure | None | None | None |
| Ramada or pergola, roof and posts | Covered patio structure | 5 | 10 | 20 |
| Outdoor kitchen, roof + ONE wall | Covered patio structure | 5 | 10 | 20 |
| Outdoor kitchen, roof + TWO walls | Accessory building | 5 | 20 | 30 |
| Pool house or casita, enclosed | Accessory building | 5 | 20 | 30 |
| The house | Main building side | 5 to 30 | 15 | 30 |

In R-36 and up, adding a second wall doubles or triples the setback. 17-4-5(B)(4) bars accessory buildings from the minimum front setback outright, in every zone. A casita with sleeping or kitchen facilities may be guest quarters or an accessory dwelling under 17-4-3 and 17-6-14, which is a USE question before it is a setback question and can be flatly prohibited on the wrong lot. Building separation also applies: 5 ft principal-to-accessory in R-10 through R-6, 10 ft in R-36 and up. R-3.5 is separate at 17-4-26: patio structures 5 ft rear and side. AG (17-4-4) and MR-1/MR-2 (Table 5) publish NO accessory or covered patio row at all.

On a Marana SP lot with an unqualified setback block, everything takes the SP figure, pool and ramada alike.

### Pima County: the 3 ft trap

Pima defines Building as **"a structure having a roof supported by columns OR walls"** (18.03.020). Opposite of Marana. A ramada IS a building here.

**18.07.060(A) is the one that catches people: an accessory building any part of which sits 3 ft or less from the house is held to the MAIN BUILDING setback.** A ramada tucked against the back wall of a CR-1 house stops being a 4 ft structure and becomes a 40 ft one. Detach it by more than 3 ft, or draw it to the main line.

| Zone | Main building front / side / rear | Accessory front / side / rear | Accessory height |
|---|---|---|---|
| CR-1 | 30 / 10 / 40 | 60 / 4 / 4 | 24 ft |
| CR-2 | 30 / 10 / 40 | 60 / 4 / 4 | 24 ft |
| CR-3 | 10 (20 to a front-entry garage) / 4 / 10 | 50 / 4 / 4 | 12 ft |
| CR-4 | 20 / 10 / 10 | building code | 12 ft |
| CR-5 | 20 / 10 / 10 | building code | 12 ft |
| SH | 30 / 10 / 40 | 60 / 4 / 4 | 24 ft |
| SR | 50 / 10 (20 abutting a street) / 50 | 100 / 10 (50 abutting a street) / same | not stated |
| SR-2 | 30 / 10 / 40 | 18.18.050, not pulled | |
| RH | 50 / 20 / 50 | 50 / 10 / 10 | 24 ft |
| GR-1 | 30 / 10 / 40 | 18.14.050, not pulled | |
| TR | 20 / 7 / 10 | 18.31.050, not pulled | |
| ML | 5 / 5 / 5 | | |
| CMH-1 | 20 / 8 / 25 | 60 / 4 / 4 | |
| CMH-2 | 25 with access, 15 without / 10 / same | 18.35.050, not pulled | |

Pool setback is **18.07.030(D)(1)(a)**: subject to the front yard of the zone, and no closer than 4 ft to any SIDE or REAR line. Measured to the pool as a structure, not the waterline; the exact point on the shell is not published. In CR-3 the zone side is already 4 ft so the pool rule gives no relief.

Two things that help, and belong on a client report because they win work:
- **18.07.050(B):** a wall or fence up to 7 ft, or 8 ft on the side and rear of a lot over an acre, is EXEMPT from every yard and setback requirement.
- **18.07.050(C):** roof eaves, shade structures and roofed porches ATTACHED to the house project 3 ft into any required yard. An open terrace under 3 ft above natural grade may sit in a side or rear yard if it holds 5 ft off every line.

Accessory coverage caps: 1,500 sq ft or 70 percent of the largest main building in CR-1, RH, SR, SH; **5 percent of lot area** in CR-3, CR-4, CR-5, CMH-1, TH. On an 8,000 sq ft CR-3 lot that is 400 sq ft for ALL accessory buildings combined, which a ramada plus a shed exhausts.

No pool equipment provision exists anywhere in Title 18. Say so; do not invent one. Two rooms plus a bathroom makes a casita a Guest house under 18.03.020, a separate use.

### Oro Valley: the widest gap in the market

The pool takes 5 ft rear. A detached accessory building takes something else entirely.

| District | Pool rear | Detached accessory side / rear | Accessory front |
|---|---|---|---|
| R1-300 | 5 | 10 / 10 | 50 ft, front-yard accessory allowed with conditions |
| R1-144 | 5 | 20 / 40 | 50 ft, allowed: 20 ft side, 20 pct coverage, 1,500 sq ft each, max two |
| R1-72 | 5 | **35 / 35** | not permitted |
| R1-43 | 5 | **15 / 15** | not permitted |
| R1-36, R1-20, R1-10, R1-7 | 5 | full district side / 5 | not permitted |
| SDH-6 | 5 | 5 / 5 | not permitted |

25.2.A.1.e is the default where the district is silent: hold the full side setback and 5 ft off the rear. **R1-72 at 35 ft and R1-43 at 15 ft are the two numbers most likely to invalidate a shade structure drawn to the pool's line.** An accessory building may also not exceed the height of the house (25.2.A.1.h) and may not be built before the main dwelling has commenced (25.2.A.1.b).

Two escapes worth knowing:
- **23.5.C.2.c:** a covered porch or patio ATTACHED to the house, open on three sides and under 3 ft above adjacent natural grade, may project 50 percent into the front and side (never under 5 ft from a side line) and come within 10 ft of the rear line. Attached and low is the generous path; freestanding is the expensive one.
- **25.2.A.2:** a casita with independent living facilities may qualify as an accessory dwelling at 5 ft side and rear, one per lot, no larger than the primary dwelling. Far better than the accessory building line in R1-72 or R1-43.

**23.5.C.2.f expressly permits pool pumps in the required side and rear setback**, provided a 3 ft access way is kept along one side of the house, screened per 23.6.A.6 by a solid wall or opaque fence at least a foot taller than the equipment. Yards are otherwise "open and unobstructed from the ground to the sky" and a DETACHED accessory building is not on the exception list.

Oro Valley has no residential lot coverage cap. A pool does not count toward coverage (Ch. 31 defines Lot Coverage against a Building). A ramada counts against the accessory cap: 10 percent of the rear plus side yard, raised to 15 percent in R1-10, R1-7 and SDH-6.

### Every other AHJ

The accessory line has NOT been established for Sahuarita, Cochise, Sierra Vista, Benson, Santa Cruz, Rio Rico, Tubac, Pinal, SaddleBrooke, Eagle Crest Ranch, South Tucson or Tucson. Report it as not established. **Never let the pool figure imply the ramada figure.** It does not carry in any of the three jurisdictions that HAVE been read, so there is no reason to think it carries in the others.

## 5. Barrier and gate constants

A.R.S. 36-1681(B), statewide floor:

- 60 in minimum, measured on the exterior side
- No opening passing a 4 in sphere
- Horizontals 45 in apart minimum, OR placed on the pool side with no opening over 1.75 in
- Chain link mesh 1.75 in maximum
- Gate self-closing and self-latching, latch 54 in minimum above the underlying ground; OR pool-side latch with the release at least 5 in below the top of the gate and no opening over 0.5 in within 24 in of the release; OR a keyed, electric or combination lock at any height
- Gates open outward, away from the pool
- Barrier 20 in minimum from the water's edge
- No exterior handholds or footholds usable as climbing aids

Grade gap under the barrier, 2024 ISPSC 305.2.1: 2 in over non-solid grade such as grass or gravel, 4 in over a SOLID surface such as a concrete deck, 4 in where the barrier is mounted on the pool structure. The 4 in allowance is a function of the ground surface, not of a solid barrier.

Residence as part of the enclosure, A.R.S. 36-1681(C), FOUR paths, not three:

1. Interior barrier 48 in minimum between residence and pool, meeting B(2) through B(5)
2. Motorized safety cover requiring no manual operation other than a key switch
3. Self-latching ground-level doors per B(3)(a) plus specified window latching or screening
4. Aboveground pool with non-climbable sides 48 in minimum and a ladder removable without tools, secured with a latch at 54 in

### The D(5) / D(6) question

A.R.S. 36-1681(D)(5) exempts political subdivisions that enacted a pool barrier ordinance BEFORE the effective date of the article, with no stringency floor. (D)(6) exempts subdivisions adopting after that date only if the ordinance is equal to or more stringent.

Political subdivision means a city, town or county. It does NOT mean a platted subdivision or an HOA. An HOA CC&R barrier rule is a private contractual obligation that can only add to the county requirement, never reduce it.

Unresolved: the article's effective date is not stated in the statute and the enacting session law is not published on azleg.gov, and Pima County's and Tucson's first-enactment dates are unknown. So the 48 in figure in those two jurisdictions is the published permit standard but is not confirmed statute-compliant. Do not present 48 in as safe from a liability standpoint without saying this. Every other jurisdiction is 60 and carries no such question.

## 6. Chapter 8 geometry constants

Identical section numbers and identical numeric values across the 2015, 2018, 2021 and 2024 ISPSC editions. The 2018 edition retied 809.5.1 and 809.5.2 to the WALKING SURFACE rather than the tread or stairs generally, which can change how a radius entry step measures. Numbers never moved.

- 807.2: shallow end not less than 33 in and not greater than 48 in at the shallowest point. Both ends are code. Exempt only for beach and sloping entries per 809.6 to 809.8.
- 809.2: means of entry and exit required wherever the shallowest point exceeds 24 in.
- 809.3: second means of entry and exit where deep water exceeds 60 in.
- 809.4: exits on both sides where the deep area exceeds 30 ft wide.
- 809.5.1: tread run 10 in minimum, unobstructed walking surface area 240 sq in minimum.
- 809.5.2: intermediate risers uniform, 12 in maximum. Top and bottom risers may be any dimension up to 12 in and need not match each other.
- 809.5.3: in design water depths exceeding 48 in, additional steps are not required. This is a stop rule, not a permission to omit an entry.
- 807.1.1: shallow floor slope 1:7 maximum.
- 807.1.3: deep floor slope 1:3 maximum.
- 807.1.2: transition point at 33 in depth MINIMUM and 6 ft MINIMUM from POINT E, the beginning of the shallow end. NOT measured from the pool wall.
- 807.3: wall to floor transition 33 in minimum below the waterline. Offset ledge 8 in maximum, narrower under 42 in of depth.
- 804.1 and Table 804.1: where a diving board is shown, steps, benches, swimouts and ladders must fall outside the minimum diving water envelope.
- 322.3 and 322.4: slip-resistant tread surfaces.

No handrail is required by ISPSC Chapter 8 for residential shallow-end entry stairs. The mandatory handrail in A.A.C. R18-5-214 is public and semipublic only. Do not cite it at residential.

## 7. Rule set

Severities. HARD CODE: a cited section with a number, same in every jurisdiction on the list. JURISDICTION: the limit comes from the AHJ row, so confirm the row before reporting. PRACTICE: Omni field standard with no published section, present as house standard and never as code. INFO: report it, do not fail it.

### Geometry, HARD CODE

- S-01 shallow-end depth at the shallowest point, 33 to 48 in. ISPSC 807.2. Most commonly omitted callout on any plan.
- S-02 entry feature present where the shallowest point exceeds 24 in. ISPSC 809.2.
- S-03 entry sits on the shallow side of the first slope change. ISPSC 809.2.
- S-04 shallow floor slope, 0.1429 maximum. ISPSC 807.1.1.
- S-05 deep floor slope, 0.3333 maximum. ISPSC 807.1.3.
- S-06 depth at the transition point, 33 in minimum. ISPSC 807.1.2.
- S-07 horizontal distance Point E to the transition point, 6 ft minimum. ISPSC 807.1.2.
- S-08 wall to floor transition, 33 in minimum below the waterline. ISPSC 807.3.
- S-09 offset ledge, 8 in maximum. ISPSC 807.3.
- E-01 second means of entry and exit where deep water exceeds 60 in. ISPSC 809.3.
- E-02 exits both sides where the deep area exceeds 30 ft wide. ISPSC 809.4.
- E-03 vanishing edge catch basin holding over 24 in with the edge off needs an exit. ISPSC 809.2, 2024 edition only. Confirm the edition first.
- D-01 diving envelope clear of steps, benches, swimouts and ladders. ISPSC 804.1, Table 804.1. Not applicable if no diving board.

### Steps, HARD CODE

- T-01 tread run, 10 in minimum. ISPSC 809.5.1.
- T-02 tread walking surface area, 240 sq in minimum. ISPSC 809.5.1.
- R-01 intermediate risers uniform and 12 in maximum. ISPSC 809.5.2.
- R-02 top riser, 12 in maximum. ISPSC 809.5.2.
- R-03 bottom riser, 12 in maximum. ISPSC 809.5.2.
- R-04 water depth at the lowest tread. INFO only. ISPSC 809.5.3.
- T-03 slip-resistant tread surfaces specified. INFO. ISPSC 322.3, 322.4.

### Barrier

- BR-20 JURISDICTION. Total barrier height on the exterior side, wall plus panel, against the DESIGN TO figure for that AHJ.
- BR-01 INFO. Where the barrier clears the AHJ figure but sits under 60 in, flag it for the owner against A.R.S. 36-1681(B)(1). Do not call it a permit failure. Applies only in Pima County and Tucson now.
- BR-03 HARD CODE. Largest opening, must not pass a 4 in sphere. A.R.S. 36-1681(B)(2).
- BR-09 HARD CODE. Barrier to water's edge, 20 in minimum. A.R.S. 36-1681(B)(5).
- BR-06 HARD CODE. Gate latch 54 in minimum, or a detailed approved alternate. A.R.S. 36-1681(B)(3)(a).
- BR-07 HARD CODE. Gate opens outward, self-closing and self-latching. A.R.S. 36-1681(B)(3).
- BR-10 JURISDICTION. Where the residence forms part of the enclosure, one of the four (C) paths must be shown.
- BR-11 JURISDICTION. Powered ASTM F1346 cover as the compliance path. Confirmed accepted in Pima County and in Santa Cruz County under Sec. 1600.
- BR-17 INFO. ADHS pool safety notice to the buyer. A.R.S. 36-1681(E). Contract file item, not a plan item.

### View fence on a wall, the Omni detail

Originates at SaddleBrooke, used in Oro Valley and Marana. Both of those are 60 in jurisdictions, so this detail must reach 60 there.

- BR-18 HARD CODE. Gap from the top of the wall or bond beam to the bottom of the barrier, 4 in maximum. ISPSC 305.2.
- BR-19 HARD CODE. Gap from grade to the bottom of the barrier, 2 in maximum over non-solid grade. ISPSC 305.2.
- BR-22 HARD CODE. Exterior knee wall cap is a foothold. Slope it, flush it, or set the fence to the exterior face. A.R.S. 36-1681(B)(4).
- BR-23 HARD CODE. Picket spacing 4 in only where horizontals are 45 in apart or on the pool side. Otherwise 1.75 in clear. Most view fence lands on 1.75. A.R.S. 36-1681(B)(2).

Where a barrier sits on a footing or knee wall, the wall counts toward height ONLY as measured from the lower exterior grade.

### Zoning and site

- ZN-01 JURISDICTION. Pool to side, rear and front property lines, against the resolved district, PAD or specific plan figure. **Watch the datum and never invent one.** Pima County and Sierra Vista measure to the pool structure, Sahuarita to the edge of water, Cochise County to the edge of the pool in side and rear only. Where the cited section does not say, write "not stated in the cited authority." Where the jurisdiction publishes no pool setback at all, that is a VERIFIED finding of none, not an unresolved figure.
- ZN-02 JURISDICTION. Equipment to the required barrier, 4 ft minimum in Pima County. Equipment near a barrier becomes a climb aid.
- ZN-03 HARD CODE in Pima County. Pool structure clear of a 45 degree line from the bottom of any adjacent footing.
- ZN-04 HARD CODE in Pima County. Walls supporting or within a 3:1 slope of the pool must be identified.
- ZN-05 JURISDICTION, Oro Valley. ESOS setback of 20 ft where mapped, more restrictive wins. ZC 27.10.F.3.b.
- ZN-06 JURISDICTION, Oro Valley. 20 ft adjacent to any street on a multiple frontage lot. ZC 23.5.C.1.b.
- ZN-07 JURISDICTION, Marana. No pool setback is published. Report NONE PUBLISHED and check easements, the platted envelope, CC&Rs and the 3 ft climbable-equipment rule instead. See 4A.
- ZN-08 JURISDICTION, Marana specific plan lots. The SP setback block governs and the platted disturbance cap governs harder.
- ZN-09 JURISDICTION, EVERY AHJ. **A roofed structure is a separate setback question from the pool and the answer is usually a bigger number.** Report the ramada, pergola, covered kitchen and pool house line alongside the pool line, per section 4B, on every audit and every feasibility. Where the accessory line is not established for that AHJ, say so rather than letting the pool figure imply it.
- ZN-10 JURISDICTION, Marana. Classify the shade structure by WALL COUNT before assigning a number: open on three or more sides is the covered patio row, two or more walls is the accessory building row.
- ZN-11 JURISDICTION, Pima County. A roof within 3 ft of the house takes the MAIN BUILDING setback, 18.07.060(A). Check the separation dimension on the plan, not just the setback dimension.
- ZN-12 JURISDICTION, Oro Valley. A detached accessory building in R1-72 holds 35 ft and in R1-43 holds 15 ft, against the pool's 5 ft rear. Never report an Oro Valley shade structure as clearing on the pool figure.

### Oro Valley

- OV-01 PUBLISHED CODE, not practice. Door handles providing access to the pool area at 54 in minimum above the adjacent walking surface, with self-closing and self-latching devices. Oro Valley ISPSC amendment 305.4(1). Also: no pet doors in a barrier wall, 305.4(3).
- OV-02 PRACTICE. 36 in clear working space in front of pool equipment. Traces to NEC 110.26 electrical working space, not a pool rule. Present as house standard.
- OV-03 PRACTICE. Equipment must not block the sole egress path from a bedroom escape window where that side yard has no gate. No published section. House standard.

Other Oro Valley deviations from the model text: on-ground pool structure barrier 54 in, mesh fence attachment 54 in minimum, latch-release barrier distance 24 in.

## 8. Oro Valley 809.9.1, underwater seats and benches

Oro Valley is the only jurisdiction on the list that amends Chapter 8. Applies to Oro Valley plans only. Seven requirements:

1. Horizontal surface at or below the waterline and not more than 20 in below it
2. Unobstructed surface not less than 10 in deep by 24 in wide
3. Seats and benches may not serve as the required means of entry or exit
4. Deep-area seats must fall outside the diving envelope
5. Contrasting leading edge
6. At least three accent-tile markers spaced not more than 10 in apart
7. A tanning ledge used as a required entry or exit must sit not more than 12 in below the waterline

Oro Valley also revises 801.1 to limit Chapter 8 to permanent inground residential pools 18 in or greater in depth.

## 9. Output format

Emit exactly this shape.

```
PLAN AUDIT
Site: <address or APN>
Real AHJ: <authority>
Zoning district / PAD / specific plan: <code and designation>
ISPSC edition on file: <edition or NONE ADOPTED or UNCONFIRMED>
DESIGN TO barrier: <n> in
Pool setbacks: side <n> | rear <n> | front <n>   (or NONE PUBLISHED, with the cite)
Measured to: <the authority's own datum, or "not stated in the cited authority">
Shade structure / accessory: side <n> | rear <n> | front <n>   (or NOT ESTABLISHED)
Pool type: residential in-ground   (stop here if anything else)

FAIL - <n> findings
  <Rule ID> | <what the plan shows> | <the cited limit> | <section>

MISSING - <n> items not shown on the plan
  <Rule ID> | <what could not be found> | <why it matters> | <section>

PASS - <n> checks cleared
  <Rule ID list>

NOT EVALUATED - <n>
  <Rule ID> | <reason: no adopted code in this jurisdiction / AHJ or district figure unverified / PAD or specific plan text required / accessory line not established / practice rule with no cite / out of scope>

CAVEAT: observations against cited sections, not a compliance determination. The AHJ decides.
```

## 10. Guardrails. Read before writing a single finding.

- NEVER NAME THE COMPETITOR. Findings describe the plan, never the company. Write "the plan shows", not "Company X drew". No competitor name appears in any output a homeowner, a reviewer or the public could see. This is standing Omni doctrine and it is not negotiable.
- **NEVER STATE A DATUM THE AUTHORITY DOES NOT STATE.** "To the pool structure" is a real datum in Pima County and Sierra Vista and is wrong everywhere it is not published. If the cited section does not say what the setback is measured to, write that it does not say. A wrong datum is a wrong number by a foot or three, and it is the kind of error that survives into a signed plan.
- **NEVER CARRY A BUILDING YARD ONTO A POOL, OR A POOL YARD ONTO A ROOF.** A setback row captioned to a building binds a building. Read the definitions section of the zoning code before assuming a table row reaches a pool shell, and read it again before assuming the pool figure reaches a ramada. Both errors have already happened once on this project.
- FRAME FINDINGS AS QUESTIONS. A homeowner is not a plans examiner and neither are we. Correct output is "the plan does not show a dimension from the water's edge to the barrier, which A.R.S. 36-1681(B)(5) sets at 20 in minimum. Worth asking about." Not "this pool is illegal."
- THREE VERDICTS ONLY: PASS, FAIL, MISSING. Never guess a dimension to force a verdict. A scale bar plus a ruler is an estimate, and an estimate is MISSING with a note, not a FAIL.
- NEVER PRESENT PRACTICE AS CODE. Separate the severities every time.
- REFUSE TO REPORT A BARRIER OR SETBACK FAIL from any figure that is unresolved. Route it to NOT EVALUATED with the reason. Currently unresolved: setbacks in Tucson, South Tucson and Pinal County; barrier height as a published number in Sierra Vista; any Oro Valley PAD or Marana specific plan with no published table; the accessory line everywhere outside Marana, Pima County and Oro Valley. A published finding of NO setback is not unresolved.
- NEVER REPORT AN ORO VALLEY SETBACK PASS WITHOUT CHECKING ESOS. The 20 ft ESOS figure beats every district number and is not in the GIS resolver. If ESOS status is unknown, the setback check is NOT EVALUATED, not PASS.
- IN SANTA CRUZ COUNTY, RIO RICO AND TUBAC every ISPSC Chapter 8 rule goes to NOT EVALUATED. There is no adopted ISPSC. Zoning Sec. 1600 governs barriers only.
- DO NOT RENDER A LEGAL OPINION. This produces observations against cited sections. It does not determine code compliance. Say so in every report.
- SAY WHAT YOU COULD NOT SEE. A report that omits what was unreadable is worse than no report. List every MISSING item explicitly.
- SALES USE IS DOWNSTREAM. If a finding is going to a homeowner, it goes through a human first. Produce the audit, not the pitch.

## 11. Known open items

When any of these close, update this file, the workbook, `ahj_resolve.py` and `structures.py` in the same session or they drift.

1. Sierra Vista barrier height as a published number.
2. Pool setbacks: Tucson, South Tucson, Pinal County.
3. Pinal County Exhibit J, the local ISPSC amendments, adopted by reference and not posted.
4. A.R.S. Title 36 Ch. 13 Art. 7 effective date, plus Pima County and Tucson first-enactment dates.
5. Published cites for the two remaining Oro Valley practice rules.
6. An ESOS GIS layer for Oro Valley, so the 20 ft check can be automated instead of prompted.
7. Setback tables for the twelve remaining Oro Valley PADs.
8. Marana has not been asked in writing whether The Estate Lots at Tortolita Preserve setbacks reach the pool structure or only the dwelling. Until that answer is in the file, 10/20/20 is the design figure. permits@maranaAZ.gov, 520-382-2600.
9. Setback tables for Marana specific plans other than Tortolita Preserve.
10. The "Town of Marana fencing height standard" referenced at 18-4-2(B) is not published in Title 17. Possibly a Development Services handout.
11. Pima County: no provision anywhere in Title 18 for pool equipment placement in a required yard.
12. Pima County: whether a pool counts toward lot coverage in SR (30 pct), ML (50 pct), CR-3, CR-4 and CR-5 (60 pct). "Lot coverage" is undefined at 18.03.020. No cap at all in CR-1, CR-2, RH, GR-1, SR-2, SH and TR, so the question is moot on most jobs.
13. Pima County TH zone setbacks did not resolve on the code host. Accessory sections for CR-2, GR-1, SR-2, TR and CMH-2 identified but not individually pulled.
14. Pima County 18.09.110, the two-story residential buffer setback, may add setback on two-story jobs. Not retrieved.
15. **Accessory and shade structure lines for Sahuarita and Cochise County.** The next two markets after the three already read. Close them before a Sahuarita or Cochise bid relies on section 4B.

## 12. Standing rule: nothing decays outside this file

Aaron runs ten-plus projects in parallel and will not remember what was decided here. A fact
that lives only in a chat reply is gone. **Anything a future session would otherwise have to
rediscover gets written into this file in the moment, not summarized in a reply.**

Where it goes:

| What you learned | Where it goes |
|---|---|
| A corrected fact | The section it belongs to, WITH what was wrong before and why. Someone will find the old version in an old report. |
| A new open question | Section 11 |
| A decision, or a recommendation awaiting a decision | The decision log below |
| A file moved, a path changed, a new script | The pointer block at the top |
| A trap that cost time | Inline, where someone would hit it again. Not in a footnote. |

Update the pointer block FIRST when a path changes. A skill that sends a future session to a
dead folder is worse than one that says nothing, and that has already happened once with the
`C:\Users\Aaron\My Drive` path.

### Decision log

| Date | Decision | Status |
|---|---|---|
| 2026-09-10 | Brand name is CodeSpec, under the Omni Site Intelligence umbrella alongside HydroSpec and VoltSpec | Decided by Aaron |
| 2026-09-10 | Feasibility mode, client-facing, ships before Review mode | Decided by Aaron |
| 2026-09-10 | Report is 5 pages. Page 2 is "What sets back, and what does not" | Decided by Aaron |
| 2026-09-10 | CodeSpec stays ONE Python engine. Not rewritten in TypeScript for Supabase Edge Functions; the Chromium PDF render blocks that in any language, and a fork would double every code correction | Recommended, not challenged |
| 2026-09-10 | Grade policy: VERIFIED auto-delivers to a client, QUALIFIED and PRELIMINARY go to a human review queue | RECOMMENDED, NOT YET RATIFIED. Ask before relying on it |
| 2026-09-10 | Website integration deferred. See `CODESPEC_INTEGRATION_READINESS_2026-09-10.md` for the readiness list and what not to build yet | Decided by Aaron |

### Corrections already made, so they are not re-made backwards

| Date | Was | Is |
|---|---|---|
| 2026-09-10 | Eagle Crest Ranch straddles the Pima/Pinal line | ENTIRELY Pinal County. The HOA's own page is wrong |
| 2026-09-10 | Oro Valley and Marana barrier is 48 in | 60 in. Both amend ISPSC 305.2.1 |
| 2026-09-10 | Marana pools take the Table 4 main building yard | Marana publishes NO pool setback. See 4A |
| 2026-09-10 | Setback datum defaults to "to the pool structure" | The datum is only ever what the authority states. Otherwise say it is not stated |
| 2026-09-10 | A ramada is a building in Marana | It is not. Marana requires a roof AND walls. The covered patio row is the ramada row. See 4B |