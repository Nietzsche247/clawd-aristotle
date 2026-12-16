# HANDOFF: Contract DigiDoc (2 of 2) — Build & Install Session
## Omni Pool Builders & Design LLC

**Date:** March 11, 2026  
**Previous Session:** Research, analysis, and full HTML template build  
**Next Session:** ProDBX install, DigiSign wiring, and testing  
**User:** Aaron Baker, Operations Manager  
**Platform:** ProDBX DigiDocs (TinyMCE editor, Tools > Source Code)

---

## SESSION REQUIREMENTS FOR NEXT CONVERSATION

**CRITICAL: The next session MUST use:**
1. **Claude Desktop App** (not web browser) — for Chrome extension browser control tools
2. **Chrome browser open** with active claude.ai session — for extension connectivity
3. **Filesystem access** to `C:\Users\aaron\clawd-shared\` — confirmed working this session
4. **ProDBX logged in** at `login.prodbx.com` — Chrome was launched to login page at end of this session
5. **`switch_browser` command** to connect — user clicks "Connect" in Chrome extension popup
6. If login loops: clear claude.ai cookies first

---

## 1. WHAT WAS ACCOMPLISHED THIS SESSION

### Contract DigiDoc HTML Template Built (v1.0)
- **File:** `contract-section-2of2-v1.html` (683 lines, delivered to Aaron via outputs)
- **Also in project:** Should be added to project knowledge for next session
- **Architecture:** 10 sections, 10 signature points, page breaks, legal footers on every page

### Comprehensive Research & Analysis Document
- **File:** `Contract_DigiDoc_Research_Analysis.md` (delivered to Aaron via outputs)
- **Contents:** Complete inventory of all 21 current sign-off points across the 12-page PDF, legal compliance checklist (A.R.S. §32-1158 and §32-1158.01), consolidation opportunities, merge field mapping, repeated content analysis, proposed section architecture

### Legal Research Completed
- **A.R.S. §32-1158** — General contractor contract requirements (9 mandatory items for contracts >$1,000)
- **A.R.S. §32-1158.01** — Swimming pool/spa specific (4 mandatory provisions: bond, payment milestones, ROC complaint notice, Title 44 notice)
- **2017 SB 1116 amendment** — Confirmed current law uses 15%/25%/25%/25%/balance payment structure (not the old $1,000+30%/30%/30%)
- **2024 statute version** verified as current — no changes since 2017 amendment
- **A3 and A4 notices** must be in ≥10pt type per statute — template complies

### ProDBX Documentation Reviewed
- **All 36 local docs** at `C:\Users\aaron\clawd-shared\prodbx-docs\` were read
- **Key finding:** Local docs are marketing-level, scraped from prodbx.com. They describe DigiSign capabilities but do NOT contain the specific merge tag syntax for embedding signature/initial/checkbox fields in DigiDoc HTML
- **The DigiForms docs mention** "fields marked with * around them" which matches the `*merge-field*` pattern, suggesting there may be signature-specific merge tags — but this is unconfirmed
- **In-app help** behind the ProDBX login was not accessible (no browser control in web chat session)

### Key Unanswered Question: DigiSign Signature Field Syntax
Three possible approaches — need to determine which ProDBX uses:

| Approach | How It Works | How to Confirm |
|----------|-------------|----------------|
| **GUI Overlay** (most likely) | HTML template has visual signature boxes; DigiSign editor overlays interactive fields on top when sending | Open any existing signed DigiDoc; check source HTML for signature tags |
| **Merge Tags** | Specific tags like `*signature*` or `*digisign-signature*` render as interactive fields | Check ProDBX field picker for signature-related merge fields |
| **DigiForm Instead** | Contract needs to be a DigiForm (not DigiDoc) for native form field support | Test: can a DigiDoc collect signatures, or only DigiForms? |

**Action for next session:** Open an existing DigiDoc that has collected signatures; Tools > Source Code; look for any signature-related HTML tags or merge fields.

---

## 2. TEMPLATE SPECIFICATIONS (Contract v1.0)

### 10-Section Architecture
| # | Section | Content | Signature Type |
|---|---------|---------|---------------|
| S1 | General Specifications | BY OMNI/BY BUYER table, measurements, timeline, Guardian Camera, cancellation notice | Sig + Initials |
| S2 | Consumer Protection Checklist | All 25 items (reformatted from PDF) | Sig + Date |
| S3 | Drainage & Paver Disclaimers | Drainage (6 guidelines), Travertine, Artistic Pavers, Maintenance, Hardscape by Owner | 4 separate Sigs |
| S4 | PebbleTec Interior Finish | Why PTI exclusively, product lines table, Aqua-Legacy interior warranty table, exclusions, finish characteristics (8 items) | Sig + Initials |
| S5 | Start-Up & Chemistry | Critical 28-day checklist, water chemistry tables (startup + ongoing), extended warranty activation, warranty contacts | Sig + 2 Initials ("Read & Understood") |
| S6 | Color Selection | Product line, color, alternates, 7 color acknowledgments, Omni rep + MMG applicator | Sig + Date |
| S7 | Payment & Legal Notices | A.R.S. §32-1158.01 bond provision (with checkbox), 5 milestone payments, ROC complaint (A3 >=10pt), Title 44 (A4 >=10pt) | Sig + Bond Initials |
| S8 | Aqua-Legacy Warranties | CONSOLIDATED: General terms (shared exclusions/maintenance), master warranty table (all phases with upgrade callouts in gold headers) | Sig |
| S9 | Claims + Transfer + CC Auth | 4-step claims process, CC authorization (2 consent/do-not-consent checkbox blocks), transfer policy (5 steps), transfer limitations | Sig + 2 Consent Checkboxes |
| S10 | Plain English Gotchas + Welcome | 9 numbered gotchas, welcome letter, key contacts (10 people), ROC complaint info, MASTER final signature (buyer + contractor) | Final Sig + Date (both parties) |

### Design Language
| Element | Value |
|---------|-------|
| Max width | 680px |
| Body font | Lora (Google Fonts) |
| Section headers | Courier New, 10px, letter-spacing: 3px, gold (#C9A84C) |
| Section header bars | Background #2C4A1E (dark green) |
| Signature blocks | 2px solid #C9A84C border, background #FFFDF7 (cream) |
| Legal notices (A3, A4) | Font-size 10px minimum per A.R.S. §32-1158.01 |
| Page breaks | CSS page-break-before: always (print) + gold dashed line (screen) |
| Legal footer (every page) | Contract Section (2 of 2) | OMNI POOL BUILDERS & DESIGN LLC | AZ License: KA-5 282151 & CR-21 326882 | 6640 N Oracle Rd, Ste 130, Tucson, AZ 85704 | (520) 222-8503 |
| Final footer | Dark background (#1A1A1A) with gold Omni branding + all ROC numbers |

### Merge Fields Used
**Standard:** `*logo*`, `*first-name*`, `*last-name*`, `*address*`, `*city*`, `*state*`, `*zip*`, `*order-date*`, `*order-salesrep*`, `*progress-payment-table*`

**NOT used (manual or TBD):** Interior finish color (selected at material meeting), payment dollar amounts (may use `*progress-payment-table*` or need manual entry), parcel/lot info

---

## 3. WHAT NEEDS TO HAPPEN NEXT SESSION

### Priority 1: Determine DigiSign Syntax (10 min)
1. Log into ProDBX at `login.prodbx.com`
2. Navigate to Documents > DigiDocs
3. Open any existing DigiDoc that has previously collected signatures
4. Click Tools > Source Code; search for signature-related tags/fields
5. If none found in HTML: test sending a DigiDoc to see if DigiSign provides a field placement step
6. Check if there's a `*signature*` or similar merge field available in the field picker

### Priority 2: Install Contract Template (5 min)
1. Create new DigiDoc (name: "Contract Section 2 of 2" or "Aqua-Legacy Contract")
2. Tools > Source Code; paste entire contents of `contract-section-2of2-v1.html`
3. Save
4. Verify rendering: page breaks, fonts loading, merge field syntax

### Priority 3: Wire Signature Fields (15 min)
Based on what we learn in Priority 1:
- **If GUI overlay:** Open DigiSign editor; place signature/initials/date/checkbox fields on each of the 10 gold signature boxes
- **If merge tags:** Update the HTML template to replace visual signature boxes with correct merge tag syntax; re-paste
- **If DigiForm required:** Rebuild as a DigiForm (unlikely)

### Priority 4: Test with Dummy Customer (10 min)
1. Generate the contract for a test customer record
2. Verify all merge fields populate correctly
3. Send for signing (to yourself or test email)
4. Confirm signature collection flow works end-to-end
5. Verify signed document saves to customer record in ProDBX

### Priority 5: Test `*progress-payment-table*` (5 min)
This merge field was used in the payment section but has never been tested. Need to confirm it renders milestone payment amounts in the 15/25/25/25/balance format.

---

## 4. FILES & LOCATIONS

### Built This Session
| File | Description | Location |
|------|-------------|----------|
| `contract-section-2of2-v1.html` | Production contract template, all 10 sections, 683 lines | Claude outputs (download from chat) |
| `Contract_DigiDoc_Research_Analysis.md` | Full analysis: legal compliance, sig inventory, consolidation plan | Claude outputs (download from chat) |
| `HANDOFF_Contract_DigiDoc_Build.md` | This handoff | `C:\Users\aaron\clawd-shared\` |

### Existing Project Files
| File | Description |
|------|-------------|
| `new-construction-pool-only-v5.html` | Proposal+Warranty template (DigiDoc 1 of 2) |
| `new-construction-estimate.html` | Original proposal v1.1 (installed docid 391) |
| `renovation-estimate.html` | Renovation v1.1 |
| `HANDOFF_ProDBX_Contract_DigiDoc.md` | Previous handoff covering proposal+warranty build |
| `Estimate_Template_Documentation.md` | Install instructions and merge field reference |
| `2of2_contract_-_warranty_info.pdf` | Source PDF (12 pages, current Section 2) |
| `POOL_TEMPLATE-Good_until_APRIL_28_2026_V1C.pdf` | Source PDF (4 pages, current Section 1) |

### ProDBX Docs (Local)
| Path | Contents |
|------|----------|
| `C:\Users\aaron\clawd-shared\prodbx-docs\` | 36 files: 17 KB articles + 17 feature pages + index |
| `C:\Users\aaron\clawd-shared\prodbx-docs\16-faq-digisign.md` | DigiSign FAQ (high-level only) |
| `C:\Users\aaron\clawd-shared\prodbx-docs\features\digital-documents.md` | Most detailed DigiDoc/DigiForm/DigiSign doc |

---

## 5. CONSOLIDATION DECISIONS MADE

### Warranty Sections: 7 separate -> 1 consolidated
Original PDF: 7 separate warranty sections each repeating identical exclusion/maintenance language with separate signatures. New: One "General Warranty Terms" block + single master warranty table with all phases. Gold header rows call out Omni upgrades. One signature covers all phases.

### Signature Count: ~21 -> ~10
Same legal coverage, fewer friction points. Each signature still covers a distinct liability area.

### Consumer Protection Checklist: All 25 items preserved
Reformatted for readability (numbered, alternating rows) but every item verbatim. ROC/PHTA standard.

### Legal Notices: Preserved verbatim
A.R.S. §32-1158.01 A3 and A4 at >=10pt font. Bond provision includes Request/Do Not Request checkboxes.

---

## 6. DOCUMENT FLOW FOR CUSTOMER

```
DigiDoc 1 of 2: PROPOSAL + WARRANTY OVERVIEW
  new-construction-pool-only-v5.html (installed)
  Aspirational/lifestyle tone
  Pool specs, line items, design drawings, warranty summary
  No signatures (selling doc)

DigiDoc 2 of 2: CONTRACT (LEGAL + SIGNATURES)
  contract-section-2of2-v1.html (ready to install)
  Professional/protective/educational tone
  All legal specs, disclaimers, full warranty detail
  A.R.S. required provisions, PebbleTec detail, color sign-off
  Payment milestones, claims, transfer, gotchas, welcome
  10 signature/initial/checkbox points
```

---

## 7. POTENTIAL ISSUES TO WATCH FOR

1. **`*progress-payment-table*`** — Never tested. May not format correctly.
2. **Page breaks in TinyMCE** — CSS works in print/PDF but WYSIWYG may not show visually.
3. **Google Fonts (Lora)** — May not render in server-side PDF export. Fallback: Georgia.
4. **Template length (683 lines)** — TinyMCE source editor may be slow to open.
5. **DigiSign field count** — 10+ signature points. Confirm ProDBX supports this many.

---

*Handoff created March 11, 2026*
*For continuity: Contract DigiDoc install + DigiSign wiring*
*Requires: Claude Desktop App + Chrome extension + Filesystem access*
