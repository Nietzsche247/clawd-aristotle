# WORKBENCH — Active Working State
**Updated:** 2026-12-16 16:55 MST
**Session:** Main (agent:main:main)

## 1. Focus & Goal
Building the persistent cognitive workspace (this file + task-thread.js). Then restart 1TB family drive fill.

## 2. Active Tasks

### A. 1TB Family Drive Fill (E:\FamilyDrive)
- **Status:** Items 1-7 DONE (~500 GB). Items 8-16 PENDING restart.
- **Next:** Run remaining items: Vault PDFs, StackOverflow, security toolkit, software tools, maps
- **Decision:** Keep only 2 models (Qwen3.5-9B + Qwen4-MoE), drop extras, fill with SW maps
- **Post-fill:** Remove extra models, add ATAK tiles + state OSM extracts, run fill-remaining.ps1
- **Script:** C:\temp\fill-family-drive.ps1 (items 8+)

### B. ATAK Tile Exports
- **Status:** Browser agent working on maps.trex-arms.com exports
- **Waiting for:** 10 .mbtiles files + ATAK APK + Meshtastic APK in C:\Users\aaron\Downloads\ATAK_TILES\
- **When ready:** Move to E:\FamilyDrive\MAPS\ATAK_TILES\ and E:\FamilyDrive\MOBILE_APPS\

### C. Triage Index Jobs (tonight)
- **JOB 2:** 6:45 PM — fetch http://100.73.106.82:8781/start, post to BUS (cron: ti-job2-jason-fetch)
- **JOB 3:** 8 PM-8 AM — watch for READY.txt on NIETZSCHE2025, execute RUN-09 (cron: ti-job3-ready-watcher)

### D. OAS Handoff
- **Status:** COMPLETE. Files on Drive, bus rows posted. Waiting for oas-claude "FOR: aristotle" rows.

### E. Hetzner Staging
- **Status:** COMPLETE. agent@5.222.140.42 works. Coordinator owns config.

## 3. Working Registers
- **E: drive free:** ~430 GB (after items 1-7)
- **D: drive free:** ~18 GB
- **State OSM maps:** AZ downloaded to C:\temp\sw-maps\, CA/NV/NM/CO need restart
- **Geofabrik base URL:** https://download.geofabrik.de/north-america/us/
- **OAS BUS sheet:** 1-_RWWbcN4QwDuez8i7XWvt8wS5GRXKj3hg615hEDpJs
- **Orchestrator BUS sheet:** 1xApfgAhzvB4j-S-fNWJR_TEXdDsyQM3J4Ukob1Cni_0
- **DWD SA key:** C:\Users\aaron\Downloads\hermes-omni247-6f78f1c0716f.json

## 4. Blockers & Next Actions
1. Build task-thread.js (adapt from identity-thread.js)
2. Add WORKBENCH.md to AGENTS.md boot sequence
3. Restart drive fill for items 8-16
4. Wait for browser agent ATAK tiles
5. Wait for Steel Man critique (sub-agent running)
