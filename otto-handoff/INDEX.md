# INDEX — Otto Handoff Package
**Version:** 1.0 | **Date:** 2026-10-30 | **Author:** Aristotle

## Purpose
This package documents the ANITW (Aaron Not In The Way) approval and credential management workflow so Otto and the Omni hub release owner can reuse the pattern without rebuilding it.

## Files

| File | Purpose | Status |
|------|---------|--------|
| INDEX.md | This file — table of contents | Ready |
| README-ANITW-WORKFLOW.md | How the approval desk, request IDs, and resume flow work | Ready |
| SECRET-REFERENCE-MAP.md | Named secret references → destinations (no values) | Ready |
| PUSH-SCRIPT-GUIDE.md | How push scripts work, invocation, prerequisites | Ready |
| VERIFICATION-WORKFLOW.md | How saves are verified, failures reconciled, retries work | Ready |
| REUSE-ASSESSMENT.md | What can be reused for Omni hub Supabase Edge + Site secrets | Ready |
| scripts/push-template.ps1 | Sanitized push script template (no credentials) | Ready |

## What is NOT in this package
- No API keys, passwords, tokens, PINs, or session cookies
- No OWNER_SECRETS.txt or any file containing credential values
- No authenticated URLs or credential-bearing screenshots
- No deployment commands that would change live systems

## Standing location
This folder ("Otto Handoff Folder" on Google Drive) is the permanent document handoff location for future Aristotle ↔ Otto work.

## Changes
| Date | Change | Action needed |
|------|--------|---------------|
| 2026-10-30 | Initial package created | Aaron uploads to Drive, shares with Otto |
