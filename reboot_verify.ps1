# reboot_verify.ps1 - Post-Reboot Verification for NorthStar OS v1.1 Gate 4 Pilot
# Run: powershell -ExecutionPolicy Bypass -File C:\North_Star_Contracts\reboot_verify.ps1
# Produces: C:\North_Star_Contracts\reboot_verify_result.json

$ErrorActionPreference = "Continue"
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
$results = @{}
$allPass = $true

function Test-Check {
    param([string]$Name, [scriptblock]$Block)
    try {
        $r = & $Block
        $script:results[$Name] = $r
        if ($r.status -ne "PASS") { $script:allPass = $false }
        $icon = if ($r.status -eq "PASS") { "PASS" } else { "FAIL" }
        Write-Host "[$icon] $Name - $($r.detail)"
    }
    catch {
        $script:results[$Name] = @{ status = "FAIL"; detail = $_.Exception.Message }
        $script:allPass = $false
        Write-Host "[FAIL] $Name - $($_.Exception.Message)"
    }
}

Write-Host ""
Write-Host "=========================================="
Write-Host "  NorthStar OS v1.1 - Reboot Verification"
Write-Host "  $timestamp"
Write-Host "=========================================="
Write-Host ""

# --- 1. Ollama process ---
Test-Check "ollama_process" {
    $proc = Get-Process -Name "ollama" -ErrorAction SilentlyContinue
    if ($proc -and $proc.Path -eq "C:\Ollama\bin\ollama.exe") {
        @{ status = "PASS"; detail = "PID $($proc.Id), path $($proc.Path)"; pid = $proc.Id }
    } elseif ($proc) {
        @{ status = "FAIL"; detail = "Running from wrong path: $($proc.Path)"; pid = $proc.Id }
    } else {
        @{ status = "FAIL"; detail = "ollama.exe not running" }
    }
}

# --- 1b. Ollama endpoint ---
Test-Check "ollama_endpoint" {
    $r = curl.exe -s -m 5 http://127.0.0.1:11434/api/version 2>&1
    $j = $r | ConvertFrom-Json -ErrorAction Stop
    if ($j.version) {
        @{ status = "PASS"; detail = "v$($j.version) on 127.0.0.1:11434"; version = $j.version }
    } else {
        @{ status = "FAIL"; detail = "No version in response" }
    }
}

# --- 2. Ledger (staging, port 3003) ---
Test-Check "ledger_system_status" {
    $r = curl.exe -s -m 5 http://localhost:3003/api/system-status 2>&1
    $j = $r | ConvertFrom-Json -ErrorAction Stop
    $healthy = ($j.ledger_health -eq "healthy") -and ($j.schema_version -eq "1.1")
    $det = "mode=$($j.mode) schema=$($j.schema_version) ledger=$($j.ledger_health) drift=$($j.drift_state)"
    @{
        status = if ($healthy) { "PASS" } else { "FAIL" }
        detail = $det
        mode = $j.mode
        drift_state = $j.drift_state
        goal_pointer = $j.current_goal_pointer
    }
}

# --- 3. Hub proxy (port 3001) ---
Test-Check "hub_system_status" {
    $r = curl.exe -s -m 5 http://localhost:3001/api/system-status 2>&1
    $j = $r | ConvertFrom-Json -ErrorAction Stop
    $healthy = ($j.ledger_health -eq "healthy") -and ($j.schema_version -eq "1.1")
    $det = "mode=$($j.mode) schema=$($j.schema_version) embeddings=$($j.embeddings_enabled) cb=$($j.circuit_breaker)"
    @{
        status = if ($healthy) { "PASS" } else { "FAIL" }
        detail = $det
        embeddings_enabled = $j.embeddings_enabled
        circuit_breaker = $j.circuit_breaker
    }
}

# --- 4. Recovery bootstrap ---
Test-Check "recovery_bootstrap" {
    $r = curl.exe -s -m 10 http://localhost:3003/recovery/bootstrap?agent=aristotle 2>&1
    $j = $r | ConvertFrom-Json -ErrorAction Stop
    $ok = ($j.integrity -eq "OK") -and ($j.recovery_hash.Length -gt 0)
    @{
        status = if ($ok) { "PASS" } else { "FAIL" }
        detail = "integrity=$($j.integrity) hash=$($j.recovery_hash.Substring(0,16))... violations=$($j.invariant_violations.Count)"
        integrity = $j.integrity
        recovery_hash = $j.recovery_hash
        violation_count = $j.invariant_violations.Count
    }
}

# --- 5. Gate D - related-context ---
Test-Check "gate_d_related_context" {
    $r = curl.exe -s -m 10 "http://localhost:3003/api/related-context?q=gate+D" 2>&1
    $j = $r | ConvertFrom-Json -ErrorAction Stop
    $ok = ($j.result_count -gt 0) -and ($j.embeddings_enabled -eq $true)
    @{
        status = if ($ok) { "PASS" } else { "FAIL" }
        detail = "results=$($j.result_count) embeddings=$($j.embeddings_enabled) ranking=$($j.ranking_method)"
        result_count = $j.result_count
        ranking_method = $j.ranking_method
        embeddings_enabled = $j.embeddings_enabled
    }
}

# --- 6. PM2 connectivity ---
Test-Check "pm2_connectivity" {
    $r = pm2 list 2>&1 | Out-String
    if ($r -match "EPERM" -or $r -match "Error") {
        @{ status = "FAIL"; detail = "PM2 pipe still locked: EPERM" }
    } elseif ($r -match "online") {
        @{ status = "PASS"; detail = "PM2 responsive, services visible" }
    } else {
        @{ status = "FAIL"; detail = "PM2 returned unexpected output" }
    }
}

# --- 7. PM2 Startup / Resurrect-on-boot ---
Test-Check "pm2_startup_configured" {
    $tasks = Get-ScheduledTask | Where-Object {
        ($_.TaskName -match "pm2|resurrect") -or ($_.TaskPath -match "pm2|resurrect")
    }
    $found = @()
    foreach ($t in $tasks) {
        $info = Get-ScheduledTaskInfo -TaskName $t.TaskName -ErrorAction SilentlyContinue
        $actions = $t.Actions | ForEach-Object { @{ Execute = $_.Execute; Arguments = $_.Arguments } }
        $found += @{
            TaskName = $t.TaskName
            State = $t.State.ToString()
            LastRunTime = if ($info) { $info.LastRunTime.ToString() } else { "unknown" }
            Actions = $actions
        }
    }
    # PASS: at least one enabled task whose action includes pm2 + resurrect
    $good = @()
    foreach ($f in $found) {
        $actionStr = ($f.Actions | ForEach-Object { "$($_.Execute) $($_.Arguments)" }) -join " "
        if (($f.State -match "Ready|Running") -and ($actionStr -match "pm2") -and ($actionStr -match "resurrect")) {
            $good += $f
        }
    }
    if ($good.Count -ge 1) {
        $name = $good[0].TaskName
        @{
            status = "PASS"
            detail = "Task '$name' configured to run pm2 resurrect on boot/logon"
            task_name = $name
            found_tasks = $found
        }
    } else {
        @{
            status = "FAIL"
            detail = "No scheduled task found that runs 'pm2 resurrect'. PM2 will not survive reboot."
            found_tasks = $found
        }
    }
}

# --- Summary ---
Write-Host ""
Write-Host "=========================================="
$verdict = if ($allPass) { "PASS" } else { "FAIL" }
Write-Host "  FINAL VERDICT: $verdict"
Write-Host "=========================================="
Write-Host ""

# --- Write JSON result ---
$output = @{
    verdict = $verdict
    timestamp_utc = $timestamp
    pilot_event = "01KJY2V5GKEZNZ84E27YNPKAY0"
    snapshot_event = "01KJZ6PMXQT4734XHTSPX3JPSD"
    known_good_snapshot = @{
        ledger_commit = "f3f89e9"
        comms_hub_commit = "48b0d61"
        goal_id = "01KJY0HEVYX2Q065BZQ7PYR2C7"
        gate_anchors = @{
            gate_d = "01KJX8DFVJS7PJ4JJ2P0GX3C17"
            gate_1 = "01KJXW22DXKA8J0JA3BZ9QP665"
            gate_2 = "01KJXZJN6YPN6FJEH15EC149D7"
            gate_3 = "01KJY0MAQWXKE3P3TQ8KD0C1VH"
        }
    }
    checks = $results
} | ConvertTo-Json -Depth 5

$output | Out-File -FilePath "C:\North_Star_Contracts\reboot_verify_result.json" -Encoding utf8
Write-Host "Result written to C:\North_Star_Contracts\reboot_verify_result.json"
