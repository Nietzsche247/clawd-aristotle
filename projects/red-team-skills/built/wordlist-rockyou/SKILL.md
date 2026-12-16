---
name: "wordlist-rockyou"
description: "Reference and usage guide for rockyou.txt (133MB) and SecLists wordlist collections for password cracking and fuzzing."
tags: ["red-team", "password-cracking", "wordlist", "fuzzing"]
---
# wordlist-rockyou
Primary wordlist collections for password cracking, fuzzing, and enumeration — rockyou.txt (14.3M passwords) plus the SecLists collection (usernames, directories, parameters, subdomains, and more).

## When to use
- "Get wordlist" / "rockyou" / "password list" / "directory fuzz list" / "username list"
- Selecting appropriate wordlist for hashcat/john password cracking
- Directory and file fuzzing with gobuster/ffuf
- Username enumeration with kerbrute
- Subdomain enumeration

## Prerequisites
- rockyou.txt: `D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\rockyou.txt` (133MB, ~14.3M passwords)
- SecLists: `D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\SecLists\`
- No binary needed — these are text files
- Sort/grep utilities (built into Linux, available via Git Bash on Windows)

## Core commands

```powershell
# Set base path
$wl = "D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists"

# --- ROCKYOU.TXT ---

# Basic stats
(Get-Content "$wl\rockyou.txt").Count

# Quick search — does a password exist?
Select-String "Password123" "$wl\rockyou.txt"

# Get first 100 most common passwords
Get-Content "$wl\rockyou.txt" | Select-Object -First 100

# --- SECLISTS DIRECTORY STRUCTURE ---
# SecLists\Discovery\
#   DNS\              — Subdomain wordlists
#   Web-Content\      — Directory/file fuzzing
#   Infrastructure\   — Network/service enumeration
# SecLists\Passwords\
#   Common-Credentials\   — Top passwords, default creds
#   Leaked-Databases\     — Breach password lists
# SecLists\Usernames\     — Username lists
# SecLists\Fuzzing\       — XSS, SQLi, path traversal payloads
# SecLists\Web-Shells\    — PHP, ASP webshells

# --- COMMON SECLIST PATHS ---

# Password cracking wordlists
$common_pass = "$wl\SecLists\Passwords\Common-Credentials\10k-most-common.txt"
$top100 = "$wl\SecLists\Passwords\Common-Credentials\100-most-common-passwords.txt"
$default_creds = "$wl\SecLists\Passwords\Default-Credentials\default-passwords.csv"

# Username lists
$names = "$wl\SecLists\Usernames\Names\names.txt"
$top_names = "$wl\SecLists\Usernames\top-usernames-shortlist.txt"

# Web directory fuzzing
$dir_medium = "$wl\SecLists\Discovery\Web-Content\directory-list-2.3-medium.txt"
$dir_small = "$wl\SecLists\Discovery\Web-Content\directory-list-2.3-small.txt"
$raft_files = "$wl\SecLists\Discovery\Web-Content\raft-medium-files.txt"
$api_words = "$wl\SecLists\Discovery\Web-Content\api\api-endpoints.txt"

# DNS / Subdomain enumeration
$subdomains = "$wl\SecLists\Discovery\DNS\subdomains-top1million-20000.txt"
$dns_big = "$wl\SecLists\Discovery\DNS\dns-Jhaddix.txt"

# --- USE WITH TOOLS ---

# Hashcat — crack NTLM with rockyou
# hashcat -m 1000 hashes.txt "$wl\rockyou.txt"

# Hashcat — with best64 rules
# hashcat -m 1000 hashes.txt "$wl\rockyou.txt" -r rules\best64.rule

# John — crack with rockyou
# john --wordlist="$wl\rockyou.txt" hashes.txt

# Hydra — password spray SSH
# hydra -l admin -P "$wl\rockyou.txt" ssh://192.168.1.100

# Gobuster — directory fuzz
# gobuster dir -u http://target.com -w "$wl\SecLists\Discovery\Web-Content\directory-list-2.3-medium.txt"

# ffuf — directory fuzz
# ffuf -u http://target.com/FUZZ -w "$wl\SecLists\Discovery\Web-Content\raft-medium-files.txt"

# Kerbrute — username enum
# kerbrute userenum --dc DC_IP -d corp.local "$wl\SecLists\Usernames\top-usernames-shortlist.txt"

# --- CUSTOM WORDLIST GENERATION ---

# Generate permutations from known password pattern
# Tools: CeWL (scrape target site), CUPP, Mentalist

# CeWL — generate wordlist from target website
# cewl https://target.com -m 6 -w C:\temp\target_words.txt

# Combine rockyou with custom words
Get-Content "$wl\rockyou.txt", "C:\temp\custom.txt" | Set-Content "C:\temp\combined.txt"

# De-duplicate and sort
Get-Content "C:\temp\combined.txt" | Sort-Object -Unique | Set-Content "C:\temp\deduped.txt"
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\`
- rockyou.txt (133MB)
- SecLists\ (full collection)

## OPSEC notes
- Wordlists are offline data — no network traffic from having them
- Large wordlists (rockyou) against online services will be visible in logs
- For stealth spraying: use small targeted lists (10-100 passwords) not rockyou
- rockyou.txt is filtered for very long entries — passwords >20 chars rarely appear
- SecLists includes malicious/suspicious strings — don't use fuzzing lists in production without authorization

## Keychain keys needed
- None

## Related skills
- hashcat-crack
- john-crack
- hydra-bruteforce
- kerbrute-enum
