# AGT Integration Notes

## Version Pin
**Package:** @microsoft/agent-governance-sdk
**Pinned version:** Verify exact version at npm before first install. Pin in package.json with exact version (no ^/~).
**Source repo:** github.com/microsoft/agent-governance-toolkit
**Pinned commit:** To be recorded at integration time.

## Weekly Changelog Review
Every Monday, Researcher checks:
1. `npm view @microsoft/agent-governance-sdk versions` — any new releases?
2. GitHub releases page — any breaking changes flagged?
3. If breaking change detected → flag to Aristotle, do NOT auto-update.
4. If minor/patch with relevant fixes → propose update in daily standup.
5. Log review result in memory/YYYY-MM-DD.md (even if "no changes").

## Breaking-Change Mitigation
- Exact version pin (no semver ranges)
- Integration tests run against pinned version before any update
- AGT source cloned locally at clawd-shared/graft-analysis/agt — diff against pin before updating
- If AGT abandons the project: we have the MIT-licensed source, fork and maintain our copy
