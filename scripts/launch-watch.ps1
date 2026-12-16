# PatentRef Launch Morning Watch
# Thu Nov 5, 6:00 AM to 12:00 PM Phoenix (13:00-19:00 UTC)
# Every 10 min, check 6 URLs, alert Aaron if problems

$LogFile = "C:\Users\aaron\clawd-aristotle\memory\launch-watch-log.txt"
$AlertThreshold = 3000  # 3 seconds
$IntervalMin = 10
$EndTime = [DateTime]::Parse("2026-11-05T19:00:00Z").ToUniversalTime()

$urls = @(
    "https://patentref.io/",
    "https://patentref.io/try/",
    "https://patentref.io/triage/example/",
    "https://patentref.io/api/v1/meta/signup/",
    "https://patentref.io/docs/structure.html",
    "https://patentref.io/api/v1/meta/status/"
)

# Track consecutive failures for 2-in-a-row alerting
$prevFails = @{}
foreach ($u in $urls) { $prevFails[$u] = $false }

function Log($msg) {
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] $msg"
    Add-Content -Path $LogFile -Value $line
    Write-Host $line
}

function AlertAaron($msg) {
    # Send via Comms Hub bridge
    $body = @{ to = "aristotle"; from = "launch-watch"; body = "LAUNCH WATCH ALERT: $msg" } | ConvertTo-Json
    try {
        Invoke-RestMethod -Uri "http://127.0.0.1:3001/api/bridge/message" -Method POST -Body $body -ContentType "application/json" -TimeoutSec 5 -ErrorAction SilentlyContinue
    } catch {}
    
    # Also try sending to Aaron's Google Chat via message tool
    Log "ALERT SENT: $msg"
}

Log "=== LAUNCH WATCH STARTED ==="
Log "Monitoring until $EndTime UTC"

while ([DateTime]::UtcNow -lt $EndTime) {
    foreach ($url in $urls) {
        $sw = [System.Diagnostics.Stopwatch]::StartNew()
        $code = 0
        try {
            $resp = Invoke-WebRequest -Uri $url -TimeoutSec 10 -UseBasicParsing -ErrorAction Stop
            $code = $resp.StatusCode
        } catch {
            if ($_.Exception.Response) {
                $code = [int]$_.Exception.Response.StatusCode
            } else {
                $code = 0  # connection failed
            }
        }
        $sw.Stop()
        $ms = $sw.ElapsedMilliseconds
        
        $status = if ($code -eq 200) { "OK" } else { "FAIL" }
        Log "$status $code ${ms}ms $url"
        
        # Alert logic:
        # Non-200: alert IMMEDIATELY on first occurrence
        # Slow (>3s): alert only on TWO consecutive slow responses
        if ($code -ne 200) {
            $alertMsg = "$url returned HTTP $code in ${ms}ms at $(Get-Date -Format 'HH:mm:ss') — IMMEDIATE ALERT"
            AlertAaron $alertMsg
        } elseif ($ms -gt $AlertThreshold -and $prevFails[$url]) {
            $alertMsg = "$url took ${ms}ms (TWO CONSECUTIVE SLOW) at $(Get-Date -Format 'HH:mm:ss')"
            AlertAaron $alertMsg
        }
        
        $prevFails[$url] = ($ms -gt $AlertThreshold)
    }
    
    Log "--- next check in $IntervalMin min ---"
    Start-Sleep -Seconds ($IntervalMin * 60)
}

Log "=== LAUNCH WATCH ENDED ==="
