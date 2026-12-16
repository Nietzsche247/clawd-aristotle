# Empiricus Fresh-Profile Proof — Instructions

## Goal
Prove NorthStar can be used from a fresh user context on another physical machine without Aaron-specific tribal knowledge.

## Machine
- **Target:** nietzsche-i9 (Empiricus) — 100.65.240.87 (Tailscale)
- **Core:** omni-alienware2025 (Aristotle) — 100.108.47.36 (Tailscale)

---

## Step 1: Create Fresh Windows User (standard, not admin)

On nietzsche-i9 (from an admin account):

```cmd
net user NorthStarTest * /add
```

This prompts for a password. Use a unique temp password. **Do NOT add to Administrators.** Start as standard user. Only elevate if blocked — and record that as a seam.

Delete the account after the proof:
```cmd
net user NorthStarTest /delete
```

## Step 2: Log in as NorthStarTest

This user has:
- No Node.js in PATH (unless system-installed)
- No PM2, no npm globals
- No NorthStar files
- No Aaron-specific env vars

## Step 3: Check Prerequisites

```cmd
node -v
```

**Record the result.** If Node.js works → it's system-installed (good). If missing → that's a seam. Install it system-wide and record that as a finding.

## Step 4: Create Evidence Directory

```cmd
mkdir C:\North_Star_Contracts
```

If permission denied → seam. Record it. Elevate only if necessary.

## Step 5: Save the Proof Script

Get `client-node-proof.js` into `C:\North_Star_Contracts\` on the fresh profile. Method: paste from chat, copy from network, USB — whatever works.

## Step 6: Run Client Proof (Tailscale IP)

```cmd
set CORE_IP=100.108.47.36
set CLIENT_NAME=Empiricus
node C:\North_Star_Contracts\client-node-proof.js
```

Use the **Tailscale IP**, not LAN. This proves the networked-node path, not just same-LAN reachability.

If Tailscale times out (DERP relay issue), fall back to LAN and record that as a seam:
```cmd
set CORE_IP=10.0.0.49
```

## Step 7: Record ALL Seams

For every issue encountered, classify:

| Seam | Blocking? | Admin needed? | v1 Acceptable? |
|------|-----------|--------------|----------------|
| (example: Node.js not in PATH) | Yes/No | Yes/No | Yes/No |

## Step 8: Paste Back Results

Need:
- Whether Node.js worked for the fresh user without reinstall
- Console output (summary table + verdict)
- First ~40 lines of EMPIRICUS-CLIENT-PROOF-EVIDENCE.md
- Whether any admin rights were needed
- Whether C:\North_Star_Contracts creation and script execution worked without hacks
- Full seams list

## Step 9: Delete Test Account

After proof is complete:
```cmd
net user NorthStarTest /delete
```

## Verdict Classification

| Verdict | Meaning |
|---------|---------|
| **PASS** | Fresh user can use NorthStar from docs/configs with no hidden knowledge |
| **PASS WITH MANUAL SEAMS** | Works, but operator knowledge still required in specific places |
| **FAIL** | Hidden assumptions make the system non-portable |
