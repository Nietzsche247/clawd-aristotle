---
name: "omni-hr-contracts"
description: "Build, send, and track Omni Pool Builders employment agreements and HR paperwork: TERMS sheet to branded PDF with handbook, DocuSign anchor fields, onboarding and time off sheets, and the standard Google Workspace account setup for every new hire."
---

# Omni HR and Contracts

One place for how Omni hires on paper: the employment agreement (built from a Google Sheet, printed as a branded PDF with the handbook attached), the DocuSign send with every field placed automatically, the onboarding and time off sheet, the Google Workspace account every new hire gets, and the Arizona and federal rules each piece has to meet. Built on the Jason Anderson hire (drafter, permits, pre-design; agreement OMNI-EA-2026-001 v2.1, sent Oct 24, 2026; Workspace account set up Oct 28, 2026), which is the template for every hire after it.

## When to use

| Request | Workflow |
|---|---|
| New hire offer or employment agreement, or a revision | 1, then 2 |
| Send anything for signature through DocuSign (employee or client) | 2 |
| Addendum: the 10-day clean-up addendum, a policy addendum (Workplace Relationships), a 90-day plan sign-off | 1 (small doc) and 2 |
| Onboarding plan, key dates, time off ledger, Climb time off mapping | 3 |
| New hire Google account: turn on Chat, Gmail, Drive, Calendar, Gemini, "give them everything", license, groups | 4 |
| Handbook edit | 1 (handbook_body.md) and the change log |
| "Did it go out", "who has signed" | 2, status checks |

Related: the omni-hr-climb skill owns the Climb site (time off requests, pto_balances, Documents). Client contracts (the proposal package) have their own rules in memory area omni-contract-package: cross-reference by section heading, never page number; added terms go on an addendum on Omni letterhead. The DocuSign mechanics in Workflow 2 apply to client envelopes too.

## Aaron's standing rules for HR documents

| Rule | Detail |
|---|---|
| The agreement carries numbers and signatures; the handbook carries policy | Where they differ, the agreement controls. The handbook is Attachment A, acknowledged by the signature, not a contract term. |
| Every clause gets a plain-English line | The gold "In plain terms" box. Initial boxes only on clauses that need them (protection, recording, remote rules, sick time friction, at-will). |
| Protect what Omni builds | Section 6 (Omni Systems, Work Product, AI tools, confidentiality, license-back) is standard for every hire. Exhibit A lists what the employee already owns. |
| Pay talks about skill and service, never "time" | Do not write pay-first lines. Show belonging, do not declare it. |
| No em dashes, AI jargon, or AI emojis | In anything an employee or client reads. Check with grep before release. |
| No other employee's name in an employee-facing document | Comparisons, transitions, and departures stay on owner-only tabs. |
| Signer order | Employee first; then direct manager (Michael Baker) and finance (Christine Stewart, Director of Finance) together; then both owners, Martin Lopez listed above Aaron Baker. |
| One envelope per document | DocuSign routing moves it from signer to signer. Never send a second copy. |
| Make the call, flag the gap | Aaron wants decisions made and gaps surfaced, not questions. Ask only when a choice cannot be undone and could go either way. |

## Where everything lives

| Thing | Location |
|---|---|
| Builder kit (code, templates, CSS, handbook, seals) | claude.ai Project "Omni-The Company", folder `omni-hr-kit/` (the guaranteed copy). Restore into a session with Workflow 1 step 1. |
| Terms for a hire | Google Sheet per hire, tab TERMS. Jason: `1vr0Rzh6ol5uHxLrcMBf7JA_9rwooBykpwa0ozugwH9g` (JASON_OFFER_MODEL_2026-10-15). Columns: A term_key, B section, C label, D value, E type, F basis, G clause, H status (Proposed, Agreed, Signed), K automation_target, M JSON fragment; B2 joins M into one JSON object. Values come from the INPUTS tab; the OFFER tab holds the totals. |
| Onboarding and time off sheet | Google Sheet per hire. Jason: `1MiyY9Jw2_fDhG5ZqC-Nl_IDgyb5PF9RRKpkQPjW4QuU`, tabs KEY DATES, TIME OFF, ONBOARDING, AI TRAINING, TRANSITION (CONFIDENTIAL). |
| DocuSign | Account `4f043f76-c827-423b-baa3-2947a90f5ecc` (na3), sender info@omnipoolbuilders.com, Standard plan. Jason's template `dd99d37c-1b85-4f95-8a86-f43e6456e9a9`; sent envelope `ee87d7cf-ea8a-852e-81a2-3642b5044512`. |
| Google Workspace admin | admin.google.com, domain omnipoolbuilders.com. Users at /ac/users, subscriptions at /ac/billing/subscriptions, groups at /ac/groups. Vault at vault.google.com. |
| Session records | Project docs: `claude/OMNI_EMPLOYMENT_AGREEMENT_V2_BUILD_2026-10-23_2015.md`, `claude/JASON_DOCUSIGN_AND_ONBOARDING_SHEET_2026-10-23_2105.md`, `claude/JASON_DOCUSIGN_BROWSER_PROMPT_2026-10-24_0025.md`, `claude/SCHEDULED_JASON_NOON_SEND_2026-10-24_0030.md`, `claude/OMNI_EMPLOYEE_CONTRACT_SCHEMA_2026-10-23_1620.md`. Local mirror: `C:\North_Star_Projects\claude\`. |
| Counsel items | `omni-hr-kit/HANDBOOK_CHANGE_LOG_AND_COUNSEL_ITEMS.md` |

Never put HR or pay files on GitHub (a push of the contract folder was blocked as HR-sensitive) and never on a public link.

## Workflow 1: build the agreement

1. Restore the kit in the session. Pull every doc under `omni-hr-kit/` from the Project with project_read into `/home/claude/hr-kit/` keeping the folder layout (templates/, styles/, assets/), then:
   ```
   cd /home/claude/hr-kit && bash restore_kit.sh
   ```
   It joins the two handbook parts, decodes the seals, installs the fonts (npm @fontsource) and Python deps. Playwright and Chromium are preinstalled.
2. Export the terms. Read `TERMS!A4:H120` with the Google Sheets connector, save the raw response to `terms_raw.json`, then:
   ```
   python export_terms.py terms_raw.json "<SHEET NAME>"
   ```
   Numbers change only in the sheet (INPUTS tab), never in the template.
3. Per-hire edits (Jason's text is the starting point):

   | What | Where |
   |---|---|
   | Document ID, version, prepared date | `build_v2.py` DOC |
   | Output file date, handbook effective date | `build_v2.py` main() (final filename, handbook footer) and `handbook_body.md` line 3 |
   | Key dates timeline (paid training start, transition, winter break) | `build_v2.py` timeline list |
   | Company signers and emails | `build_v2.py` COMPANY_SIGNERS |
   | Why this seat exists, 1.1 role, 2.2 to 2.4 pay pieces, 4.1 to 4.5 responsibilities, the summary pay table rows | `templates/agreement.html.j2` |
   | Sections 5 to 8, Section 6 protection, Exhibits A and B | Standard. Change only on Aaron's request. |
4. Build and check:
   ```
   python build_v2.py
   ```
   The build stops if the time off buckets do not add up to the sheet totals or if any DocuSign anchor is missing or duplicated. Then:
   - `pdftotext out/<file>.pdf - | grep -c $'\u2014\|\u2013'` must print 0.
   - Render the summary pages and the Exhibits page to PNG and look at them (pdftoppm -r 70). Fix any page overflow by shortening text.
   - Recompute the illustration against the OFFER tab.
   - Check every date's weekday against the calendar, and check holidays that fall on a weekend (observed Friday for Saturday, Monday for Sunday, clause 3.2).
5. Send the PDF to Aaron (SendUserFile) and write a build note to the Project and to `C:\North_Star_Projects\claude\`.

## Workflow 2: DocuSign send

Plan limits (Standard): no dropdown, radio, conditional, validation pattern, or file upload fields; checkbox, text, initial, signature, and date signed work. Design every exhibit around that (Exhibit B uses a "paper check instead" checkbox and optional bank lines; account number is masked, routing max 9 characters).

Anchors are white 6pt text in the PDF; `build_v2.py` writes `out/SIGNER_MAP.md` and `out/docusign_envelope.json`.

| Signer | Anchors |
|---|---|
| Employee (routing 1) | `/ji/` clause initials (21 on Jason's), `/js/` signature, `/jd/` date, `/jxa/` Exhibit A, `/jfn/` legal name, `/jbp/` paper check checkbox, `/jbn/` `/jbt/` `/jbr/` `/jba/` bank lines, `/jbi/` pay choice initials |
| Michael Baker (2) | `/ms/` `/md/` |
| Christine Stewart (2) | `/fs/` `/fd/` |
| Martin Lopez (3) | `/ls/` `/ld/` |
| Aaron Baker (3) | `/os/` `/od/` |

The proven path (Oct 24, 2026):
1. Aaron uploads the PDF once as a DocuSign template, document only: no recipients, no fields. Name it "<Employee> Employment Agreement v<version>". This is the only step a person does; open https://apps.docusign.com/send/templates in his Chrome for him (Desktop Commander: `start "" chrome "<url>"` in cmd).
2. Find it: `getTemplates` with search_text = the name.
3. `python composite_recipients.py` writes `out/composite_recipients.json`.
4. `createEnvelope` with status "created" (draft), emailSubject, emailBlurb, and
   ```
   "compositeTemplates": [{"compositeTemplateId": "1",
     "serverTemplates": [{"sequence": "1", "templateId": "<template id>"}],
     "inlineTemplates": [{"sequence": "2", "recipients": <composite_recipients.json>}]}]
   ```
5. Verify with `listRecipients` include_tabs: five signers, correct routing, Jason-style employee totalTabCount 31 (22 initials, signature, date, 6 text, 1 checkbox), every other signer 2. 39 fields in all. Check `listEnvelopeDocuments` shows every page.
6. Send only on Aaron's word: `updateEnvelope` status "sent", or he sends or schedules it in DocuSign himself.

Paths that do not work, so do not retry them: the connector upload widget (it cannot add signature or initial fields to an existing envelope, and `updateEnvelopeTabs` has no sign, initial, or date-signed types); `createEnvelope` with a remoteUrl (needs a public link, never for HR files). Fallback if the template route is blocked: the browser prompt in `claude/JASON_DOCUSIGN_BROWSER_PROMPT_2026-10-24_0025.md` (DocuSign Auto-Place on each anchor, with page positions for hand placement).

Guards:
- Before any send, list drafts and sent items since the day before (`getEnvelopes` folder_ids drafts,sentitems,out_for_signature) and look for a second envelope to the same person. One envelope only.
- A scheduled send (send_later or a DocuSign schedule) re-checks at fire time. If drafts to the same person were edited in the last few hours, hold and report instead of sending.
- After sending, schedule a status check (send_later) for the target signing date that reports who has signed and who is next. It never sends reminders, voids, or deletes.
- Deleting a sent or in-progress envelope voids it and emails the signers. Never delete or void without Aaron.
- The connector cannot delete drafts; leftover drafts are cleared in the DocuSign web app.
- The account clock is Pacific. It matches Arizona from March to early November and is an hour behind in winter; date-signed stamps follow it. Aaron can switch it to Arizona in DocuSign settings.

## Workflow 3: onboarding sheet, time off, and Climb

| Tab | Holds | Notes |
|---|---|---|
| KEY DATES | One line per date: employee, transition, AI training, owner | Private until the start week |
| TIME OFF | One row per bucket per contract year: work_email, contract_year, year_start, year_end, bucket, hours, days, how_earned, usable_from, carryover, paid_out_at_end, clause, system_of_record, climb_load. Then CLOSURE DATES (date, contract_year, kind, paid_hours, what the employee does) and the Climb and payroll mapping | Flat on purpose so payroll and Climb can load it |
| ONBOARDING | Phase, target date, day, task, owner, done checkbox, notes, source | Copied into the shared training workbook after the start week, with internal notes removed |
| AI TRAINING | Claude Academy courses and one real Claude task a week | Paid pre-start hours, logged hourly |
| TRANSITION (CONFIDENTIAL) | Anything about a departing employee | Owners and Christine only. Never copied anywhere else. |

Rules:
- Dates: Sheets parses typed dates like "Fri Jan 15" into the current year. Write ISO dates (2027-01-15) into date cells and let the cell format show the weekday. Use a leading apostrophe for ISO text in ledger columns.
- Time off model (Jason, the default for salaried hires): sick time accrues 1 hour per 30 worked from the first paid hour (paid training counts), 40 a year, usable 90 days after the first paid hour; before then a sick day is unpaid unless the manager lets the employee use year 1 vacation early. Vacation is granted in full: year 1 at day 90, then each anniversary (Jason: 16, 40, 64 hours). Six holidays, weekend holiday observed Friday or Monday. Winter break: 4 paid days, published by Nov 1. Good Friday and the day after Thanksgiving are closures: remote work or vacation. Holidays and winter break never move, carry over, or pay out. Jason's totals: 136, 160, 184 hours.
- Climb: pto_balances runs by calendar year with PTO and Unpaid types only, and counts sick inside PTO. The mapping block on the TIME OFF tab lists the gaps (separate sick bucket, contract-year periods, closure days in the working-day counter, accelerator adjustments). That build belongs to the omni-hr-climb skill.
- Envelope 2 at the first paid hour: a one-page 90-day plan sign-off built from a cleaned copy of the ONBOARDING tab (expectations, review dates, standards, the paid training-hours rule; says the plan is a guide that can change and does not change the agreement; manager countersigns) plus the Workplace Relationships addendum. One signing for the employee.

## Workflow 4: Google Workspace account for a new hire

This is the standard setting for every new person. Jason Anderson's account (Oct 28, 2026) is the reference. Done in Aaron's Chrome on admin.google.com through the browser tools; Aaron only types passwords.

### The standard account

| Setting | Standard value |
|---|---|
| Email | first.last@omnipoolbuilders.com, with a personal secondary email and work phone on the user record |
| Organizational unit | Root, `omnipoolbuilders.com`. It inherits every service. Do not use the "No Licenses" or "Workspace Guests" OUs for staff. |
| License | Google Workspace Enterprise Standard (annual plan, monthly payment). Chrome Enterprise Core is free and auto-assigned to all. |
| Services | Everything on: Gmail, Chat, Drive and Docs, Calendar, Meet, Gemini app, Gemini Notebook, Keep, Tasks, Sites, Groups, AppSheet, Voice, Vault and the rest. Target on the user's Apps panel: "80 of 82 available Google services are on". The 2 off are CS First and Google Fi, which is correct. |
| Gemini | Included with Enterprise Standard. The AI Expanded Access add-on ($24/month) is NOT standard; only on Aaron's request. |
| Groups | Team Omni (teamomni@) for everyone. Then role groups (table below). |
| Admin roles | None. |
| Shared drives | By role, on Aaron's word. |

Role groups (pick by the hire's area; ask Aaron only if the area is unclear):

| Group | Address | Who |
|---|---|---|
| Omni Management | management@ | Managers. Aaron adds this one himself (see guards). |
| Omni Sales | sales@ | Sales |
| Supers! | supers@ | Superintendents and field leads |
| RFI Meeting | rfi@ | Design, drafting, permits |
| Material Meetings | materialmeetings@ | Construction and purchasing |
| Front Office Team | front-office-team@ | Office staff |
| Info Inbox Team | info-inbox-team@ | Whoever covers info@ |
| New Leads | new-leads@ | Lead intake |
| Warranties | warranties@ | Service and warranty |

### Steps

1. **Seat check first.** Billing > Subscriptions (/ac/billing/subscriptions). Read the Enterprise Standard row: "N available, M assigned". The usual reason a new hire "has nothing turned on" is no license, not service settings: the user page shows only "Chrome Enterprise Core" under Licenses.
2. **If 0 seats are available, free one by ARCHIVING an unused account, not by buying.** Archive swaps that person's full seat for an Archived User license ($6.00/month, Flexible plan) and keeps their data under Vault. Their freed seat auto-assigns to the unlicensed new hire. Confirm the $6/month with Aaron once, in one line, then do it. Buying a full annual seat is the fallback only if no idle account exists.
   - Idle accounts still holding full seats as of Oct 28, 2026: Mason Stewart (suspended), salesmanager@ (no sign-in in over a year), ChatGBT Connector (never signed in). Victor Coronado was archived Oct 28, 2026 to make Jason's seat. Re-check the user list each time; it changes.
   - Do NOT try to just remove a license or transfer Drive files from an idle account. Both fail because of the legal hold (next point).
3. **Legal hold.** Vault matter OMNI-LIT-2026-001 (counsel-directed) has OU-wide root holds on Gmail, Drive and Chat plus all-account holds. Every user is covered, so Google blocks license removal ("License changes could not be saved") and Drive ownership transfer ("Could not transfer data for user on legal hold"). Never edit, delete or narrow these holds, even if Aaron says a person is not involved; archiving is the path that keeps the hold intact. There is also a matter OMNI-HR-Offboarding-2026-11.
4. **Confirm the license landed.** New hire's user page > Licenses: "Google Workspace Enterprise Standard: Assigned" (or "Automatically assigned").
5. **Confirm services.** User page > Apps: 80 of 82 on, with CS First and Google Fi the only Off. If anything else is Off, check the user's OU first.
6. **Groups.** User page > Add to groups: Team Omni, then the role groups. The dialog title must show the new hire's name before clicking ADD.
7. **Tell Aaron** in a short table: license, services, groups added, what he must do himself (Omni Management, shared drives), the monthly cost change, and that apps can take a few minutes, up to 24 hours, to appear at first sign-in.

### Guards (learned on Jason's setup)

- **Read the name before every destructive click.** Admin console navigation is slow and a late page load can swap the page under the cursor. On Oct 28 an Archive click meant for Victor opened "Archive user: Jason Anderson"; it was cancelled at the dialog. Before Archive, Suspend, Delete or a license toggle: screenshot, confirm the user name in the header AND in the dialog title, then click.
- **Omni Management and admin roles are privilege grants.** The agent's safety check blocks adding someone to Omni Management. Do not work around it; put it on Aaron's list with the exact path: Directory > Groups > Omni Management > Add members.
- **Never delete users or empty their data.** Archive or suspend only, and only with Aaron's yes.
- **URLs that 404:** /ac/datatransfer and /ac/apps/datatransfer. For any page whose URL is unknown, type the task into the Admin console search bar (for example "Transfer ownership") and open the result.
- Browser tools: get_page_text can return the previous page right after a navigate; wait or screenshot before trusting it. Use find with a row's name to get a user link, then navigate to /ac/users/<id> directly.

## Arizona and federal checklist (not legal advice; counsel reviews)

| Item | Rule |
|---|---|
| Earned paid sick time (A.R.S. 23-371 to 23-381) | 1 hour per 30 worked, 40 hours a year at Omni's size, usable from day 90, carries over, documentation only for 3 or more consecutive days, never counts toward discipline. Give the Industrial Commission notice at hire; the balance, hours used, and sick pay print on every pay stub. |
| Direct deposit (A.R.S. 23-351) | Needs the employee's written consent; a paper check must stay available. Exhibit B is the consent. |
| Final pay (A.R.S. 23-353) | Discharge: within 7 working days or the end of the next pay period, whichever is sooner. Resignation: the regular payday. |
| Deductions (A.R.S. 23-352) | Device fees, unreturned property, and loans come out of pay only with a specific written authorization. |
| Overtime (FLSA) | A salaried non-exempt employee is still paid overtime past 40 hours a week. Pre-start training tied to the job is paid work time. |
| I-9 | Section 2 within 3 business days of the first paid day, including paid training before the start date. Arizona requires E-Verify for every new hire (A.R.S. 23-214). |
| Recording | Arizona is one-party consent; California is all-party. Tell outside callers the call is recorded. |
| Non-compete | Short and local (Jason: 2 weeks in Pima, Pinal, and Santa Cruz counties, from TERMS noncompete_period and noncompete_territory); non-solicit 3 months. |
| Open items | Unused vacation at separation is not stated in the agreement or handbook; put it in the 10-day addendum. Handbook counsel items are in the change log. |

## Finishing any HR task

- Write the result to the Project first, then `C:\North_Star_Projects\claude\` with the same file name (NAME_YYYY-MM-DD_HHMM.md, Arizona time).
- Any scheduled task gets a note in claude\ saying what it does and when it fires.
- Report to Aaron in a short table: what went out, what is waiting on whom, the next date that matters.