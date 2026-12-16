---
name: "spiderfoot-spider"
description: "Automated OSINT framework that spider-crawls 200+ data sources to build a target intelligence profile."
tags: ["red-team", "osint", "recon"]
---
# spiderfoot-spider
Automated OSINT aggregation platform with 200+ modules covering domains, IPs, emails, usernames, social media, dark web, and threat intel.

## When to use
- "Deep OSINT on target" / "full intelligence profile" / "automate recon"
- Comprehensive recon against an org, domain, IP, or person
- Correlating data across multiple OSINT sources automatically
- When theHarvester output needs deeper enrichment
- Building link graphs for attack surface mapping

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\OSINT\spiderfoot\sf.py`
- Python 3.7+ required
- Or use pre-built EXE if available in the same directory
- Web UI available at `http://127.0.0.1:5001` after launch
- ⚠️ Active modules will touch target infrastructure — know which modules you enable

## Core commands

```powershell
# Set working directory
cd "D:\GoBag\09_SOFTWARE\Security_Tools\OSINT\spiderfoot"

# Launch web UI (recommended for interactive use)
python sf.py -l 127.0.0.1:5001
# Then browse to http://127.0.0.1:5001

# CLI scan — domain recon, passive modules only
python sf.py -s target.com -t INTERNET_NAME -m sfp_dnsresolve,sfp_ssl,sfp_whois -o csv -n "target_passive"

# CLI scan — full passive scan against domain
python sf.py -s target.com -t INTERNET_NAME --modules passive -o csv

# CLI scan — IP recon
python sf.py -s 192.168.1.100 -t IP_ADDRESS -m sfp_whois,sfp_shodan -o csv

# CLI scan — email address recon
python sf.py -s user@target.com -t EMAILADDR -o csv

# List all modules
python sf.py --modules

# Run with Shodan module (set API key first)
python sf.py -s target.com -t INTERNET_NAME -m sfp_shodan -o csv

# Export results from completed scan
python sf.py -x scan_id -o csv > C:\temp\spiderfoot_results.csv

# Headless full scan with output
python sf.py -s target.com -t INTERNET_NAME -o json -n "target_full" > C:\temp\sf_target.json
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\OSINT\spiderfoot\`

## OPSEC notes
- Default scan includes active modules that directly query target — review before running
- Use `--modules passive` to limit to passive sources only
- Web UI persists scan history to local SQLite DB — clear after engagement
- API key modules (Shodan, VirusTotal, PassiveTotal) significantly improve results
- DNS queries are visible to your resolver — use a privacy-focused or internal resolver
- Large scans can take hours; use CLI for automation, UI for interactive review

## Keychain keys needed
- `SHODAN_API_KEY` — Shodan enrichment
- Various optional: VirusTotal, PassiveTotal, Hunter.io, FullContact — set in SpiderFoot UI Settings

## Related skills
- theHarvester-recon
- maltego-graph
- nmap-scan
