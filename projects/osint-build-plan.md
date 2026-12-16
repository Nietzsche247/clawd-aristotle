# OSINT Pipeline — Full Build Plan
**Created:** 2026-08-18
**Status:** Active development
**Approved token budget:** Unlimited (Aaron approved 2026-08-18)

---

## CURRENT STATE (after Round 2)
- Server running at localhost:3456 ✅
- Pass 2 (Opus 4.8 identity resolution) + Pass 4 (Opus 4.8 synthesis) wired and working ✅
- Round 2 complete: precision 100%, recall ~50% — Ambiance Pool Service still being rejected
- Root cause: Pass 2 doesn't see AZ-ROC data in readable format

---

## BUILD PHASES

### PHASE 1 — Prompt Calibration Loop (IN PROGRESS)
Goal: Pass 2 correctly classifies real vs. false-positive data
Acceptance: < 2 false positives, > 80% recall vs. Aaron's ground truth

**Loop:**
- [ ] R2.1: Fix AZ-ROC data rendering — make companyAffiliations readable in effectiveDump
- [ ] R2.2: Add explicit AZ-ROC → PROBABLE rule for same-city business matches
- [ ] R2.3: Re-run investigation, score
- [ ] R2.4: If recall < 80%, adjust and repeat
- [ ] R2.5: Graph improvement delta — stop when < 10% improvement per round

**Scoring rubric:**
- TP: Aaron-confirmed real data = +1
- FP: Wrong-person data = -1
- FN: Missed real data = -0.5
- Precision = TP / (TP + FP), Recall = TP / (TP + FN)

---

### PHASE 2 — AI-Guided Anchor Re-Collection (AI Round 2 → Round 3 Loop)
Goal: Pass 2 anchor list feeds a second tool collection pass
Architecture: seed → tools → AI extracts anchors → tools on anchors → AI synthesizes both

**Tasks:**
- [ ] Wire Pass 2 Tier 1/2 anchors into a Round 3 tool dispatch
- [ ] Round 3: Run holehe, HIBP, Maigret, SearchBug on discovered anchors
- [ ] Pass 4 reads BOTH dumps (Round 1 + Round 3)
- [ ] Test: m.baker@ambiancepoolservice.com discovered in Round 2 → holehe runs on it in Round 3 → more data

**Expected impact:** Converts "PROBABLE" labels to "CONFIRMED" by chasing leads

---

### PHASE 3 — Graph Analysis Layer
Goal: Entity relationship graph from investigation data
Architecture: entities + connections → NetworkX → PageRank → visualization

**Tasks:**
- [ ] Install NetworkX + spaCy + rapidfuzz in OSINT venv
- [ ] Create tools/graph-builder.py
- [ ] Create tools/graph-builder.js wrapper
- [ ] Add /api/analyze/graph endpoint
- [ ] Wire into investigation flow after Pass 4

---

### PHASE 4 — Frontend Completion
Goal: Investigation history visible, reports viewable in UI

**Tasks:**
- [ ] Fix investigation history panel (currently shows "No investigations yet" — reports not surfacing)
- [ ] Report viewer: HTML report renderable from investigation history
- [ ] Clear stale form data (old Nancy & Jeff Shade data in fields)
- [ ] Add investigation status polling in UI (currently submits then goes quiet)
- [ ] Test full UI flow end-to-end

---

### PHASE 5 — Production Readiness
Goal: Deploy to omnipoolsaz.com, real-client investigations

**Tasks:**
- [ ] Domain routing: omnipoolsaz.com → localhost:3456 (via cloudflared or nginx)
- [ ] Auth layer: basic API key or login gate before running investigations
- [ ] Rate limiting: max N investigations per day
- [ ] Report storage: persistent disk (not in-memory job map)
- [ ] Cost guardrails: token budget per investigation
- [ ] Logging: structured per-investigation audit trail

---

## LEDGER EVENTS (emit on each milestone)
- Phase 1 complete: `task_completed` with precision/recall scores
- Phase 2 complete: `task_completed` with Round 3 sample output
- Phase 3 complete: `task_completed` with graph sample
- Phase 4 complete: `task_completed` with UI screenshot
- Phase 5: requires Aaron approval before production deploy

---

## DECISION GATES
- After Phase 1: Aaron reviews Round N output — approve to proceed or iterate
- After Phase 2: Aaron reviews compound discovery output — approve or adjust anchor rules
- After Phase 4: Aaron demos the UI — approve for production deploy
- Phase 5: Aaron explicitly approves production deployment

---

## KNOWN GAPS (for future phases)
- Blackbird AI mode (`--ai` flag) disabled — adds behavioral analysis but slow; enable per investigation
- MailAccess not installed (repo unverifiable at research time)
- Clearfront MCP: assessed as SUPPLEMENT not ADOPT — our stack is already superior
- HIBP Pastes endpoint: not tested, add to breach-check.js
- Shodan integration: wired but not tested with real IP data

---

## CALIBRATION HISTORY

| Round | Precision | Recall | Notes |
|-------|-----------|--------|-------|
| R0 (pre-fix) | ~70% | ~60% | JMG Contracting, Oklahoma false positives |
| R1 | 100% | ~50% | Zero FP, but rejected Ambiance Pool Service |
| R2 | 100% | ~50% | Ambiance still rejected — AZ-ROC data not readable |
| R3 (pending) | TBD | TBD | Fix effectiveDump AZ-ROC rendering |
