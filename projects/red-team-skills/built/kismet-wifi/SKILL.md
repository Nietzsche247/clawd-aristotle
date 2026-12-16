---
name: "kismet-wifi"
description: "Passive WiFi network discovery, client tracking, and packet capture using Kismet on compatible wireless adapters."
tags: ["red-team", "wifi", "recon", "wireless", "network"]
---
# kismet-wifi
Wireless network detector, sniffer, and IDS — passively discovers 802.11 networks, tracks associated clients, captures handshakes, and logs SSID/BSSID/client data without transmitting.

## When to use
- "Map WiFi networks" / "find hidden SSIDs" / "capture WPA handshake" / "WiFi recon"
- Passive wireless reconnaissance during physical security assessments
- Finding rogue access points and unauthorized WiFi networks
- Capturing WPA2 handshakes for offline cracking
- Client tracking and physical location estimation
- Pre-engagement wireless survey

## Prerequisites
- Path: `D:\GoBag\09_SOFTWARE\Security_Tools\WiFi_Auditing\kismet\`
- **Linux strongly recommended** — Kismet on Windows has very limited adapter support
- Wireless adapter with monitor mode support required
- chipsets: Alfa AWUS036ACH (Realtek 8812au), Alfa AWUS036ACM (MT7612U)
- ⚠️ Passive capture only (no active probes by default) — relatively low OPSEC risk
- Large log files generated — monitor disk space

## Core commands

```bash
# --- LINUX USAGE (recommended) ---

# Install (Debian/Ubuntu)
# sudo apt install kismet

# Or from GoBag path (Linux binary):
# D:\GoBag\09_SOFTWARE\Security_Tools\WiFi_Auditing\kismet\

# Set interface to monitor mode (do this before kismet)
sudo ip link set wlan0 down
sudo iw wlan0 set monitor none
sudo ip link set wlan0 up
# Or using airmon-ng:
# sudo airmon-ng start wlan0

# Launch Kismet with monitor mode interface
sudo kismet -c wlan0

# Or with specific data source
sudo kismet --source=wlan0

# Web UI (default port 2501 after launch)
# Browse to: http://localhost:2501
# Default login: set on first run

# --- KISMET CONFIG ---
# Config file: /etc/kismet/kismet.conf or ~/.kismet/kismet_site.conf

# Specify output directory for logs
# logprefix=/tmp/kismet_logs/

# Capture on multiple interfaces
sudo kismet --source=wlan0 --source=wlan1

# Headless (no UI, log only)
sudo kismet --source=wlan0 --no-ncurses

# --- KISMET CLI TOOLS ---

# kismetdb_to_pcap — convert kismet log to pcap
kismetdb_to_pcap --in kismet-TIMESTAMP.kismet --out capture.pcap

# kismetdb_statistics — summary of captured data
kismetdb_statistics --in kismet-TIMESTAMP.kismet

# --- CAPTURE WPA2 HANDSHAKES ---
# Kismet passively captures handshakes when clients connect/reconnect
# To force handshake: combine with deauth (aireplay-ng or bettercap)

# Export captured handshakes (pmkid/hccapx format for hashcat)
# Filter from kismet log:
# kismetdb_to_pcap --in kismet.kismet --out handshakes.pcap

# Convert for hashcat:
# hashcat -m 22000 handshakes.hc22000 rockyou.txt
# (use hcxtools: hcxpcapngtool handshakes.pcap -o handshakes.hc22000)

# --- REST API (scripted access) ---
# GET http://localhost:2501/devices/all_devices.json
# GET http://localhost:2501/phy/phy80211/ssids/ssids.json

# --- WINDOWS KISMET (LIMITED) ---
# Only Kismet for Windows via WSL2 with USB passthrough (usbipd-win)
# Or use the remote capture daemon: kismet_cap_linux_wifi (cross-compile)
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\WiFi_Auditing\kismet\`

## OPSEC notes
- Passive mode only — Kismet does not transmit; very low probability of detection
- Monitor mode adapter may show up in radio environment surveys
- Kismet logs contain SSID, BSSID, client MACs, GPS if enabled — protect the data
- Channel hopping covers all bands but reduces capture time per channel
- Fix on a single channel for targeted capture: `--source=wlan0:channel=6`
- Combine with WPA handshake cracking (hashcat-crack) for WPA2 assessment

## Keychain keys needed
- None

## Related skills
- bettercap-mitm
- wireshark-capture
- hashcat-crack
- rtl-sdr-capture
