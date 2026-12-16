# Cross-Layer Diagnosis Reference

When symptoms repeat on a stable interval or affect multiple applications, the cause often lives one or more layers down from where you're looking.

## Layer Stack

```
APPLICATION      → Chrome, Edge, app-specific code, extensions
    ↓
RUNTIME/LIBRARY  → Electron, Node, Python, .NET, GPU renderer
    ↓
OS POLICY        → Windows Graphics Settings, Power Plan, Group Policy, Defender
    ↓
DRIVER/SERVICE   → NVIDIA/AMD driver, audio driver, Windows Update, antivirus
    ↓
HARDWARE/POWER   → GPU power states, CPU throttling, SSD sleep, thermal throttling
    ↓
NETWORK/SECURITY → DNS, proxy, firewall, VPN, certificate stores
    ↓
IDENTITY/AUTH    → SSO tokens, Kerberos tickets, cached credentials, session state
```

## Pattern Recognition

| Symptom Pattern | Likely Layer | First Check |
|-----------------|--------------|-------------|
| Crashes every 5-15 min | Hardware/Power | GPU power settings, idle timeouts |
| Crashes after sleep/wake | Driver/Service | Driver event logs, power transitions |
| Multiple apps affected | Runtime/Library or OS Policy | Shared component (GPU, audio, .NET) |
| Occurs after Windows Update | Driver/Service | Check recent updates in Event Log |
| Network-related timing | Network/Security | DNS cache, VPN reconnect interval |

## Case Study: Chrome 5-Minute Crash (2026-08-07)

**Attempts that failed:** --disable-gpu, reset Chrome profile, safe mode

**Pattern clue:** Crashes every 5-15 minutes during idle
**Layer widening:** Application → Runtime → OS Policy → **Hardware/Power**

**Root cause:** Windows Graphics Settings had Chrome set to NVIDIA (High Performance).
NVIDIA power management = "Optimal Power" → GPU sleeps after idle → Chrome loses GPU context → crash.

**Fix:** Windows Settings → Graphics → Chrome → change to **Power Saving** (integrated GPU)

**Lesson:** Stable-interval crash in GPU-using app = almost always power management.
Don't spend 2 hours on Chrome flags when telemetry points to hardware/power layer.
