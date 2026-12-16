# Project: Red Team Skills Library
**Created:** 2026-07-24
**Owner:** Aristotle
**Status:** Queued — build next session
**Priority:** High

## Mission
Build 20+ proper SKILL.md wrappers around the tools already present in:
- `D:\GoBag\09_SOFTWARE\Security_Tools\`
- `C:\Users\aaron\.hermes\workspace\offline-package\`
- `D:\GoBag\05_SECURITY\`

Deploy to every agent on the team:
- Aristotle + sub-agents (Daedalus, Thales, Steel Man, Researcher) — local AlienWare
- Plato — NIETZSCHE2025
- Empiricus — nietzsche-i9
- Elizabeth — via bridge skill awareness
- Hermes Neo Fleet (Neo, Argos, Morpheus, Oracle) — .hermes profiles

## Tool inventory (skills to build)

### Network / Recon
| Skill name | Tool | Location | Priority |
|---|---|---|---|
| `nmap-scan` | Nmap 7.95 | Security_Tools/ | P1 |
| `bettercap-mitm` | Bettercap | Security_Tools/Network_Exploits/ | P1 |
| `wireshark-capture` | Wireshark 4.4.3 | Security_Tools/ | P2 |
| `netcat-shell` | nc64.exe | Security_Tools/ | P1 |
| `kismet-wifi` | Kismet | Security_Tools/WiFi_Auditing/ | P2 |

### OSINT
| Skill name | Tool | Location | Priority |
|---|---|---|---|
| `theHarvester-recon` | theHarvester | Security_Tools/OSINT/ | P1 |
| `spiderfoot-spider` | SpiderFoot | Security_Tools/OSINT/ | P1 |
| `maltego-graph` | Maltego 4.11.1 | Security_Tools/ | P2 |

### Credential / Post-Exploit
| Skill name | Tool | Location | Priority |
|---|---|---|---|
| `mimikatz-dump` | Mimikatz | Security_Tools/Credential_Extraction/ | P1 |
| `lazagne-extract` | LaZagne | Security_Tools/Credential_Extraction/ | P1 |
| `bloodhound-ad` | BloodHound / SharpHound | Security_Tools/BloodHound/ | P1 |
| `impacket-suite` | impacket | Security_Tools/impacket/ | P1 |
| `responder-poison` | Responder | Security_Tools/Responder/ | P1 |
| `rubeus-kerberos` | Rubeus | Security_Tools/ | P2 |
| `kerbrute-enum` | kerbrute | Security_Tools/ | P2 |

### C2 / Exploitation
| Skill name | Tool | Location | Priority |
|---|---|---|---|
| `sliver-c2` | Sliver | Security_Tools/sliver/ | P1 |
| `evil-winrm` | Evil-WinRM | Security_Tools/ | P1 |
| `metasploit-api` | pymetasploit3 | .hermes/python-wheels/ | P1 |
| `peass-privesc` | PEASS-ng (winPEAS/linPEAS) | .hermes/offline-package/ | P1 |

### Password
| Skill name | Tool | Location | Priority |
|---|---|---|---|
| `hashcat-crack` | Hashcat 6.2.6 | Security_Tools/Password_Cracking/ | P1 |
| `john-crack` | John the Ripper | Security_Tools/Password_Cracking/ | P2 |
| `hydra-bruteforce` | Hydra | Security_Tools/ | P2 |
| `wordlist-rockyou` | rockyou.txt (133MB) + SecLists | Security_Tools/Wordlists/ | P1 |

### Hardware / RF
| Skill name | Tool | Location | Priority |
|---|---|---|---|
| `flipper-zero-control` | Flipper Zero + pyFlipper | .hermes/workspace/skills/ (PARTIAL) | P1 (finish) |
| `rtl-sdr-capture` | rtl-sdr, rtl_433, dump1090 | Security_Tools/RF_SDR/ | P2 |
| `proxmark3-rfid` | Proxmark3 | Security_Tools/ | P3 |
| `esp32-marauder` | ESP32Marauder | Security_Tools/ | P3 |

### LLM Red-Teaming (already exists)
| Skill name | Status |
|---|---|
| `godmode` | ✅ Deployed to all Hermes profiles |

### Forensics / Defense
| Skill name | Tool | Location | Priority |
|---|---|---|---|
| `autopsy-forensics` | Autopsy 4.22.1 | Security_Tools/Forensics/ | P2 |
| `volatility-memory` | Volatility3 | Security_Tools/volatility3/ | P2 |
| `yara-scan` | YARA | Security_Tools/yara/ | P2 |
| `cyberchef-transform` | CyberChef | Security_Tools/ | P2 |
| `sysinternals-suite` | Sysinternals | Security_Tools/ | P2 |

### Reference / Playbooks
| Skill name | Content | Priority |
|---|---|---|
| `atomic-red-team` | atomic-red-team repo (TTPs) | P1 |
| `lolbas-living-off-land` | LOLBAS repo | P1 |
| `gtfobins-unix` | GTFOBins | P1 |
| `hacktricks-wiki` | HackTricks | P1 |
| `payloads-all-things` | PayloadsAllTheThings | P1 |
| `wadcoms-windows` | WADComs | P2 |

## Skill structure (each SKILL.md must include)
1. Name, description, tags with `red-team` and specific category
2. Prerequisites (what binary/path is needed)
3. When to use / trigger phrases
4. Core commands with examples
5. GoBag path override (for offline use: D:\ tool paths)
6. OPSEC notes where relevant
7. Related skills

## Deployment plan

### Phase 1: Core P1 skills (build first)
nmap-scan, theHarvester-recon, spiderfoot-spider, mimikatz-dump, lazagne-extract,
bloodhound-ad, impacket-suite, sliver-c2, metasploit-api, peass-privesc,
hashcat-crack, evil-winrm, responder-poison, netcat-shell, atomic-red-team,
lolbas-living-off-land, gtfobins-unix, hacktricks-wiki, payloads-all-things

### Phase 2: P2 skills + finish flipper-zero
bettercap-mitm, wireshark-capture, kismet-wifi, maltego-graph, rubeus-kerberos,
kerbrute-enum, john-crack, hydra-bruteforce, wordlist-rockyou, rtl-sdr-capture,
autopsy-forensics, volatility-memory, yara-scan, cyberchef-transform, wadcoms-windows

### Phase 3: Hardware deep (P3)
proxmark3-rfid, esp32-marauder

## Deployment targets (10 agents)
1. `C:\Users\aaron\.clawdbot-aristotle\skills\red-team\` — Aristotle (AlienWare)
2. `C:\Users\aaron\.clawdbot-daedalus\skills\red-team\` — Daedalus (AlienWare)
3. `C:\Users\aaron\.clawdbot-thales\skills\red-team\` — Thales (AlienWare)
4. `C:\Users\aaron\.clawdbot-steelman\skills\red-team\` — Steel Man (AlienWare)
5. `C:\Users\aaron\.clawdbot-researcher\skills\red-team\` — Researcher (AlienWare)
6. SSH → `Aaron@10.0.0.50` → `C:\Users\Aaron\.clawdbot\skills\red-team\` — Plato (NIETZSCHE2025)
7. SSH → `Aaron@10.0.0.50` → `C:\Users\Aaron\.openclaw-scout\workspace\skills\red-team\` — Scout (NIETZSCHE2025)
8. SSH → `aaron@100.65.240.87` → skills dir — Empiricus (nietzsche-i9)
9. Elizabeth bridge: update `C:\Hermes\workspace\SKILLS.md` with red-team inventory
10. `C:\Users\aaron\.hermes\profiles\[neo,argos,morpheus,oracle]\skills\red-teaming\` — Hermes Neo Fleet (AlienWare)

### Scout notes
- Machine: NIETZSCHE2025 (same as Plato)
- Platform: OpenClaw
- Skill dir: `C:\Users\Aaron\.openclaw-scout\workspace\skills\`
- SSH key: `C:\Users\aaron\.ssh\plato_recovery_key` → `Aaron@10.0.0.50`
- Scout already has: `ponytail`, `northstar-env`, `omni-social-intel`, `research-30d`, `telegram-file-attach`, `tool-rollout`
- Source of ponytail skill (confirmed working, propagated to all local agents 2026-07-23)

## Notes
- GoBag path must be D:\ (or configurable via env var `GOBAG_DRIVE`) since drive letters vary
- All tools are already present on D: — no downloads needed for deployment
- Some tools (Mimikatz, etc.) will trigger AV — note in OPSEC section of each skill
- Skills should work standalone (agent reads SKILL.md, calls tool directly) not require Docker
- Hermes-style skills (for the Neo fleet) use slightly different format — adapt as needed
