---
name: "bloodhound-ad"
description: "Map Active Directory attack paths using BloodHound/SharpHound to find privilege escalation routes to Domain Admin."
tags: ["red-team", "active-directory", "recon", "privilege-escalation"]
---
# bloodhound-ad
Active Directory attack path analysis tool — collects AD data with SharpHound and visualizes privilege escalation paths, Kerberoastable accounts, and DA attack paths in the BloodHound UI.

## When to use
- "Map AD" / "find path to Domain Admin" / "Kerberoastable accounts" / "AD attack paths"
- After initial foothold on domain-joined machine
- Finding shortest path from owned user to DA
- Identifying misconfigured ACLs, unconstrained delegation, AS-REP roastable accounts
- Enumerating group memberships and trust relationships

## Prerequisites
- SharpHound binary: `D:\GoBag\09_SOFTWARE\Security_Tools\BloodHound\SharpHound.exe`
- BloodHound GUI: `D:\GoBag\09_SOFTWARE\Security_Tools\BloodHound\BloodHound.exe`
- Neo4j database required for BloodHound GUI (bundled or separate install)
- SharpHound runs as any domain-joined user — no admin required for basic collection
- ⚠️ SharpHound creates many LDAP queries — visible in AD logs and NDR tools

## Core commands

```powershell
# Set paths
$sh = "D:\GoBag\09_SOFTWARE\Security_Tools\BloodHound\SharpHound.exe"
$bh = "D:\GoBag\09_SOFTWARE\Security_Tools\BloodHound\BloodHound.exe"

# --- SHARPHOUND COLLECTION ---

# Default collection (All methods — recommended starting point)
& $sh -c All

# All collection, output to specific directory
& $sh -c All --outputdirectory C:\temp\bh_data

# Stealth collection (less LDAP noise)
& $sh -c DCOnly

# Specific collection methods
& $sh -c Group,LocalAdmin,Session,Trusts,ACL

# Collection with domain specification
& $sh -c All --domain corp.local

# Stealth — slow collection with random delay between queries
& $sh -c All --stealth --loop --loopduration 01:00:00

# Run as different user (use runas or token impersonation first)
& $sh -c All --ldapusername svcaccount --ldappassword 'P@ssw0rd'

# Loop collection (useful for capturing changing sessions)
& $sh -c Session --loop --loopduration 00:30:00 --loopinterval 00:05:00

# ZIP the output automatically
& $sh -c All --zipfilename bh_collection.zip

# --- BLOODHOUND GUI ---

# Launch BloodHound GUI
& $bh

# Neo4j must be running first:
# neo4j.bat console (from Neo4j install dir)
# Default creds: neo4j / neo4j (change on first login)

# --- USEFUL CYPHER QUERIES (paste in BloodHound query bar) ---

# Find all paths to Domain Admin
# MATCH p=shortestPath((u:User {owned:true})-[*1..]->(g:Group {name:"DOMAIN ADMINS@CORP.LOCAL"})) RETURN p

# Find Kerberoastable users with path to DA
# MATCH (u:User {hasspn:true})-[r:MemberOf|AdminTo*1..]->(g:Group {name:"DOMAIN ADMINS@CORP.LOCAL"}) RETURN u.name

# Find AS-REP roastable users
# MATCH (u:User {dontreqpreauth:true}) RETURN u.name

# Find users with DCSync rights
# MATCH p=(n)-[r:DCSync|AllExtendedRights|GenericAll]->(d:Domain) RETURN p

# Find computers with unconstrained delegation
# MATCH (c:Computer {unconstraineddelegation:true}) RETURN c.name
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\BloodHound\`

## OPSEC notes
- SharpHound `-c All` generates heavy LDAP traffic — detectable by network monitoring
- Use `-c DCOnly` or `--stealth` for quieter collection
- SharpHound is commonly signatured — rename binary or use obfuscated version
- BloodHound 4.x requires Neo4j 4.x (not 5.x — version mismatch breaks it)
- Collection ZIP files contain sensitive AD data — encrypt before exfil
- Session collection requires network connections to enumerate active sessions (noisier)
- Consider running from a low-privilege domain account to avoid alerting on privileged activity

## Keychain keys needed
- None (Neo4j default: neo4j/neo4j — change on first run)

## Related skills
- impacket-suite
- mimikatz-dump
- kerbrute-enum
- rubeus-kerberos
