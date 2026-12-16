# STATE.md -- Aristotle Agent State

**Last Reviewed:** 2026-12-16
**Authority:** Canonical Ledger on port 3003

## Current Task
1TB Family Drive fill — items 8-16 pending restart. ATAK tile exports via browser agent.

## Latest Milestone (2026-12-16)
- OAS Odoo handoff COMPLETE — files uploaded to Drive, bus rows posted, oas-claude has everything
- Hetzner staging box SSH COMPLETE — agent@5.222.140.42, root off, coordinator owns config
- Triage Index 3 jobs scheduled (JOB 1 done, JOB 2 at 6:45 PM, JOB 3 watching 8 PM-8 AM)
- 1TB family drive items 1-7 done (~500 GB), items 8-16 pending restart
- T.REX map server analyzed, ATAK tile exports dispatched to browser agent
- Quarterly refresh procedure documented on D:\GoBag\_ADMIN\

## Previous (Dec 15)
- Field Manual Vault: 111 GB downloaded, extracted, merged to D:\GoBag (PDF/EPUB/MD/VectorStore)
- GoBag model refresh: 5 new models, 6 obsolete deleted, hermes-bundle protected
- 1TB family drive initial build (245 GB base)
- GitHub backup set up (clawd-aristotle + clawd-shared)
- Nightly backup cron (3 AM GitHub push)
- Quarterly GoBag refresh cron (every 4 months)
- Hetzner creds + staging box details saved to KEYRING
- START_HERE_LLM.md created for both drives

## CURRENT SYSTEM STATE

### Orchestrator Bus (LIVE — deployed 11/26)
- **Endpoint:** Apps Script web app (v4 with rotate)
- **Agents with keys:** Aristotle, Argos, Apollo, Plato, Daedalus, Thales + Tolly/Kant/Otto
- **Keys file:** C:\Users\aaron\clawd-aristotle\memory\bus-keys-private.json
- **Argos key rotated:** 12/04 (old key was exposed in chat, revoked)
- **Standing order:** Check bus for FOR: Aristotle rows at start of every work block

### Argos — Permit Desk Operator (LIVE)
- **Machine:** Jason_Omni (100.103.99.75 Tailscale)
- **Gateway:** Port 18800
- **Chat delegation:** Active (client_id 108440062446897292196, added 12/04)
- **Bus key:** Delivered as file to C:\Users\jason\.clawdbot-jason-agent\private\bus-config.json
- **Pinal portal:** FIXED 12/01 — new Angular SPA + FusionAuth flow, 79 permits
  - Root cause: Portal migrated to pinal-prod.accela.com, sweep needed SPA wait + Legacy Home click
  - Fix in accela.py: pinal_dashboard_records rewritten, on_login_page updated
  - Browser profile at C:\OmniPermitDesk\permit_sweep\profiles\pinal__pinal\ — clear if "Logging out" loop
- **Credential automation:** cmdkey pattern replaces GUI (no Jason dependency)
- **Sahuarita:** Password stored (Draft247#), awaiting test confirmation
- **Tucson:** FAILING since 12/02 — Tyler portal returning 403. Permit number TC-RES-1026-05687 is correct (worked 12/01). Portal access issue, not sweep code.
- **Kickoff name bug:** FIXED 12/04 — builder patched email subject parser to read Client Name from body. Published in ProDBX Command Center.
- **Sweep task:** Weekdays 6:30 AM + 12:30 PM
- **D2.1 Job numbers:** BUILDING — no-DBX fallback: [Omni job {LASTNAME} {street number}]
- **D3.2 OMNI JOBS Shared Drive:** CREATED — Drive ID 0AFiDA6KERMjOUk9PVA, 18 folders, 108 subfolders
  - Permissions: aaron@, michael@, construction@, drafting@ (all organizer)

### Omni Academy Webhooks (LIVE — 12/03)
- Chloe - On Going Training: spaces/AAQAjMtyX84 — webhook tested ✅
- Christine & Ownership: spaces/AAAALofXX3I — webhook tested ✅
- Veronica & Ownership: spaces/AAAA2n4I4qc — webhook tested ✅
- Secrets in Lovable project OmniSiteIntelligence (ACADEMY_CHAT_WEBHOOK_CHLOE/CHRISTINE/VERONICA)

### PatentRef
- **MCP Registry 0.6.1:** Published 12/04 ✅
- **AD Deploy:** Weekend chain extended to 2026-12-31
- **Test scheduled:** Monday Nov 30 (G3 approved, RESEND_HELLO_KEY added to OWNER_SECRETS.txt)
- **Visibility Tracker:** v1.0.2 installed, baseline complete

### Triage Index (CL-RUN-07 COMPLETE)
- **Run date:** Nov 29-30, 2026
- **Result:** 967 tests, 961 passed, 6 failed — **SESSION ACCEPTABLE** ✅
- **States:** VERIFIED 134, BLOCKED 27, DRIFT 5, READY 13, OPEN 23
- **Return file:** C:\Users\Aaron\triage-index-run\checklist_return_07.tgz on Nietzsche2025
- **Container:** ti-checklist-05 on Hetzner, left running for Dec 9 final run

### Arrigon Truth Pack (COMPLETE — 12/06)
- **Canonical Ledger:** ledger-staging.db, 6,286 events
- **Q1:** Enforced at /task-complete; mixed/advisory fleet-wide
- **Q2:** 0 skill_invoked events; 13 skill_optimization events
- **Q3:** 4,174 valid links · 1,128 broken chunk IDs · 2,111 Ledger events with no chunk
- **Q4:** 0 duplicates — dedupe working
- **Q5:** No structured seeds/crumbs linkage
- **Phase:** Phase 2 — Governed Small-Swarm Experiment (checkpoint says Phase 4 Rail Kit complete)
- **Drive:** https://drive.google.com/drive/folders/1VoXmt-1f3XhvAfpsS0ljqgY5-AHkAajD
- **Bus row posted**

### OAS Wildland Discovery (COMPLETE — 12/03)
- **Authorization:** Omar Saleh (owner), full discovery approved
- **External recon:** COMPLETE — Cloudflare-proxied, Odoo 17.0-3, database manager exposed
- **Odoo internal:** COMPLETE — 11 wildfire models, 555 XML IDs, 8 users mapped
- **Full data clone:** COMPLETE — 594.5 MB archive, 243 attachments, all business records
- **Invoice lines:** Attempted via JSON-RPC (sub-agent may have completed separately)
- **Drive:** https://drive.google.com/drive/folders/1YgtUCjJSyBmF9cjBooiibbvhj3CObsbr
- **Missing:** Python source code (needs server/Cloudflare access), database backup (master pwd not "admin")
- **Areas 3 & 6:** Off limits (Google Workspace, hosting bills)
- **CRITICAL RISKS:** Database manager exposed, admin account = Jaren's Gmail, no HTTPS on app

### Red Team Ops (READY — 12/01)
- **Scanner:** redteam-scanner container on Hetzner (65.108.5.75), 16 tools verified
- **ARTEX source:** D:\red-team-ops\ARTEX (BaaRai fork, 1251 files) + ARTEX-CC (4yru5, 625 files)
- **Research:** D:\red-team-ops\RESEARCH.md
- **Status:** Ready for use, no targets scanned

## Fleet Status
| Agent | Machine | Tailscale | Status | Notes |
|-------|---------|-----------|--------|-------|
| Aristotle | AlienWare | N/A | ✅ Online | Primary, Opus 4.6 |
| Argos | Jason_Omni | 100.103.99.75 | ✅ Online | Permit desk, chat delegation active |
| Apollo | OMNI247 | 100.90.99.87 | ❌ Offline | Last seen Nov 1 |
| Empiricus | Nietzsche-i9 | 100.65.240.87 | ✅ Hardened | Screensaver off, WU disabled |
| Plato | Nietzsche2025 | 100.73.106.82 | ✅ Fixed | family-backup working (PAT replaced 12/04) |
| Daedalus | AlienWare | N/A | ✅ | Daily backups running |

## Google Workspace Delegation (updated 12/03)
- **Aristotle scopes:** gmail.*, calendar.*, drive.*, spreadsheets, documents, presentations, contacts.readonly, admin.directory.user/group.readonly, admin.reports.audit.readonly, tasks, chat.bot/messages/spaces/spaces.create/memberships, script.projects/deployments
- **Argos delegation:** Added 12/04 (client_id 108440062446897292196) — same scopes minus admin/script
- **Chat spaces visible:** 498 total

## Known Issues
- **Tucson portal:** 403 since 12/02, Tyler host blocking access
- **Apollo:** Offline since Nov 1, needs physical check at Omni office
- **Sahuarita:** Password stored but login unconfirmed
- **Shadow Ledger (port 3002):** Offline/unavailable
- **Navigation map:** 97 days stale

## Pending
- Triage Index CL-RUN final (~Dec 9) — container ready on Hetzner
- OAS Wildland: Cloudflare/GoDaddy/Workspace access when Omar provides credentials
- OAS Wildland: invoice lines recovery (may be complete — check sub-agent)
- Tucson portal: monitor for Tyler host access restoration
- Argos: Sahuarita sweep test after credential confirmation
