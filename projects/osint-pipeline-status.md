# OSINT Pipeline — Project Status (Shelved 2026-06-22)

## WHERE WE ARE

The pipeline works end-to-end. It takes a name/email/phone input, runs 22+ tools, and produces an HTML intelligence report with:
- Identity profile (emails, phones, usernames, locations)
- Content analysis with relevance filtering
- Personality profile
- Life events timeline
- **Intelligence Assessment** — psychological narrative + "What I believe is true" confidence table

## WHAT WORKS ✅

| Feature | Status | Commit |
|---------|--------|--------|
| 22 tools running | ✅ | base |
| Async job pattern (UI timer works) | ✅ | Thales Jun 15 |
| HTML report with full sections | ✅ | cebd7377 |
| Narrative synthesis (Opus 4.6) | ✅ | Jun 17 sprint |
| Company discovery (domain→company) | ✅ | Jun 17 sprint |
| Relevance filtering (141/450 filtered for Michael Baker) | ✅ | Jun 17 sprint |
| Iterative cascade (company name → new searches) | ✅ | Jun 17 sprint |
| Google Dork disambiguation (no more Michael Baker International) | ✅ | 23b814e6 |
| NANP phone validation (no more dates as phones) | ✅ | 23b814e6 |
| Life event artifact filter | ✅ | 23b814e6 |
| Multi-email anchors (email2, email3) | ✅ | 23b814e6 |
| AZ ROC via official CSV (57,770 records, no blocking) | ✅ | 64e89f9a |
| AZ Corp extraction branches in extractDataPoints() | ✅ | 7747a5b6 |
| AZ Corp via OpenCorporates + Google Dorks fallback | ✅ | 12fcc17a |
| iPhone LAN access (http://100.65.240.87:3456/) | ✅ | firewall rule |

## THE REMAINING GAP ❌

**AZCC (AZ Corporation Commission) search is not fully functional.**

The AZ Corp Commission site (arizonabusinesscenter.azcc.gov) uses reCAPTCHA to protect its search API. The pipeline can find companies by name via OpenCorporates API (which now requires a $225/month subscription) and Google Dorks fallback.

**To fix this properly:** Aaron needs to do a one-time HAR capture:
1. Open Chrome → F12 → Network tab
2. Go to arizonabusinesscenter.azcc.gov
3. Search for "Michael Baker" or "Omni Pool Builders"
4. Right-click any network request → "Save all as HAR with content"
5. Send the HAR file to Aristotle

The HAR will reveal the exact API endpoint format, token structure, and how long the session token lasts. If the token lasts hours/days, we may only need one manual solve periodically.

## ACCEPTANCE TEST (what "done" looks like)

**Inputs (minimal — what you'd know about a stranger):**
```json
{ "name": "Michael Baker", "email": "michaelbaker3509@gmail.com", "phone": "520-425-7272" }
```

**Expected outputs (things the pipeline should find WITHOUT injected knowledge):**
- ✅ Ambiance Pool Service (from domain discovery of any business email)
- ❌ NPP acquisition (requires good dork results on Ambiance Pool Service)
- ❌ Omni Pool Builders (requires AZCC data showing Michael Baker as owner)
- ✅ Aquaman Pools LLC license (AZ ROC CSV search now works)
- ✅ Phone 520-425-7272 (not dates)

## TODO (in priority order)

1. **AZCC HAR capture** — Aaron does the 2-min Chrome capture, Aristotle wires it in
2. **Run acceptance test** — minimal inputs on Michael Baker, compare to ground truth
3. **Omni Pool Builders connection** — once AZCC works, verify it links Michael Baker to Omni
4. **Server stability** — server still crashes periodically; add proper PM2 management on Empiricus
5. **Investigation History persistence** — reports list only shows current session (in-memory); fix to load from disk on startup
6. **Python tool timeouts** — sherlock/maigret/social-analyzer can hang; add process kill on timeout
7. **Register as 13th skill** — once acceptance test passes, add OSINT pipeline as a Skill in the fleet

## KEY FILES
- Pipeline: `C:\North_Star_Projects\osint-pipeline\` on Empiricus (aaron@100.65.240.87)
- Server start: `Start-Process node -ArgumentList 'server.js' -WorkingDirectory 'C:\North_Star_Projects\osint-pipeline' -WindowStyle Hidden`
- API: `POST http://100.65.240.87:3456/api/investigate/v2`
- UI: `http://100.65.240.87:3456/` (or `http://10.0.0.48:3456/` on LAN)
- Latest commits: 12fcc17a (AZCC/OpenCorporates), 64e89f9a (AZ ROC CSV), 7747a5b6 (extraction branches)
- Bug tracker: `C:\Users\aaron\clawd-aristotle\projects\osint-pipeline-bugs.md`
- Handoff doc: `C:\Users\aaron\clawd-aristotle\projects\osint-pipeline-handoff.md`
