---
name: "hashcat-crack"
description: "GPU-accelerated offline password cracking with Hashcat 6.2.6 against NTLM, Kerberos, bcrypt, and other hash types."
tags: ["red-team", "password-cracking", "credential-extraction"]
---
# hashcat-crack
World's fastest GPU-accelerated password cracker — supports 350+ hash types including NTLM, NetNTLMv2, Kerberoast, bcrypt, MD5, SHA-series, WPA2, and more.

## When to use
- "Crack hashes" / "crack NTLM" / "crack Kerberoast tickets" / "wordlist attack"
- After dumping NTLM hashes from Mimikatz/secretsdump
- After collecting Kerberoast (TGS) or AS-REP hashes
- Cracking NetNTLMv2 hashes captured by Responder
- Password audit against captured hash databases

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\hashcat\hashcat.exe`
- GPU drivers required (CUDA for NVIDIA, OpenCL for AMD/Intel)
- Wordlists: `D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\rockyou.txt`
- Rules: hashcat ships with rules in `rules\` subdirectory
- ⚠️ Low AV detection (runs locally, no network) but GPU usage is visible

## Core commands

```powershell
# Set paths
$hc = "D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\hashcat\hashcat.exe"
$wl = "D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\rockyou.txt"
$rules = "D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\hashcat\rules"

# --- HASH TYPES (common -m values) ---
# -m 1000  = NTLM
# -m 5600  = NetNTLMv2 (Responder captures)
# -m 13100 = Kerberoast TGS (AS-TGS-REP)
# -m 18200 = AS-REP (AS-REP Roasting)
# -m 3000  = LM hash
# -m 0     = MD5
# -m 100   = SHA1
# -m 1800  = sha512crypt (Linux /etc/shadow)
# -m 3200  = bcrypt
# -m 2500  = WPA2 PMKID
# -m 22000 = WPA2 PMKID (modern)

# --- ATTACK MODES (-a) ---
# -a 0 = Wordlist (dictionary)
# -a 1 = Combination
# -a 3 = Brute-force / mask
# -a 6 = Wordlist + mask
# -a 7 = Mask + wordlist

# --- COMMON ATTACKS ---

# Crack NTLM hashes with rockyou wordlist
& $hc -m 1000 -a 0 C:\temp\ntlm_hashes.txt $wl

# Crack NTLM with rules (best64 = excellent rule set)
& $hc -m 1000 -a 0 C:\temp\ntlm_hashes.txt $wl -r "$rules\best64.rule"

# Crack NetNTLMv2 (from Responder)
& $hc -m 5600 -a 0 C:\temp\netntlm_hashes.txt $wl

# Crack Kerberoast TGS tickets
& $hc -m 13100 -a 0 C:\temp\kerberoast.txt $wl

# Crack Kerberoast with rules
& $hc -m 13100 -a 0 C:\temp\kerberoast.txt $wl -r "$rules\best64.rule" -r "$rules\toggles1.rule"

# Crack AS-REP hashes
& $hc -m 18200 -a 0 C:\temp\asrep.txt $wl

# Brute-force 8-char passwords (masks: ?u=upper, ?l=lower, ?d=digit, ?s=special)
& $hc -m 1000 -a 3 C:\temp\ntlm.txt ?u?l?l?l?l?d?d?s

# Brute-force incrementally (1-8 chars, all lowercase+digits)
& $hc -m 1000 -a 3 C:\temp\ntlm.txt --increment --increment-min 1 --increment-max 8 ?l?l?l?l?l?l?l?l

# Combination attack (wordlist + wordlist)
& $hc -m 1000 -a 1 C:\temp\ntlm.txt $wl $wl

# Wordlist + append mask (word + 2 digits)
& $hc -m 1000 -a 6 C:\temp\ntlm.txt $wl ?d?d

# Show cracked passwords (view potfile results)
& $hc -m 1000 C:\temp\ntlm.txt --show

# Show with username:hash:password format
& $hc -m 1000 C:\temp\ntlm.txt --show --username

# Benchmark GPU performance
& $hc -b -m 1000

# Resume interrupted session
& $hc --session mysession --restore

# Save session for later resume
& $hc -m 1000 -a 0 C:\temp\ntlm.txt $wl --session mysession

# Use all GPUs
& $hc -m 1000 -a 0 C:\temp\ntlm.txt $wl -d 1,2

# Output cracked hashes to file
& $hc -m 1000 -a 0 C:\temp\ntlm.txt $wl -o C:\temp\cracked.txt
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\hashcat\`
- Wordlists: `D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\`

## OPSEC notes
- Runs entirely offline — no network traffic from hashcat itself
- GPU usage is visible in task manager — schedule during normal business hours
- The potfile (`hashcat.potfile`) stores all previously cracked hashes — protect it
- Large cracking sessions can thermal-throttle GPU — monitor temps
- Never run hashcat on the target machine (too obvious)
- Cracked passwords are in plaintext in potfile and `-o` output files — encrypt them

## Keychain keys needed
- None

## Related skills
- mimikatz-dump
- impacket-suite
- responder-poison
- john-crack
- wordlist-rockyou
