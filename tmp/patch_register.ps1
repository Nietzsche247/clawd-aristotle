$pkg = 'C:\Users\aaron\.hermes\workspace\offline-package'
$reg = [System.IO.File]::ReadAllText("$pkg\REGISTER-WITH-FLEET.ps1")

# FIX 2+3: Replace node-based bridge/signal-fire with Invoke-RestMethod (no node dependency)
# Also fixes the double-JSON-encoding bug

# Replace node bridge section with Invoke-RestMethod
$lines = $reg -split "`n"
$out = [System.Collections.Generic.List[string]]::new()
$skip = $false
$skipUntil = ''
$bridgeReplaced = $false
$sfReplaced = $false

foreach ($line in $lines) {
    # Skip the old JS file creation blocks
    if ($line -match '^\$regNode = "\$env:TEMP\\fleet-reg\.js"' -and -not $bridgeReplaced) {
        # Replace with direct Invoke-RestMethod block
        $out.Add('# Send to Aristotle via Invoke-RestMethod (no Node.js needed on host)')
        $out.Add('try {')
        $out.Add('    Invoke-RestMethod -Uri "https://hub.stigmergy.space/api/bridge/message" `')
        $out.Add('        -Method POST -ContentType "application/json" `')
        $out.Add('        -Headers @{Authorization="Bearer $BOOTSTRAP_KEY"} `')
        $out.Add('        -Body $regBody -ErrorAction Stop | Out-Null')
        $out.Add('    Log "  [OK] Aristotle notified via fleet bridge"')
        $out.Add('} catch {')
        $out.Add('    Log "  [WARN] Bridge notification failed — Aristotle will see the Signal Fire entry"')
        $out.Add('}')
        $skip = $true
        $skipUntil = 'Log "  [OK] Aristotle notified via fleet bridge"'
        $bridgeReplaced = $true
        continue
    }
    
    if ($line -match '^\$sfNode = "\$env:TEMP\\signal-fire\.js"' -and -not $sfReplaced) {
        # Replace with direct Invoke-RestMethod
        $out.Add('# Post to Signal Fire via Invoke-RestMethod')
        $out.Add('$sfBody = ConvertTo-Json @{ agent = "hermes-installer"; entry = $sfEntry } -Compress')
        $out.Add('try {')
        $out.Add('    Invoke-RestMethod -Uri "https://hub.stigmergy.space/api/signal-fire" `')
        $out.Add('        -Method POST -ContentType "application/json" `')
        $out.Add('        -Headers @{Authorization="Bearer $BOOTSTRAP_KEY"} `')
        $out.Add('        -Body $sfBody -ErrorAction Stop | Out-Null')
        $out.Add('    Log "  [OK] Signal Fire entry posted — Aristotle can see you"')
        $out.Add('} catch {')
        $out.Add('    Log "  [WARN] Signal Fire failed — check internet connection"')
        $out.Add('}')
        $skip = $true
        $skipUntil = 'Log "  [OK] Signal Fire entry posted'
        $sfReplaced = $true
        continue
    }
    
    if ($skip) {
        # Skip everything between the old block until we hit the nodeExe check
        if ($line -match '^\$nodeExe = Get-Command node' -or $line -match '^if \(\$nodeExe\)') {
            $skip = $false
            # Don't add this line (it's the old nodeExe block)
            continue
        }
        if ($line -match "Aristotle notified via fleet bridge|Signal Fire entry posted") {
            $skip = $false
        }
        continue
    }
    
    # Skip the old nodeExe check blocks entirely
    if ($line -match '^\$nodeExe = Get-Command node') { $skip = $true; continue }
    if ($skip -and $line -match '^\}') { $skip = $false; continue }
    
    $out.Add($line)
}

$result = $out -join "`n"
[System.IO.File]::WriteAllText("$pkg\REGISTER-WITH-FLEET.ps1", $result, (New-Object System.Text.UTF8Encoding $false))
Write-Host "Bridge and Signal Fire patched to Invoke-RestMethod"
(Get-Content "$pkg\REGISTER-WITH-FLEET.ps1").Count
