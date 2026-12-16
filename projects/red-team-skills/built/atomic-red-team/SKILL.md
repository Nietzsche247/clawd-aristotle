---
name: "atomic-red-team"
description: "Execute mapped MITRE ATT&CK technique tests using Atomic Red Team to simulate adversary TTPs and validate detections."
tags: ["red-team", "ttp-simulation", "mitre-attack", "detection-validation"]
---
# atomic-red-team
Library of small, focused TTP tests mapped to MITRE ATT&CK — execute specific technique simulations to validate detections, train blue teams, or demonstrate attack paths.

## When to use
- "Simulate TTP T1003" / "test detection for technique" / "run atomic test"
- Validating EDR/SIEM detections against specific ATT&CK techniques
- Red team exercises requiring documented, reproducible TTP tests
- Purple team exercises to prove detection coverage
- Generating realistic attack telemetry for training

## Prerequisites
- Repo path: `D:\GoBag\09_SOFTWARE\Security_Tools\atomic-red-team\` (or clone)
- Git clone: `git clone https://github.com/redcanaryco/atomic-red-team`
- Invoke-AtomicRedTeam PowerShell module for automated execution
- Install module: `Install-Module -Name invoke-atomicredteam -Scope CurrentUser`
- Or from repo: import manually
- ⚠️ MANY TESTS TRIGGER AV — run in isolated lab or disable AV first

## Core commands

```powershell
# Set paths
$art_path = "D:\GoBag\09_SOFTWARE\Security_Tools\atomic-red-team"

# --- SETUP INVOKE-ATOMICREDTEAM ---

# Install from PSGallery
Install-Module -Name invoke-atomicredteam -Scope CurrentUser -Force

# Import if manual install
Import-Module "$art_path\execution-frameworks\Invoke-AtomicRedTeam\Invoke-AtomicRedTeam.psm1"

# Set atomics folder path
$PSDefaultParameterValues = @{"Invoke-AtomicTest:PathToAtomicsFolder" = "$art_path\atomics"}

# --- LIST AND DESCRIBE TESTS ---

# List all available techniques
Get-ChildItem "$art_path\atomics" -Directory | Select-Object Name

# Show details for a specific technique (T-number)
Invoke-AtomicTest T1003.001 -ShowDetails

# Show all tests for credential dumping
Invoke-AtomicTest T1003 -ShowDetails

# --- RUN ATOMIC TESTS ---

# Run all tests for a technique (e.g., T1003.001 - LSASS Memory)
Invoke-AtomicTest T1003.001

# Run specific test number
Invoke-AtomicTest T1003.001 -TestNumbers 1

# Check prerequisites only (don't run yet)
Invoke-AtomicTest T1003.001 -CheckPrereqs

# Install prerequisites
Invoke-AtomicTest T1003.001 -GetPrereqs

# Run and clean up after
Invoke-AtomicTest T1003.001 -Cleanup

# --- COMMON TECHNIQUE IDs ---
# T1003.001 — OS Credential Dumping: LSASS Memory
# T1003.002 — OS Credential Dumping: SAM
# T1059.001 — Command and Scripting Interpreter: PowerShell
# T1059.003 — Command and Scripting Interpreter: Windows Command Shell
# T1053.005 — Scheduled Task/Job: Scheduled Task
# T1547.001 — Boot or Logon Autostart: Registry Run Keys
# T1055     — Process Injection
# T1027     — Obfuscated Files or Information
# T1110.001 — Brute Force: Password Guessing
# T1021.001 — Remote Services: RDP
# T1021.002 — Remote Services: SMB/Windows Admin Shares
# T1078     — Valid Accounts
# T1566.001 — Phishing: Spearphishing Attachment
# T1190     — Exploit Public-Facing Application

# --- RUN MULTIPLE TECHNIQUES ---

# Run a list of techniques
@("T1003.001", "T1059.001", "T1547.001") | ForEach-Object {
    Write-Host "Running $_"
    Invoke-AtomicTest $_ -CheckPrereqs
    Invoke-AtomicTest $_
}

# --- MANUAL EXECUTION (no module) ---
# Browse atomics folder for YAML-defined tests
# Each technique folder has: T####.yml (or T####.xxx.yml for sub-techniques)
# YAML contains: name, platforms, executor type, commands, dependencies

# View raw test definition
Get-Content "$art_path\atomics\T1003.001\T1003.001.yaml"

# --- SEARCH ATOMICS BY KEYWORD ---
# Find all tests involving mimikatz
Select-String -Path "$art_path\atomics\*\*.yaml" -Pattern "mimikatz" | Select-Object Path
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\atomic-red-team\`
- Clone: `https://github.com/redcanaryco/atomic-red-team`

## OPSEC notes
- Most atomics trigger AV/EDR detections by design — that's the point
- Always run in isolated lab environment or with explicit authorization
- Use `-CheckPrereqs` before running to avoid failed tests that still generate noise
- Some tests create persistent artifacts (registry keys, scheduled tasks) — always run `-Cleanup`
- Test execution may download additional tools from the internet — use offline alternatives
- Document which tests you ran and their results for the engagement report

## Keychain keys needed
- None

## Related skills
- lolbas-living-off-land
- mimikatz-dump
- peass-privesc
- hacktricks-wiki
