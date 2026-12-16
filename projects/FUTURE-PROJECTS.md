# FUTURE-PROJECTS.md — Backlog & Ideas

Items to revisit when we have cycles.

---

## OSINT Pipeline — Public URL Deployment
**Added:** 2026-08-26
**Context:** OSINT v3 is complete and running locally at localhost:3456. Need to make it accessible from anywhere.
**Options:**
1. **Permanent ngrok tunnel** — already have ngrok on AlienWare, just need a paid static domain (~$10/mo). Fastest path.
2. **VPS deploy** — spin up a cheap VPS (Hetzner CX11 ~$4/mo), clone repo, run behind nginx. More robust, proper domain.
3. **Cloudflare Tunnel** — already have cloudflared running, could add OSINT as another tunnel endpoint. Zero cost.
**Recommendation:** Cloudflare Tunnel is the zero-cost path — cloudflared already running on AlienWare.
**Files:** `C:\North_Star_Projects\osint-pipeline\`

---
