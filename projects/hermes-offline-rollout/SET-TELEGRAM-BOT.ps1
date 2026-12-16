# ============================================================
# HERMES — Telegram Bot Setup
# Run this AFTER INSTALL.bat completes.
# Gets a bot token from @BotFather and wires it into Hermes.
#
# How to run:
#   Right-click SET-TELEGRAM-BOT.ps1 > Run with PowerShell
#   OR from CMD: powershell -ExecutionPolicy Bypass -File SET-TELEGRAM-BOT.ps1
# ============================================================

$ErrorActionPreference = "Continue"
$hermesData = "$env:USERPROFILE\.hermes"

# Find docker
$dockerExe = @(
    "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe",
    "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

function Log($msg) { Write-Host $msg }
function Fail($msg) { Write-Host "[ERROR] $msg" -ForegroundColor Red; Read-Host "Press Enter to exit"; exit 1 }

Log ""
Log "================================================"
Log "  HERMES — Telegram Bot Setup"
Log "================================================"
Log ""

# --- Pre-flight: verify container is running ---
if (-not $dockerExe) { Fail "Docker not found. Run INSTALL.bat first." }
$alive = & $dockerExe ps --filter "name=hermes" --filter "status=running" --format "{{.Names}}" 2>&1
if ($alive -notmatch "hermes") {
    Log "Hermes container is not running. Attempting to start..."
    & $dockerExe start hermes 2>&1 | Out-Null
    Start-Sleep 10
    $alive = & $dockerExe ps --filter "name=hermes" --filter "status=running" --format "{{.Names}}" 2>&1
    if ($alive -notmatch "hermes") { Fail "Container failed to start. Run INSTALL.bat first." }
}
Log "[OK] Hermes container is running"
Log ""

# --- Step 1: Get bot token ---
Log "STEP 1: Get a Telegram bot token"
Log "  1. Open Telegram and search for @BotFather"
Log "  2. Send: /newbot"
Log "  3. Choose a name (e.g. My Hermes)"
Log "  4. Choose a username ending in 'bot' (e.g. my_hermes_bot)"
Log "  5. Copy the token it gives you (looks like: 123456:ABC-DEF...)"
Log ""
$token = Read-Host "Paste your bot token here"
$token = $token.Trim()

if ($token.Length -lt 20 -or $token -notmatch '^\d+:') {
    Fail "That doesn't look like a valid Telegram bot token. Expected format: 123456789:ABC-DEFGHIJ..."
}
Log ""
Log "[OK] Token format looks valid"

# --- Step 2: Write .env with LF line endings (CRITICAL — Notepad would write CRLF) ---
Log "STEP 2: Writing .env with bot token..."
$envPath = "$hermesData\.env"
$existingEnv = ""
if (Test-Path $envPath) {
    $existingEnv = [System.IO.File]::ReadAllText($envPath) -replace "`r`n", "`n" -replace "`r", "`n"
}

# Remove any existing TELEGRAM_BOT_TOKEN line
$newEnv = ($existingEnv -split "`n" | Where-Object { $_ -notmatch '^TELEGRAM_BOT_TOKEN=' }) -join "`n"
$newEnv = $newEnv.TrimEnd("`n") + "`nTELEGRAM_BOT_TOKEN=$token`n"

# Write with LF line endings and no BOM (CRLF breaks bash env parsing in container)
[System.IO.File]::WriteAllText($envPath, $newEnv, (New-Object System.Text.UTF8Encoding $false))
Log "[OK] .env updated (LF line endings — safe for Linux container)"

# --- Step 3: Restart container to pick up token ---
Log ""
Log "STEP 3: Restarting Hermes to load new token..."
& $dockerExe restart hermes 2>&1 | Out-Null
Start-Sleep 15

# Restart gateway after container restart
& $dockerExe exec hermes bash -c "nohup hermes gateway run > /opt/data/logs/gateway-start.log 2>&1 &" 2>&1 | Out-Null
Start-Sleep 5
Log "[OK] Hermes restarted"

# --- Step 4: Verify bot token connects to Telegram ---
Log ""
Log "STEP 4: Verifying bot token with Telegram API..."
$verifyResult = & $dockerExe exec hermes bash -c "curl -s 'https://api.telegram.org/bot${token}/getMe' 2>/dev/null" 2>&1
if ($verifyResult -match '"ok":true') {
    $botName = [regex]::Match($verifyResult, '"username":"([^"]+)"').Groups[1].Value
    Log "[OK] Bot connected to Telegram: @$botName"
} elseif ($verifyResult -match '"ok":false') {
    $desc = [regex]::Match($verifyResult, '"description":"([^"]+)"').Groups[1].Value
    Log ""
    Log "[FAIL] Telegram rejected the token: $desc"
    Log "  Check that you copied the full token from @BotFather."
    Log "  If this machine has no internet, Telegram bots won't work."
    Read-Host "Press Enter to exit"
    exit 1
} else {
    Log "[WARN] Could not verify token (no internet, or firewall blocking port 443)."
    Log "  The token has been saved. The bot will connect when internet is available."
}

# --- Summary ---
Log ""
Log "================================================"
Log "  SETUP COMPLETE"
Log "================================================"
Log ""
Log "  FINAL STEP — Open Telegram and message your bot:"
Log ""
Log "    1. Search for your bot by username"
Log "    2. Send it this exact message:  /sethome"
Log "    3. It will reply: 'Home channel set. I am awake.'"
Log "    4. After that, you can talk to it normally."
Log ""
Log "  Dashboard: http://localhost:9119"
Log "  Bot token: saved to $hermesData\.env"
Log ""
Log "  NOTE: If you edit .env manually, use Notepad++ or VS Code"
Log "  (not Windows Notepad — it adds Windows line endings that"
Log "  break the bot. Use File > EOL > Unix LF if unsure.)"
Log ""
Read-Host "Press Enter to close"
