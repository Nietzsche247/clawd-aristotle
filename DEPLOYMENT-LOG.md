# Fable Deployment Log

## Deployment 1 — 2026-06-12 — OSINT Pipeline

**Project:** North Star OSINT Investigation Pipeline  
**Navigator:** Aristotle (Opus 4.6)  
**Surgeon:** Aristotle (acting as surgeon, no actual Fable model available)  
**Outcome:** Partial success — 4/6 gates passed

### Gate Results
| Gate | Description | Result | Notes |
|------|-------------|--------|-------|
| 1 | Parser extracts email/phone/name | ✅ | Already built |
| 2 | Multi-email → usernames | ✅ | Built and confirmed in input.usernames |
| 3 | 50 tool calls, all 5 phases | ✅ | Exceeded requirement |
| 4 | dataPointCount > 20 | ❌ | Only 4 — see failures below |
| 5 | Personality analysis in HTML | ✅ | "balanced / adaptive" displays correctly |
| 6 | HTML renders (no [object Object]) | ✅ | All display fixes working |

### Key Findings

**What worked:**
- All 5 analysis phases completed (cascadingIntake, reviewMining, contentAggregation, personalityProfiling, lifeEventCorrelation)
- 50 tool calls fired in 8.7 minutes
- HTML report rendered correctly — communicationStyle fixed
- Multi-username support working in both parser and server
- express.json() middleware fix working (body parsing resolved)

**What failed (Gate 4):**
1. **Fake test email** — `test@gmail.com` returned 0 real results from breach/social tools. Need real target.
2. **Multi-cluster assumption** — identity-resolver creates 3+ clusters per target (email anchor + username anchor + other). Our single-target safety net (`clusters.length === 1`) never fires when there are 3 clusters.

**Unexpected issues:**
- Server crashed after 8.7 minutes (uncaught exception in one of the tool handlers)
- SSH connections drop for tests >20 seconds — need async test approach
- Processing time: 8.7 minutes (much longer than expected 2-3 min)

### Root Cause: Gate 4 Failure

The identity-resolver creates one cluster PER ANCHOR TYPE:
- Cluster 1: anchored on email `john.doe@gmail.com` → 4 data points (email match)
- Cluster 2: anchored on username `johndoe` → 2 data points
- Cluster 3: (other) → 2 data points

Total: 8 data points across 3 clusters. Our fix only merges when `clusters.length === 1`.

**Real fix needed:** When all clusters likely represent the same person (no competing identities), merge them. Look at `mergeClusters()` function in identity-resolver.js around line 577.

OR simpler: Lower the merge threshold OR add a "single target" mode that merges everything.

### Protocol Lessons for Next Run

1. **Always use real test data** — run against a real public person with verifiable data (LinkedIn, breach history, court records, etc.)
2. **Pre-warm the test** — run a test investigation BEFORE the Fable session to confirm server is healthy
3. **Identity-resolver merge fix** — add to Known Mines + fix before Fable deploy
4. **Server restart on crash** — configure PM2 or watch process
5. **Async testing only** — write results to file, poll file, never block on SSH for >10s
6. **Budget 15 minutes minimum** per test run
7. **Checkpoint after each gate** — don't assume earlier gates still pass

### What To Fix Before Next Deployment

Priority 1: Fix identity-resolver cluster merging for same-person multi-anchor scenarios
Priority 2: Add server crash recovery (PM2 or scheduled task restart)
Priority 3: Real test target with known data for meaningful gate validation
