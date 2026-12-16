<#
.SYNOPSIS
  Quick Aristotle session health check for heartbeat and boot.
  Exit 0 means healthy. Exit 1 means one or more issues were detected.

.DESCRIPTION
  Checks:
  1. Gateway responsiveness.
  2. Authoritative C: disk free space through Win32_LogicalDisk.
  3. Recent gateway logs for the orphaned tool-call 400 failure pattern.

  Keep this file ASCII-only. Windows PowerShell 5.1 can misparse UTF-8
  punctuation when a file is rewritten with the wrong encoding.
#>

param(
    [string]$GatewayPort = "18792",
    [switch]$Detailed
)

$issues = @()

# 1. Gateway alive?
try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:$GatewayPort/health" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    if ($response.StatusCode -ne 200) {
        $issues += "Gateway returned HTTP $($response.StatusCode) on port $GatewayPort"
    } elseif ($Detailed) {
        Write-Output "OK: Gateway responding on port $GatewayPort"
    }
} catch {
    $issues += "Gateway not responding on port ${GatewayPort}: $($_.Exception.Message)"
}

# 2. Disk free space. Use Win32_LogicalDisk, not Get-PSDrive.
try {
    $disk = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'" -ErrorAction Stop
    $freeGB = [math]::Round($disk.FreeSpace / 1GB, 1)
    if ($freeGB -lt 5) {
        $issues += "CRITICAL: C drive has only $($freeGB) GB free; session writes may fail"
    } elseif ($freeGB -lt 20) {
        $issues += "WARNING: C drive has only $($freeGB) GB free; pagefile growth is at risk"
    } elseif ($Detailed) {
        Write-Output "OK: C drive has $($freeGB) GB free"
    }
} catch {
    $issues += "Could not read C drive free space: $($_.Exception.Message)"
}

# 3. Look for the exact poisoned-transcript error pattern in current logs.
$logPaths = @(
    "C:\tmp\clawdbot-aristotle\gateway.log",
    "C:\tmp\clawdbot-aristotle\task-gateway.log"
)
$totalToolCallErrors = 0
foreach ($logPath in $logPaths) {
    if (-not (Test-Path $logPath)) {
        continue
    }

    $recentLines = Get-Content $logPath -Tail 200 -ErrorAction SilentlyContinue
    $matches = @($recentLines | Where-Object {
        $_ -match "No tool call found for function call output" -or
        $_ -match "400.*tool[_ -]?call" -or
        $_ -match "tool_use.*tool_result"
    })
    $totalToolCallErrors += $matches.Count
}

if ($totalToolCallErrors -gt 2) {
    $issues += "ALERT: $totalToolCallErrors recent orphaned-tool-call or tool-result errors found in gateway logs"
} elseif ($Detailed) {
    Write-Output "OK: No repeated orphaned-tool-call pattern in recent logs"
}

# 4. Summary.
if ($issues.Count -eq 0) {
    Write-Output "HEALTHY"
    exit 0
}

Write-Output "ISSUES DETECTED:"
$issues | ForEach-Object { Write-Output "  - $_" }
exit 1
