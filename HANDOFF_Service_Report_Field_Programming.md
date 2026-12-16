# HANDOFF: Service Report Field Programming Session
## Omni Pool Builders & Design LLC

**Date:** March 11, 2026  
**Platform:** ProDBX at `login.prodbx.com`  
**Session Type:** Browser automation (Claude Desktop App + Chrome Extension)  
**Reference Doc:** `C:\Users\aaron\clawd-shared\service-report-field-programming-guide.md`

---

## MISSION

Program all custom fields needed for the Omni Pool Service Report v4.2 DigiForm template. Two phases:

**Phase 1:** Create 8 order-level fields on the DigiForm (Form Fields → Digiform tab)  
**Phase 2:** Create 22 customer-level fields (location TBD — needs discovery)

After each field is created, record the numeric ID that ProDBX assigns. These IDs will be used later for a find/replace in the HTML template.

---

## SETUP

1. Connect to browser using `switch_browser` if needed
2. User should be logged into ProDBX at `login.prodbx.com`
3. Navigate to Documents → DigiForms tab → open "aaron edit - Weekly Service Log - Cartridge Filter - COPY" (or whichever DigiForm is the service report)
4. Go to Edit → Form Fields tab → Digiform sub-tab
5. Read the full field programming guide at `C:\Users\aaron\clawd-shared\service-report-field-programming-guide.md`

---

## PHASE 1: ORDER-LEVEL FIELDS (on the DigiForm)

Create these 8 fields on the Form Fields → Digiform tab. For each one: click Add (or whatever the create button is), set Label, set Type, add dropdown options if applicable, save. Record the assigned field ID.

### VISIBLE FIELDS (3) — these render on the customer report

**Field 1: Pool Health Score**
- Label: Pool Health Score
- Type: Dropdown
- Options: Excellent | Good | Needs Attention | Action Required
- Required: Yes

**Field 2: Seasonal Tip**  
- Label: Seasonal Tip
- Type: Text Area (or Dropdown if ProDBX supports long dropdown values)
- If Dropdown options: Summer Heat | Monsoon Season | Winter Cool-Down | Spring Startup
- Required: No

**Field 3: Next Visit Preview**
- Label: Next Visit Preview  
- Type: Text Area
- Required: No

### HIDDEN FIELDS (5) — create the fields, then add them to Settings → Hidden Fields

**Field 4: Office Notes — ALREADY EXISTS as order-field-2191**
- Action: Just add to Hidden Fields tab (don't create new)

**Field 5: Upsell / Repair Flag**
- Label: Upsell / Repair Flag
- Type: Dropdown
- Options: None | Minor Repair Needed | Equipment Upgrade Opportunity | Renovation Candidate
- Required: No
- After creating: Add to Hidden Fields tab

**Field 6: Time On Site**
- Label: Time On Site (minutes)
- Type: Number
- Required: No
- After creating: Add to Hidden Fields tab

**Field 7: Next Visit Prep (Internal)**
- Label: Next Visit Prep (Internal)
- Type: Text Area
- Required: No
- After creating: Add to Hidden Fields tab

**Field 8: Tech Self-Rating**
- Label: How Did This Stop Go?
- Type: Dropdown
- Options: 5 — Great | 4 — Good | 3 — OK | 2 — Rough | 1 — Bad
- Required: No
- After creating: Add to Hidden Fields tab

### ALSO SET FORM VALIDATION (Settings → Form Validation):
- order-field-2148 (Free Chlorine) = Required
- order-field-2149 (pH) = Required
- NEW Pool Health Score field = Required
- order-field-2189 (Issue Needs Addressed) = Required

---

## PHASE 2: CUSTOMER-LEVEL FIELDS (location needs discovery)

These go on the CUSTOMER record, not the DigiForm. The existing equipment fields (1494, 1528, 1565, 1569, 2204) live on the Equipment tab of customer records.

### DISCOVERY STEPS:
1. Navigate to Customers (left sidebar)
2. Open any customer record
3. Look for an Equipment tab or Custom Fields tab
4. Look for an "Add Field" or "Edit Fields" or gear/settings icon
5. If not found on the customer record: check Settings (main ProDBX settings) for "Custom Fields" or "Field Management"
6. If there's no way to create customer fields from the UI: check if they need to be created by ProDBX support/admin (Adam Hutter may know)

### ONCE FOUND — Create these 22 fields:

**Pool Profile fields (10) — set once at project close:**

| # | Label | Type |
|---|-------|------|
| 1 | Pool Startup Date | Date or Text |
| 2 | Filter Model | Text |
| 3 | Heater / Heat Pump Model | Text |
| 4 | Salt / Chlorinator Model | Text |
| 5 | Cleaner System | Text |
| 6 | Interior Finish Brand | Dropdown: PebbleTec / PebbleSheen / PebbleBrilliance / PebbleFina / StoneScapes / BeadCrete / Other |
| 7 | Interior Finish Color | Text |
| 8 | Decking Type | Text |
| 9 | Waterline Tile | Text |
| 10 | Coping Type | Text |
| 11 | Automation System | Dropdown: Pentair IntelliCenter / Pentair EasyTouch / Pentair SunTouch / Hayward OmniLogic / Hayward AquaPlus / Jandy iAqualink / None / Other |

**Maintenance Schedule fields (12) — office updates after service events:**

All Text type. Office enters dates like "Jun 2026" or "Spring 2028".

| # | Label |
|---|-------|
| 12 | Filter Clean — Last Done |
| 13 | Filter Clean — Next Due |
| 14 | Cartridge/Sand Replace — Last Done |
| 15 | Cartridge/Sand Replace — Next Due |
| 16 | Salt Cell Clean — Last Done |
| 17 | Salt Cell Clean — Next Due |
| 18 | Salt Cell Replace — Last Done |
| 19 | Salt Cell Replace — Next Due |
| 20 | Water Change — Last Done |
| 21 | Water Change — Next Due |
| 22 | UV Bulb Replace — Last Done |
| 23 | UV Bulb Replace — Next Due |

---

## OUTPUT: FIELD ID MAP

As you create each field, record it in this format so we can do the find/replace later:

```
ORDER-LEVEL FIELDS:
~order-field-NEW-SCORE~        → ~order-field-____~
~order-field-NEW-SEASON-TIP~   → ~order-field-____~
~order-field-NEW-NEXT-VISIT~   → ~order-field-____~
~order-field-NEW-UPSELL~       → ~order-field-____~
~order-field-NEW-TIME~         → ~order-field-____~
~order-field-NEW-PREP~         → ~order-field-____~
~order-field-NEW-RATING~       → ~order-field-____~

CUSTOMER-LEVEL FIELDS:
*customer-field-NEW-STARTUP*        → *customer-field-____*
*customer-field-NEW-FILTER-MODEL*   → *customer-field-____*
*customer-field-NEW-HEATER-MODEL*   → *customer-field-____*
*customer-field-NEW-SALT-MODEL*     → *customer-field-____*
*customer-field-NEW-CLEANER*        → *customer-field-____*
*customer-field-NEW-FINISH*         → *customer-field-____*
*customer-field-NEW-FINISH-COLOR*   → *customer-field-____*
*customer-field-NEW-DECK*           → *customer-field-____*
*customer-field-NEW-TILE*           → *customer-field-____*
*customer-field-NEW-COPING*         → *customer-field-____*
*customer-field-NEW-AUTOMATION*     → *customer-field-____*
*customer-field-NEW-FCLEAN-LAST*    → *customer-field-____*
*customer-field-NEW-FCLEAN-NEXT*    → *customer-field-____*
*customer-field-NEW-FREPLACE-LAST*  → *customer-field-____*
*customer-field-NEW-FREPLACE-NEXT*  → *customer-field-____*
*customer-field-NEW-SCLEAN-LAST*    → *customer-field-____*
*customer-field-NEW-SCLEAN-NEXT*    → *customer-field-____*
*customer-field-NEW-SCELL-LAST*     → *customer-field-____*
*customer-field-NEW-SCELL-NEXT*     → *customer-field-____*
*customer-field-NEW-DRAIN-LAST*     → *customer-field-____*
*customer-field-NEW-DRAIN-NEXT*     → *customer-field-____*
*customer-field-NEW-UV-LAST*        → *customer-field-____*
*customer-field-NEW-UV-NEXT*        → *customer-field-____*
```

Save this completed map to `C:\Users\aaron\clawd-shared\SERVICE_REPORT_FIELD_ID_MAP.md` when done.

---

## IMPORTANT NOTES

- DigiForm merge syntax for order fields uses TILDES: `~order-field-XXXX~`
- Customer field merge syntax uses ASTERISKS: `*customer-field-XXXX*`
- If you can't find where to create customer-level fields, don't guess — ask Aaron. He may need to ask ProDBX support (Adam Hutter) or it may be in an admin-only area.
- Phase 1 (order fields) is the priority — those make the form functional. Phase 2 (customer fields) makes the dashboard work but can be done in a follow-up session.
- The HTML template file is: `omni-service-report-v4.2-production.html` — do NOT modify it in this session. Just record the IDs for later find/replace.

---

*Handoff written March 11, 2026*
