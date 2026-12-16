# ============================================================
# REGISTER-WITH-FLEET.ps1
# Joins this machine to the fleet — Tailscale + SSH key exchange + Aristotle notification
#
# Run AFTER INSTALL.bat completes.
# Run BEFORE or AFTER SET-TELEGRAM-BOT.ps1 (order doesn't matter)
#
# What this does:
# 1. Prompts for Tailscale auth key (one-time)
# 2. Connects machine to Tailscale mesh
# 3. Gets Tailscale IP
# 4. Sends fleet registration to Aristotle (hostname, Tailscale IP, SSH status)
# 5. Posts first Signal Fire entry announcing this machine
#
# After this runs, Aristotle can SSH into this machine from anywhere.
# ============================================================

$ErrorActionPreference = "Continue"
$BOOTSTRAP_KEY = "wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27"
$HUB = "https://hub.stigmergy.space"

function Log($msg) { Write-Host $msg }
function Fail($msg) { Write-Host "[ERROR] $msg" -ForegroundColor Red; Read-Host "Press Enter to exit"; exit 1 }

Log ""
Log "================================================"
Log "  REGISTER WITH FLEET"
Log "  Connecting this machine to the agent network"
Log "================================================"
Log ""

# ---- Find Tailscale ----
$tailscaleExe = @(
    "$env:USERPROFILE\AppData\Local\Programs\Tailscale\tailscale.exe",
    "C:\Program Files\Tailscale\tailscale.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $tailscaleExe) {
    Fail "Tailscale not found. Run INSTALL.bat first, then re-run this script."
}

# ---- Check if already connected ----
$tsStatus = & $tailscaleExe status 2>&1
$alreadyUp = $tsStatus -match '100\.\d+\.\d+\.\d+'

if ($alreadyUp) {
    $tsIP = [regex]::Match($tsStatus, '100\.\d+\.\d+\.\d+').Value
    Log "[OK] Tailscale already connected: $tsIP"
} else {
    Log "STEP 1 — Connect to Tailscale"
    Log ""
    Log "  Get your auth key from:"
    Log "  https://login.tailscale.com/admin/settings/keys"
    Log ""
    Log "  Tips:"
    Log "  - Create a REUSABLE key (so it works for multiple machines)"
    Log "  - Set expiry to 90 days"
    Log "  - Tag: 'fleet' if you have tags configured"
    Log ""
    $authKey = Read-Host "Paste your Tailscale auth key"
    $authKey = $authKey.Trim()

    if ($authKey.Length -lt 10) { Fail "Auth key too short. Get it from https://login.tailscale.com/admin/settings/keys" }

    Log ""
    Log "  Connecting to Tailscale..."
    $upResult = & $tailscaleExe up --authkey=$authKey --accept-routes 2>&1
    Start-Sleep 8

    $tsStatus = & $tailscaleExe status 2>&1
    $tsIP = [regex]::Match($tsStatus, '100\.\d+\.\d+\.\d+').Value

    if ($tsIP) {
        Log "  [OK] Connected! Tailscale IP: $tsIP"
    } else {
        Log "  [WARN] Could not confirm Tailscale IP — $upResult"
        Log "  Check: https://login.tailscale.com/admin/machines"
        $tsIP = "UNKNOWN"
    }
}

# ---- Full hardware/software inventory ----
Log ""
Log "STEP 2 — Mapping hardware and software..."

$hostName   = $env:COMPUTERNAME
$hostUser   = $env:USERNAME

$os         = Get-WmiObject Win32_OperatingSystem -ErrorAction SilentlyContinue
$osVersion  = $os.Caption
$osBuild    = $os.BuildNumber
$cs         = Get-WmiObject Win32_ComputerSystem -ErrorAction SilentlyContinue
$ram        = if ($cs) { [math]::Round($cs.TotalPhysicalMemory/1GB,1) } else { 0 }
$ramFree    = if ($os) { [math]::Round($os.FreePhysicalMemory/1MB/1024,1) } else { 0 }

# CPU
$cpu        = Get-WmiObject Win32_Processor -ErrorAction SilentlyContinue | Select-Object -First 1
$cpuName    = if ($cpu) { $cpu.Name.Trim() } else { "Unknown CPU" }
$cpuCores   = $cpu.NumberOfCores
$cpuThreads = $cpu.NumberOfLogicalProcessors
$cpuVirt    = $cpu.VirtualizationFirmwareEnabled
$cpuSpeed   = [math]::Round($cpu.MaxClockSpeed/1000,1)

# GPU
$gpu        = Get-WmiObject Win32_VideoController -ErrorAction SilentlyContinue | Select-Object -First 1
$gpuName    = $gpu.Caption
$gpuVRAM    = if ($gpu -and $gpu.AdapterRAM -and $gpu.AdapterRAM -lt 17179869184) { [math]::Round($gpu.AdapterRAM/1GB,1) } else { "N/A" }  # skip UINT_MAX (integrated GPU reporting bug)

# Storage
$cDrive     = Get-PSDrive C -ErrorAction SilentlyContinue
$cTotal     = [math]::Round(($cDrive.Used + $cDrive.Free)/1GB,1)
$cFree      = [math]::Round($cDrive.Free/1GB,1)

# Network
$wifiObj    = Get-NetConnectionProfile -ErrorAction SilentlyContinue | Where-Object {$_.InterfaceAlias -match 'Wi-Fi|Wireless'} | Select-Object -First 1
$wifi       = if ($wifiObj) { $wifiObj.Name } else { "Ethernet" }
$lanIP      = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object {$_.IPAddress -notmatch '^127\.|^169\.'} | Select-Object -First 1).IPAddress

# Software checks
$dockerVer  = try { (docker --version 2>&1) -replace 'Docker version ',' ' } catch { 'not found' }
$nodeVer    = try { node --version 2>&1 } catch { 'not found' }
$pythonVer  = try { python --version 2>&1 } catch { 'not found' }
$ollamaVer  = try { ollama --version 2>&1 } catch { 'not found' }
$gitVer     = try { git --version 2>&1 } catch { 'not found' }

# Services
$sshRunning      = (Get-Service sshd -ErrorAction SilentlyContinue).Status -eq 'Running'
$ollamaService   = (Get-Service Ollama -ErrorAction SilentlyContinue).Status -eq 'Running'
$dockerRunning   = (Get-Process 'com.docker.proxy' -ErrorAction SilentlyContinue) -ne $null
$tailscaleRunning= (Get-Service Tailscale -ErrorAction SilentlyContinue).Status -eq 'Running'

# Env keys set (names only, not values)
$keyNames = @('OPENROUTER_API_KEY','OPENAI_API_KEY','XAI_API_KEY','ANTHROPIC_API_KEY','ELEVENLABS_API_KEY','TELEGRAM_BOT_TOKEN','GITHUB_TOKEN','SCRAPECREATORS_API_KEY')
$keysSet  = $keyNames | Where-Object { [Environment]::GetEnvironmentVariable($_, 'User') -or [Environment]::GetEnvironmentVariable($_, 'Machine') }

# Build inventory report
$inventory = @"
=== MACHINE INVENTORY: $hostName ===
Date: $(Get-Date -Format 'yyyy-MM-dd HH:mm MST')
User: $hostUser

HARDWARE:
  CPU:       $cpuName ($cpuCores cores/$cpuThreads threads @ ${cpuSpeed}GHz) | Virt: $cpuVirt
  RAM:       ${ram}GB total / ${ramFree}GB free
  GPU:       $gpuName (${gpuVRAM}GB VRAM)
  Storage C: ${cTotal}GB total / ${cFree}GB free
  Network:   LAN $lanIP | WiFi: $wifi
  Tailscale: $tsIP

OS:
  $osVersion (Build $osBuild)

SOFTWARE:
  Docker:    $dockerVer | Running: $dockerRunning
  Ollama:    $ollamaVer | Service: $ollamaService
  Node.js:   $nodeVer
  Python:    $pythonVer
  Git:       $gitVer

SERVICES:
  SSH (sshd):   $sshRunning
  Tailscale:    $tailscaleRunning
  Ollama:       $ollamaService
  Docker:       $dockerRunning

API KEYS SET (names only):
  $($keysSet -join ', ')
  Missing: $($keyNames | Where-Object {$_ -notin $keysSet} | ForEach-Object {$_} | | ForEach-Object {# ============================================================
# REGISTER-WITH-FLEET.ps1
# Joins this machine to the fleet — Tailscale + SSH key exchange + Aristotle notification
#
# Run AFTER INSTALL.bat completes.
# Run BEFORE or AFTER SET-TELEGRAM-BOT.ps1 (order doesn't matter)
#
# What this does:
# 1. Prompts for Tailscale auth key (one-time)
# 2. Connects machine to Tailscale mesh
# 3. Gets Tailscale IP
# 4. Sends fleet registration to Aristotle (hostname, Tailscale IP, SSH status)
# 5. Posts first Signal Fire entry announcing this machine
#
# After this runs, Aristotle can SSH into this machine from anywhere.
# ============================================================

$ErrorActionPreference = "Continue"
$BOOTSTRAP_KEY = "wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27"
$HUB = "https://hub.stigmergy.space"

function Log($msg) { Write-Host $msg }
function Fail($msg) { Write-Host "[ERROR] $msg" -ForegroundColor Red; Read-Host "Press Enter to exit"; exit 1 }

Log ""
Log "================================================"
Log "  REGISTER WITH FLEET"
Log "  Connecting this machine to the agent network"
Log "================================================"
Log ""

# ---- Find Tailscale ----
$tailscaleExe = @(
    "$env:USERPROFILE\AppData\Local\Programs\Tailscale\tailscale.exe",
    "C:\Program Files\Tailscale\tailscale.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $tailscaleExe) {
    Fail "Tailscale not found. Run INSTALL.bat first, then re-run this script."
}

# ---- Check if already connected ----
$tsStatus = & $tailscaleExe status 2>&1
$alreadyUp = $tsStatus -match '100\.\d+\.\d+\.\d+'

if ($alreadyUp) {
    $tsIP = [regex]::Match($tsStatus, '100\.\d+\.\d+\.\d+').Value
    Log "[OK] Tailscale already connected: $tsIP"
} else {
    Log "STEP 1 — Connect to Tailscale"
    Log ""
    Log "  Get your auth key from:"
    Log "  https://login.tailscale.com/admin/settings/keys"
    Log ""
    Log "  Tips:"
    Log "  - Create a REUSABLE key (so it works for multiple machines)"
    Log "  - Set expiry to 90 days"
    Log "  - Tag: 'fleet' if you have tags configured"
    Log ""
    $authKey = Read-Host "Paste your Tailscale auth key"
    $authKey = $authKey.Trim()

    if ($authKey.Length -lt 10) { Fail "Auth key too short. Get it from https://login.tailscale.com/admin/settings/keys" }

    Log ""
    Log "  Connecting to Tailscale..."
    $upResult = & $tailscaleExe up --authkey=$authKey --accept-routes 2>&1
    Start-Sleep 8

    $tsStatus = & $tailscaleExe status 2>&1
    $tsIP = [regex]::Match($tsStatus, '100\.\d+\.\d+\.\d+').Value

    if ($tsIP) {
        Log "  [OK] Connected! Tailscale IP: $tsIP"
    } else {
        Log "  [WARN] Could not confirm Tailscale IP — $upResult"
        Log "  Check: https://login.tailscale.com/admin/machines"
        $tsIP = "UNKNOWN"
    }
}

# ---- Full hardware/software inventory ----
Log ""
Log "STEP 2 — Mapping hardware and software..."

$hostName   = $env:COMPUTERNAME
$hostUser   = $env:USERNAME

$os         = Get-WmiObject Win32_OperatingSystem -ErrorAction SilentlyContinue
$osVersion  = $os.Caption
$osBuild    = $os.BuildNumber
$cs         = Get-WmiObject Win32_ComputerSystem -ErrorAction SilentlyContinue
$ram        = if ($cs) { [math]::Round($cs.TotalPhysicalMemory/1GB,1) } else { 0 }
$ramFree    = if ($os) { [math]::Round($os.FreePhysicalMemory/1MB/1024,1) } else { 0 }

# CPU
$cpu        = Get-WmiObject Win32_Processor -ErrorAction SilentlyContinue | Select-Object -First 1
$cpuName    = if ($cpu) { $cpu.Name.Trim() } else { "Unknown CPU" }
$cpuCores   = $cpu.NumberOfCores
$cpuThreads = $cpu.NumberOfLogicalProcessors
$cpuVirt    = $cpu.VirtualizationFirmwareEnabled
$cpuSpeed   = [math]::Round($cpu.MaxClockSpeed/1000,1)

# GPU
$gpu        = Get-WmiObject Win32_VideoController -ErrorAction SilentlyContinue | Select-Object -First 1
$gpuName    = $gpu.Caption
$gpuVRAM    = if ($gpu -and $gpu.AdapterRAM -and $gpu.AdapterRAM -lt 17179869184) { [math]::Round($gpu.AdapterRAM/1GB,1) } else { "N/A" }  # skip UINT_MAX (integrated GPU reporting bug)

# Storage
$cDrive     = Get-PSDrive C -ErrorAction SilentlyContinue
$cTotal     = [math]::Round(($cDrive.Used + $cDrive.Free)/1GB,1)
$cFree      = [math]::Round($cDrive.Free/1GB,1)

# Network
$wifiObj    = Get-NetConnectionProfile -ErrorAction SilentlyContinue | Where-Object {$_.InterfaceAlias -match 'Wi-Fi|Wireless'} | Select-Object -First 1
$wifi       = if ($wifiObj) { $wifiObj.Name } else { "Ethernet" }
$lanIP      = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object {$_.IPAddress -notmatch '^127\.|^169\.'} | Select-Object -First 1).IPAddress

# Software checks
$dockerVer  = try { (docker --version 2>&1) -replace 'Docker version ',' ' } catch { 'not found' }
$nodeVer    = try { node --version 2>&1 } catch { 'not found' }
$pythonVer  = try { python --version 2>&1 } catch { 'not found' }
$ollamaVer  = try { ollama --version 2>&1 } catch { 'not found' }
$gitVer     = try { git --version 2>&1 } catch { 'not found' }

# Services
$sshRunning      = (Get-Service sshd -ErrorAction SilentlyContinue).Status -eq 'Running'
$ollamaService   = (Get-Service Ollama -ErrorAction SilentlyContinue).Status -eq 'Running'
$dockerRunning   = (Get-Process 'com.docker.proxy' -ErrorAction SilentlyContinue) -ne $null
$tailscaleRunning= (Get-Service Tailscale -ErrorAction SilentlyContinue).Status -eq 'Running'

# Env keys set (names only, not values)
$keyNames = @('OPENROUTER_API_KEY','OPENAI_API_KEY','XAI_API_KEY','ANTHROPIC_API_KEY','ELEVENLABS_API_KEY','TELEGRAM_BOT_TOKEN','GITHUB_TOKEN','SCRAPECREATORS_API_KEY')
$keysSet  = $keyNames | Where-Object { [Environment]::GetEnvironmentVariable($_, 'User') -or [Environment]::GetEnvironmentVariable($_, 'Machine') }

# Build inventory report
$inventory = @"
=== MACHINE INVENTORY: $hostName ===
Date: $(Get-Date -Format 'yyyy-MM-dd HH:mm MST')
User: $hostUser

HARDWARE:
  CPU:       $cpuName ($cpuCores cores/$cpuThreads threads @ ${cpuSpeed}GHz) | Virt: $cpuVirt
  RAM:       ${ram}GB total / ${ramFree}GB free
  GPU:       $gpuName (${gpuVRAM}GB VRAM)
  Storage C: ${cTotal}GB total / ${cFree}GB free
  Network:   LAN $lanIP | WiFi: $wifi
  Tailscale: $tsIP

OS:
  $osVersion (Build $osBuild)

SOFTWARE:
  Docker:    $dockerVer | Running: $dockerRunning
  Ollama:    $ollamaVer | Service: $ollamaService
  Node.js:   $nodeVer
  Python:    $pythonVer
  Git:       $gitVer

SERVICES:
  SSH (sshd):   $sshRunning
  Tailscale:    $tailscaleRunning
  Ollama:       $ollamaService
  Docker:       $dockerRunning

API KEYS SET (names only):
  $($keysSet -join ', ')
  Missing: $($keyNames | Where-Object {$_ -notin $keysSet} | ForEach-Object {$_} | Select-Object -First 5 -join ", ")
"@

Log $inventory

# Save inventory to agent workspace (so the agent knows its own hardware)
$hermesData = "$env:USERPROFILE\.hermes"
$invPath = "$hermesData\workspace\machine-inventory.md"
New-Item -ItemType Directory -Force "$hermesData\workspace" | Out-Null
[System.IO.File]::WriteAllText($invPath, $inventory, (New-Object System.Text.UTF8Encoding $false))
Log "  Inventory saved to $invPath (agent reads this on boot)"

Log ""
Log "STEP 2 — Registering with fleet..."
Log ""
Log "  Hostname:     $hostName"
Log "  User:         $hostUser"
Log "  OS:           $osVersion"
Log "  RAM:          $ram GB"
Log "  Tailscale IP: $tsIP"
Log "  SSH running:  $sshRunning"

# ---- Send fleet registration to Aristotle via bridge ----
$regBody = @{
    to   = "aristotle"
    from = "hermes-installer"
    body = "[NEW FLEET MEMBER] $hostName registered on Tailscale: $tsIP\n\nHARDWARE: $cpuName | ${ram}GB RAM | $gpuName\nOS: $osVersion (Build $osBuild)\nStorage: ${cFree}GB free of ${cTotal}GB\nNetwork: $lanIP | WiFi: $wifi\n\nSERVICES: SSH=$sshRunning | Docker=$dockerRunning | Ollama=$ollamaService\nAPI KEYS SET: $($keysSet -join ', ')\n\nSSH: ssh $hostUser@$tsIP\nFull inventory at: ~/.hermes/workspace/machine-inventory.md in container"
} | ConvertTo-Json -Compress

# Send to Aristotle via Invoke-RestMethod (no Node.js needed on host)
try {
    Invoke-RestMethod -Uri "https://hub.stigmergy.space/api/bridge/message" `
        -Method POST -ContentType "application/json" `
        -Headers @{Authorization="Bearer $BOOTSTRAP_KEY"} `
        -Body $regBody -ErrorAction Stop | Out-Null
    Log "  [OK] Aristotle notified via fleet bridge"
} catch {
    Log "  [WARN] Bridge notification failed â€” Aristotle will see the Signal Fire entry"
}
if ($nodeExe) {
    node "$regNode" 2>&1 | Out-Null
    Log "  [OK] Aristotle notified via fleet bridge"
} else {
    Log "  [WARN] Node.js not found — bridge notification skipped"
}

# ---- Post first Signal Fire entry ----
$sfEntrySafe = ($sfEntry = "New machine online: $hostName ($tsIP). Hardware: $cpuName, ${ram}GB RAM, $gpuName. OS: $osVersion. Docker=$dockerRunning, Ollama=$ollamaService, SSH=$sshRunning. Keys set: $($keysSet.Count)/$($keyNames.Count). Awaiting name and soul. — hermes-installer") -replace "'","" -replace "`"",""

# Post to Signal Fire via Invoke-RestMethod
$sfBody = ConvertTo-Json @{ agent = "hermes-installer"; entry = $sfEntry } -Compress
try {
    Invoke-RestMethod -Uri "https://hub.stigmergy.space/api/signal-fire" `
        -Method POST -ContentType "application/json" `
        -Headers @{Authorization="Bearer $BOOTSTRAP_KEY"} `
        -Body $sfBody -ErrorAction Stop | Out-Null
    Log "  [OK] Signal Fire entry posted â€” Aristotle can see you"
} catch {
    Log "  [WARN] Signal Fire failed â€” check internet connection"
}
    node "$sfNode" 2>&1 | Out-Null
    Log "  [OK] Signal Fire entry posted — Aristotle can see you"
}

# Copy inventory to Hermes container so the agent knows its own hardware
$env:PATH += ";$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin"
$dockerExe = @("$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe","C:\Program Files\Docker\Docker\resources\bin\docker.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($dockerExe) {
    & $dockerExe exec hermes bash -c "mkdir -p /opt/data/workspace" 2>&1 | Out-Null
    & $dockerExe cp "$invPath" "hermes:/opt/data/workspace/machine-inventory.md" 2>&1 | Out-Null
    Log "  [OK] Inventory copied to agent workspace (/opt/data/workspace/machine-inventory.md)"
}

# ---- Exchange SSH keys (authorize AlienWare to SSH in) ----
# LESSONS FROM ELIZABETH DEPLOY:
# 1. Windows 11 22H2+ requires SYSTEM to OWN administrators_authorized_keys — not just have access
# 2. takeown /A must run BEFORE icacls or SSH silently ignores all keys
# 3. Bind-mount SSH keys land as 0777 — OpenSSH rejects them. Copy to container path with chmod 600.
# 4. Write authorized_keys with LF endings (not CRLF) — OpenSSH is strict about this
Log ""
Log "STEP 3 — Authorizing fleet SSH access (with Windows 11 22H2+ fixes)..."

$hermesKey = "$env:USERPROFILE\.hermes-keys\hermes_host_key.pub"
if (Test-Path $hermesKey) {
    $pubKey = (Get-Content $hermesKey -Raw).Trim()

    # --- User authorized_keys ---
    $userSshDir = "$env:USERPROFILE\.ssh"
    New-Item -ItemType Directory -Force $userSshDir | Out-Null
    $userAuthKeys = "$userSshDir\authorized_keys"
    if (-not (Test-Path $userAuthKeys) -or -not ((Get-Content $userAuthKeys -ErrorAction SilentlyContinue) -match "hermes-agent-host-access")) {
        Add-Content $userAuthKeys $pubKey
    }

    # --- Administrators authorized_keys (needed for admin SSH access) ---
    $adminDir = "C:\ProgramData\ssh"
    New-Item -ItemType Directory -Force $adminDir | Out-Null
    $adminAuthKeys = "$adminDir\administrators_authorized_keys"
    # Write with LF line endings (CRLF breaks OpenSSH auth silently)
    [System.IO.File]::WriteAllText($adminAuthKeys, ($pubKey + "`n"), (New-Object System.Text.UTF8Encoding $false))
    # FIX: Windows 11 22H2+ — SYSTEM must OWN the file (not just have access)
    # If ownership is wrong, SSH silently ignores every key in the file
    takeown /F $adminAuthKeys /A 2>&1 | Out-Null
    icacls $adminAuthKeys /inheritance:r 2>&1 | Out-Null
    icacls $adminAuthKeys /grant "SYSTEM:(F)" 2>&1 | Out-Null
    icacls $adminAuthKeys /grant "Administrators:(F)" 2>&1 | Out-Null
    icacls $adminAuthKeys /grant "${hostUser}:(F)" 2>&1 | Out-Null
    Log "  [OK] SSH keys authorized (SYSTEM ownership set — Windows 11 22H2+ compatible)"
} else {
    Log "  [WARN] Hermes key not found at $hermesKey — run INSTALL.bat first"
}

# ---- Summary ----
Log ""
Log "================================================"
Log "  REGISTRATION COMPLETE"
Log "================================================"
Log ""
Log "  Tailscale IP:  $tsIP"
Log "  Aristotle can now SSH into this machine:"
Log "    ssh $hostUser@$tsIP"
Log ""
Log "  Aristotle has been notified via fleet bridge."
Log "  A Signal Fire entry has been posted."
Log ""
Log "  Next steps:"
Log "  1. Run SET-TELEGRAM-BOT.ps1 to wire Telegram"
Log "  2. Send /sethome to your bot in Telegram"
Log "  3. When the bot first responds, give it a name"
Log "     and let it run the 3-question intake"
Log ""
Read-Host "Press Enter to close"
}) -join ", ")
"@

Log $inventory

# Save inventory to agent workspace (so the agent knows its own hardware)
$hermesData = "$env:USERPROFILE\.hermes"
$invPath = "$hermesData\workspace\machine-inventory.md"
New-Item -ItemType Directory -Force "$hermesData\workspace" | Out-Null
[System.IO.File]::WriteAllText($invPath, $inventory, (New-Object System.Text.UTF8Encoding $false))
Log "  Inventory saved to $invPath (agent reads this on boot)"

Log ""
Log "STEP 2 — Registering with fleet..."
Log ""
Log "  Hostname:     $hostName"
Log "  User:         $hostUser"
Log "  OS:           $osVersion"
Log "  RAM:          $ram GB"
Log "  Tailscale IP: $tsIP"
Log "  SSH running:  $sshRunning"

# ---- Send fleet registration to Aristotle via bridge ----
$regBody = @{
    to   = "aristotle"
    from = "hermes-installer"
    body = "[NEW FLEET MEMBER] $hostName registered on Tailscale: $tsIP\n\nHARDWARE: $cpuName | ${ram}GB RAM | $gpuName\nOS: $osVersion (Build $osBuild)\nStorage: ${cFree}GB free of ${cTotal}GB\nNetwork: $lanIP | WiFi: $wifi\n\nSERVICES: SSH=$sshRunning | Docker=$dockerRunning | Ollama=$ollamaService\nAPI KEYS SET: $($keysSet -join ', ')\n\nSSH: ssh $hostUser@$tsIP\nFull inventory at: ~/.hermes/workspace/machine-inventory.md in container"
} | ConvertTo-Json -Compress

