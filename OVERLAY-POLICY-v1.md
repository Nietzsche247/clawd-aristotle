# OVERLAY-POLICY-v1 — Rules for Derived Layers

## What Is an Overlay
Any system that analyzes, visualizes, or augments Ledger data without being the source of truth. Current/planned overlays: InfraNodus (knowledge graph), GitNexus (repo analysis).

## Rules

### 1. Overlays Are Derived
Overlay data is computed from Ledger events, not the other way around. If the overlay disagrees with Ledger, the overlay is wrong.

### 2. Overlays Are Advisory
Overlays may surface:
- Patterns ("these events cluster around X")
- Gaps ("no goal_check in 40 events")
- Hypotheses ("this looks like semantic drift")
- Connections ("these 3 agents touched the same resource")

Overlays may NOT:
- Finalize truth
- Execute state transitions
- Override Ledger state
- Declare completion without a pointer

### 3. Overlay Outputs Must Be Labeled
Every overlay output must carry one of:
- `derived` — computed from Ledger data, current as of timestamp
- `stale` — computed from Ledger data, but older than a threshold (default: 1 hour)
- `advisory` — interpretation/hypothesis, not verifiable from Ledger alone

Unlabeled overlay output is invalid and must not be acted upon as truth.

### 4. Overlays Never Write Canonical Events
Overlays may write `signal.*` events (e.g. `signal.context_recall`, `signal.drift_detected`). These are informational. They never carry the authority of `canonical` or `task_complete` events.

### 5. Overlay Failures Are Non-Fatal
If InfraNodus is down, Ledger still works. If GitNexus crashes, recovery still runs. Overlays are optional enhancements. The system must function without them.

## Integration Pattern
```
Ledger (source of truth)
    ↓ events feed
Overlay (analysis/visualization)
    ↓ signals back
Ledger (records signals as signal.* events)
```

Overlays read from Ledger. Overlays may emit signals back. Signals are informational, never authoritative.
