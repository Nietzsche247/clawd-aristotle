# OSINT Pipeline Upgrade Report
**Started:** 2026-08-13
**Agent:** Aristotle (subagent b3ef1199)

## Discovery Findings
- Pipeline root: `C:\North_Star_Projects\osint-pipeline\`
- **CRITICAL:** The `.venv` directory does NOT exist at `osint-pipeline\.venv\`
- The JS wrappers all reference `../.venv/Scripts/python.exe` (relative to tools/)
- This means ALL Python-based tools (maigret, sherlock, holehe) are currently BROKEN
- Python 3.12.10 available at `C:\Users\aaron\AppData\Local\Programs\Python\Python312\`
- Python 3.11.9 also available (3.11 preferred for maigret compatibility)
- No OSINT packages installed in system Python
- **MailAccess (KatrielMoses):** Need to verify if real GitHub repo exists

## Plan
1. Create venv at `C:\North_Star_Projects\osint-pipeline\.venv` using Python 3.11
2. Install all required packages: maigret, sherlock-project, holehe, blackbird-osint
3. Try mailaccess via pip; if not available, use git clone
4. Update maigret.js (verify paths still work)
5. Create tools/blackbird.js
6. Create tools/mailaccess.js (or stub if not viable)
7. Wire into server.js
8. Test each tool standalone
9. Run test investigation

## Status (updated 2026-08-12)
- [x] venv created at `.venv/` (Python 3.11.9)
- [x] maigret installed → **3,221 sites** (was ~300)
- [x] sherlock installed → v0.16.0
- [x] holehe installed → OK
- [x] blackbird cloned from GitHub (tools/blackbird-repo/) → 700+ sites
- [ ] mailaccess — not found on PyPI, GitHub repo unverified (skip for now)
- [x] blackbird.js created (tools/blackbird.js)
- [ ] mailaccess.js — skipped (tool unverifiable)
- [x] server.js updated — blackbird wired into investigation handler + new /api/blackbird endpoint
- [ ] test investigation run pending

## Known Issues
- Blackbird crashes with rich console in non-interactive mode → fixed with NO_COLOR=1 + TERM=dumb in subprocess env
- Maigret minor version conflicts (aiohttp/reportlab) — functional despite warnings
