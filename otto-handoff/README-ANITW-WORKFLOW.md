# ANITW Approval Desk — How It Works

## Overview
The ANITW ("Aaron Not In The Way") desk is a lightweight approval system hosted at `anitw.patentref.io`. It lets agents request owner approval for sensitive actions (deploys, key rotations, credential changes, publishes) without Aaron being in the loop for every step.

## How it works

### 1. Agent files a desk request
An agent (or chain script) creates a request card on the desk with:
- **Title:** what needs approval
- **Description:** what the action does, what changes, what's at risk
- **Prereqs:** what must be true before the action runs
- **Agent notes:** context for the owner

The desk assigns a **request ID** (hex string, e.g., `cadf3a23af`).

### 2. Aaron gets notified
The desk pings Aaron's phone with a direct link: `https://anitw.patentref.io/r/<request-id>`

### 3. Aaron reviews and taps
Aaron opens the link, reads the card, and taps:
- **Approve** — with optional note (e.g., "solo" to upgrade a plan)
- **Deny** — with optional reason

The card records: timestamp, approval status, and Aaron's note.

### 4. Agent resumes work
The agent or chain script polls the desk: `GET /requests/<id>` with auth header.
- If `approved`: the action runs, using the desk's recorded approval as evidence.
- If `denied` or `open`: the action waits or skips.

### 5. Evidence chain
Every approval creates a governed record:
- Request ID
- Approval timestamp (UTC)
- Aaron's note (if any)
- What action was taken after approval
- PASS/FAIL result

## Security model
- The desk requires a PIN (4-8 digits) to view cards on Aaron's phone
- PIN stays unlocked for 24 hours per device
- Agents authenticate via the ANITW bridge API with an `X-ANITW-Secret` header
- No credentials flow through the desk — only approval decisions
- The desk never stores or displays API keys, passwords, or tokens

## Request lifecycle
```
Agent files request → Desk assigns ID → Aaron notified →
Aaron taps Approve/Deny → Agent polls result → Action runs →
Result logged (PASS/FAIL)
```

## Chain integration
Multiple requests can be queued. A chain script (e.g., `weekend_chain.ps1`) checks each desk item in order. Steps that aren't approved yet are skipped; the chain retries on the next cycle (every 2 hours).

## What this pattern solves
- Aaron doesn't need to be online for every deploy
- Agents can queue work overnight and Aaron batch-approves in the morning
- Every sensitive action has an auditable approval record
- Aaron's phone is the only approval surface — no chat approvals, no email approvals
