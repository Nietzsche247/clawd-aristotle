---
name: "autopsy-forensics"
description: "Perform disk image analysis, file recovery, timeline analysis, and artifact extraction with Autopsy 4.22.1."
tags: ["red-team", "forensics", "dfir", "disk-analysis"]
---
# autopsy-forensics
GUI-based digital forensics platform — analyze disk images, recover deleted files, build timelines, extract browser/email/OS artifacts, and search for keywords across acquired evidence.

## When to use
- "Analyze disk image" / "recover deleted files" / "forensic analysis" / "examine evidence"
- Post-exploitation: analyzing captured disk images from target systems
- Recovering deleted files or investigating filesystem artifacts
- Timeline reconstruction of system activity
- Browser history, email, and OS artifact extraction
- Keyword search across large disk images

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\Forensics\Autopsy\bin\autopsy64.exe`
- Version: Autopsy 4.22.1 (requires Java 11+ — bundled)
- Disk images: E01, RAW/DD, VHD, VMDK supported
- Large disk images may need 16GB+ RAM for full analysis
- ⚠️ Autopsy writes case data to local disk — ensure case directory is in secure location

## Core commands

```powershell
# Set path
$autopsy = "D:\GoBag\09_SOFTWARE\Security_Tools\Forensics\Autopsy\bin\autopsy64.exe"

# Launch Autopsy GUI
& $autopsy

# --- GUI WORKFLOW ---
# 1. File → New Case → Enter case name, number, examiner
# 2. Add Data Source → Select image file (E01, DD, etc.) or local disk
# 3. Configure Ingest Modules (what to auto-analyze)
# 4. Wait for ingest to complete
# 5. Browse results in left panel

# --- KEY INGEST MODULES TO ENABLE ---
# Hash Lookup (NSRL)   — identify known files
# Keyword Search       — search for strings/regex
# File Type ID         — identify files by magic bytes (not extension)
# Recent Activity      — browser history, registry, recently accessed
# Email Parser         — extract email artifacts
# Extension Mismatch   — find renamed/hidden executables
# Encryption Detection — find encrypted volumes/files

# --- COMMAND LINE TOOLS (AutopsyCLI) ---

# Run headless ingest (no GUI)
# autopsy --headless --createCase=C:\cases\case1 --caseType=single --caseName=Investigation1
# Then add data source via CLI:
# autopsy --headless --addDataSource --dataSourcePath=C:\images\disk.dd --caseDir=C:\cases\case1

# --- ARTIFACT LOCATIONS AFTER INGEST ---
# Results > Extracted Content > Web History
# Results > Extracted Content > Web Bookmarks
# Results > Extracted Content > Web Cookies
# Results > Extracted Content > Recent Documents
# Results > Extracted Content > Installed Programs
# Results > Extracted Content > OS User Accounts
# Results > Extracted Content > Operating System Information
# Results > Extracted Content > Network Interfaces
# Data Sources > [image] > $RECYCLE.BIN  (deleted files)
# Data Sources > [image] > Users\[user]\AppData\...

# --- FORENSIC ACQUISITION (create disk images) ---

# Using FTK Imager (separate tool) to create E01:
# FTK Imager > File > Create Disk Image > Physical Drive > E01 format

# Using dd (Linux):
# sudo dd if=/dev/sda of=/mnt/share/disk.dd bs=4M status=progress

# Using dcfldd (with hashing):
# sudo dcfldd if=/dev/sda of=/mnt/share/disk.dd hash=md5,sha256 hashlog=/mnt/share/hash.txt

# --- KEYWORD SEARCH ---
# Tools > Keyword Search Lists → add keywords
# Or use search box in top-right during analysis

# --- EXPORT ARTIFACTS ---
# Right-click any result → Extract Files
# Reports → Generate Report → Choose format (HTML, Excel, TSV)

# --- TIMELINE ANALYSIS ---
# Tools > Timeline (creates activity timeline from all artifacts)
# Filter by date range, event type, user

# --- FILE CARVING (recover deleted files) ---
# Ingest module: Carve Image and Index Files
# Results appear in Carved Files in tree

# --- HASH ANALYSIS ---
# Tools > Hash Database > Add NSRL or custom known-bad hashes
# Flagged files appear as Notable in results
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\Forensics\Autopsy\`

## OPSEC notes
- Autopsy case files and reports contain sensitive evidence — store securely
- Full disk image analysis can take hours for large drives
- Case directory should be on fast SSD for reasonable performance
- Autopsy sends telemetry by default — disable in Tools > Options > Application
- For live system forensics, use memory acquisition (Volatility) alongside disk forensics
- Always work on a copy/image, never the original evidence

## Keychain keys needed
- None

## Related skills
- volatility-memory
- yara-scan
