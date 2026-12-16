---
name: "hacktricks-wiki"
description: "Reference the HackTricks knowledge base for attack techniques, CTF solutions, tool usage, and pentest methodology."
tags: ["red-team", "reference", "methodology", "wiki"]
---
# hacktricks-wiki
Comprehensive pentesting knowledge base covering web, network, AD, cloud, mobile, hardware, and CTF techniques — the de facto reference for red team methodology and attack playbooks.

## When to use
- "How do I exploit X" / "what's the technique for Y" / "HackTricks reference"
- Looking up specific attack techniques or tool usage
- Web application vulnerability exploitation (SQLi, XSS, SSTI, LFI, etc.)
- Active Directory attack chains and privilege escalation paths
- Cloud (AWS, Azure, GCP) exploitation techniques
- CTF challenge approaches
- Methodology reference during engagements

## Prerequisites
- No installation — online reference
- Main URL: https://book.hacktricks.xyz
- GitHub: https://github.com/HackTricks-wiki/hacktricks
- Offline: `git clone https://github.com/HackTricks-wiki/hacktricks`

## Core commands

```bash
# No commands to run — this is a reference skill.
# Use these URL patterns to navigate:

# --- KEY SECTIONS ---

# Pentesting Methodology
# https://book.hacktricks.xyz/generic-methodologies-and-resources/pentesting-methodology

# Active Directory / Windows
# https://book.hacktricks.xyz/windows-hardening/active-directory-methodology
# https://book.hacktricks.xyz/windows-hardening/windows-local-privilege-escalation

# Linux Privilege Escalation
# https://book.hacktricks.xyz/linux-hardening/privilege-escalation

# Web Application
# https://book.hacktricks.xyz/network-services-pentesting/pentesting-web

# SQL Injection
# https://book.hacktricks.xyz/pentesting-web/sql-injection

# SSRF
# https://book.hacktricks.xyz/pentesting-web/ssrf-server-side-request-forgery

# File Inclusion
# https://book.hacktricks.xyz/pentesting-web/file-inclusion

# XXE
# https://book.hacktricks.xyz/pentesting-web/xxe-xee-xml-external-entity

# SSTI
# https://book.hacktricks.xyz/pentesting-web/ssti-server-side-template-injection

# Cloud - AWS
# https://book.hacktricks.xyz/pentesting-cloud/aws-security

# Cloud - Azure
# https://book.hacktricks.xyz/pentesting-cloud/azure-security

# Network Services
# https://book.hacktricks.xyz/network-services-pentesting

# SMB
# https://book.hacktricks.xyz/network-services-pentesting/pentesting-smb

# LDAP
# https://book.hacktricks.xyz/network-services-pentesting/pentesting-ldap

# Kerberos
# https://book.hacktricks.xyz/windows-hardening/active-directory-methodology/kerberos-authentication

# Pass the Hash / Ticket
# https://book.hacktricks.xyz/windows-hardening/active-directory-methodology/pass-the-hash

# DCSync
# https://book.hacktricks.xyz/windows-hardening/active-directory-methodology/dcsync

# Kerberoasting
# https://book.hacktricks.xyz/windows-hardening/active-directory-methodology/kerberoast

# AS-REP Roasting
# https://book.hacktricks.xyz/windows-hardening/active-directory-methodology/asreproast

# Reverse Shells
# https://book.hacktricks.xyz/generic-methodologies-and-resources/shells/

# --- OFFLINE SEARCH ---
# Clone and grep locally:
# git clone https://github.com/HackTricks-wiki/hacktricks
# grep -r "LSASS" hacktricks/ --include="*.md" -l
# grep -r "Kerberoast" hacktricks/ --include="*.md" -l

# --- QUICK TOPIC SEARCH ---
# Use site search: https://book.hacktricks.xyz/?q=your+topic
# Or Ctrl+K on the site for in-page search
```

## GoBag offline path
Clone locally if needed:
`D:\GoBag\09_SOFTWARE\Security_Tools\hacktricks-reference\`
- Git clone: `https://github.com/HackTricks-wiki/hacktricks`

## OPSEC notes
- Reference only — browsing HackTricks generates no traffic to target
- When copying commands from HackTricks, verify paths match your environment
- Some techniques documented may be outdated for modern patched environments
- Cross-reference with atomic-red-team for tested, validated TTP implementations

## Keychain keys needed
- None

## Related skills
- lolbas-living-off-land
- gtfobins-unix
- payloads-all-things
- atomic-red-team
