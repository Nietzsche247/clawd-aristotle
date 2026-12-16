# Hermes Offline Local AI — Deploy Script v3
# Auto-selects model by RAM. Installs supervisor (one watchdog process, no popup cron).
# Usage: powershell -ExecutionPolicy Bypass -File DEPLOY_OFFLINE_LOCAL_AI.ps1
param([switch]$NoSupervisor)
$ErrorActionPreference = 'Stop'

$Root    = 'C:\Hermes'
$Logs    = Join-Path $Root 'logs'
$Chat    = Join-Path $Root 'local-chat'
$Bridge  = Join-Path $Root 'control-bridge'
$Kit     = Split-Path -Parent $MyInvocation.MyCommand.Path
New-Item -ItemType Directory -Force -Path $Root,$Logs,$Chat,$Bridge | Out-Null

# ── RAM triage — pick model ──────────────────────────────────────────────────
$RAM_GB = [math]::Round((Get-CimInstance Win32_PhysicalMemory | Measure-Object Capacity -Sum).Sum / 1GB, 0)
Write-Host "[RAM] Detected: $RAM_GB GB"
if ($RAM_GB -ge 12) {
    $ModelSrc   = 'D:\GoBag\01_AI_RUNTIME\Models\Hermes\Hermes-3-Llama-3.1-8B.Q4_K_M.gguf'
    $ModelName  = 'Hermes-3-Llama-3.1-8B.Q4_K_M.gguf'
    $ModelAlias = 'hermes3-8b'
    Write-Host "[MODEL] >= 12 GB RAM -> Hermes-3 8B Q4 (agentic, recommended)"
} else {
    $ModelSrc   = 'D:\GoBag\01_AI_RUNTIME\Models\TABLET_ONLY\Phi-3-mini-4k-instruct-q4.gguf'
    $ModelName  = 'Phi-3-mini-4k-instruct-q4.gguf'
    $ModelAlias = 'phi3-mini'
    Write-Host "[MODEL] < 12 GB RAM -> Phi-3 Mini Q4 (tablet/low-RAM mode)"
}
if (-not (Test-Path $ModelSrc)) {
    Write-Warning "Model not found at $ModelSrc — check D:\GoBag\01_AI_RUNTIME\Models\"
    exit 1
}

# ── Copy files ───────────────────────────────────────────────────────────────
$ModelDest = Join-Path $Root "models\$ModelName"
if (-not (Test-Path $ModelDest)) {
    Write-Host "[COPY] Copying model ($([math]::Round((Get-Item $ModelSrc).Length/1GB,2)) GB)..."
    Copy-Item $ModelSrc $ModelDest -Force
}
Copy-Item (Join-Path $Kit 'local-chat-server.js')       (Join-Path $Chat 'server.js')   -Force
Copy-Item (Join-Path $Kit 'local-chat-index.html')      (Join-Path $Chat 'index.html')  -Force
Copy-Item (Join-Path $Kit 'hermes-control-bridge.js')   (Join-Path $Bridge 'hermes-control-bridge.js') -Force
Copy-Item (Join-Path $Kit 'hermes-supervisor.js')       (Join-Path $Root  'hermes-supervisor.js') -Force

# ── Generate bridge auth token ───────────────────────────────────────────────
$TokenPath = Join-Path $Root 'control-token.txt'
if (-not (Test-Path $TokenPath)) {
    -join ((48..57)+(65..90)+(97..122) | Get-Random -Count 40 | ForEach-Object {[char]$_}) |
        Set-Content $TokenPath -Encoding ASCII
    Write-Host "[TOKEN] Generated: $TokenPath"
}

# ── Find Node.js ─────────────────────────────────────────────────────────────
$Node = 'D:\GoBag\09_SOFTWARE\NodeJS\node-v22.21.0-win-x64\node.exe'
if (-not (Test-Path $Node)) { $Node = (Get-Command node -ErrorAction SilentlyContinue)?.Source }
if (-not $Node -or -not (Test-Path $Node)) { Write-Error "Node.js not found. Install from GoBag."; exit 1 }
Write-Host "[NODE] $Node"

# ── Workspace files ──────────────────────────────────────────────────────────
$ws = Join-Path $Root 'workspace'
New-Item -ItemType Directory -Force -Path $ws | Out-Null
if (-not (Test-Path (Join-Path $ws 'AGENTS.md'))) {
@'
# Hermes Agent Workspace
Offline-first. No internet required for basic use.
Brain: local model on 127.0.0.1:11434
UI:    browser at http://127.0.0.1:18789/
'@ | Set-Content (Join-Path $ws 'AGENTS.md') -Encoding UTF8
}
if (-not (Test-Path (Join-Path $ws 'HEARTBEAT.md'))) {
    'HEARTBEAT_OK' | Set-Content (Join-Path $ws 'HEARTBEAT.md') -Encoding UTF8
}

# ── Desktop launcher + runbook ───────────────────────────────────────────────
@'
@echo off
schtasks /Run /TN HermesSupervisor >nul 2>&1
start "" "http://127.0.0.1:18789/"
echo If browser does not open: http://127.0.0.1:18789/
pause
'@ | Set-Content (Join-Path $Root 'START_HERMES.cmd') -Encoding ASCII
Copy-Item (Join-Path $Root 'START_HERMES.cmd') 'C:\Users\Public\Desktop\START_HERMES.cmd' -Force

# ── Scheduled task: HermesSupervisor ─────────────────────────────────────────
# One task, one process, no cron, no popups. Supervisor restarts children internally.
try { Unregister-ScheduledTask -TaskName 'HermesSupervisor' -Confirm:$false -ErrorAction SilentlyContinue } catch {}
# Stop old individual tasks if present
'HermesLocalBrain','HermesLocalChat','HermesControlBridge' | ForEach-Object {
    try { Stop-ScheduledTask -TaskName $_ -ErrorAction SilentlyContinue } catch {}
}
$envBlock = "HERMES_ROOT=$Root;HERMES_MODEL=$ModelAlias"
$action   = New-ScheduledTaskAction -Execute $Node `
    -Argument (Join-Path $Root 'hermes-supervisor.js') `
    -WorkingDirectory $Root
$triggers = @(
    (New-ScheduledTaskTrigger -AtLogOn),
    (New-ScheduledTaskTrigger -AtStartup)
)
$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
    -MultipleInstances IgnoreNew -RestartCount 5 `
    -RestartInterval (New-TimeSpan -Minutes 1) `
    -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName 'HermesSupervisor' `
    -Action $action -Trigger $triggers -Settings $settings `
    -RunLevel Highest -Force | Out-Null
Write-Host "[TASK] HermesSupervisor registered"

# ── Start now ─────────────────────────────────────────────────────────────────
Start-ScheduledTask -TaskName 'HermesSupervisor'
Write-Host "[START] Waiting 15s for services to come up..."
Start-Sleep 15

# ── Verify ───────────────────────────────────────────────────────────────────
Write-Host "`n=== VERIFICATION ==="
$token = (Get-Content $TokenPath -Raw).Trim()
try {
    $h = Invoke-RestMethod http://127.0.0.1:11434/health -TimeoutSec 5
    Write-Host "[BRAIN ] health: $($h | ConvertTo-Json -Compress)"
} catch { Write-Host "[BRAIN ] not yet up: $($_.Exception.Message)" }
try {
    $c = (Invoke-WebRequest http://127.0.0.1:18789/ -UseBasicParsing -TimeoutSec 5).StatusCode
    Write-Host "[CHAT  ] HTTP $c"
} catch { Write-Host "[CHAT  ] not yet up: $($_.Exception.Message)" }
try {
    $b = Invoke-RestMethod http://127.0.0.1:18790/health -Headers @{Authorization="Bearer $token"} -TimeoutSec 5
    Write-Host "[BRIDGE] $($b | ConvertTo-Json -Compress)"
} catch { Write-Host "[BRIDGE] not yet up: $($_.Exception.Message)" }
Write-Host "`nDone. Open http://127.0.0.1:18789/ in a browser."
Write-Host "Logs: $Logs"
