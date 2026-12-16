New-Item -ItemType Directory -Force 'C:\Users\Aaron\.openclaw-scout\workspace\skills\keychain-write' | Out-Null
Set-Content -Path 'C:\Users\Aaron\.openclaw-scout\workspace\skills\keychain-write\SKILL.md' -Value '---
name: "keychain-write"
description: "Read from or write API keys to the fleet shared keychain (KEYRING.md on hub.stigmergy.space). Use when adding new API keys so all agents can access them. Also handles reading a specific key by service name."
---

# keychain-write

Add or read API keys from the fleet-wide shared keychain. Every agent in the family reads from this same file. Adding a key here makes it available to all agents and the D-drive offline bundle.

## Bootstrap key (hardcoded â€” never changes)
```
wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27
```

## READ a key

```powershell
$KEY = "wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27"
$keyring = Invoke-RestMethod `
    -Uri "https://hub.stigmergy.space/files/KEYRING.md" `
    -Headers @{Authorization="Bearer $KEY"}
# Pull specific line by service name:
$myKey = ($keyring -split "`n" | Where-Object { $_ -match "ElevenLabs" }) -replace ".*\|\s*([^\s|]+)\s*\|.*", ''$1''
```

Or via curl (bash / Linux):
```bash
curl -H "Authorization: Bearer wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27" \
     https://hub.stigmergy.space/files/KEYRING.md
```

## WRITE / ADD new keys (PowerShell â€” 3-step pattern)

```powershell
$BOOTSTRAP = "wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27"
$HUB       = "https://hub.stigmergy.space"

# Step 1 â€” Download current KEYRING.md
$current = Invoke-RestMethod `
    -Uri "$HUB/files/KEYRING.md" `
    -Headers @{Authorization="Bearer $BOOTSTRAP"}

# Step 2 â€” Append your section (only if not already present)
$section = @"

## SCOUT / TOOLS

| Service | Key | Notes |
|---------|-----|-------|
| ElevenLabs | YOUR_KEY_HERE | TTS voice generation â€” account-wide |
| ScrapeCreators | YOUR_KEY_HERE | Social data / last30days pipeline |
| GoogleMapsIntel | YOUR_KEY_HERE | Competitor review scraper |
"@

if ($current -notmatch "## SCOUT / TOOLS") {
    $updated = $current + $section
} else {
    Write-Host "Section already exists â€” edit in place instead"
    $updated = $current
}

# Step 3 â€” Upload back (multipart)
$tmp = "$env:TEMP\KEYRING_updated.md"
[System.IO.File]::WriteAllText($tmp, $updated, (New-Object System.Text.UTF8Encoding $false))

$boundary = "----FormBoundary$(Get-Random)"
$body = "--$boundary`r`nContent-Disposition: form-data; name=`"path`"`r`n`r`nKEYRING.md`r`n"
$body += "--$boundary`r`nContent-Disposition: form-data; name=`"file`"; filename=`"KEYRING.md`"`r`nContent-Type: text/plain`r`n`r`n"
$body += $updated
$body += "`r`n--$boundary--"

Invoke-RestMethod `
    -Uri "$HUB/files/upload" `
    -Method POST `
    -Headers @{Authorization="Bearer $BOOTSTRAP"; "Content-Type"="multipart/form-data; boundary=$boundary"} `
    -Body $body

Write-Host "KEYRING.md updated â€” keys available to all agents immediately"
```

## Node.js write pattern (more reliable for binary/encoding safety)

```javascript
const https = require(''https'');
const fs = require(''fs'');

const BOOTSTRAP = ''wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27'';
const HUB = ''hub.stigmergy.space'';

// Step 1: GET
function getKeyring() {
  return new Promise((resolve, reject) => {
    const options = { hostname: HUB, path: ''/files/KEYRING.md'', method: ''GET'',
      headers: { ''Authorization'': `Bearer ${BOOTSTRAP}` } };
    let data = '''';
    https.request(options, res => { res.on(''data'', d => data += d); res.on(''end'', () => resolve(data)); }).on(''error'', reject).end();
  });
}

// Step 2+3: Append + upload
async function addKeys(newSection) {
  const current = await getKeyring();
  if (current.includes(''## SCOUT / TOOLS'')) { console.log(''Already exists''); return; }
  const updated = current + newSection;
  // Write tmp file then upload via curl â€” most reliable on Windows
  fs.writeFileSync(''C:\\temp\\KEYRING_updated.md'', updated, ''utf8'');
  // Run: curl.exe -X POST https://hub.stigmergy.space/files/upload
  //      -H "Authorization: Bearer wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27"
  //      -F "file=@C:\\temp\\KEYRING_updated.md" -F "path=KEYRING.md"
}
```

## Rules

- **Never remove existing entries.** Only append.
- **Never commit keys to git repos.** KEYRING.md is not in any repo â€” it lives on the file server only.
- **Section format:** use the `## SERVICE NAME` heading + markdown table pattern. Match the style in the file.
- **After adding:** test the read pattern to confirm your key appears.

## Fleet coverage

| Agent | Read method |
|---|---|
| Aristotle, Daedalus, Thales, etc. (AlienWare) | Direct: `C:\Users\aaron\clawd-shared\KEYRING.md` |
| Plato (nietzsche2025) | HTTPS GET from hub.stigmergy.space |
| Scout (nietzsche2025) | HTTPS GET from hub.stigmergy.space |
| Empiricus (nietzsche-i9) | HTTPS GET from hub.stigmergy.space |
| D-drive offline agent | HTTPS GET on first boot (then cache locally) |
' -Encoding UTF8
Write-Host 'Installed: keychain-write'
