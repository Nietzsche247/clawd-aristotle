# FORMS, ENGINEERING, HOA

Sources: DocuSign homeowner forms plan 2026-11-11; Oro Valley sweep and Ammtec mapping 2026-11-12; Aaron's voice decisions 2026-11-12 (stored in memory); Permit Desk FormsPanel code and flag rules (main, 2026-11-13); real Ammtec email threads (drafting@, Feb to Apr 2026).

## STANDING RULES

| Rule | Source |
|---|---|
| Every form sent to a homeowner CCs the job's designer | Aaron 11/12 |
| Envelopes and emails stay DRAFTS until Jason says send | Aaron 11/12; docusign connector note |
| PRACTICE MODE: nothing goes outside Omni before 11/21/2026, or after that until Aaron says GO. Until then: fill PDFs, make Gmail drafts, test-send to Jason only, review plans, inventory access. No automatic send from drafting@ until Aaron says GO | Aaron 11/13 |
| drafting@ still belongs to the current drafter until about 11/20 and the drafter change is confidential. Do not reference it in anything sent. On screen the agent is "Drafter's agent" | Memory, handoff 11/12 |
| Unsigned forms raise a flag; the desk tracks Owner form drafted, sent, signed | Aaron 11/12; flag_rules |

## 1. OWNER / BARRIER AUTHORIZATION FORMS

| AHJ | Form (official name, revision) | Signers | Notary | When it goes out |
|---|---|---|---|---|
| Marana | Owner/Applicant Authorization Form (rev 1/26/2017), 1 page. Pool/Spa checklist item 2 | Homeowner only | None | Right after the contract is signed |
| Pinal County | Property Owner/Agent Authorization Form (rev 9/30/24), plus recorded deed | Homeowner only (Authorized Representative block is for RV/MH spaces only) | None | Right after the contract is signed |
| Oro Valley | Pool/Spa Barrier Acknowledgement, in-ground rev 7-12-2023 (above-ground 09-10-2021) | Routing: 1 Property Owner, 2 Responsible Pool Barrier Installer, 3 Pool Contractor (Omni) | None | Right after the contract is signed, as its OWN envelope; installer and Omni sign before the permit is submitted |
| Cochise, Sierra Vista, Santa Cruz | No official form found. Omni generic owner authorization letter (Sierra Vista: inside the one PDF) | Homeowner | None | At contract, or if a reviewer asks |
| Pima County floodplain jobs | Notarized homeowner documents in some cases | Homeowner | YES (DocuSign Notary add-on or in person; not covered) | When required |
| Santa Cruz floodplain jobs | Signed CC&R statement on the floodplain use permit; wording not confirmed | Homeowner | UNKNOWN | When the lot is in a regulated floodplain |

AHJ not certain at contract (boundary addresses: Marana / Oro Valley / unincorporated Pima; Pima / Pinal near SaddleBrooke and Catalina): confirm AHJ from the Assessor or County GIS jurisdiction field first.

Oro Valley form fields: Project Address, Property Owner (prefill, locked), Pool/Spa Barrier Installer (prefill if known), three Sign Here plus Date Signed (owner, contractor, installer). Barrier installer is the fence or wall sub, Ideal Metals for glass, or the homeowner if the existing barrier is the barrier. If unknown at send, the drafting inbox is a placeholder at routing 2 and the envelope is corrected later; the drafting inbox never signs as installer. Omni signer for "Pool Contractor": UNKNOWN (Omni to name one person).

## 2. DOCUSIGN

| Item | Fact |
|---|---|
| Account | "Omni Pool Builders & Design", login info@omnipoolbuilders.com, na3, account 4f043f76-c827-423b-baa3-2947a90f5ecc, Standard plan |
| Templates planned | OMNI-AHJ-MARANA-OWNER-AUTH; OMNI-AHJ-PINAL-OWNER-AGENT-AUTH; OMNI-AHJ-OV-BARRIER-ACK-INGROUND; OMNI-AHJ-OV-BARRIER-ACK-ABOVEGROUND (only if needed); OMNI-OWNER-AUTH-LETTER-GENERIC |
| Templates existing | UNKNOWN (template list failed to load 11/11). Blank official PDFs still needed (city sites block automated downloads) |
| Role names | Homeowner (1), Barrier Installer (2, OV only), Omni Contractor (3, OV only), Permits CC (carbon copy: drafting@ plus the construction coordinator) PLUS the job's designer as CC (11/12 rule) |
| Envelope settings | Email authentication only; reminders every 2 days; expire at 30 days; custom field job_id = ProDBX job number |
| Working method | Upload the PDF as a template (document only) in the DocuSign web app, then create the envelope with status "created" (draft) using a composite template: serverTemplates (the uploaded template) plus inlineTemplates (recipients and tabs). The connector's simple createEnvelope cannot place sign/date tabs on an uploaded PDF |
| Anchors | Use static label anchors and test on the real PDF: Marana "Property Owner Signature"; Oro Valley "Pool Contractor" and "Responsible Pool Barrier Installer". Oro Valley "Property Owner" is NOT unique |
| Test | One draft envelope with Omni staff as all recipients; confirm tabs; discard |
| Desk connector | "docusign" (key-docusign, prefix opd_Du6e), DISABLED, hold WAITING: "Envelopes stay drafts until the drafter checks them." The ingest route does not read DocuSign Connect's native payload (no `type` field) or verify an HMAC, so a direct Connect webhook will not work yet. Until an adapter exists, YOU poll envelope status and log events with key-agent (source "agent") |
| Timing conflict | The 11/11 plan put Marana and Pinal forms inside the contract envelope at signing. The 11/12 decision: the agent drafts the form envelope from the desk after the contract is signed, the drafter checks and sends, designer CC'd. Follow 11/12 unless Aaron changes it |

Events to log (these drive the Forms panel and the FORM NOT SIGNED flag):

| Step | Event | Flag effect |
|---|---|---|
| Envelope drafted | Owner form drafted | Panel shows DRAFT HELD |
| Envelope sent | Owner form sent | FORM NOT SIGNED orange at 2 business days, red at 4 (10 / 20 points, owner Designer) |
| Envelope completed | Owner form signed | Clears FORM NOT SIGNED |
| Asked owner for deed or other signed docs (Pinal deed, notarized flood docs) | Owner docs requested | Permit ball to Owner |
| Every AHJ document in hand | Docs complete | Clears DOCS CHECK |

The Forms panel knows only Oro Valley (Barrier authorization), Pinal County and Marana (Owner authorization). Cochise, Sierra Vista and Santa Cruz letters do not show there.

## 3. ENGINEERING: AMMTEC (often written "Amtech")

Correct spelling AMMTEC (ammtec.com). Office: 2447 West 12th Street, Suite #1, Tempe, AZ 85281 (Phoenix metro). Contact seen: Shannon Ford, Office Assistant.

| Item | Fact |
|---|---|
| What Ammtec returns | A signed, stamped letter for that address telling Omni to follow Ammtec's standard engineering sheet for that jurisdiction. No soil review |
| Trigger | The internal new pool kickoff template email ("New Pool Start") is received: it is a job. Engineering can go out immediately |
| Recipient | ammtec@ammtec.com (printed on the form and used in 33 sent emails). Replies sometimes CC admin@ammtec.com. Send allowlist: ammtec@ammtec.com, admin@ammtec.com |
| Subject (from real threads) | `<LASTNAME>, Engineering Request - <jurisdiction>` e.g. "STOLZ, Engineering Request - oro valley" |
| Request sheet | Tab `Engineering` inside Aaron's new pool Excel template (.xlsm). Sheet is password protected; Aaron does not want the password and is fine with a new or modified version that keeps Ammtec's wording unchanged |
| Job fields | B14 Residence Name (= STATS!C9, last name from STATS!B49); B17 Residence Address (= STATS!C10, from STATS!D49); B20 Permitting Jurisdiction (= STATS!H12, dropdown of 8 values); B22 PO/Job # (= STATS!J9, the last name) |
| Fixed text (keep) | B5 Omni Pool Builders and Design LLC; B7 Martin Lopez; B9 520-350-0669; G9 build@omnipoolbuilders.com; B25 x First Request; B28 x Email. No date field |
| Files (Aaron's PC, C:\North_Star_Projects\claude\engineering\) | AMMTEC_REQUEST_FIELD_MAP_2026-11-12.md, AMMTEC_REQUEST_BLANK_2026-11-12.pdf (base for automation), AMMTEC_REQUEST_STRICKLER_2026-11-12.pdf (filled example). Source templates: "MORSELL, Dana & Jeremy - djs 11-6-26 (V1.2).xlsm", "Strickler, Page and Kris DCF 11-6-26.xlsm" (Aaron's Downloads). Copies on Jason's machine: UNKNOWN; ask Jason where he keeps them |
| Today's manual path | Template prefills the sheet; drafter prints to PDF; emails Ammtec as a new permit request |
| Check before send | Jurisdiction, not mailing city (Morsell: city Sahuarita, jurisdiction Pima County). Ammtec charges $15 to $50 for a wrong jurisdiction |
| Turnaround | 30 minutes to about 7 days |
| Log | "Engineering requested" with the date and recipient, right when it goes out. ENGINEERING LATE: orange at 3 business days, red at 5 (10 / 20 points, owner Drafter). "Engineering received" when the letter arrives. "Engineering follow-up sent" for a nudge |
| Follow-up text in the desk | "Hi Ammtec team, following up on the engineering request for {name}, {address}, {ahj}, sent {m/d}. Could you send the stamped letter when it is ready? Thank you, Omni Pool Builders drafting" |
| Data gap | The board API does not return the job address. Pull the address from the kickoff email or ProDBX until the desk has it |
| Send path | Nothing to Ammtec before 11/21/2026 (practice: fill, draft, test-send to Jason only). After Aaron says GO: draft for Jason's yes. Automatic send only on a later GO |
| Other Ammtec service | Site visit / compaction inspection for backfilled holes (24 in max lift, compaction test per lift; first inspection $550, each later $450; scheduled 2 to 3 business days after the site visit form and engineering docs). Separate form |

## 4. HOA PACKAGE

| Step | Who / rule | Event |
|---|---|---|
| Contract signed: ask the homeowner for a FRESH HOA form (forms and contacts change with board turnover) | Designer today; agent may draft the request | HOA form requested (HOA FORM NOT RECEIVED orange at 2, red at 4 business days) |
| Homeowner sends the form | Stay on top of it | HOA form received |
| Save it to the job Drive folder | Track where it is stored | HOA form saved |
| Fill with stock answers, deliberately general (e.g. lighting: "low voltage LED pool lights that will not cause light pollution") | Agent matches stock answers; a full HOA autofill skill comes later | HOA form filled |
| HARD LOCK: nothing goes out until the site plan is complete (often a site plan adjusted for the HOA) | Drafter | Site plan complete |
| Package drafted: filled HOA form plus the finished site plan | Agent | HOA package drafted |
| Sent to the homeowner, designer CC'd; homeowner delivers it to the HOA | Aaron wants drafting@ to send it eventually (HOLD applies) | HOA submitted (alias "HOA package sent") |
| HOA replies | | HOA info requested, HOA approved, HOA denied |

Flags: SET HOA (job HOA blank; needs a DB edit today), HOA NOT SENT (HOA needed, CP delivered, nothing submitted), LATE HOA (past needed-by). job.hoa = "None" means no HOA. The HOA list in the desk has 15 names and no contact emails or submit methods.
