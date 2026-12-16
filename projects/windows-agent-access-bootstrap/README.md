# Windows Agent Access Bootstrap

Purpose: one-click-ish bootstrap for adding a Windows machine to the agent fleet with Tailscale + OpenSSH + temporary admin access.

Created from the `elizabeth2026` setup experience on 2026-07-23.

## Files
- `bootstrap-agent-access.cmd` — run as Administrator from Command Prompt. Calls PowerShell internally.
- `bootstrap-agent-access.ps1` — main implementation.
- `SKILL.md` — agent-facing workflow/skill version.

## Usage on target Windows machine
1. Copy this folder to the target machine.
2. Right-click `bootstrap-agent-access.cmd` → Run as administrator.
3. Follow prompts / Tailscale login.
4. Send the final output back to Aristotle.

## Notes
- Normal Windows includes Windows PowerShell 5.1; Python is not required.
- If Windows Optional OpenSSH install fails due component store corruption, the script installs Win32-OpenSSH from GitHub.
- The script creates a temporary admin account by default; rotate/remove it after stable key-based access is established.
