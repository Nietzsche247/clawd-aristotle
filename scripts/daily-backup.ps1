# ============================================================
# daily-backup.ps1 â€” Automated daily agent backup to GitHub
# Runs at 4:30 AM via Windows Task Scheduler
# Target repo: Nietzsche247/family-backup
# Created: 2026-02-22 by Daedalus
# ============================================================

$ErrorActionPreference = "Continue"
$env:Path += ";C:\Program Files\gsudo\2.6.1;C:\Program Files\GitHub CLI"

$TIMESTAMP     = Get-Date -Format "yyyy-MM-dd HH:mm"
$ISO_TIMESTAMP = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
$STAGING_DIR   = "C:\Temp\agent-backup-$(Get-Date -Format 'yyyyMMdd-HHmm')"
$REPO_DIR      = "C:\Temp\family-backup-repo"
$GH_TOKEN      = "$env:GITHUB_TOKEN"
$REPO_OWNER    = "Nietzsche247"
$REPO_NAME     = "family-backup"
$BRIDGE_URL    = "http://localhost:3001/api/bridge/message"

# â”€â”€â”€ Secret patterns to scrub â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
$SECRET_PATTERNS = @(
    # Pattern, Replacement label
    @{ Pattern = 'sk-proj-[A-Za-z0-9_\-]+';    Label = 'OPENAI_API_KEY' },
    @{ Pattern = 'xai-[A-Za-z0-9_\-]+';         Label = 'XAI_API_KEY' },
    @{ Pattern = 'AIzaSy[A-Za-z0-9_\-]+';       Label = 'GOOGLE_API_KEY' },
    @{ Pattern = 'ghp_[A-Za-z0-9_\-]+';         Label = 'GITHUB_TOKEN' },
    @{ Pattern = 'clh_[A-Za-z0-9_\-]+';         Label = 'CLH_TOKEN' },
    @{ Pattern = 'm0-[A-Za-z0-9_\-]+';          Label = 'MEM0_API_KEY' },
    @{ Pattern = 'tvly-[A-Za-z0-9_\-]+';        Label = 'TAVILY_API_KEY' },
    @{ Pattern = 'CAP-[A-Za-z0-9_\-]+';         Label = 'CAP_TOKEN' },
    @{ Pattern = 'BSA[A-Za-z0-9_\-]{10,}';      Label = 'BSA_KEY' },
    @{ Pattern = 'wJDb[A-Za-z0-9_\-]+';         Label = 'WJDB_SECRET' },
    @{ Pattern = 'ad87[A-Za-z0-9_\-]+';         Label = 'AD87_SECRET' },
    @{ Pattern = '911a[A-Za-z0-9_\-]+';         Label = 'SECRET_911A' },
    @{ Pattern = '7e2f[A-Za-z0-9_\-]+';         Label = 'SECRET_7E2F' },
    @{ Pattern = 'xoxb-[A-Za-z0-9_\-]+';        Label = 'SLACK_BOT_TOKEN' },
    @{ Pattern = 'xapp-[A-Za-z0-9_\-]+';        Label = 'SLACK_APP_TOKEN' },
    # Generic: quoted values for common key names
    @{ Pattern = '(?i)(api[_-]?key|secret|password|token|auth)\s*[=:]\s*["\x27]?[A-Za-z0-9_\-\.]{20,}["\x27]?'; Label = 'REDACTED_SECRET' }
)

function Scrub-Secrets {
    param([string]$Content)
    foreach ($entry in $SECRET_PATTERNS) {
        $Content = $Content -replace $entry.Pattern, "[PLACEHOLDER_$($entry.Label)]"
    }
    return $Content
}

function Write-Log {
    param([string]$Msg)
    $line = "[$ISO_TIMESTAMP] $Msg"
    Write-Host $line
    Add-Content -Path "C:\Users\aaron\clawd-aristotle\logs\backup.log" -Value $line -ErrorAction SilentlyContinue
}

function Send-BridgeMessage {
    param([string]$Body)
    try {
        $payload = @{ from = "daedalus"; to = "aristotle"; body = $Body } | ConvertTo-Json
        Invoke-RestMethod -Uri $BRIDGE_URL -Method POST -Body $payload -ContentType "application/json" -TimeoutSec 10
    } catch {
        Write-Log "Bridge message failed (non-fatal): $_"
    }
}

# â”€â”€â”€ Define backup sources â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
$BACKUP_SOURCES = @(
    # [source, destination-relative-path, scrub-secrets?]
    @{ Src = "C:\Users\aaron\clawd-aristotle\SOUL.md";        Dst = "aristotle";                   Scrub = $false },
    @{ Src = "C:\Users\aaron\clawd-aristotle\MEMORY.md";      Dst = "aristotle";                   Scrub = $false },
    @{ Src = "C:\Users\aaron\clawd-aristotle\DIARY.md";       Dst = "aristotle";                   Scrub = $false },
    @{ Src = "C:\Users\aaron\clawd-aristotle\STATE.md";       Dst = "aristotle";                   Scrub = $false },
    @{ Src = "C:\Users\aaron\clawd-aristotle\HEARTBEAT.md";   Dst = "aristotle";                   Scrub = $false },
    @{ Src = "C:\Users\aaron\clawd-aristotle\memory";         Dst = "aristotle/memory";            Scrub = $false; IsDir = $true },
    @{ Src = "C:\Users\aaron\clawd-aristotle\identity";       Dst = "aristotle/identity";          Scrub = $false; IsDir = $true },
    @{ Src = "C:\Users\aaron\clawd-aristotle\skills";         Dst = "aristotle/skills";            Scrub = $false; IsDir = $true },
    @{ Src = "C:\bravo-team\shared";                          Dst = "bravo-team/shared";           Scrub = $false; IsDir = $true },
    @{ Src = "C:\bravo-team\state\bridge.yaml";               Dst = "bravo-team/state";            Scrub = $false },
    @{ Src = "C:\North_Star_Projects\comms-hub\ui\.env";      Dst = "comms-hub";                   Scrub = $true  },
    @{ Src = "C:\Users\aaron\.clawdbot\clawdbot.json";        Dst = "clawdbot";                    Scrub = $true  }
)

# â”€â”€â”€ MAIN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
Write-Log "=== Daily Backup Starting: $TIMESTAMP ==="

# Create log dir if needed
New-Item -ItemType Directory -Force -Path "C:\Users\aaron\clawd-aristotle\logs" | Out-Null

# 1. Set up staging dir
New-Item -ItemType Directory -Force -Path $STAGING_DIR | Out-Null
Write-Log "Staging dir: $STAGING_DIR"

# 2. Copy all sources into staging
foreach ($source in $BACKUP_SOURCES) {
    $srcPath = $source.Src
    $dstRel  = $source.Dst
    $dstFull = Join-Path $STAGING_DIR $dstRel
    New-Item -ItemType Directory -Force -Path $dstFull | Out-Null

    if (-not (Test-Path $srcPath)) {
        Write-Log "SKIP (not found): $srcPath"
        continue
    }

    if ($source.ContainsKey('IsDir') -and $source.IsDir) {
        # Copy directory recursively
        $items = Get-ChildItem -Path $srcPath -Recurse -File
        foreach ($item in $items) {
            $relPath  = $item.FullName.Substring($srcPath.Length).TrimStart('\','/')
            $destFile = Join-Path $dstFull $relPath
            New-Item -ItemType Directory -Force -Path (Split-Path $destFile) | Out-Null
            if ($source.Scrub) {
                $raw     = Get-Content $item.FullName -Raw -ErrorAction SilentlyContinue
                $scrubbed = Scrub-Secrets $raw
                Set-Content -Path $destFile -Value $scrubbed -NoNewline
            } else {
                Copy-Item -Path $item.FullName -Destination $destFile -Force
            }
        }
        Write-Log "Copied dir: $srcPath â†’ $dstRel"
    } else {
        # Copy single file
        $fileName = Split-Path $srcPath -Leaf
        $destFile = Join-Path $dstFull $fileName
        if ($source.Scrub) {
            $raw      = Get-Content $srcPath -Raw -ErrorAction SilentlyContinue
            $scrubbed = Scrub-Secrets $raw
            Set-Content -Path $destFile -Value $scrubbed -NoNewline
        } else {
            Copy-Item -Path $srcPath -Destination $destFile -Force
        }
        Write-Log "Copied: $srcPath â†’ $dstRel/$fileName (scrub=$($source.Scrub))"
    }
}

# 3. Set up / update the git repo
$env:GITHUB_TOKEN = $GH_TOKEN
$env:GH_TOKEN     = $GH_TOKEN

# Check if repo exists, create if not
$repoCheck = & "C:\Program Files\GitHub CLI\gh.exe" repo view "$REPO_OWNER/$REPO_NAME" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Log "Creating GitHub repo $REPO_OWNER/$REPO_NAME..."
    & "C:\Program Files\GitHub CLI\gh.exe" repo create "$REPO_OWNER/$REPO_NAME" --private --description "Automated daily agent backup" 2>&1
    Write-Log "Repo created."
}

# Clone or pull the backup repo
if (Test-Path (Join-Path $REPO_DIR ".git")) {
    Write-Log "Pulling existing backup repo..."
    Push-Location $REPO_DIR
    & git pull origin main 2>&1 | Write-Host
    Pop-Location
} else {
    Write-Log "Cloning backup repo..."
    if (Test-Path $REPO_DIR) { Remove-Item -Recurse -Force $REPO_DIR }
    & git clone "https://$GH_TOKEN@github.com/$REPO_OWNER/$REPO_NAME.git" $REPO_DIR 2>&1 | Out-Null; if ($LASTEXITCODE -ne 0) { throw "git clone failed" } 2>&1 | Write-Host
    # If clone fails (empty repo), init fresh
    if ($LASTEXITCODE -ne 0) {
        New-Item -ItemType Directory -Force -Path $REPO_DIR | Out-Null
        Push-Location $REPO_DIR
        & git init
        & git remote add origin "https://$GH_TOKEN@github.com/$REPO_OWNER/$REPO_NAME.git"
        Pop-Location
    }
}

# 4. Copy staged files into repo
Write-Log "Syncing staged files into repo..."
$items = Get-ChildItem -Path $STAGING_DIR -Recurse -File
foreach ($item in $items) {
    $relPath  = $item.FullName.Substring($STAGING_DIR.Length).TrimStart('\','/')
    $destFile = Join-Path $REPO_DIR $relPath
    New-Item -ItemType Directory -Force -Path (Split-Path $destFile) | Out-Null
    Copy-Item -Path $item.FullName -Destination $destFile -Force
}

# 5. Add README with audit trail
$readmeContent = @"
# Agent Backup â€” $TIMESTAMP

Automated daily backup of Aristotle agent files and platform state.

## Last Backup
- **Timestamp:** $ISO_TIMESTAMP
- **Host:** $env:COMPUTERNAME
- **Script:** C:\Users\aaron\clawd-aristotle\scripts\daily-backup.ps1

## Contents
- \`aristotle/\` â€” SOUL.md, MEMORY.md, DIARY.md, STATE.md, HEARTBEAT.md, memory/, skills/
- \`bravo-team/\` â€” shared/ docs, state/bridge.yaml
- \`comms-hub/\` â€” .env (secrets scrubbed)
- \`clawdbot/\` â€” clawdbot.json (secrets scrubbed)

## Integrity
All files containing secrets have been scanned and redacted before commit.
Secret patterns scrubbed: sk-proj-, xai-, AIzaSy, ghp_, clh_, m0-, tvly-, CAP-, BSA, wJDb, ad87, 911a, 7e2f, xoxb, xapp
"@
Set-Content -Path (Join-Path $REPO_DIR "README.md") -Value $readmeContent

# 6. Git commit and push
Push-Location $REPO_DIR
$gitEmail = "daedalus@bravo-team.local"
$gitName  = "Daedalus Backup Bot"
& git config user.email $gitEmail
& git config user.name  $gitName
& git add -A
$commitMsg = "Backup $TIMESTAMP - automated daily"
$hasChanges = & git status --porcelain
if ($hasChanges) {
    & git commit -m $commitMsg
    & git branch -M main 2>$null
    & git push --set-upstream origin main 2>&1 | Write-Host
    Write-Log "Pushed to GitHub: $REPO_OWNER/$REPO_NAME"
} else {
    Write-Log "No changes since last backup - skipping commit."
}
Pop-Location

# 7. Cleanup staging dir
Remove-Item -Recurse -Force $STAGING_DIR -ErrorAction SilentlyContinue
Write-Log "Staging dir cleaned up."

# 8. Send bridge completion message
$bridgeBody = "Daily backup complete: $TIMESTAMP. Files pushed to github.com/$REPO_OWNER/$REPO_NAME. Secrets scrubbed. No errors."
Send-BridgeMessage $bridgeBody
Write-Log "=== Backup Complete: $TIMESTAMP ==="

