---
name: "theHarvester-recon"
description: "Passive OSINT recon using theHarvester to enumerate emails, subdomains, IPs, and URLs from public sources."
tags: ["red-team", "osint", "recon"]
---
# theHarvester-recon
Passive intelligence gathering tool that aggregates emails, hostnames, IPs, and URLs from search engines, DNS, and threat intel sources.

## When to use
- "Find emails for target.com" / "enumerate subdomains" / "passive recon"
- Pre-engagement OSINT before active scanning
- Building target employee list for phishing campaigns
- Subdomain discovery without touching target infrastructure
- Cross-referencing with Shodan for exposed assets

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\OSINT\theHarvester\theHarvester.py`
- Python 3.x required; run via `python theHarvester.py`
- Or installed as: `theHarvester` if in PATH/venv
- ⚠️ Some sources (Shodan, Hunter.io) require API keys
- SHODAN_API_KEY optional but recommended for IP intel

## Core commands

```powershell
# Set working directory
cd "D:\GoBag\09_SOFTWARE\Security_Tools\OSINT\theHarvester"

# Basic domain recon — all default sources
python theHarvester.py -d target.com -b all

# Specific source: Google
python theHarvester.py -d target.com -b google -l 500

# Multiple sources: bing + baidu + duckduckgo
python theHarvester.py -d target.com -b bing,baidu,duckduckgo

# With Shodan enrichment (requires SHODAN_API_KEY env var)
$env:SHODAN_API_KEY = "YOUR_KEY_HERE"
python theHarvester.py -d target.com -b shodan

# Save results to HTML + XML report
python theHarvester.py -d target.com -b all -f C:\temp\harvest_target

# DNS brute force for subdomains
python theHarvester.py -d target.com -b dnsdumpster -c

# Limit results per source
python theHarvester.py -d target.com -b google -l 200

# Virtual host discovery (enumerate subdomains on found IPs)
python theHarvester.py -d target.com -b all -v

# List all available sources
python theHarvester.py --list-sources
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\OSINT\theHarvester\`

## OPSEC notes
- Purely passive — no direct contact with target infrastructure
- Google/Bing queries are logged by the search engine; use VPN
- `-b all` will hit many sources and may trigger rate limits
- DNS brute force (`-c`) is semi-active — your resolver queries are visible
- Shodan lookups are passive from target's perspective but logged by Shodan
- Combine with spiderfoot-spider for deeper automated OSINT

## Keychain keys needed
- `SHODAN_API_KEY` — Shodan API key for IP enrichment (optional but recommended)
- Hunter.io key for hunter source (set in `api-keys.yaml` in theHarvester dir)

## Related skills
- spiderfoot-spider
- nmap-scan
- maltego-graph
