<#
.SYNOPSIS
  Session Health Watchdog for Aristotle's Clawdbot Gateway
  
.DESCRIPTION
  Monitors gateway behavior for the "corrupted session transcript" failure mode:
  - Repeated 400 errors from the API (orphaned tool call IDs)
  - Gateway alive (HTTP 200 on /health) but unable to process any messages
  
  When detected: backs up the corrupt session, clears it, and restarts the gateway.
  
  This is Layer 1 of Aristotle's self-healing stack.
  
.NOTES
  Created: 2026-12-09
  Root cause: tool call ID orphaned in session transcript → API returns 400 on every turn
  → gateway supervisor restarts process but reloads same corrupt session → infinite loop
#>

param(
    [int]$CheckIntervalSeconds = 60,
    [int]$MaxConsecutiveFailures = 3,
    [string]$GatewayPort = "18792",
    [string]$LogFile = "C:\tmp\clawdbot-aristotle\session-watchdog.log",
    [switch]$DryRun
)

$ErrorActionPreference = "Continue"
$stateFile = "C:\tmp\clawdbot-aristotle\watchdog-state.json"
$backupDir = "C:\Users\aaron\.clawdbot-aristotle\session-backup-watchdog"

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] [$Level] $Message"
    Write-Output $line
    $dir = Split-Path $LogFile -Parent
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    Add-Content -Path $LogFile -Value $line -ErrorAction SilentlyContinue
}

function Test-GatewayAlive {
    try {
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:$GatewayPort/health" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

function Get-RecentGatewayErrors {
    # Check the gateway's most recent log output for 400 errors
    # Look for patterns like "400 No tool call found" or repeated API errors
    $logPaths = @(
        "C:\tmp\clawdbot-aristotle\task-gateway.log",
        "C:\Users\aaron\.clawdbot-aristotle\gateway.log"
    )
    
    $recentErrors = @()
    foreach ($lp in $logPaths) {
        if (Test-Path $lp) {
            try {
                $lines = Get-Content $lp -Tail 50 -ErrorAction SilentlyContinue
                $errorLines = $lines | Where-Object { 
                    $_ -match "400" -and ($_ -match "tool.call" -or $_ -match "No tool call found" -or $_ -match "tool_use_block")
                }
                $recentErrors += $errorLines
            } catch {}
        }
    }
    return $recentErrors
}

function Test-SessionCorrupted {
    # Method 1: Try sending a simple health probe message via the gateway API
    # If the gateway is up but can't process messages, the session is likely corrupt
    try {
        $testPayload = @{
            message = "WATCHDOG_HEALTH_PROBE"
        } | ConvertTo-Json
        
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:$GatewayPort/api/sessions" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
        $sessions = $response.Content | ConvertFrom-Json
        
        # Check if the main session has been getting 400s
        # This is a heuristic — look for error patterns in recent activity
        return $false  # Conservative: don't flag unless we see clear evidence
    } catch {
        return $false
    }
}

function Backup-And-ClearSession {
    param([string]$Reason)
    
    $timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
    $backupPath = "$backupDir\$timestamp"
    
    Write-Log "RECOVERY: Backing up session data to $backupPath" "WARN"
    
    if (-not (Test-Path $backupDir)) {
        New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    }
    New-Item -ItemType Directory -Path $backupPath -Force | Out-Null
    
    # Find and backup session files
    $sessionDirs = @(
        "C:\Users\aaron\.clawdbot-aristotle\sessions",
        "C:\Users\aaron\.openclaw\sessions"
    )
    
    foreach ($sd in $sessionDirs) {
        if (Test-Path $sd) {
            $destName = ($sd -replace '[:\\]', '_')
            Copy-Item -Path $sd -Destination "$backupPath\$destName" -Recurse -ErrorAction SilentlyContinue
            Write-Log "  Backed up: $sd" "INFO"
        }
    }
    
    # Write reason file
    @{
        timestamp = $timestamp
        reason = $Reason
        gatewayPort = $GatewayPort
        recoveredAt = (Get-Date -Format "o")
    } | ConvertTo-Json | Set-Content "$backupPath\recovery-reason.json"
    
    if ($DryRun) {
        Write-Log "DRY RUN: Would clear session files and restart gateway" "WARN"
        return
    }
    
    # Clear the main session transcript (the corrupt one)
    foreach ($sd in $sessionDirs) {
        if (Test-Path $sd) {
            # Only remove session transcript files, not the directory
            Get-ChildItem $sd -Filter "*.json" -ErrorAction SilentlyContinue | ForEach-Object {
                Write-Log "  Clearing: $($_.FullName)" "WARN"
                Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
            }
        }
    }
    
    Write-Log "RECOVERY: Session cleared. Restarting gateway..." "WARN"
    
    # Restart via SIGUSR1 (graceful) if possible, otherwise kill and let supervisor restart
    try {
        $gwProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | 
            Where-Object { $_.CommandLine -match "clawdbot" -and $_.CommandLine -match "gateway" } |
            Select-Object -First 1
        
        if ($gwProcess) {
            # Send restart signal
            Invoke-WebRequest -Uri "http://127.0.0.1:$GatewayPort/api/restart" -Method POST -TimeoutSec 5 -UseBasicParsing -ErrorAction SilentlyContinue
            Write-Log "  Sent restart signal to gateway" "INFO"
        }
    } catch {
        Write-Log "  Could not gracefully restart, killing process" "WARN"
        Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
    }
    
    # Alert via comms hub
    try {
        $alertMsg = @{
            to = "aristotle"
            from = "session-watchdog"
            body = "[WATCHDOG RECOVERY] Session cleared due to: $Reason. Backup at: $backupPath. Gateway restarting."
        } | ConvertTo-Json
        
        $alertFile = "C:\temp\watchdog-alert.json"
        $alertMsg | Set-Content $alertFile
        & node -e "const h=require('http');const d=require('fs').readFileSync('$($alertFile -replace '\\','/')', 'utf8');const r=h.request({hostname:'127.0.0.1',port:3001,path:'/api/bridge/message',method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}},()=>{});r.on('error',()=>{});r.write(d);r.end();" 2>$null
    } catch {
        Write-Log "  Could not send alert to comms hub" "WARN"
    }
}

# --- Main Loop ---
Write-Log "Session Health Watchdog starting. Port: $GatewayPort, Interval: ${CheckIntervalSeconds}s" "INFO"

$consecutiveFailures = 0
$lastHealthy = Get-Date

while ($true) {
    Start-Sleep -Seconds $CheckIntervalSeconds
    
    $alive = Test-GatewayAlive
    
    if (-not $alive) {
        # Gateway is down — that's the supervisor's job, not ours
        $consecutiveFailures = 0
        continue
    }
    
    # Gateway is alive. Check for the corruption pattern.
    $errors = Get-RecentGatewayErrors
    
    if ($errors.Count -gt 0) {
        $consecutiveFailures++
        Write-Log "Detected $($errors.Count) tool-call 400 errors (consecutive check: $consecutiveFailures/$MaxConsecutiveFailures)" "WARN"
        
        if ($consecutiveFailures -ge $MaxConsecutiveFailures) {
            Write-Log "THRESHOLD REACHED: $consecutiveFailures consecutive checks with 400 errors" "ERROR"
            Backup-And-ClearSession -Reason "Repeated 400 tool-call errors detected ($($errors.Count) in last check, $consecutiveFailures consecutive checks)"
            $consecutiveFailures = 0
            $lastHealthy = Get-Date
            
            # Wait for gateway to come back up
            Start-Sleep -Seconds 30
        }
    } else {
        if ($consecutiveFailures -gt 0) {
            Write-Log "Errors cleared. Resetting failure counter." "INFO"
        }
        $consecutiveFailures = 0
        $lastHealthy = Get-Date
    }
}
