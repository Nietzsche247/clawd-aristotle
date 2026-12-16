---
name: "yara-scan"
description: "Scan files, processes, and memory for malware and IOC patterns using YARA rules."
tags: ["red-team", "forensics", "malware-analysis", "detection", "dfir"]
---
# yara-scan
Pattern matching engine for malware identification — scan files, directories, process memory, and network traffic against YARA rules to detect malware, identify tools, and find indicators of compromise.

## When to use
- "Scan for malware" / "check if tool is detected" / "IOC search" / "YARA scan"
- Identifying malware in forensic disk/memory images
- Checking if your own tools are flagged by YARA signatures
- Hunting for specific malware families in captured data
- Validating that dropped payloads evade YARA-based detection
- Post-exploitation: sweep compromised host for other threat actor presence

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\yara\yara64.exe`
- YARA rules: `D:\GoBag\09_SOFTWARE\Security_Tools\yara\rules\` (or custom rules)
- Community rules: https://github.com/Yara-Rules/rules (clone to rules dir)
- No special privileges needed for file scanning; admin needed for process memory scanning
- ⚠️ Very low detection risk — YARA itself is a standard security tool

## Core commands

```powershell
# Set paths
$yara = "D:\GoBag\09_SOFTWARE\Security_Tools\yara\yara64.exe"
$rules = "D:\GoBag\09_SOFTWARE\Security_Tools\yara\rules"

# --- BASIC FILE SCANNING ---

# Scan single file against single rule file
& $yara "$rules\malware.yar" C:\temp\suspicious.exe

# Scan file against all rules in directory
& $yara "$rules\*.yar" C:\temp\suspicious.exe

# Scan with all .yar files in rules directory
Get-ChildItem "$rules" -Filter "*.yar" | ForEach-Object {
    & $yara $_.FullName C:\temp\suspicious.exe
}

# Scan directory recursively
& $yara -r "$rules\malware.yar" C:\temp\scan_directory\

# Scan and print matching strings
& $yara -s "$rules\malware.yar" C:\temp\suspicious.exe

# Verbose output (show all rules evaluated)
& $yara -w "$rules\malware.yar" C:\temp\suspicious.exe

# --- PROCESS MEMORY SCANNING ---

# Scan a specific process by PID (requires admin)
& $yara "$rules\malware.yar" 1234

# Scan all running processes
Get-Process | ForEach-Object {
    try { & $yara "$rules\malware.yar" $_.Id 2>$null } catch {}
}

# --- RULE WRITING (YARA syntax) ---

# Example YARA rule (save as custom.yar):
# rule MimikatzDetect {
#     meta:
#         description = "Detects Mimikatz credential dumper"
#         author = "custom"
#         date = "2024-01-01"
#     strings:
#         $str1 = "sekurlsa::logonpasswords" ascii wide
#         $str2 = "mimikatz" ascii wide nocase
#         $str3 = "gentilkiwi" ascii wide
#         $hex1 = { 48 8B CF E8 ?? ?? ?? ?? 48 8B CF }
#     condition:
#         2 of them
# }

# --- COMMON COMMUNITY RULES ---
# Yara-Rules/rules/ — organized by category
# https://github.com/Yara-Rules/rules
# Categories: malware, packer, antidebug, crypto, suspicious, cve_rules

# Clone community rules:
# git clone https://github.com/Yara-Rules/rules "$rules\community"

# CAPE sandbox rules:
# https://github.com/kevoreilly/CAPEv2/tree/master/data/yara

# --- SCAN YOUR OWN TOOLS (evasion testing) ---

# Check if your payload is flagged by YARA rules
& $yara -r "$rules\malware\" C:\temp\my_payload.exe
& $yara "$rules\community\malware\*.yar" C:\temp\my_payload.exe

# --- BATCH SCAN ---

# Scan all EXEs in a directory
Get-ChildItem C:\temp\collected_malware\ -Filter "*.exe" | ForEach-Object {
    $result = & $yara "$rules\all_rules.yar" $_.FullName 2>$null
    if ($result) { Write-Host "MATCH: $($_.Name) — $result" }
}

# --- OUTPUT TO FILE ---
& $yara -r "$rules\malware.yar" C:\suspicious_dir\ | Out-File C:\temp\yara_results.txt

# --- COMPILE RULES (faster scanning) ---
# Compile rule set for repeated use
& $yara --compile-rules "$rules\compiled.yrc" "$rules\*.yar"
# Use compiled rules
& $yara "$rules\compiled.yrc" C:\temp\target.exe
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\yara\`
- Binary: `yara64.exe`
- Rules: `rules\` subdirectory

## OPSEC notes
- YARA scanning is offline — undetectable when run on offline images/files
- Scanning live process memory may trigger EDR behavioral detection
- YARA rules can be used offensively (confirm target has specific malware present) or defensively
- Community rules have false positives — validate manually before acting on results
- For evasion: scan your own payloads against community YARA rules before deployment
- YARA rules are human-readable — protect custom detection rules if they encode internal TTPs

## Keychain keys needed
- None

## Related skills
- volatility-memory
- autopsy-forensics
- atomic-red-team
