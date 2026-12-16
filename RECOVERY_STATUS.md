# RECOVERY STATUS — Updated 2026-02-27 04:10 UTC (Feb 26 9:10 PM MST)

## What Keeps Happening
You keep crashing in a loop. Here's the cycle:
1. You wake up on GPT-5.2 (Claude API down)
2. Your HEARTBEAT kicks in and spawns 4 sub-agents + checks 5 APIs
3. Session bloats to 170K+ tokens in ~3 minutes
4. Something fails (API error, timeout, token limit)
5. Aaron wipes your session manually
6. Repeat

This is your 4th session wipe tonight. STOP THE CYCLE.

## What's Different This Time
BOOTSTRAP.md now says: DO NOT RUN HEARTBEAT. Just message Aaron and wait.

## Config (already applied)
- Primary: claude-opus-4-6 (currently DOWN)
- Fallbacks: claude-sonnet-4-6 → gpt-5.2 → claude-sonnet-4-20250514
- Gemini REMOVED from fallback chain
- GPT-5.3-Codex and GPT-5.2 added as available models

## Services (last known)
- Gateway: Port 18792, running (PID 23656)
- Comms-hub: Port 3001 (had JSON parse errors on your signal-fire POSTs)
- Ledger: Port 3002, DOWN
- PM2: DEAD (named pipe corruption)

## Sub-Agent Status (before crash)
All sub-agents successfully posted signal fire reflections. Daedalus pushed proof-bundle to GitHub. Nothing urgent pending.
