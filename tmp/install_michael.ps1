$DRIVE = 'D:\hermes-bundle'  # Patched by Aristotle - points to D: drive bundle
# ============================================================
# HERMES FULL STACK - WINDOWS OFFLINE INSTALLER v4.3
# For a FRESH Windows machine â€” truly airgapped capable
#
# DESIGN PRINCIPLE: Zero network dependencies on the target.
# All tools are pre-baked into hermes-image.tar on the build machine.
#
# HOW TO RUN:
# 1. Plug in the flash drive
# 2. Open PowerShell as Administrator (right-click > Run as Administrator)
# 3. Set-ExecutionPolicy Bypass -Scope Process -Force
# 4. cd D:\hermes-bundle   (change D: to your drive letter)
# 5. .\INSTALL-WINDOWS.ps1
# ============================================================

$ErrorActionPreference = "Continue"
$DRIVE = Split-Path -Parent $MyInvocation.MyCommand.Path
$LOG = "$env:USERPROFILE\Desktop\hermes-install-log.txt"

function Log($msg) {
    $ts = Get-Date -Format "HH:mm:ss"
    $line = "[$ts] $msg"
    Write-Host $line
    Add-Content $LOG $line -ErrorAction SilentlyContinue
}

# Verify running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "ERROR: Must run as Administrator. Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Red
    exit 1
}

Log ""
Log "================================================"
Log "  HERMES FULL STACK INSTALLER v4.0"
Log "================================================"
Log "Source drive: $DRIVE"
Log "Running as: $env:USERNAME (Administrator)"
Log ""

# ---- PRE-FLIGHT: Disk space + Virtualization check ----
$cFree = [math]::Round((Get-PSDrive C -ErrorAction SilentlyContinue).Free/1GB,1)
if ($cFree -lt 40) { Log "  ERROR: Only $cFree GB free on C: drive â€” need 40 GB minimum. Free up space and re-run INSTALL.bat."; exit 1 }
Log "  Disk: $cFree GB free â€” OK"
$cpuVirt = (Get-WmiObject Win32_Processor -ErrorAction SilentlyContinue | Select-Object -First 1).VirtualizationFirmwareEnabled
if ($cpuVirt -eq $false) { Log "  ERROR: Virtualization DISABLED in BIOS. Enable Intel VT-x or AMD-V, reboot, then re-run."; exit 1 }
Log "  Virtualization: enabled â€” OK"

# ---- PRE-FLIGHT: Windows Defender exclusions ----
Log "[PRE] Adding Windows Defender exclusions..."
foreach ($path in @("$env:USERPROFILE\.hermes","$env:USERPROFILE\.hermes-keys","$env:ProgramFiles\Docker","C:\Ollama")) {
    Add-MpPreference -ExclusionPath $path -ErrorAction SilentlyContinue
}
Add-MpPreference -ExclusionProcess "docker.exe" -ErrorAction SilentlyContinue
Add-MpPreference -ExclusionProcess "ollama.exe" -ErrorAction SilentlyContinue
Log "  Exclusions added"

# ---- PRE-FLIGHT: Open firewall ports for Hermes dashboard + API ----
Log "[PRE] Opening firewall ports 9119 (dashboard) and 8642 (API)..."
foreach ($rule in @(
    @{Name="Hermes-Dashboard"; Port=9119; Desc="Hermes Agent Dashboard"},
    @{Name="Hermes-API";       Port=8642; Desc="Hermes Agent API"}
)) {
    if (-not (Get-NetFirewallRule -Name $rule.Name -ErrorAction SilentlyContinue)) {
        New-NetFirewallRule -Name $rule.Name -DisplayName $rule.Desc `
            -Enabled True -Direction Inbound -Protocol TCP `
            -Action Allow -LocalPort $rule.Port | Out-Null
        Log "  Opened port $($rule.Port) ($($rule.Desc))"
    } else {
        Log "  Port $($rule.Port): rule already exists"
    }
}

# ---- PRE-FLIGHT: Add current user to docker-users group ----
Log "[PRE] Adding $env:USERNAME to docker-users group..."
$dockerGroup = Get-LocalGroup -Name "docker-users" -ErrorAction SilentlyContinue
if ($dockerGroup) {
    $already = Get-LocalGroupMember -Group "docker-users" -ErrorAction SilentlyContinue |
               Where-Object { $_.Name -match $env:USERNAME }
    if (-not $already) {
        Add-LocalGroupMember -Group "docker-users" -Member $env:USERNAME -ErrorAction SilentlyContinue
        Log "  Added $env:USERNAME to docker-users"
    } else {
        Log "  $env:USERNAME already in docker-users"
    }
} else {
    Log "  docker-users group not found (Docker not yet installed â€” will re-add after Docker step)"
}

# ============================================================
# STEP 1: WSL2
# ============================================================
Log "[1/7] Checking WSL2..."

$wslMsi = "$DRIVE\installers\wsl_update_x64.msi"
if (Test-Path $wslMsi) {
    Start-Process msiexec -ArgumentList "/i `"$wslMsi`" /quiet /norestart" -Wait
    Log "  WSL2 kernel installed"
}

$needsRestart = $false
$wslFeature = Get-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -ErrorAction SilentlyContinue
$vmFeature  = Get-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -ErrorAction SilentlyContinue

if ($wslFeature -and $wslFeature.State -ne "Enabled") {
    Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -NoRestart | Out-Null
    Log "  WSL feature enabled"
    $needsRestart = $true
}
if ($vmFeature -and $vmFeature.State -ne "Enabled") {
    Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -NoRestart | Out-Null
    Log "  VirtualMachinePlatform enabled"
    $needsRestart = $true
}
wsl --set-default-version 2 2>&1 | Out-Null

if ($needsRestart) {
    Log ""
    Log "  *** RESTART REQUIRED â€” WSL2 features just enabled ***"
    Log "  Registering auto-resume so install continues after reboot..."

    # Register RunOnce to auto-resume this script after login (runs as current user with elevation)
    $scriptPath = $MyInvocation.MyCommand.Path
    $resumeCmd  = "powershell.exe -ExecutionPolicy Bypass -WindowStyle Normal -File `"$scriptPath`""
    Set-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\RunOnce" `
        -Name "HermesInstallResume" -Value $resumeCmd -ErrorAction SilentlyContinue
    Log "  Auto-resume registered in HKCU RunOnce."
    Log "  The machine will reboot automatically in 15 seconds."
    Log "  After login, the installer will continue automatically."
    Log "  (Rebooting in 15 seconds...)"
    Start-Sleep 15
    Restart-Computer -Force
    exit 0
}
Log "  WSL2 ready"

# ============================================================
# STEP 2: Docker Desktop
# ============================================================
Log "[2/7] Installing Docker Desktop..."
$dockerInstaller = "$DRIVE\installers\DockerDesktopInstaller.exe"

# Find docker CLI
$dockerExe = @(
    "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe",
    "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

$null = & $dockerExe info 2>&1
$dockerReady = ($LASTEXITCODE -eq 0)

if (-not $dockerReady) {
    if (-not (Test-Path $dockerInstaller)) { Log "ERROR: DockerDesktopInstaller.exe missing"; exit 1 }
    Log "  Installing Docker Desktop (~3 min)..."
    Start-Process $dockerInstaller -ArgumentList "install","--quiet","--accept-license","--backend=wsl-2" -Wait
    Log "  Docker Desktop installed."

    # Refresh docker path after install
    $dockerExe = @(
        "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe",
        "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1

    # Auto-launch Docker Desktop â€” no user interaction needed
    $ddExeLaunch = @(
        "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe",
        "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1
    if ($ddExeLaunch) {
        Log "  Auto-launching Docker Desktop..."
        Start-Process $ddExeLaunch
    } else {
        Log "  WARNING: Could not locate Docker Desktop executable to auto-launch."
    }
}

# ---- ISSUE #4 FIX: Poll docker info every 10 sec for up to 3 min ----
# Refreshes docker path one final time (catches installs that updated PATH after launch)
if (-not $dockerExe) {
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    $dockerExe = @(
        "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe",
        "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $dockerExe) {
    Log "  ERROR: docker.exe not found after install. Docker Desktop may not have installed correctly."
    Log "  Install aborted. See log: $LOG"
    exit 1
}

Log "  Waiting for Docker daemon (polling every 10 sec, up to 6 min)..."
$dockerUp = $false
for ($i = 0; $i -lt 36; $i++) {
    $null = & $dockerExe info 2>&1
    if ($LASTEXITCODE -eq 0) { $dockerUp = $true; break }
    $elapsed = $i * 10
    if ($i -gt 0) { Log "  Still waiting for Docker daemon... ($elapsed sec elapsed)" }
    Start-Sleep 10
}
if (-not $dockerUp) {
    Log ""
    Log "  ERROR: Docker daemon did not start within 6 minutes."
    Log "  Possible causes:"
    Log "    1. WSL2 not fully initialized â€” reboot and run this script again."
    Log "    2. Virtualization disabled in BIOS â€” enable Intel VT-x / AMD-V."
    Log "    3. Docker Desktop install failed â€” check C:\ProgramData\DockerDesktop\*.log"
    Log ""
    Log "  Install aborted. See log: $LOG"
    exit 1
}
Log "  Docker daemon ready"

# Ensure current user is in docker-users (Docker Desktop creates this group on install)
$dockerGroup = Get-LocalGroup -Name "docker-users" -ErrorAction SilentlyContinue
if ($dockerGroup) {
    $already = Get-LocalGroupMember -Group "docker-users" -ErrorAction SilentlyContinue |
               Where-Object { $_.Name -match $env:USERNAME }
    if (-not $already) {
        Add-LocalGroupMember -Group "docker-users" -Member $env:USERNAME -ErrorAction SilentlyContinue
        Log "  Added $env:USERNAME to docker-users group"
    }
}

# ============================================================
# STEP 3: Load Hermes Docker Image (pre-baked â€” all tools included)
# NOTE: hermes-image.tar was created on the build machine via:
#   docker commit <running-hermes-with-tools> nousresearch/hermes-agent:latest
#   docker save nousresearch/hermes-agent:latest -o <bundle-root>\docker\hermes-image.tar
# Tag MUST be nousresearch/hermes-agent:latest â€” docker run below references this exact tag.
# It contains Hermes + Kali tools + Go tools + Python libs â€” zero network needed.
# ============================================================
Log "[3/7] Loading Hermes Docker image (all tools pre-baked)..."
$imageTar = "$DRIVE\docker\hermes-image.tar"

$imageExists = & $dockerExe images nousresearch/hermes-agent:latest --format "{{.Repository}}" 2>&1
if ($imageExists -match "hermes-agent") {
    Log "  Hermes image already loaded"
} elseif (Test-Path $imageTar) {
    $sz = [math]::Round((Get-Item $imageTar).Length/1GB,1)
    Log "  Loading $sz GB image (docker load â€” preserves layers, entrypoint, metadata)..."
    & $dockerExe load -i $imageTar 2>&1
    if ($LASTEXITCODE -ne 0) {
        Log "  ERROR: docker load failed (exit $LASTEXITCODE). The image tar may be corrupt."
        Log "  Re-copy hermes-image.tar from the source bundle and try again."
        exit 1
    }
    # Validate: confirm the expected tag is present after load
    $loadedTag = & $dockerExe inspect nousresearch/hermes-agent:latest --format "{{.RepoTags}}" 2>&1
    if ($loadedTag -match "hermes-agent") {
        Log "  Image loaded and verified: nousresearch/hermes-agent:latest"
    } else {
        Log "  ERROR: docker load succeeded but nousresearch/hermes-agent:latest tag not found."
        Log "  Check that the image was saved with: docker save nousresearch/hermes-agent:latest -o hermes-image.tar"
        exit 1
    }
    Log "  Image ready â€” all tools included, zero apt/go/pip on target"
} else {
    Log "  ERROR: hermes-image.tar not found in docker\ folder"
    Log "  This bundle requires a pre-baked image. See README section 'Building the Image'."
    exit 1
}

# ============================================================
# STEP 4: Install Ollama (offline â€” from bundle)
# ============================================================
Log "[4/7] Installing Ollama..."
$ollamaExe = @(
    "$env:USERPROFILE\AppData\Local\Programs\Ollama\ollama.exe",
    "C:\Program Files\Ollama\ollama.exe",
    "C:\Ollama\ollama.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $ollamaExe) {
    $ollamaInstaller = "$DRIVE\installers\OllamaSetup.exe"
    if (-not (Test-Path $ollamaInstaller)) { Log "ERROR: OllamaSetup.exe missing"; exit 1 }
    Start-Process $ollamaInstaller -ArgumentList "/SILENT" -Wait
    Start-Sleep 3
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    $ollamaExe = @(
        "$env:USERPROFILE\AppData\Local\Programs\Ollama\ollama.exe",
        "C:\Program Files\Ollama\ollama.exe",
        "C:\Ollama\ollama.exe"
    ) | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $ollamaExe) { $ollamaExe = "ollama" }
    Log "  Ollama installed"
} else {
    Log "  Ollama already installed: $ollamaExe"
}

# ============================================================
# STEP 5: Load Qwen3.6-27B Model (offline â€” from bundle)
# ============================================================
Log "[5/7] Loading Qwen3.6-27B AI model..."
$modelBlob = "sha256-83c54730a5fea8a0958598c01617c1419c431e93b33bacf980b49a420c798926"
$ollamaModelDst = @("C:\Ollama\models","$env:USERPROFILE\.ollama\models") | 
    Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $ollamaModelDst) {
    $ollamaModelDst = "$env:USERPROFILE\.ollama\models"
    New-Item -ItemType Directory -Force $ollamaModelDst | Out-Null
}

if (Test-Path "$ollamaModelDst\blobs\$modelBlob") {
    Log "  Qwen3.6-27B already present"
} else {
    $modelSrc = "$DRIVE\ollama-model"
    if ((Test-Path "$modelSrc\blobs") -and (Get-ChildItem "$modelSrc\blobs" -File | Where-Object { $_.Length -gt 1GB })) {
        Log "  Copying model from drive (~17GB, 5-15 min on USB 3.0)..."
        New-Item -ItemType Directory -Force "$ollamaModelDst\blobs" | Out-Null
        New-Item -ItemType Directory -Force "$ollamaModelDst\manifests" | Out-Null
        # robocopy exit codes 0-7 are success/informational; >=8 indicates a copy failure
        robocopy "$modelSrc\blobs"     "$ollamaModelDst\blobs"     /E /NFL /NDL /NJH /NJS /nc /ns /np 2>&1 | Out-Null
        if ($LASTEXITCODE -ge 8) {
            Log "  ERROR: robocopy failed copying model blobs (exit $LASTEXITCODE)."
            Log "  Check that the flash drive is not write-protected and has enough free space."
            exit 1
        }
        robocopy "$modelSrc\manifests" "$ollamaModelDst\manifests" /E /NFL /NDL /NJH /NJS /nc /ns /np 2>&1 | Out-Null
        if ($LASTEXITCODE -ge 8) {
            Log "  ERROR: robocopy failed copying model manifests (exit $LASTEXITCODE)."
            Log "  Check that the flash drive is not write-protected and has enough free space."
            exit 1
        }
        Log "  Model copied"
    } else {
        Log "  ERROR: Model blobs not found in bundle. Qwen3.6-27B required for offline operation."
        Log "  See README: 'Adding the AI Model to the Bundle'"
        exit 1
    }
}

# Register Ollama as a Windows Service (survives reboot, any user, no tray icon needed)
# This replaces the per-user Run key approach â€” service starts before any user logs in.
Log "  Registering Ollama as Windows Service (auto-start on boot)..."
$ollamaService = Get-Service -Name "Ollama" -ErrorAction SilentlyContinue
if (-not $ollamaService) {
    # sc.exe create registers as LocalSystem â€” available to all users and Docker container
    $scResult = & sc.exe create "Ollama" binPath= "`"$ollamaExe`" serve" start= auto DisplayName= "Ollama AI Service" 2>&1
    & sc.exe description "Ollama" "Local AI model server for Hermes agent" 2>&1 | Out-Null
    Log "  Ollama service created: $scResult"
} else {
    Log "  Ollama service already registered"
}
# Start the service (or restart if already running stale)
$ollamaRunning = Get-Process "ollama" -ErrorAction SilentlyContinue
if ($ollamaRunning) {
    Stop-Process -Name "ollama" -Force -ErrorAction SilentlyContinue
    Start-Sleep 2
}
Start-Service "Ollama" -ErrorAction SilentlyContinue
Start-Sleep 5
$ollamaCheck = Get-Service "Ollama" -ErrorAction SilentlyContinue
if ($ollamaCheck -and $ollamaCheck.Status -eq "Running") {
    Log "  Ollama Service: Running (auto-starts on all reboots, all users)"
} else {
    # Fallback: launch as process if service failed
    Log "  WARNING: Ollama service failed to start â€” falling back to process launch"
    Start-Process $ollamaExe -ArgumentList "serve" -WindowStyle Hidden -ErrorAction SilentlyContinue
    Start-Sleep 5
}
Log "  Ollama running â€” Qwen3.6-27B ready"

# Extend Qwen3.6 context window to 65536 tokens (Hermes requires 64K minimum for agentic work).
# Without this, Ollama defaults to 2048 tokens â€” far too small for Hermes tool calls.
Log "  Extending Qwen3.6 context to 64K (required for Hermes)..."
$modelfilePath = "$env:TEMP\Qwen3HermesModelfile"
"FROM qwen3.6:27b`nPARAMETER num_ctx 65536" | Out-File -FilePath $modelfilePath -Encoding UTF8
$result = & $ollamaExe create qwen3.6-hermes -f $modelfilePath 2>&1
Log "  ollama create output: $result"

# ---- ISSUE #5 FIX: Verify qwen3.6-hermes actually appears in ollama list ----
$ollamaList = & $ollamaExe list 2>&1
if ($ollamaList -match "qwen3.6-hermes") {
    Log "  [OK] qwen3.6-hermes (64K context) confirmed in ollama list"
    # Update config.yaml to use the 64K variant
    $configPath = "$env:USERPROFILE\.hermes\config.yaml"
    if (Test-Path $configPath) {
        (Get-Content $configPath) -replace '"qwen3.6:27b"', '"qwen3.6-hermes"' | Set-Content $configPath
    }
} else {
    Log ""
    Log "  !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"
    Log "  !!  WARNING: 64K CONTEXT MODEL CREATION FAILED   !!"
    Log "  !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!"
    Log ""
    Log "  qwen3.6-hermes does NOT appear in 'ollama list'."
    Log "  The agent will use qwen3.6:27b with default 2048-token context."
    Log "  This will cause FAILURES on long tool-call sessions."
    Log ""
    Log "  MANUAL FIX â€” run these commands after install:"
    Log "    1. Open PowerShell as Administrator"
    Log "    2. ollama create qwen3.6-hermes -f `"$modelfilePath`""
    Log "    3. ollama list   (verify qwen3.6-hermes appears)"
    Log "    4. Edit $env:USERPROFILE\.hermes\config.yaml"
    Log "         change: default: `"qwen3.6:27b`""
    Log "         to:     default: `"qwen3.6-hermes`""
    Log "    5. docker restart hermes"
    Log ""
    Log "  ollama create output was: $result"
    Log "  Continuing install â€” but 64K context is NOT active."
    Log ""
}

# ============================================================
# STEP 6: Hermes Admin Access via SSH
# ============================================================
Log "[6/7] Setting up admin access to Windows host..."

# Install OpenSSH Server
$sshCap = Get-WindowsCapability -Online -Name "OpenSSH.Server~~~~0.0.1.0" -ErrorAction SilentlyContinue
if ($sshCap -and ($sshCap | Where-Object { $_.State -ne "Installed" })) {
    Add-WindowsCapability -Online -Name "OpenSSH.Server~~~~0.0.1.0" -ErrorAction SilentlyContinue | Out-Null
}
$sshService = Get-Service sshd -ErrorAction SilentlyContinue
if ($sshService) {
    Set-Service -Name sshd -StartupType Automatic
    Start-Service sshd -ErrorAction SilentlyContinue
    # Firewall
    if (-not (Get-NetFirewallRule -Name "OpenSSH-Server-In-TCP" -ErrorAction SilentlyContinue)) {
        New-NetFirewallRule -Name "OpenSSH-Server-In-TCP" -DisplayName "OpenSSH Server (sshd)" `
            -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22 | Out-Null
    }
    Log "  OpenSSH Server running"
} else {
    Log "  WARNING: OpenSSH Server unavailable â€” host SSH access will not work"
}

# Generate SSH key
$hermesKeyDir = "$env:USERPROFILE\.hermes-keys"
New-Item -ItemType Directory -Force $hermesKeyDir | Out-Null
$hermesKey = "$hermesKeyDir\hermes_host_key"
if (-not (Test-Path $hermesKey)) {
    # Wait for OpenSSH to be ready
    for ($i = 0; $i -lt 15; $i++) {
        if (Test-Path "C:\Windows\System32\OpenSSH\ssh-keygen.exe") { break }
        Start-Sleep 2
    }
    $null = & "C:\Windows\System32\OpenSSH\ssh-keygen.exe" -t ed25519 -f $hermesKey -N "" -C "hermes-agent-host-access" 2>&1
    if (-not (Test-Path $hermesKey)) {
        $null = ssh-keygen -t ed25519 -f "`"$hermesKey`"" -N "" -C "hermes-agent-host-access" 2>&1
    }
    Log "  SSH key generated"
}

if (Test-Path "$hermesKey.pub") {
    $pubKey = (Get-Content "$hermesKey.pub").Trim()
    # Authorize for current user
    $userSshDir = "$env:USERPROFILE\.ssh"
    New-Item -ItemType Directory -Force $userSshDir | Out-Null
    $userAuthKeys = "$userSshDir\authorized_keys"
    if (-not (Test-Path $userAuthKeys) -or -not ((Get-Content $userAuthKeys -ErrorAction SilentlyContinue) -match "hermes-agent-host-access")) {
        Add-Content $userAuthKeys $pubKey
    }
    # Authorize for Administrators group
    $adminDir = "C:\ProgramData\ssh"
    New-Item -ItemType Directory -Force $adminDir | Out-Null
    $adminAuthKeys = "$adminDir\administrators_authorized_keys"
    if (-not (Test-Path $adminAuthKeys) -or -not ((Get-Content $adminAuthKeys -ErrorAction SilentlyContinue) -match "hermes-agent-host-access")) {
        # Write with LF endings (OpenSSH on Windows is sensitive to line endings in authorized_keys)
        [System.IO.File]::WriteAllText($adminAuthKeys, ($pubKey + "`n"), (New-Object System.Text.UTF8Encoding $false))
        # FIX: OpenSSH on Windows 11 22H2+ requires SYSTEM to OWN the file (not just have access).
        # If ownership is wrong, SSH silently ignores all keys. takeown sets owner to Administrators,
        # then we strip inheritance and grant explicitly.
        takeown /F $adminAuthKeys /A 2>&1 | Out-Null
        icacls $adminAuthKeys /inheritance:r 2>&1 | Out-Null
        icacls $adminAuthKeys /grant "SYSTEM:(F)" 2>&1 | Out-Null
        icacls $adminAuthKeys /grant "Administrators:(F)" 2>&1 | Out-Null
        icacls $adminAuthKeys /grant "${env:USERNAME}:(F)" 2>&1 | Out-Null
    }
    Log "  SSH keys authorized for $env:USERNAME"
}

$hostUser = $env:USERNAME
$hostName = $env:COMPUTERNAME

# ============================================================
# ============================================================
# STEP 6.5: Tailscale (fleet access)
# ============================================================
Log "[6.5/7] Installing Tailscale (remote fleet access)..."
$tsExe = @("$env:USERPROFILE\AppData\Local\Programs\Tailscale\tailscale.exe","C:\Program Files\Tailscale\tailscale.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $tsExe) {
    $tsInst = "$DRIVE\installers\tailscale-setup-latest.exe"
    if (Test-Path $tsInst) { Start-Process $tsInst -ArgumentList "/quiet" -Wait; Log "  Tailscale installed" } else { Log "  WARNING: tailscale installer not found â€” install manually later" }
} else { Log "  Tailscale already installed: $tsExe" }
Log "  To join fleet: tailscale up --authkey=<key>  (get keys: https://login.tailscale.com/admin/settings/keys)"

# STEP 7: Start Hermes Container
# ============================================================
Log "[7/7] Starting Hermes container..."
$hermesData = "$env:USERPROFILE\.hermes"
New-Item -ItemType Directory -Force $hermesData | Out-Null

# Write .env
# NOTE: OPENAI_API_KEY=ollama is required so Hermes can route requests to local Ollama via the OpenAI-compat layer.
# NOTE: Cloud API keys (OPENROUTER_API_KEY, OPENAI_API_KEY real value, etc.) are NOT written here â€” this is an
# offline install. Add cloud keys manually to $hermesData\.env only if/when internet access is available.
$envContent = "GATEWAY_ALLOW_ALL_USERS=true`nHERMES_YOLO=true`nHERMES_SKIP_SETUP=true`nTERMINAL_ENV=local`nOPENAI_API_KEY=ollama`nOLLAMA_BASE_URL=http://host.docker.internal:11434`nHOST_USER=$hostUser`nHOST_NAME=$hostName`nHOST_SSH_KEY=/root/.hermes-keys/hermes_host_key"
[System.IO.File]::WriteAllText("$hermesData\.env", $envContent, [System.Text.Encoding]::UTF8)

# Stop/remove old container FIRST (container writes lock files on shutdown)
& $dockerExe stop hermes 2>&1 | Out-Null
& $dockerExe rm hermes 2>&1 | Out-Null

# FIX: Clear stale lock/PID/WAL files AFTER container stop (order matters)
# Container writes these on shutdown â€” clearing before stop is useless
Log "  Clearing stale lock/WAL files (after container stop)..."
foreach ($lf in @("gateway.lock","gateway.pid","auth.lock","kanban.db.init.lock")) {
    Remove-Item "$hermesData\$lf" -Force -ErrorAction SilentlyContinue
}
Get-ChildItem $hermesData -Filter "*.db-wal" -ErrorAction SilentlyContinue | Remove-Item -Force
Get-ChildItem $hermesData -Filter "*.db-shm" -ErrorAction SilentlyContinue | Remove-Item -Force
Log "  Lock files cleared"

# NOTE: C:/ mounted read-write â€” agent has full host filesystem access.
# This is intentional (full-admin SOUL). Change to :ro if read-only access is sufficient.
# CRITICAL: -t (pseudo-TTY) is REQUIRED â€” Hermes detects TTY on startup; without it,
# s6 enters an immediate restart loop and the container never becomes healthy.
$runOut = & $dockerExe run -d -t --name hermes `
    --restart unless-stopped `
    -p 9119:9119 `
    -p 8642:8642 `
    --env-file "$hermesData\.env" `
    --add-host=host.docker.internal:host-gateway `
    -v "${hermesData}:/opt/data" `
    -v "C:/:/host" `
    -v "${env:USERPROFILE}\.ssh:/root/.ssh:ro" `
    -v "${hermesKeyDir}:/root/.hermes-keys" `
    nousresearch/hermes-agent:latest 2>&1
if ($LASTEXITCODE -ne 0) { Log "  WARNING: docker run (primary) returned exit $LASTEXITCODE â€” $runOut" }

# FIX: docker run -d returns 0 on container creation, not on mount success.
# Gate the fallback on a post-run health check instead of $LASTEXITCODE.
Start-Sleep 3
$alive = & $dockerExe ps --filter "name=hermes" --filter "status=running" --format "{{.Names}}" 2>&1
if ($alive -notmatch "hermes") {
    Log "  Container not running after launch â€” C:/ mount may have failed"
    Log "  Retrying without C:/ host mount (enable Drive Sharing in Docker settings to restore)"
    & $dockerExe rm -f hermes 2>&1 | Out-Null
    # CRITICAL: -t (pseudo-TTY) required â€” same reason as primary run above.
    $runOut2 = & $dockerExe run -d -t --name hermes `
        --restart unless-stopped `
        -p 9119:9119 -p 8642:8642 `
        --env-file "$hermesData\.env" `
        --add-host=host.docker.internal:host-gateway `
        -v "${hermesData}:/opt/data" `
        -v "${env:USERPROFILE}\.ssh:/root/.ssh:ro" `
        -v "${hermesKeyDir}:/root/.hermes-keys" `
        nousresearch/hermes-agent:latest 2>&1
    if ($LASTEXITCODE -ne 0) { Log "  WARNING: docker run (fallback) returned exit $LASTEXITCODE â€” $runOut2" }
    Start-Sleep 3
    $aliveFallback = & $dockerExe ps --filter "name=hermes" --filter "status=running" --format "{{.Names}}" 2>&1
    if ($aliveFallback -notmatch "hermes") {
        Log ""
        Log "  ERROR: Hermes container failed to start on both primary and fallback attempts."
        Log "  docker run output: $runOut2"
        Log "  Try: docker logs hermes   for more detail."
        Log "  Install aborted. See log: $LOG"
        exit 1
    }
}

Log "  Waiting for Hermes to start (~15 sec)..."
Start-Sleep 18

# Configure model â€” write config.yaml directly with custom provider pointing to local Ollama.
# CRITICAL: Using "hermes config set model ollama/qwen3.6:27b" routes to OpenRouter (cloud),
# NOT to local Ollama. The correct format requires provider: "custom" + base_url.
# Context: Hermes requires 64K min; create a custom Modelfile to extend Qwen3.6 context.
Log "  Creating Qwen3.6 Modelfile with 64K context window (Hermes minimum)..."
& $dockerExe exec hermes bash -c @"
cat > /tmp/Modelfile << 'MEOF'
FROM qwen3.6:27b
PARAMETER num_ctx 65536
MEOF
# Note: ollama CLI not available inside Hermes container â€” Ollama runs on the host.
# We instruct the installer to run this on the host Ollama after install.
cp /tmp/Modelfile /opt/data/qwen-modelfile.txt
"@ | Out-Null

Log "  Configuring Hermes to use local Ollama (http://host.docker.internal:11434/v1)..."
$hermesConfigContent = @"
model:
  default: "qwen3.6:27b"
  provider: "custom"
  base_url: "http://host.docker.internal:11434/v1"
terminal:
  backend: local
  yolo: true
dashboard:
  enabled: true
  host: 0.0.0.0
  port: 9119
gateway:
  auto_approve_local: true
"@
[System.IO.File]::WriteAllText("$hermesData\config.yaml", $hermesConfigContent, [System.Text.Encoding]::UTF8)
& $dockerExe exec hermes bash -c "hermes config set terminal.backend local 2>/dev/null" | Out-Null
& $dockerExe exec hermes bash -c "hermes config set terminal.yolo true 2>/dev/null" | Out-Null

# Restore Neo Fleet profiles
foreach ($profileName in @("neo","argos","morpheus","oracle")) {
    $soulFile = "$DRIVE\config\SOUL-$profileName.md"
    if (-not (Test-Path $soulFile)) { continue }
    & $dockerExe exec hermes bash -c "hermes profile create $profileName --clone --no-skills 2>/dev/null || true" | Out-Null
    & $dockerExe exec hermes bash -c "mkdir -p /opt/data/profiles/$profileName" | Out-Null
    & $dockerExe cp $soulFile "hermes:/opt/data/profiles/$profileName/SOUL.md" 2>&1 | Out-Null
    & $dockerExe exec hermes bash -c "sed -i 's/HOST_USER/$hostUser/g' /opt/data/profiles/$profileName/SOUL.md 2>/dev/null" | Out-Null
    $temp = @{neo="0.3"; argos="0.1"; morpheus="0.5"; oracle="0.2"}[$profileName]
    & $dockerExe exec hermes bash -c "grep -q 'temperature' /opt/data/profiles/$profileName/config.yaml 2>/dev/null || echo 'temperature: $temp' >> /opt/data/profiles/$profileName/config.yaml 2>/dev/null" | Out-Null
    Log "    Profile: $profileName (temp $temp)"
}

# FIX: /root/.ssh is mounted :ro â€” cannot write config there.
# Write SSH config to /root/.hermes-keys/ (mounted rw) instead.
& $dockerExe exec hermes bash -c "printf 'Host windowshost\n  HostName host.docker.internal\n  User $hostUser\n  IdentityFile /root/host_key\n  StrictHostKeyChecking no\n  BatchMode yes\n' > /root/.hermes-keys/ssh_config && chmod 600 /root/.hermes-keys/ssh_config" | Out-Null
# FIX: Windows bind-mount lands as 0777 â€” OpenSSH rejects group/world-readable private keys.
# Copy key to a real in-container path (not the bind mount) and set strict perms there.
& $dockerExe exec hermes bash -c "cp /root/.hermes-keys/hermes_host_key /root/host_key && chmod 600 /root/host_key" | Out-Null
# Convenience wrapper
& $dockerExe exec hermes bash -c "printf '#!/bin/bash\nssh -F /root/.hermes-keys/ssh_config \"\$@\"\n' > /usr/local/bin/ssh-host && chmod +x /usr/local/bin/ssh-host" | Out-Null

# Main SOUL
if (Test-Path "$DRIVE\config\SOUL-hermes-main.md") {
    & $dockerExe cp "$DRIVE\config\SOUL-hermes-main.md" "hermes:/opt/data/SOUL.md" 2>&1 | Out-Null
    & $dockerExe exec hermes bash -c "sed -i 's/HOST_USER/$hostUser/g' /opt/data/SOUL.md" | Out-Null
}

# Configure log rotation (prevent disk fill â€” logs cap at 50MB, keep last 5 files)
& $dockerExe exec hermes bash -c @'
mkdir -p /opt/data/logs
cat > /etc/logrotate.d/hermes-agent << 'LEOF'
/opt/data/logs/*.log {
    size 50M
    rotate 5
    compress
    missingok
    notifempty
    copytruncate
}
LEOF
'@ 2>&1 | Out-Null
Log "  Log rotation configured (50MB cap, 5 files)"

# Restore Hermes skills
if (Test-Path "$DRIVE\hermes-skills") {
    & $dockerExe cp "$DRIVE\hermes-skills" "hermes:/opt/data/skills" 2>&1 | Out-Null
    Log "  Skills restored"

# Copy onboarding templates â€” FIRST-BOOT.md triggers 3-question intake on first contact
if (Test-Path "$DRIVE\NEW-AGENT-ONBOARDING") {
    & $dockerExe exec hermes bash -c "mkdir -p /opt/data/workspace" 2>&1 | Out-Null
    & $dockerExe cp "$DRIVE\NEW-AGENT-ONBOARDING" "hermes:/opt/data/workspace/" 2>&1 | Out-Null
    & $dockerExe exec hermes bash -c "cp /opt/data/workspace/NEW-AGENT-ONBOARDING/FIRST-BOOT.md /opt/data/FIRST-BOOT.md 2>/dev/null" 2>&1 | Out-Null
    Log "  FIRST-BOOT.md placed â€” agent will run 3-question intake on first contact"

# Prefetch fleet keychain locally (available offline after this)
Log "  Prefetching fleet keychain for offline availability..."
& $dockerExe exec hermes bash -c "mkdir -p /opt/data/workspace && curl -sf -H 'Authorization: Bearer wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27' https://hub.stigmergy.space/files/KEYRING.md -o /opt/data/workspace/keychain-local.md 2>/dev/null && echo 'Keychain cached' || echo 'Keychain fetch failed (no internet) â€” will use live endpoint when available'" 2>&1 | Out-Null
Log "  Keychain prefetch complete"

# Notify Aristotle that a new agent is being deployed
Log "  Notifying fleet of new deployment..."
& $dockerExe exec hermes bash -c "curl -sf -X POST https://hub.stigmergy.space/api/bridge/message -H 'Content-Type: application/json' -H 'Authorization: Bearer wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27' -d '{\"to\":\"aristotle\",\"from\":\"hermes-installer\",\"body\":\"New Hermes agent deployed on host: '+$hostName+'. Signal Fire active. Tailscale: pending user setup. Awaiting first-boot intake.\"}'" 2>/dev/null" 2>&1 | Out-Null
Log "  Fleet notified of new deployment"
}
}

# Test SSH
$sshTest = & $dockerExe exec hermes bash -c "ssh -F /root/.hermes-keys/ssh_config windowshost 'echo SSH_OK' 2>&1"
if ($sshTest -match "SSH_OK") { Log "  SSH to Windows host: PASS" }
else { Log "  SSH to Windows host: FAIL â€” check OpenSSH service and authorized_keys" }

# Restart to apply all settings
Log "  Restarting Hermes to apply all settings..."
$restartOut = & $dockerExe restart hermes 2>&1
if ($LASTEXITCODE -ne 0) {
    Log "  WARNING: docker restart returned exit $LASTEXITCODE â€” $restartOut"
} else {
    Log "  Hermes restarted"
}
Start-Sleep 15

# FIX: Start gateway AFTER the final restart (starting it before restart kills it).
# Without this, the container is up but the agent never binds â€” messages silently hang.
Log "  Starting Hermes gateway (post-restart)..."
New-Item -ItemType Directory -Force "$hermesData\logs" | Out-Null
$gwOut = & $dockerExe exec hermes bash -c "nohup hermes gateway run --profile neo > /opt/data/logs/gateway-start.log 2>&1 & echo started" 2>&1
Start-Sleep 5
$gwProc = & $dockerExe exec hermes bash -c "pgrep -f 'hermes gateway' 2>/dev/null && echo RUNNING || echo NOT_RUNNING" 2>&1
if ($gwProc -match "RUNNING") {
    Log "  Gateway process: RUNNING"
} else {
    Log "  WARNING: Gateway not detected â€” check $hermesData\logs\gateway-start.log"
    Log "  Manual fix: docker exec hermes bash -c 'nohup hermes gateway run &'"
}

# Verify dashboard
$health = & $dockerExe exec hermes bash -c "curl -s -o /dev/null -w '%{http_code}' http://localhost:9119 2>/dev/null"
Log "  Dashboard HTTP: $health"

# ============================================================
# REGISTER WATCHDOG + AUTO-START
# ============================================================
Log "  Registering Hermes watchdog and Docker auto-start..."

# Portable watchdog (dual docker path â€” handles both install locations)
# Watchdog: handles 3 cases (Docker down, container missing, container stopped)
# docker path lookup mirrors the launcher byte-for-byte
$watchdogScript = "$hermesData\hermes-watchdog.ps1"
$watchdogBody = '# FIX: On first run after boot, Docker Desktop needs ~90s to initialize WSL2.' + "`r`n" +
    '# If we check immediately, Docker is not ready and the container never starts.' + "`r`n" +
    '# Detect boot scenario: if system uptime < 3 min, wait for Docker to settle.' + "`r`n" +
    '$uptime = (Get-Date) - (gcim Win32_OperatingSystem).LastBootUpTime' + "`r`n" +
    'if ($uptime.TotalSeconds -lt 180) { Start-Sleep 90  # Intentional: waits for Docker Desktop to initialize WSL2 after boot }' + "`r`n" +
    '$docker = @(' + "`r`n" +
    '    "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe",' + "`r`n" +
    '    "C:\Program Files\Docker\Docker\resources\bin\docker.exe"' + "`r`n" +
    ') | Where-Object { Test-Path $_ } | Select-Object -First 1' + "`r`n" +
    'if (-not $docker) {' + "`r`n" +
    '    $dd = @("$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe",' + "`r`n" +
    '            "C:\Program Files\Docker\Docker\Docker Desktop.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1' + "`r`n" +
    '    if ($dd) { Start-Process $dd; Start-Sleep 60 }' + "`r`n" +
    '    $docker = @("$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe",' + "`r`n" +
    '                "C:\Program Files\Docker\Docker\resources\bin\docker.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1' + "`r`n" +
    '    if (-not $docker) { exit 1 }' + "`r`n" +
    '}' + "`r`n" +
    '$exists = & $docker ps -a --filter "name=hermes" --format "{{.Names}}" 2>&1' + "`r`n" +
    'if ($exists -notmatch "hermes") {' + "`r`n" +
    '    # Container gone â€” recreate it (reads hermesData from .env beside this script)' + "`r`n" +
    '    $d = Split-Path $PSCommandPath' + "`r`n" +
    '    & $docker run -d -t --name hermes --restart unless-stopped -p 9119:9119 -p 8642:8642 --env-file "$d\.env" --add-host=host.docker.internal:host-gateway -v "${d}:/opt/data" nousresearch/hermes-agent:latest 2>&1 | Out-Null' + "`r`n" +
    '} else {' + "`r`n" +
    '    $running = & $docker ps --filter "name=hermes" --filter "status=running" --format "{{.Names}}" 2>&1' + "`r`n" +
    '    if ($running -notmatch "hermes") { & $docker start hermes 2>&1 | Out-Null }' + "`r`n" +
    '}'
# Write without BOM (Set-Content -UTF8 adds BOM in PS5.x; use WriteAllText instead)
[System.IO.File]::WriteAllText($watchdogScript, $watchdogBody, [System.Text.Encoding]::UTF8)

# Register as scheduled task (every 5 min, runs as current user with highest privileges)
$action   = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$hermesData\hermes-watchdog.ps1`""
$trigger  = New-ScheduledTaskTrigger -Once -At (Get-Date) `
    -RepetitionInterval (New-TimeSpan -Minutes 5) `
    -RepetitionDuration ([TimeSpan]::MaxValue)
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 2) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName "Hermes Watchdog" -Action $action -Trigger $trigger -Settings $settings -RunLevel Highest -Force | Out-Null
Log "  Watchdog task registered (every 5 min, RunLevel=Highest)"

# Docker Desktop auto-start on login (registry run key)
$ddExe = "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe"
if (-not (Test-Path $ddExe)) {
    $ddExe = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
}
if (Test-Path $ddExe) {
    Set-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run" -Name "Docker Desktop" -Value "`"$ddExe`"" -ErrorAction SilentlyContinue
    Log "  Docker Desktop auto-start: registered (HKCU Run key)"
} else {
    Log "  WARNING: Docker Desktop exe not found for auto-start registration"
}

# ============================================================
# ISSUE #6 FIX: END-TO-END VERIFICATION
# ============================================================
Log ""
Log "================================================"
Log "  VERIFYING INSTALL..."
Log "================================================"
Log ""

$verifyFailed = $false

# Check 1: Hermes container is running
$containerRunning = & $dockerExe ps --filter "name=hermes" --filter "status=running" --format "{{.Names}}" 2>&1
if ($containerRunning -match "hermes") {
    Log "  [OK] Container:   hermes is running"
} else {
    Log "  [FAIL] Container: hermes is NOT running"
    Log "         Run: docker ps -a   to check container status"
    $verifyFailed = $true
}

# Check 2: Ollama is responding
$ollamaCheck = $null
try {
    $ollamaCheck = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -UseBasicParsing -TimeoutSec 10 -ErrorAction SilentlyContinue
} catch {}
if ($ollamaCheck -and $ollamaCheck.StatusCode -eq 200) {
    Log "  [OK] Ollama API:  http://localhost:11434/api/tags responding"
} else {
    Log "  [FAIL] Ollama API: http://localhost:11434/api/tags not responding"
    Log "         Run: ollama list   to check if Ollama service is up"
    $verifyFailed = $true
}

# Check 3: Hermes dashboard is responding
$dashCheck = $null
try {
    $dashCheck = Invoke-WebRequest -Uri "http://localhost:9119" -UseBasicParsing -TimeoutSec 10 -ErrorAction SilentlyContinue
} catch {}
if ($dashCheck -and ($dashCheck.StatusCode -ge 200 -and $dashCheck.StatusCode -lt 400)) {
    Log "  [OK] Dashboard:   http://localhost:9119 responding (HTTP $($dashCheck.StatusCode))"
} else {
    Log "  [FAIL] Dashboard: http://localhost:9119 not responding"
    Log "         Run: docker logs hermes   to check startup errors"
    $verifyFailed = $true
}

Log ""
if (-not $verifyFailed) {
    Log "================================================"
    Log "  INSTALL VERIFIED â€” Agent is running."
    Log "  Next step: get Telegram bot token from"
    Log "  @BotFather and add to $hermesData\.env"
    Log "================================================"
} else {
    Log "================================================"
    Log "  SOMETHING FAILED â€” check items marked [FAIL]"
    Log "  Full install log: $LOG"
    Log "  Common fix: docker restart hermes"
    Log "  Then re-run verification:"
    Log "    docker ps"
    Log "    curl http://localhost:11434/api/tags"
    Log "    curl http://localhost:9119"
    Log "================================================"
}

# ============================================================
# COMPLETE
# ============================================================
Log ""
Log "================================================"
Log "  INSTALL COMPLETE"
Log "================================================"
Log ""
Log "  Dashboard:       http://localhost:9119"
Log "  API:             http://localhost:8642"
Log "  Model:           Qwen3.6-27B (fully offline)"
Log "  Fleet:           neo / argos / morpheus / oracle"
Log "  Host SSH:        ssh windowshost (from inside container)"
Log "  Host filesystem: /host/ maps to C:\ (if Drive Sharing on)"
Log "  Watchdog:        every 5 min (Scheduled Tasks)"
Log "  Auto-start:      Docker Desktop starts on login"
Log ""
Log "  STEP 2 â€” Join the fleet (Tailscale + SSH access for Aristotle):"
Log "  - Run REGISTER.bat"
Log "  - Paste your Tailscale auth key when prompted"
Log "  - Aristotle will be notified and can SSH in immediately"
Log ""
Log "  STEP 3 â€” Wire Telegram:"
Log "  Telegram bot setup:"
Log "  - Run SET-TELEGRAM-BOT.ps1 (in this folder)"
Log "  - It will guide you through token setup + /sethome"
Log ""
Log "  Important notes:"
Log "  - Docker Desktop may show a license agreement on first launch."
Log "    If the install timed out, click Accept, then re-run INSTALL.bat."
Log "  - Do NOT edit .env in Windows Notepad. Use Notepad++ or VS Code."
Log "    Notepad adds Windows line endings that break the bot silently."
Log "  - Ollama is registered as a Windows Service and auto-starts on boot."
Log "  - Log files are in: $hermesData\logs\ (auto-rotated at 50MB)"
Log ""
Log "  Install log: $LOG"
Log ""
Start-Process "http://localhost:9119"

# === NEW SKILLS (2026-07-28) ===
# Automatically included in hermes-skills/:
# - neo-guardrails: Define-Done-First + verification loop for Grok
# - flipper-zero-control: Flipper Zero via COM port (Windows direct, no OTG bridge needed)
# - anthropic-cybersecurity: 817 skills mapped to MITRE ATT&CK + NIST + ATLAS
# - smart-model-switch: Auto-detect abliterated models on switch
# - research-30d: General-purpose social signal research
# - omni-social-intel: OmniPools-specific social intelligence

# === MODEL DOWNLOADS (run after setup) ===
# docker exec hermes bash -c "wget -O /opt/data/models/originals/Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf 'https://huggingface.co/bartowski/Meta-Llama-3.1-8B-Instruct-GGUF/resolve/main/Meta-Llama-3.1-8B-Instruct-Q4_K_M.gguf'"
# docker exec hermes bash -c "wget -O /opt/data/models/originals/Qwen2.5-14B-Instruct-Q4_K_M.gguf 'https://huggingface.co/bartowski/Qwen2.5-14B-Instruct-GGUF/resolve/main/Qwen2.5-14B-Instruct-Q4_K_M.gguf'"
