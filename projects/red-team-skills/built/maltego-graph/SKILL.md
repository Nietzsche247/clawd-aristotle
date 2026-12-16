---
name: "maltego-graph"
description: "Visual OSINT and link analysis with Maltego 4.11.1 to map relationships between people, orgs, IPs, domains, and infrastructure."
tags: ["red-team", "osint", "recon", "link-analysis"]
---
# maltego-graph
Graphical OSINT and network intelligence platform — run transforms against domains, IPs, emails, and people to discover relationships, infrastructure, and attack surface automatically.

## When to use
- "Map attack surface" / "link analysis" / "visualize OSINT" / "maltego"
- Comprehensive OSINT gathering on target organization
- Mapping infrastructure relationships (domain → IP → org → people)
- Social engineering target research (employees, relationships, social media)
- Visualizing and presenting OSINT findings to stakeholders
- When theHarvester/spiderfoot results need visual correlation

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\Maltego\maltego.exe`
- Version: Maltego 4.11.1
- Requires Maltego account (free Community Edition or commercial)
- Community Edition: limited transforms and results per run
- Commercial: full Shodan, PassiveTotal, VirusTotal transforms available
- Java runtime included in Maltego install
- ⚠️ Transforms make API calls to Maltego's servers and third-party providers

## Core commands

```powershell
# Set path
$maltego = "D:\GoBag\09_SOFTWARE\Security_Tools\Maltego\maltego.exe"

# Launch Maltego GUI
& $maltego

# --- GUI WORKFLOW (no CLI mode in standard Maltego) ---

# 1. File → New Graph
# 2. Drag entity type from palette (Domain, Person, IP, Organization, etc.)
# 3. Type/paste your target value into the entity
# 4. Right-click entity → Run Transform(s)

# --- COMMON ENTITY TYPES AND TRANSFORMS ---

# Domain entity → transforms:
#   DNS from Domain (A, MX, NS records)
#   To IP Address
#   To Website
#   To Email Address (harvester)
#   To Subdomains (DNS brute/passive)
#   To Person (WHOIS)

# IP Address entity → transforms:
#   To Domain (reverse DNS)
#   To Organization (ASN/WHOIS)
#   To Netblock
#   Shodan: Open Ports, Vulnerabilities (requires Shodan transform pack)

# Email Address entity → transforms:
#   To Person
#   To Social Media
#   To Breaches (HaveIBeenPwned)

# Person entity → transforms:
#   To Social Media Profiles
#   To Email Address
#   To Company

# Organization entity → transforms:
#   To Domain
#   To Person (employees)
#   To Locations

# --- AUTOMATION WITH MALTEGO CLI (TRX) ---
# Maltego iTDS (Transform Distribution Server) for custom transforms
# Community doesn't have full CLI — use Python TRX framework for custom transforms

# Install maltego-trx Python library:
# pip install maltego-trx

# Example custom transform (Python):
# from maltego_trx.entities import EntityManager
# from maltego_trx.transform import DiscoverableTransform
# class DomainToIPTransform(DiscoverableTransform):
#     @classmethod
#     def create_entities(cls, request, response):
#         domain = request.Value
#         # ... lookup logic ...
#         response.addEntity("maltego.IPv4Address", "1.2.3.4")

# --- MACHINE (automated transform chains) ---
# Maltego Machines automate sequences of transforms
# Built-in machines: Company Stalker, Footprint L1/L2/L3, Email+Contact
# Run machine: Right-click on entity → Run Machine → Select machine

# --- EXPORT RESULTS ---
# File → Export Graph as CSV
# File → Export Graph as PDF
# Right-click → Copy to Clipboard
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\Maltego\`

## OPSEC notes
- Standard transforms route through Maltego's servers — traffic is logged by Maltego
- TDS (transform distribution server) transforms hit third-party APIs — API calls are logged
- Community Edition results are sampled/limited; treat as incomplete
- Don't run transforms that directly query target infrastructure if passive-only requirement
- For stealth: use only OSINT transforms (Shodan, Censys, WHOIS) not active scanners
- Export and delete graphs after engagement — they contain sensitive target data

## Keychain keys needed
- Shodan API key for Shodan transform pack (set in Transform Settings)
- VirusTotal API key for VT transforms (optional)

## Related skills
- theHarvester-recon
- spiderfoot-spider
- nmap-scan
