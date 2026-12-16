---
name: "rtl-sdr-capture"
description: "Capture and decode RF signals with rtl-sdr, rtl_433, and dump1090 for wireless protocol reconnaissance."
tags: ["red-team", "rf", "wireless", "recon", "hardware"]
---
# rtl-sdr-capture
Software-defined radio toolkit using cheap RTL2832U-based USB dongles — capture raw RF, decode 433MHz IoT/sensor signals with rtl_433, and track ADS-B aircraft with dump1090.

## When to use
- "Capture RF signals" / "listen to 433MHz" / "decode wireless sensors" / "SDR recon"
- RF reconnaissance during physical security assessments
- Capturing 433MHz garage door, sensor, or keyfob signals for replay attacks
- Identifying wireless systems in target environment
- ADS-B aircraft tracking (OSINT/physical security contexts)
- Passive RF monitoring without transmitting

## Prerequisites
- Hardware: RTL2832U USB dongle (RTL-SDR Blog v3 or Nooelec NESDR recommended)
- rtl-sdr drivers: `D:\GoBag\09_SOFTWARE\Security_Tools\RF_SDR\rtl-sdr\`
- rtl_433: `D:\GoBag\09_SOFTWARE\Security_Tools\RF_SDR\rtl_433\rtl_433.exe`
- dump1090: `D:\GoBag\09_SOFTWARE\Security_Tools\RF_SDR\dump1090\dump1090.exe`
- Windows: install Zadig driver (replace generic driver with WinUSB/libusb)
- ⚠️ TRANSMITTING requires amateur radio license — receiving is legal in most jurisdictions

## Core commands

```powershell
# Set paths
$rtl433 = "D:\GoBag\09_SOFTWARE\Security_Tools\RF_SDR\rtl_433\rtl_433.exe"
$dump1090 = "D:\GoBag\09_SOFTWARE\Security_Tools\RF_SDR\dump1090\dump1090.exe"
$rtl_dir = "D:\GoBag\09_SOFTWARE\Security_Tools\RF_SDR\rtl-sdr"

# --- DRIVER SETUP (Windows first time) ---
# 1. Plug in RTL-SDR dongle
# 2. Run Zadig.exe (from rtl-sdr directory)
# 3. Select "Bulk-In, Interface (Interface 0)"
# 4. Install WinUSB or libusb-win32 driver
# 5. Test: rtl_test -t

# --- RTL_433 — DECODE 433MHz SIGNALS ---

# Auto-decode all known 433MHz protocols (most common use)
& $rtl433

# Decode with verbose output
& $rtl433 -v

# Capture to file for later analysis
& $rtl433 -F kv -o C:\temp\rf_capture.txt

# Output as JSON (machine-readable)
& $rtl433 -F json -o C:\temp\rf_capture.json

# Specify frequency (default: 433.92MHz — change for other ISM bands)
& $rtl433 -f 433920000    # 433.92 MHz
& $rtl433 -f 868000000    # 868 MHz (European IoT)
& $rtl433 -f 915000000    # 915 MHz (US ISM)

# Set gain (0-50, auto = -1)
& $rtl433 -g 40

# Capture raw IQ samples for offline analysis
& $rtl433 -S all -o C:\temp\raw_samples.cu8

# Analyze a captured file (no dongle needed)
& $rtl433 -r C:\temp\raw_samples.cu8

# List all supported decoders
& $rtl433 -R help

# Enable specific decoder only
& $rtl433 -R 60   # Protocol 60 example

# --- DUMP1090 — ADS-B AIRCRAFT TRACKING ---

# Capture and display ADS-B (aircraft transponders)
& $dump1090 --interactive

# Capture with net output (feeds map at http://localhost:8080)
& $dump1090 --net --interactive

# Dump raw messages only
& $dump1090 --raw

# Write to file
& $dump1090 --raw > C:\temp\adsb_raw.txt

# --- RAW RTL-SDR TOOLS ---

# Test dongle (verify working)
& "$rtl_dir\rtl_test.exe" -t

# Tune to FM radio and pipe to audio player
& "$rtl_dir\rtl_fm.exe" -f 94900000 -M fm -s 200000 -r 48000 - | ffplay -nodisp -f s16le -ar 48000 -

# Capture raw IQ samples at specific frequency
& "$rtl_dir\rtl_sdr.exe" -f 433920000 -s 2048000 -n 20480000 C:\temp\iq_capture.bin

# --- GQRX / SDR++ (GUI analysis) ---
# For visual spectrum analysis, install SDR++ (separate tool)
# SDR++ can open .bin files from rtl_sdr capture

# --- REPLAY ATTACK (if you captured keyfob/garage signal) ---
# Requires a TX-capable SDR (HackRF, YARD Stick One — not RTL-SDR which is RX only)
# HackRF replay: hackrf_transfer -t captured_signal.bin -f 433920000 -s 2000000
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\RF_SDR\`
- rtl-sdr\ — core drivers and tools
- rtl_433\ — protocol decoder
- dump1090\ — ADS-B decoder

## OPSEC notes
- Receiving RF is passive — undetectable by target
- Transmitting (replay attacks) requires TX-capable hardware (not RTL-SDR) and is detectable
- 433MHz rolling code systems (KeeLoq) cannot be trivially replayed — need specialized capture
- ADS-B capture is legal and publicly available data — no legal concern
- Jamming/transmitting without license is illegal in most countries
- Store IQ captures securely — may contain sensitive RF traffic

## Keychain keys needed
- None

## Related skills
- kismet-wifi
- wireshark-capture
