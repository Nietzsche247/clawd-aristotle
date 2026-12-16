---
name: "nmap-scan"
description: "Run Nmap 7.95 network/port scans for host discovery, service enumeration, and OS detection during recon."
tags: ["red-team", "recon", "network"]
---
# nmap-scan
Fast, scriptable network scanner for host discovery, port enumeration, service/version detection, and OS fingerprinting.

## When to use
- "Scan the network" / "find live hosts" / "what ports are open"
- Initial recon against a target IP, subnet, or hostname
- Service version detection before exploit selection
- OS fingerprinting for payload tuning
- Running NSE scripts (vuln, smb-*, http-*)

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\nmap\nmap.exe`
- Nmap 7.95 installed; also available system-wide if on PATH
- ⚠️ AV WARNING: nmap itself is low-risk but NSE vuln scripts may trigger EDR
- Requires local admin or raw-socket access for SYN scans (-sS); use -sT (connect scan) if unprivileged

## Core commands

```powershell
# Set binary path
$nmap = "D:\GoBag\09_SOFTWARE\Security_Tools\nmap\nmap.exe"

# Quick ping sweep — find live hosts in subnet
& $nmap -sn 192.168.1.0/24

# Fast top-1000 port scan
& $nmap -T4 -F 192.168.1.100

# Full TCP SYN scan + service version + OS detection
& $nmap -sS -sV -O -T4 -p- 192.168.1.100

# Top 1000 ports, version detection, default scripts
& $nmap -sV -sC -T4 192.168.1.100

# Specific port range
& $nmap -p 22,80,443,445,3389 -sV 192.168.1.100

# UDP scan (slow — top 100 UDP ports)
& $nmap -sU --top-ports 100 -T3 192.168.1.100

# SMB enumeration scripts
& $nmap -p 445 --script smb-enum-shares,smb-enum-users,smb-os-discovery 192.168.1.100

# Vuln scripts (noisy — use with care)
& $nmap -p 80,443 --script vuln 192.168.1.100

# Output all formats (normal + XML + grepable)
& $nmap -sV -sC -T4 192.168.1.100 -oA C:\temp\scan_results

# Scan from file list
& $nmap -iL C:\temp\targets.txt -sV -T4 -oA C:\temp\scan_batch

# Stealth: slow timing, decoys, no DNS resolution
& $nmap -sS -T1 -n -D RND:10 192.168.1.100
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\nmap\`

## OPSEC notes
- `-T4` / `-T5` is loud; use `-T2` or `-T1` for stealth engagements
- SYN scans (`-sS`) leave half-open connections — visible in firewall logs
- `--script vuln` will actively probe and may crash fragile services
- Use `-n` to skip DNS resolution and avoid DNS log trails
- Decoys (`-D RND:10`) spoof source IPs but don't hide your real traffic fully
- On segmented networks, scan from a compromised internal host for better coverage
- Avoid scanning broadcast ranges; triggers IDS correlation rules

## Keychain keys needed
- None

## Related skills
- theHarvester-recon
- bloodhound-ad
- impacket-suite
- bettercap-mitm
