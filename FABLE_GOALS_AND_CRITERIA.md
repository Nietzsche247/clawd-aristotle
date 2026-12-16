# FABLE GOALS & ACCEPTANCE CRITERIA
## OSINT Pipeline Completion

**Project:** OSINT Investigation Pipeline  
**Goal:** Make the pipeline produce clean populated reports end-to-end  
**Definition of DONE:** All 6 gates pass  

## GATES (all must be true)

- [ ] Gate 1: Text box parser extracts email, phone, name correctly
- [ ] Gate 2: Multiple emails → multiple usernames extracted  
- [ ] Gate 3: Investigation runs 15+ tools, all 5 phases complete
- [ ] Gate 4: Candidate profile has 20+ dataPoints (not the broken 4)
- [ ] Gate 5: Sonnet 4 personality analysis runs and produces output
- [ ] Gate 6: HTML report displays real data, no [object Object], no 0s

## PRIMARY BUG TO FIX

`POST /api/investigate/v2` returns `req.body is undefined`  
Fix: ensure express.json() middleware loads before routes  
Verify: POST with proper Content-Type returns investigation results

## SECONDARY: Data Flow

identity-resolver.js fixes committed but untested on real data  
Must verify: `candidates[0].dataPointCount > 20` after a real run  

## OUT OF SCOPE

- searchbug.js (needs credits — skip)
- thatsthem.js (broken query format — known issue, skip)
- Serper/SerpAPI/Exa (no keys — skip)
- UI visual design changes
- Performance optimization
- New tool integrations

## VALIDATION COMMAND

Run this after fixing to confirm:
POST {"email":"test1@gmail.com", "name":"Test Person"} to localhost:3456/api/investigate/v2  
Check: success=true, candidates[0].dataPointCount > 20, phases all true, reportUrl exists
