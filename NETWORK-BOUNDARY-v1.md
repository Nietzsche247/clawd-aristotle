# NETWORK-BOUNDARY-v1 — Current Security Posture

**Confirmed:** 2026-03-07T20:00 MST by Aristotle
**Status:** Documented as-is. No redesign tonight.

## Binding Summary

| Service | Bind Address | Port | Exposure |
|---------|-------------|------|----------|
| Comms Hub | 0.0.0.0 | 3001 | ⚠️ All interfaces |
| Ledger Prod | 0.0.0.0 | 3002 | ⚠️ All interfaces |
| Ledger Staging | 0.0.0.0 | 3003 | ⚠️ All interfaces |
| Ollama | 127.0.0.1 | 11434 | ✅ Loopback only |
| Aristotle Gateway | 127.0.0.1 | 18792 | ✅ Loopback only |

## Firewall Rules (Windows)

| Rule | Scope |
|------|-------|
| "Comms Hub 3001" | Any → Any (open) |
| "Comms Hub over Tailscale" | Any → 100.64.0.0/10 (Tailscale CGNAT only) |
| "Node.js JavaScript Runtime" | Private + Public (blanket) |

## What's Protected

- **Ollama**: Correctly bound to loopback. No external access. ✅
- **Aristotle Gateway**: Loopback only. Cannot be reached remotely. ✅
- **Env Registry API**: Auth-gated (ENV_API_KEY bearer token required). ✅

## What's Exposed

- **Ports 3001/3002/3003** bind 0.0.0.0 — reachable from any interface, not just Tailscale.
- **Firewall rule "Comms Hub 3001"** allows Any→Any (the Tailscale-scoped rule exists alongside it, but the open rule takes precedence).
- **Ledger (3002/3003)** has no auth layer. Anyone who can reach the port can read/write events.
- **Node.js blanket rule** allows any Node process to accept inbound connections on Private+Public networks.

## Actual Risk

Low-medium in practice because:
1. Machine sits behind a home router (no port forwarding to WAN)
2. Tailscale provides WireGuard encryption for inter-node traffic
3. No public internet exposure except via Cloudflare tunnel (which only routes to specific paths)

But the posture is **permissive by default** rather than **deny by default**. If the machine were ever on a hostile network, these services would be reachable.

## Smallest Hardening Move (Recommended)

Tighten the open "Comms Hub 3001" firewall rule to Tailscale CGNAT range only:

```powershell
# Remove the open rule, keep the Tailscale-scoped one
Remove-NetFirewallRule -DisplayName "Comms Hub 3001"
# The "Comms Hub over Tailscale" rule (100.64.0.0/10) remains and is sufficient
```

This restricts Hub access to Tailscale peers only. Plato and Empiricus use Tailscale IPs (100.73.x, 100.65.x) so they remain unaffected. Local access works via 127.0.0.1.

**Deferred:** Ledger auth, bind-address changes, full firewall audit. Those are redesign scope.

## Anchored

Ledger event: (to be filled after posting)
