# NS-INFRA Track C — Cloudflare Tunnel Supervision

**Prepared by:** Aristotle
**Date:** 2026-03-19
**Status:** DIAGNOSIS
**Confidence:** HIGH

---

## 1. CURRENT STATE

### What Exists
- **Tunnel:** `comms-hub` (ID: `022e961a-96f6-4ade-a32b-61c174e67937`)
- **Created:** 2026-02-19
- **Binary:** `C:\Program Files (x86)\cloudflared\cloudflared.exe` **v2025.8.1** (outdated — current is v2026.3.0)
- **Config:** `C:\Users\aaron\.cloudflared\config.yml`
- **Connector:** Active, connected to LAX edge (2xlax06, 1xlax08, 1xlax09)
- **Origin IP:** 76.159.156.140

### Routing
```yaml
ingress:
  - hostname: stigmergy.space → http://localhost:3001
  - hostname: hub.stigmergy.space → http://localhost:3001
  - catch-all → http_status:404
```

Both domains route to the Hub (port 3001). No other services are publicly exposed.

### Scheduled Task
- **Name:** `Cloudflared-Tunnel`
- **State:** Running
- **Action:** `cloudflared.exe tunnel run`
- **Working dir:** `C:\Users\aaron\.cloudflared`
- **RestartCount:** 999
- **RestartInterval:** 1 minute
- **StartWhenAvailable:** true
- **DisallowStartIfOnBatteries:** false
- **Last run:** 2026-03-18 19:55:38 (after reboot)
- **Last result:** 267009 (SCHED_S_TASK_TERMINATED — process was killed externally, likely reboot)

### Current Health
| Endpoint | Status |
|----------|--------|
| `https://hub.stigmergy.space/api/health` | ✅ 200 |
| `https://stigmergy.space/api/health` | ✅ 200 |
| `http://localhost:3001/api/health` | ✅ 200 |

---

## 2. KNOWN FAILURE MODES

### Failure Mode 1: Tunnel Process Dies, Scheduled Task Doesn't Restart
**Evidence:** March 18 diagnostic — Empiricus reported 502 on `hub.stigmergy.space`. Local endpoints (localhost:3001) were fine. The cloudflared process was dead. Scheduled task existed but process wasn't running.

**Root cause:** Unknown. The scheduled task has `RestartCount: 999` and `RestartInterval: PT1M`, which SHOULD auto-restart. But it didn't. Possible causes:
- Windows task scheduler bug (known to sometimes not fire restarts after certain failure codes)
- Process exited with code 0 (clean exit doesn't trigger restart — only failures do)
- Task was in "Running" state but the actual process had crashed silently

**Impact:** Complete public access loss. External agents (Plato, Empiricus) and Aaron's phone dashboard all go dark. No alert was generated — discovered by Empiricus when he tried to reach the Hub.

### Failure Mode 2: Tunnel Connected But Routing Broken
**Evidence:** Not observed yet, but possible if Hub (3001) goes down while tunnel stays up. Cloudflare would return 502 (bad gateway).

**Current mitigation:** Bridge watchdog cron (every 15 min) checks Hub health. But it checks `localhost:3001`, not the public URL. So it wouldn't catch a tunnel-specific routing failure.

### Failure Mode 3: Cloudflare Edge Issues
**Evidence:** Not observed. Cloudflare is generally reliable, but edge regions can have incidents.

**Mitigation:** Outside our control. Cloudflare status page is the only signal.

### Failure Mode 4: Outdated Binary
**Evidence:** Current version v2025.8.1 is outdated. Cloudflare recommends v2026.3.0. Old versions may have bugs, lose compatibility with Cloudflare edge, or miss security patches.

---

## 3. WHAT'S MISSING (Gaps)

| Gap | Impact | Severity |
|-----|--------|----------|
| **No public-URL health check** | Tunnel can be down for hours with no alert. Bridge watchdog only checks localhost. | HIGH |
| **No alerting on tunnel death** | Nobody finds out until someone tries to connect. March 18 was discovered by accident. | HIGH |
| **Outdated binary** | May lose edge compatibility or have known bugs | MEDIUM |
| **No tunnel metrics/logging** | Can't see connection drops, reconnects, latency, or error patterns | MEDIUM |
| **Single tunnel connector** | If this connector dies, all public access dies. No redundancy. | MEDIUM |
| **No DNS/routing validation** | We trust the config but never verify the actual Cloudflare DNS records match | LOW |
| **No graceful degradation signaling** | When tunnel is down, agents don't know to fall back to Tailscale | LOW |

---

## 4. RECOMMENDED SUPERVISION MODEL

### Layer 1: Public URL Health Probe (HIGH PRIORITY)
Add to the bridge-watchdog-15m cron:
```
curl https://hub.stigmergy.space/api/health (timeout 10s)
```
If this fails but `localhost:3001` succeeds → tunnel is down, not Hub.

**Action on failure:**
1. Check if cloudflared process is running
2. If not running: restart scheduled task (`schtasks /run /tn "Cloudflared-Tunnel"`)
3. If running but tunnel is down: kill and restart cloudflared
4. Alert Aaron on Google Chat: "🔴 Tunnel down — public URLs unreachable. Auto-restart attempted."

### Layer 2: Tunnel Process Monitor (HIGH PRIORITY)
Add a simple process check to the bridge watchdog:
```
tasklist /FI "IMAGENAME eq cloudflared.exe" | findstr cloudflared
```
If cloudflared.exe is not running → restart immediately, don't wait for the health probe to fail.

### Layer 3: Binary Update (MEDIUM)
Update cloudflared from v2025.8.1 to v2026.3.0:
```
winget upgrade cloudflare.cloudflared
```
Or download from: https://github.com/cloudflare/cloudflared/releases

### Layer 4: Tunnel Metrics (MEDIUM)
Cloudflared supports a metrics server:
```yaml
# Add to config.yml
metrics: localhost:3100
```
This exposes Prometheus metrics at `http://localhost:3100/metrics` — connection count, active streams, error rate, reconnects. The Hub could scrape this and display tunnel health on the dashboard.

### Layer 5: Fallback Signaling (LOW)
When tunnel health check fails, post a bridge message to all agents:
```
"PUBLIC ACCESS DOWN. Use Tailscale direct IPs until resolved:
- Hub: http://100.108.47.36:3001
- stigmergy.space is UNREACHABLE"
```
Agents update their connection preferences automatically.

---

## 5. IMPLEMENTATION PLAN

### Option A: Watchdog Enhancement Only (Minimal)
Modify the existing `bridge-watchdog-15m` cron to add:
1. Public URL health check (`https://hub.stigmergy.space/api/health`)
2. cloudflared process check
3. Auto-restart on failure
4. Alert on Google Chat

**Effort:** S — update one cron job's text, Aristotle handles during next heartbeat
**Covers:** Layers 1 + 2

### Option B: Watchdog + Binary Update + Metrics (Recommended)
Everything in Option A, plus:
1. Update cloudflared to v2026.3.0
2. Add `metrics: localhost:3100` to config.yml
3. Restart tunnel to pick up new config
4. Add metrics endpoint to Hub dashboard (Daedalus task)

**Effort:** M — Aaron runs the update, Aristotle updates watchdog, Daedalus adds dashboard widget
**Covers:** Layers 1 + 2 + 3 + 4

### Option C: Full Supervision Stack (Everything)
Everything in Option B, plus:
1. Fallback signaling to agents
2. DNS record validation
3. Secondary tunnel connector consideration
4. Tunnel status on NorthStar dashboard

**Effort:** L — multi-day across Aristotle + Daedalus + Thales
**Covers:** All 5 layers

---

## 6. RECOMMENDATION

**Option B.** The watchdog enhancement is the critical fix — it costs almost nothing and eliminates the "tunnel dies silently" failure mode. The binary update is overdue and low-risk. Metrics give us visibility we'll want for the dashboard.

Don't do Option C yet — secondary tunnels and fallback signaling are engineering effort that isn't justified until we have evidence of frequent failures. Start with detection and auto-recovery.

---

## 7. DECISIONS NEEDED

1. **Option A, B, or C?** (Recommending B)
2. **Binary update now or later?** (Recommending now — Aaron runs `winget upgrade cloudflare.cloudflared` or downloads latest)
3. **Should the watchdog alert go to Google Chat, bridge, or both?** (Recommending Google Chat for Aaron visibility + bridge for agent awareness)

---

## 8. ACCEPTANCE CRITERIA (for Option B)

- [ ] Bridge watchdog checks `https://hub.stigmergy.space/api/health` every 15 min
- [ ] Bridge watchdog checks cloudflared process is running
- [ ] Auto-restart on tunnel failure (process kill + scheduled task re-trigger)
- [ ] Alert on Google Chat when tunnel goes down
- [ ] cloudflared updated to v2026.3.0
- [ ] `metrics: localhost:3100` in config.yml
- [ ] Tunnel restarted with new config
- [ ] Metrics endpoint verified accessible
- [ ] No regression on existing public URLs
