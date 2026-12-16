---
name: windows-agent-access-bootstrap
description: Bootstrap a fresh Windows machine into the agent fleet: install Tailscale, install/fix OpenSSH, add Aristotle SSH keys, create temporary admin, and print connection details. Use when onboarding a new Windows laptop/PC for Hermes/Clawdbot remote administration.
---

# Windows Agent Access Bootstrap

Use this when Aaron has a new Windows machine that needs to become reachable by Aristotle/fleet agents.

## What it does
- Renames the computer if requested.
- Installs Tailscale using winget.
- Installs OpenSSH Server using Windows Capability, with Win32-OpenSSH fallback if the Windows component store is broken.
- Opens firewall port 22.
- Adds Aristotle SSH public keys.
- Creates/refreshes a temporary local admin account.
- Prints whoami, hostname, sshd status, and Tailscale IP.

## Primary script
Use:

`projects/windows-agent-access-bootstrap/bootstrap-agent-access.cmd`

Run it on the target machine by right-clicking and choosing **Run as administrator**.

The `.cmd` file self-elevates and calls:

`bootstrap-agent-access.ps1`

## Inputs to customize
Default parameters:

```powershell
-TargetComputerName elizabeth2026
-TempAdminUser aristotle_admin
-TempAdminPassword HermesTemp!2026-07-23
```

For a different machine, edit the `.cmd` or run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\bootstrap-agent-access.ps1 -TargetComputerName MACHINE_NAME
```

## After script runs
Ask Aaron to send:
- `whoami`
- `hostname`
- `tailscale ip -4`
- `Get-Service sshd`

Then test from Aristotle:

```powershell
ssh -l aristotle_admin <TAILSCALE_IP> hostname
```

If key auth fails, use the temporary password path first, then repair key auth remotely.

## Security cleanup
After stable access is established:
- rotate or delete `aristotle_admin`
- replace temporary password
- keep SSH keys only if long-term remote admin is intended

## Known lessons from elizabeth2026
- Windows Capability OpenSSH can fail with “component store corrupted”; Win32-OpenSSH fallback works.
- Normal USB cable does not provide machine access; Tailscale/SSH is required.
- Tailscale may not come online after reboot until a user logs in unless configured for unattended/system operation.
- A reboot is required for computer rename to take effect.
