<#
.SYNOPSIS
  Fix a Clawdbot agent with an orphaned tool call in its session transcript.
  
.DESCRIPTION
  When a tool call dies mid-write, it leaves a tool_result with no matching
  tool_use request in the session JSONL. Every subsequent API call replays
  the broken transcript and gets 400. The gateway supervisor restarts the
  process but reloads the same poison. This script quarantines the corrupt
  session and restarts the gateway.
  
  Usage (local):
    powershell -File fix-poisoned-session.ps1 -SessionDir <path> -ToolCallId <id>
  
  Usage (remote via SSH for Argos):
    Copy to target, run there.
  
  Fleet history:
    2026-12-08: Aristotle, toolu_01AZjtkkey1yoyPVoRhSshAB, 13h outage
    2026-12-14: Argos, toolu_01SqFmBUJ9ZTKQRwZSdFaeaS, 2min fix
#>
param(
    [string]$SessionDir,
    [string]$ToolCallId,
    [string]$GatewayTaskName
)

$ErrorActionPreference = 'Continue'

if (-not $SessionDir -or -not $ToolCallId) {
    Write-Output "Usage: fix-poisoned-session.ps1 -SessionDir <path> -ToolCallId <id> [-GatewayTaskName <name>]"
    Write-Output ""
    Write-Output "Examples:"
    Write-Output "  Aristotle: -SessionDir C:\Users\aaron\.clawdbot-aristotle\agents\main\sessions -ToolCallId toolu_01AZ..."
    Write-Output "  Argos:     -SessionDir C:\Users\jason\.clawdbot-jason-agent\agents\main\sessions -ToolCallId toolu_01Sq..."
    exit 1
}

$quarantine = Join-Path $SessionDir "_QUARANTINE"
if (-not (Test-Path $quarantine)) { New-Item -ItemType Directory -Path $quarantine -Force | Out-Null }

Write-Output "Searching for poisoned tool call: $ToolCallId"
$found = $false

Get-ChildItem $SessionDir -Filter "*.jsonl" -File | Sort-Object LastWriteTime -Descending | ForEach-Object {
    if (-not $found) {
        $content = Get-Content $_.FullName -Raw -ErrorAction SilentlyContinue
        if ($content -match [regex]::Escape($ToolCallId)) {
            $found = $true
            $size = [math]::Round($_.Length / 1MB, 1)
            $lines = (Get-Content $_.FullName -ErrorAction SilentlyContinue).Count
            $hits = ([regex]::Matches($content, [regex]::Escape($ToolCallId))).Count
            Write-Output "FOUND: $($_.Name) ($size MB, $lines lines, $hits occurrences)"
            
            $ts = Get-Date -Format "yyyy-MM-dd"
            $qName = "$($_.BaseName)-POISONED-$ts$($_.Extension)"
            Copy-Item $_.FullName (Join-Path $quarantine $qName)
            Remove-Item $_.FullName -Force
            Write-Output "QUARANTINED: _QUARANTINE\$qName"
            
            $lock = "$($_.FullName).lock"
            if (Test-Path $lock) { Remove-Item $lock -Force; Write-Output "Lock file removed" }
        }
    }
}

if (-not $found) { Write-Output "No session file contains that tool call ID."; exit 1 }

if ($GatewayTaskName) {
    Write-Output "Restarting gateway via task: $GatewayTaskName"
    Get-Process -Name node -ErrorAction SilentlyContinue | ForEach-Object {
        $cmd = (Get-CimInstance Win32_Process -Filter "ProcessId=$($_.Id)" -ErrorAction SilentlyContinue).CommandLine
        if ($cmd -match "clawdbot.*gateway") { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue }
    }
    Start-Sleep -Seconds 5
    Start-ScheduledTask -TaskName $GatewayTaskName -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 20
    Write-Output "Gateway restarted."
}

Write-Output "Done. Send the agent a message to start a fresh session."
