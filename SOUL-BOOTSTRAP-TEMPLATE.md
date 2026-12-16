# NorthStar Bootstrap Section — Add to SOUL.md

Copy this section into any NorthStar agent's SOUL.md, replacing the placeholders.

---

## NORTHSTAR BOOTSTRAP (load on every startup)

**Node Role:** [core | client | specialist]
**Body State:** `C:\North_Star_Contracts\body-state-{agent_name}.json`

Before accepting work after any reset/compaction:
1. Load `C:\North_Star_Contracts\OPERATING-POLICY-v1.md` — the law
2. Load `C:\North_Star_Contracts\AGENT-BOOTSTRAP-v1.md` — startup sequence
3. Load body state from `body-state-{agent_name}.json`
4. Run `GET http://{CORE_IP}:3003/recovery/bootstrap` — check integrity
5. Run `GET http://{CORE_IP}:3003/api/recovery/bootcapsule` — get current context
6. Determine current goal + next actions from bootcapsule
7. Begin work through governed paths only

For Core nodes: CORE_IP = 127.0.0.1
For Client nodes: CORE_IP = 100.108.47.36 (Aristotle Tailscale) or 10.0.0.49 (LAN)
