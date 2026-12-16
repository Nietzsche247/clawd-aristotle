---
name: "john-crack"
description: "Crack password hashes with John the Ripper including auto-detection, custom rules, and format-specific attacks."
tags: ["red-team", "password-cracking", "credential-extraction"]
---
# john-crack
Classic CPU-based password cracker with automatic hash format detection, 100+ built-in formats, custom rule engine, and good Linux/Unix hash support (shadow, md5crypt, bcrypt).

## When to use
- "Crack password file" / "crack /etc/shadow" / "john" / "auto-detect hash type"
- Cracking Linux shadow file hashes (md5crypt, SHA-512, bcrypt)
- When hash format is unknown and you need auto-detection
- Single crack mode for context-aware cracking (username-based mangling)
- When Hashcat GPU isn't available (CPU fallback)
- Cracking ZIP/RAR/PDF/SSH key passwords (john with 2john utilities)

## Prerequisites
- Binary: `D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\john\run\john.exe`
- 2john utilities: `D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\john\run\` (zip2john.exe, etc.)
- Wordlists: `D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\rockyou.txt`
- CPU-based — slower than Hashcat GPU but good for low-volume/exotic hashes
- ⚠️ Low detection risk (runs locally, offline)

## Core commands

```powershell
# Set paths
$john = "D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\john\run\john.exe"
$wl = "D:\GoBag\09_SOFTWARE\Security_Tools\Wordlists\rockyou.txt"
$john_dir = "D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\john\run"

# --- AUTO-DETECT AND CRACK ---

# Auto-detect format and crack (single + wordlist mode)
& $john C:\temp\hashes.txt

# Crack with rockyou wordlist (auto-detect format)
& $john --wordlist=$wl C:\temp\hashes.txt

# Crack Linux shadow file
& $john --wordlist=$wl C:\temp\shadow.txt

# --- SPECIFY FORMAT ---

# Common formats: md5crypt, sha512crypt, bcrypt, NT, LM, netntlm, netntlmv2, krb5tgs
& $john --format=NT --wordlist=$wl C:\temp\ntlm_hashes.txt
& $john --format=sha512crypt --wordlist=$wl C:\temp\shadow_hashes.txt
& $john --format=bcrypt --wordlist=$wl C:\temp\bcrypt_hashes.txt
& $john --format=netntlmv2 --wordlist=$wl C:\temp\responder_hashes.txt
& $john --format=krb5tgs --wordlist=$wl C:\temp\kerberoast_hashes.txt

# List all supported formats
& $john --list=formats

# --- ATTACK MODES ---

# Wordlist attack
& $john --wordlist=$wl C:\temp\hashes.txt

# Wordlist + rules (mangling rules)
& $john --wordlist=$wl --rules C:\temp\hashes.txt

# Wordlist + specific ruleset
& $john --wordlist=$wl --rules=Jumbo C:\temp\hashes.txt

# Single crack (uses login names, gecos fields for context)
& $john --single C:\temp\passwd_shadow_combined.txt

# Incremental (brute force all combos — slow)
& $john --incremental C:\temp\hashes.txt

# Incremental limited charset (digits only)
& $john --incremental=Digits C:\temp\hashes.txt

# --- 2JOHN UTILITIES (extract hash from files) ---

# ZIP file password
& "$john_dir\zip2john.exe" C:\temp\archive.zip > C:\temp\zip_hash.txt
& $john --wordlist=$wl C:\temp\zip_hash.txt

# RAR file password
& "$john_dir\rar2john.exe" C:\temp\archive.rar > C:\temp\rar_hash.txt
& $john --wordlist=$wl C:\temp\rar_hash.txt

# SSH private key (passphrase)
python "$john_dir\ssh2john.py" C:\temp\id_rsa > C:\temp\ssh_hash.txt
& $john --wordlist=$wl C:\temp\ssh_hash.txt

# PDF password
& "$john_dir\pdf2john.pl" C:\temp\document.pdf > C:\temp\pdf_hash.txt
& $john --wordlist=$wl C:\temp\pdf_hash.txt

# KeePass database
python "$john_dir\keepass2john.py" C:\temp\database.kdbx > C:\temp\keepass_hash.txt
& $john --wordlist=$wl C:\temp\keepass_hash.txt

# PKZIP / 7z
& "$john_dir\7z2john.pl" C:\temp\archive.7z > C:\temp\7z_hash.txt

# --- VIEW CRACKED PASSWORDS ---

# Show cracked passwords
& $john --show C:\temp\hashes.txt

# Show with format specified
& $john --show --format=NT C:\temp\hashes.txt

# --- RESUME SESSION ---
& $john --restore

# --- COMBINE PASSWD + SHADOW FOR UNIX ---
# unshadow passwd shadow > combined.txt
# & $john --wordlist=$wl combined.txt
```

## GoBag offline path
`D:\GoBag\09_SOFTWARE\Security_Tools\Password_Cracking\john\`
- run\ subdirectory contains all binaries and 2john utilities

## OPSEC notes
- Runs entirely offline — no network traffic
- John stores cracked passwords in `.john/john.pot` — protect this file
- Single crack mode is very effective against accounts where username = part of password
- Jumbo rules (`--rules=Jumbo`) are very thorough but slow
- Use Hashcat for NTLM/Kerberos (GPU is 100-1000x faster for those formats)
- John excels at: /etc/shadow hashes, encrypted file containers, exotic Unix formats

## Keychain keys needed
- None

## Related skills
- hashcat-crack
- mimikatz-dump
- responder-poison
- wordlist-rockyou
