---
name: "wireshark-capture"
description: "Capture and analyze network traffic with Wireshark 4.4.3 or tshark CLI for credential extraction and protocol analysis."
tags: ["red-team", "network", "packet-capture", "recon"]
---
# wireshark-capture
Network protocol analyzer for capturing, filtering, and dissecting traffic — extract credentials from cleartext protocols, analyze encrypted traffic metadata, and reconstruct sessions.

## When to use
- "Capture traffic" / "analyze packets" / "find credentials in traffic" / "decode protocol"
- Capturing network traffic on a compromised internal host
- Analyzing traffic from MITM (combined with bettercap-mitm)
- Extracting credentials from cleartext protocols (HTTP, FTP, SMTP, Telnet)
- Analyzing custom or unknown protocols
- Post-capture analysis of pcap files from other tools

## Prerequisites
- Wireshark GUI: `D:\GoBag\09_SOFTWARE\Security_Tools\Wireshark\Wireshark.exe`
- tshark CLI: `D:\GoBag\09_SOFTWARE\Security_Tools\Wireshark\tshark.exe`
- Npcap required for live capture (bundled with Wireshark installer)
- Admin/elevated required for live packet capture
- ⚠️ Capturing traffic creates large files quickly — monitor disk space

## Core commands

```powershell
# Set paths
$ws = "D:\GoBag\09_SOFTWARE\Security_Tools\Wireshark\Wireshark.exe"
$ts = "D:\GoBag\09_SOFTWARE\Security_Tools\Wireshark\tshark.exe"

# --- WIRESHARK GUI ---

# Launch GUI (interactive)
& $ws

# Open existing pcap
& $ws C:\temp\capture.pcap

# --- TSHARK CLI (headless/scriptable) ---

# List available interfaces
& $ts -D

# Capture on interface (by number or name)
& $ts -i 1 -w C:\temp\capture.pcap

# Capture with filter (BPF syntax)
& $ts -i 1 -f "tcp port 80 or tcp port 443" -w C:\temp\web_traffic.pcap

# Capture 1000 packets then stop
& $ts -i 1 -c 1000 -w C:\temp\capture.pcap

# Capture for 60 seconds
& $ts -i 1 -a duration:60 -w C:\temp\capture.pcap

# Rotate capture file every 100MB
& $ts -i 1 -b filesize:102400 -w C:\temp\rolling_capture.pcap

# --- READING / FILTERING PCAP ---

# Read pcap and print summary
& $ts -r C:\temp\capture.pcap

# Read with display filter (Wireshark syntax)
& $ts -r C:\temp\capture.pcap -Y "http"
& $ts -r C:\temp\capture.pcap -Y "ftp"
& $ts -r C:\temp\capture.pcap -Y "smtp"
& $ts -r C:\temp\capture.pcap -Y "telnet"

# Extract HTTP requests (URIs + User-Agents)
& $ts -r C:\temp\capture.pcap -Y "http.request" -T fields -e http.host -e http.request.uri -e http.user_agent

# Extract HTTP Basic Auth credentials
& $ts -r C:\temp\capture.pcap -Y "http.authorization" -T fields -e http.host -e http.authorization

# Extract FTP credentials
& $ts -r C:\temp\capture.pcap -Y "ftp" -T fields -e ftp.request.command -e ftp.request.arg

# Extract SMTP credentials
& $ts -r C:\temp\capture.pcap -Y "smtp.auth.username or smtp.auth.password" -T fields -e smtp.auth.username -e smtp.auth.password

# Extract DNS queries
& $ts -r C:\temp\capture.pcap -Y "dns.qry.name" -T fields -e dns.qry.name | Sort-Object -Unique

# Show all unique IPs communicating
& $ts -r C:\temp\capture.pcap -T fields -e ip.src -e ip.dst | Sort-Object -Unique

# Follow TCP stream (reassemble conversation)
& $ts -r C:\temp\capture.pcap -z follow,tcp,ascii,0

# Extract files from HTTP traffic
& $ts -r C:\temp\capture.pcap --export-objects http,C:\temp\http_objects\

# Convert pcap to readable format
& $ts -r C:\temp\capture.pcap -T json > C:\temp\capture.json

# --- USEFUL DISPLAY FILTERS ---
# http.request.method == "POST"     — POST requests (often contain creds/data)
# http.authbasic                    — HTTP Basic Auth
# ftp.request.command == "PASS"     — FTP passwords
# telnet                            — Telnet sessions (plaintext)
# dns                               — DNS queries
# smb                               — SMB traffic
# kerberos                          — Kerberos auth
# tcp.flags.syn==1 && tcp.flags.ack==0   — SYN scan detection
# ip.addr == 192.168.1.100          — traffic to/from specific IP
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\Wireshark\`

## OPSEC notes
- Live capture creates high-volume files quickly — set size/time limits
- Capturing on production networks requires authorization — can capture sensitive data
- tshark is less detectable than GUI Wireshark (no GUI process)
- pcap files contain raw traffic including credentials — encrypt immediately
- Delete capture files after extraction and analysis
- Promiscuous mode on managed switches may only see broadcast/unicast to your MAC — combine with ARP spoof for more traffic

## Keychain keys needed
- None

## Related skills
- bettercap-mitm
- responder-poison
- nmap-scan
