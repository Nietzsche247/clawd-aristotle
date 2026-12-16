# HANDOFF: ProDBX Estimate Template Project
## Omni Pool Builders & Design LLC

**Date:** March 9, 2026  
**Session:** ProDBX DigiDoc HTML Estimate Templates (New Construction + Renovation)  
**User:** Aaron Baker, Operations Manager  
**Platform:** ProDBX DigiDocs (TinyMCE editor with Tools > Source Code HTML access)

---

## 1. WHAT WAS ACCOMPLISHED

### Chrome Extension Fixed
- Claude in Chrome extension was not authenticating properly from Desktop app
- Root cause: claude.ai had stale cookies causing an onboarding redirect loop
- Fix: cleared claude.ai cookies, fresh login in Chrome browser, reinstalled extension
- Extension now works from Desktop app when Chrome has an active claude.ai session
- **Key requirement:** Must chat from Desktop app for Chrome browser control tools. Browser chat does NOT have Chrome tools.
- **switch_browser** command was needed to resolve "multiple extensions" conflict

### ProDBX DigiDoc Editor Confirmed
- Navigated to login.prodbx.com/apps/documents/ via Chrome extension
- Confirmed DigiDocs tab exists with 3 existing documents (AMMTec, Cover Letter, New Pool Construction Handbook)
- Opened Cover Letter template and confirmed **TinyMCE editor** with full toolbar
- **CONFIRMED: Tools > Source code** button exists for raw HTML access
- Confirmed merge field tabs: DBX, Customer, Job, PO
- Confirmed merge field syntax: `*field-name*` (asterisks, not curly braces)

### All Available Merge Fields Documented
Captured from ProDBX editor by clicking through Customer and Job tabs:

**Customer tab:** `*first-name*`, `*last-name*`, `*address*`, `*city*`, `*state*`, `*zip*`, `*email*`, `*customer-name*`, `*company-name*`, `*owner-name*`, `*owner-photo*`, `*owner-email*`, `*owner-cell-phone*`, `*owner-first-name*`, `*owner-last-name*`, `*owner-signature*`, `*owner-location-address*`, `*owner-location-city*`, `*owner-location-state*`, `*owner-location-zip*`, `*owner-location-phone*`, `*customerid*`, `*signup-date*`, `*county*`

**Job tab:** `*order-id*`, `*order-date*`, `*order-po*`, `*order-address*`, `*order-city*`, `*order-state*`, `*order-zip*`, `*order-address-name*`, `*order-address-description*`, `*order-due-date*`, `*order-salesrep*`, `*delivery-details*`, `*order-sales-tax-rate*`, `*order-division-name*`, `*order-location-name*`, `*order-type*`, `*order-delivered*`, `*quote-expiration-date*`, `*order-grand-total*`, `*order-sub-total*`, `*balance-due*`, `*order-sales-tax-total*`, `*order-estimated-close-date*`, `*order-estimate-sent*`, `*progress-payment-table*`, `*pos-progress-payments*`, `*progress-payments-balance*`, `*project-manager-id*`, `*project-manager-email*`, `*project-manager-cell-phone*`, `*order-items-table*`, `*order-items-table-no-totals*`, `*order-items-table-today*`, `*order-items-table-recent*`, `*order-payments-table*`, `*fulfillment-table*`, `*contract-fulfillment-table*`, `*addendum-id*`, `*digiform-amendments*`, `*required-uploads*`, `*today-uploads*`, `*order-drawings*`

**DBX tab:** `*logo*`, `*dbx-company-name*`, `*signature*`, `*todays-date*`, `*current-time*`, `*date-plus-3-days*`, `*date-minus-3-weeks*`, `*unsubscribe-link*`, `*current-user-name*`, `*current-userid*`, `*pay-balance-due-now-button*`, `*pay-deposit-now-button*`, `*pay-now-echeck*`, `*pay-deposit-echeck*`, `*pay-now-no-default-amount*`, `*user-name*`

**Advanced Custom Fields (Job tab, scrolled down):** `*order-field-XXXX*` pattern for custom fields like pool measurements, contract-specific fields

### Templates Built
Two production HTML files created, iterated through multiple revisions:

**Version history:**
- V1: Initial React preview with brand colors from tucsonpoolbuilders.com
- Color comparison: 3 options (Brand Match, Warm & Inviting, Clean Conversion)
- **Selected: Option C (Clean Conversion)** - white body, green/gold accents, maximum readability
- V2: Full rebuild with all features, merge fields, Google rating, awards badge
- V2 revised: Fixed hero centering, logo placement, font updates
- V1.1 HTML: Production HTML with table-based layout for TinyMCE compatibility
- Final: Mrs Saint Delafield font, warranty section removed, all links active

### Brand Research Completed
- Website colors extracted from tucsonpoolbuilders.com
- Google rating confirmed: **4.8 stars, 300+ reviews** (Birdeye)
- BBB: **A+ rated**, accredited since 4/9/2013
- Awards: **AZ Daily Star Readers' Choice 2017-2025** (9 consecutive years)
- Yelp: 32 reviews, 90 photos
- GuildQuality verified reviews
- Key review themes: speed, communication, confidence, transformation

### Warranty Document Reviewed
- Full 12-page contract Section 2 reviewed (uploaded as PDF)
- Aqua-Legacy Premier Warranty program documented
- Decision: **Warranty stays OFF the estimate**, goes in separate contract DigiDoc
- Warranty summary screenshot captured for future contract template reference

---

## 2. DELIVERABLE FILES

### On Claude's outputs (downloadable from chat)
| File | Description |
|------|-------------|
| `new-construction-estimate.html` | Production HTML, ready to paste into ProDBX |
| `renovation-estimate.html` | Production HTML, ready to paste into ProDBX |
| `Estimate_Template_Documentation.md` | Full documentation with install steps, merge fields, links |

### On local machine
| File | Path |
|------|------|
| This handoff | `C:\Users\aaron\clawd-shared\HANDOFF_ProDBX_Estimate_Templates.md` |
| ProDBX docs | `C:\Users\aaron\clawd-shared\prodbx-docs\` (16 markdown files + features/) |

### Logo files located
| File | Path |
|------|------|
| Color forest logo (web) | `C:\Users\aaron\Downloads\omni seal logo - color forest - web.png` |
| Transparent bg seal | `C:\Users\aaron\Downloads\Omni Seal - transparent background.png` |
| White logo | `C:\Users\aaron\Downloads\white logo.png` |
| Black logo | `C:\Users\aaron\Downloads\black logo.png` |
| Forest PSD 2023 | `C:\Users\aaron\Downloads\LOGO - OMNI - FOREST PSD 2023.png` |
| B&W vector 2024 | `C:\Users\aaron\Downloads\LOGO - OMNI - FOREST vector-2024 black & white.png` |
| Awards 2017-2025 | `C:\Users\aaron\Downloads\Reader Choice Awards 2017-2025.png` |
| AZ Star 2017-2025 | `C:\Users\aaron\Downloads\az-star-winner-2017-2025.png` |

---

## 3. TEMPLATE SPECIFICATIONS

### Design (Option C: Clean Conversion)
| Element | Value |
|---------|-------|
| Max width | 680px |
| Body background | #FFFFFF (white) |
| Hero background | linear-gradient #2C4A1E to #1A3512 (forest green) |
| Primary text | #1A1A1A |
| Secondary text | #6B7280 |
| Accent/Gold | #C9A84C |
| Section headers | #2C4A1E (forest green) |
| Card backgrounds | #F9FAFB |
| Borders | #E5E7EB (2px solid between sections) |
| Footer | #1A1A1A |

### Typography
| Element | Font | Size |
|---------|------|------|
| Body | Lora (Google Fonts) | Default |
| Section labels | Courier New (monospace) | 10px, letter-spacing: 3px |
| UI/meta | Arial (sans-serif) | Various |
| Customer last name | Mrs Saint Delafield (cursive) | 48px, font-weight: normal, no italic, no rotation |

Google Fonts loaded via `@import` in `<style>` tag at top of each HTML file.

### Template Structure

**New Construction (10 sections):**
1. Hero (centered logo, tagline, title, Mrs Saint Delafield last name, estimate meta)
2. Trust Bar (4.8 stars linked to Birdeye, BBB A+ linked, Est. 2012, 75+ years)
3. Project Info (customer address left, Omni address right, includes email)
4. Your Vision (rep-editable narrative block + permits/HOA badge)
5. What's Included (7 numbered construction phases + `*order-items-table*`)
6. Your Design (`*order-drawings*` embed)
7. Why Omni (awards badge, 2 reviews linked to Birdeye, partner logos)
8. Timeline (6-step post-approval flow with numbered circles)
9. Investment + CTA (`*order-grand-total*`, `*balance-due*`, `*pay-deposit-now-button*`, urgency bar, rep card with Linq link)
10. Footer (address, phone, website, 4 ROC licenses, AZ ROC search link, BBB link)

**Renovation (11 sections):**
1. Hero (centered logo, "It's Time" tagline, Mrs Saint Delafield last name, before/after indicator)
2. Trust Bar (same as new construction)
3. Project Info (same as new construction)
4. Your Renovation (rep-editable narrative, removing/replacing blocks, permits badge, `*order-items-table*`)
5. 30-Day Timeline (day-by-day schedule with alternating row backgrounds)
6. Communication Promise (point of contact `*order-salesrep*`, update frequency, response time, preference - RENO ONLY)
7. Why Omni (awards badge)
8. ROI Block ($25K-35K home value, ~$80/mo energy savings, 10+ years warranty)
9. Investment + CTA (same structure as new construction but "Reserve Your Start Date" language)
10. Footer (same as new construction)

---

## 4. LINKED EXTERNAL PAGES

| Destination | URL | Where Used |
|-------------|-----|------------|
| Birdeye Reviews | https://birdeye.com/omni-pool-builders-and-design-167882245672668 | Trust bar star rating, "Read all 300+ reviews" link, review attribution |
| BBB A+ Rating | https://www.bbb.org/us/az/tucson/profile/pool-contractors/omni-pool-builders-and-design-llc-1286-20044471 | Trust bar, footer |
| AZ ROC Contractor Search | https://azroc.my.site.com/AZRoc/s/contractor-search | Footer ("Verify our licenses") |
| Website | https://tucsonpoolbuilders.com | Footer |
| Rep Linq Page | #LINQ_PAGE_URL_HERE (placeholder) | Rep contact card (rep name is clickable) |

### License Numbers (in footer)
- ROC 339947 CR-37
- ROC 350879 C-3
- ROC 326882 CR-21
- ROC 282151 KA-5

---

## 5. WHAT STILL NEEDS TO BE DONE

### Immediate (to test)
- [ ] **Paste HTML into ProDBX**: Create two new DigiDocs, paste each HTML via Tools > Source code
- [ ] **Test with a dummy job**: Generate DigiDoc from a test job to verify all merge fields resolve
- [ ] **Verify `*logo*` renders**: The logo merge field only works when ProDBX processes the document
- [ ] **Test `*pay-deposit-now-button*`**: Verify the deposit payment button renders and functions
- [ ] **Test `*order-items-table*`**: Verify line items auto-populate from the job estimate
- [ ] **Test `*order-drawings*`**: Verify pool drawings embed from the job record
- [ ] **Check mobile rendering**: Open the customer portal link on a phone to verify responsive layout

### Per-Rep Setup
- [ ] Replace `#LINQ_PAGE_URL_HERE` with each rep's actual Linq page URL
- [ ] Options: (a) one template per rep with hardcoded URL, (b) generic template + manual swap, (c) custom ProDBX merge field if available
- [ ] Upload rep headshot photos to ProDBX for `*owner-photo*` field

### Image Hosting
- [ ] The awards badge (Reader's Choice 2017-2025) could be embedded as a hosted image rather than text
- [ ] Partner logos (Pentair, PebbleTec, Artistic Pavers, National Pool Tile) could be actual logo images if hosted
- [ ] These need publicly accessible URLs (Omni's CDN, website, or ProDBX image hosting)

### Contract DigiDoc (Separate Project)
- [ ] Build the contract template as a separate DigiDoc
- [ ] Include full Aqua-Legacy warranty language (from the 12-page PDF reviewed this session)
- [ ] Include warranty summary page (matching the screenshot Aaron provided)
- [ ] Include DigiSign signature fields at each acknowledgment point
- [ ] Include the "Plain English Gotchas" transparency section (page 12 of warranty PDF)
- [ ] Wire into ProDBX automation: estimate approval triggers contract send

### ProDBX Automation Wiring (Future)
- [ ] Trigger: Sales rep completes estimate in Easy Estimating
- [ ] Action: DigiDoc auto-populates with merge fields
- [ ] Send: Email or Customer Portal delivery
- [ ] Post-Sign: DigiSign approval triggers deposit payment link
- [ ] Post-Deposit: Welcome sequence fires, project milestone created
- [ ] Reference: ProDBX automation docs at `C:\Users\aaron\clawd-shared\prodbx-docs\05-automation-explained.md` through `15-survey-icon.md`

---

## 6. TECHNICAL NOTES

### ProDBX DigiDoc Editor Details
- Editor: TinyMCE (WYSIWYG with HTML source access)
- Source code access: **Tools > Source code** in the editor toolbar
- Field panels: DBX, Customer, Job, PO tabs on the left sidebar
- DigiSign: Separate tab in the DigiDoc editor (Preview, Edit, Settings tabs at top)
- Existing DigiDocs found: AMMTec Consultants Engineering Request Form, Cover Letter, New Pool Construction Handbook

### HTML Constraints
- All CSS must be inline (no external stylesheets, no `<link>` tags for CSS)
- Google Fonts: loaded via `@import` in a `<style>` tag (works in browser/portal rendering)
- Table-based layout used for email client compatibility
- `display: flex` used sparingly (permits badge) - may need table conversion if rendering issues occur
- `transform: rotate()` was removed from final version for compatibility
- Images must be hosted URLs or ProDBX merge fields (`*logo*`, `*owner-photo*`)
- No JavaScript allowed inside DigiDocs

### Chrome Extension Notes
- Extension ID: `fcoeoabgfenejglbffodgkkbkcdhcgfn`
- Chrome tools (navigate, read_page, computer, etc.) only available from **Desktop app**, NOT from claude.ai in browser
- Extension requires active claude.ai session in the same Chrome browser
- `switch_browser` command resolves "multiple extensions" conflicts
- Navigation to external sites works; the earlier crashes were due to incomplete authentication
- ProDBX tab group ID used this session: 1624566880, tab ID: 766049967

### Key ProDBX URLs
- Login: `https://login.prodbx.com`
- Inbox: `https://login.prodbx.com/apps/inbox/`
- Documents: `https://login.prodbx.com/apps/documents/`
- DigiDocs tab: `https://login.prodbx.com/apps/documents/?tab=document` (then click DigiDocs)
- Specific DigiDoc: `https://login.prodbx.com/apps/documents/?docid=XXX&tab=document`

---

## 7. DESIGN DECISIONS & RATIONALE

| Decision | Choice | Why |
|----------|--------|-----|
| Color scheme | Option C (Clean Conversion) | White body maximizes readability for cold-send proposals read on phones. Gold CTA button dominates the page. Brand identity preserved in hero + footer. |
| Customer name font | Mrs Saint Delafield, 48px, normal weight | Elegant cursive that reads as bespoke/personal. No rotation (was -2deg, removed for cleaner look). No bold, no italic. |
| Body font | Lora (Google Fonts) | Serif font that reads as premium and trustworthy without being stuffy. Georgia fallback. |
| Warranty on estimate | Excluded | Estimate's job is to get approval. Full warranty detail belongs in the separate contract DigiDoc. Keeps the estimate clean and focused on the "yes" decision. |
| Scope section | Dual: narrative + line items | Rep-editable text block for personal touch, plus `*order-items-table*` for auto-generated detail. Both audiences served. |
| Logo placement | Centered in hero | Returned to centered layout after left-aligned version felt unbalanced. Logo uses `*logo*` merge field (resolves through ProDBX). |
| Reviews | Linked to Birdeye | Customer can click through to verify. More credible than unlinked quotes. |
| License display | Footer with AZ ROC search link | Differentiator: most competitors don't have correct licenses. Link lets customers verify directly. |
| Rep name | Linked to Linq page | Placeholder URL (`#LINQ_PAGE_URL_HERE`) - Aaron will add per-rep URLs. |

---

## 8. RELATED PROJECT CONTEXT

This estimate template project connects to the broader ProDBX onboarding effort:

- **ProDBX System Map** was built in a prior session (interactive React with Module Map, Onboarding Phases, Data Flow views)
- **ProDBX docs** are stored locally at `C:\Users\aaron\clawd-shared\prodbx-docs\`
- **Training transcripts** exist in Google Drive: "Omni Automation Training 04-06-2025" and "DBX Conversion 07-07-2025"
- **Pricebook setup** is in progress (Build Your Pricebook I: Preparation stage)
- The estimate template is one piece of the larger onboarding sequence: CRM > Estimating > **Documents (this)** > Project Mgmt > Automation > Finance

---

*Handoff created March 9, 2026*  
*For continuity in future sessions on ProDBX template development*
