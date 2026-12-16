---
name: "volatility-memory"
description: "Analyze Windows/Linux memory dumps with Volatility3 for process listing, network connections, credential extraction, and malware detection."
tags: ["red-team", "forensics", "dfir", "memory-analysis", "credential-extraction"]
---
# volatility-memory
Memory forensics framework for analyzing RAM dumps — extract running processes, network connections, loaded DLLs, registry hives, LSASS credentials, injected code, and malware artifacts from memory captures.

## When to use
- "Analyze memory dump" / "extract creds from memory" / "find malware in RAM" / "volatility"
- Post-exploitation: analyze target system memory dump
- Extracting credentials from LSASS memory dump (alternative to live Mimikatz)
- Malware analysis from suspicious system memory
- DFIR investigation of compromised system RAM
- Finding injected shellcode or process hollowing evidence

## Prerequisites
- Path: `D:\GoBag\09_SOFTWARE\Security_Tools\volatility3\vol.py`
- Python 3.6+ required
- Or EXE: `D:\GoBag\09_SOFTWARE\Security_Tools\volatility3\volatility3.exe`
- Memory dump files: .raw, .mem, .dmp, .vmem (VMware), .bin
- Symbol files needed for Windows analysis (auto-downloaded or pre-cached)
- ⚠️ Very low detection — offline analysis tool only

## Core commands

```powershell
# Set paths
$vol = "python D:\GoBag\09_SOFTWARE\Security_Tools\volatility3\vol.py"
$vol_exe = "D:\GoBag\09_SOFTWARE\Security_Tools\volatility3\volatility3.exe"
$mem = "C:\temp\memory.raw"   # your memory dump file

# --- BASIC IDENTIFICATION ---

# Identify OS from memory dump (banner info)
python "D:\GoBag\09_SOFTWARE\Security_Tools\volatility3\vol.py" -f $mem windows.info

# --- PROCESS ANALYSIS ---

# List running processes (like tasklist)
python vol.py -f $mem windows.pslist

# Process tree (parent-child)
python vol.py -f $mem windows.pstree

# Scan for hidden processes (finds process hollowing)
python vol.py -f $mem windows.psscan

# Compare pslist vs psscan (find hidden processes)
python vol.py -f $mem windows.cmdline    # command lines of all processes

# Find processes by name
python vol.py -f $mem windows.pslist | Select-String "lsass"
python vol.py -f $mem windows.pslist | Select-String "malware"

# --- NETWORK CONNECTIONS ---

# Active and recently closed network connections
python vol.py -f $mem windows.netstat

# Socket information
python vol.py -f $mem windows.netscan

# --- CREDENTIAL EXTRACTION ---

# Dump LSASS credentials (Mimikatz-like from dump)
python vol.py -f $mem windows.lsadump

# Hashdump — SAM database hashes
python vol.py -f $mem windows.hashdump

# Cached domain credentials
python vol.py -f $mem windows.cachedump

# LSA secrets
python vol.py -f $mem windows.lsasecrets

# --- DLL AND MODULE ANALYSIS ---

# List DLLs for a process
python vol.py -f $mem windows.dlllist --pid 1234

# Find injected code (malfind — detect injected shellcode)
python vol.py -f $mem windows.malfind

# Save injected regions for analysis
python vol.py -f $mem windows.malfind --dump --output-dir C:\temp\malfind_output\

# Scan for suspicious drivers
python vol.py -f $mem windows.driverscan

# --- FILES AND REGISTRY ---

# List files in memory
python vol.py -f $mem windows.filescan

# Dump specific file from memory
python vol.py -f $mem windows.dumpfiles --physaddr 0x12345678 --output-dir C:\temp\

# Registry hives in memory
python vol.py -f $mem windows.registry.hivelist

# Read registry key
python vol.py -f $mem windows.registry.printkey --key "Software\Microsoft\Windows\CurrentVersion\Run"

# --- HANDLES AND TOKENS ---

# List handles for all processes
python vol.py -f $mem windows.handles

# Find handles to specific file
python vol.py -f $mem windows.handles | Select-String "interesting.txt"

# --- DUMP PROCESS MEMORY ---

# Dump entire process memory space
python vol.py -f $mem windows.memmap --pid 1234 --dump --output-dir C:\temp\

# Dump process executable
python vol.py -f $mem windows.dumpfiles --pid 1234 --output-dir C:\temp\

# --- LINUX MEMORY ANALYSIS ---

python vol.py -f linux_mem.raw linux.pslist
python vol.py -f linux_mem.raw linux.pstree
python vol.py -f linux_mem.raw linux.bash   # bash command history from memory
python vol.py -f linux_mem.raw linux.netstat

# --- ACQUIRE MEMORY (on live system) ---

# Windows — using WinPmem (from GoBag or download)
# winpmem.exe C:\temp\memory.raw

# Windows — using Sysinternals NotMyFault / DumpIt
# DumpIt.exe /OUTPUT C:\temp\memory.raw

# Linux
# sudo dd if=/dev/mem of=/tmp/memory.raw
# Or: sudo avml /tmp/memory.raw (better tool)
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\volatility3\`

## OPSEC notes
- Volatility is an offline analysis tool — zero network traffic, extremely low detection
- Memory acquisition on live target (winpmem) is detectable as it loads a kernel driver
- LSASS dump via Windows Task Manager or ProcDump generates event logs
- `windows.malfind` produces false positives — validate findings manually
- Large memory files (16-32GB) require matching free disk space and can take 30+ min
- Symbol cache location matters — pre-populate symbols offline for air-gapped analysis

## Keychain keys needed
- None

## Related skills
- autopsy-forensics
- mimikatz-dump
- yara-scan
