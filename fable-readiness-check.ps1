#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Fable Completion Protocol — Readiness Check
    Run this before deploying Fable. Gets a GO or NO-GO with what's missing.

.USAGE
    .\fable-readiness-check.ps1 -ProjectName "MyProject" -RemoteHost "user@host" -SshKey "C:\key"
    .\fable-readiness-check.ps1  # local-only mode

.OUTPUTS
    GO or NO-GO with specific blockers listed
#>

param(
    [string]$ProjectName = "Unknown",
    [string]$RemoteHost = "",
    [string]$SshKey = "",
    [string]$LaunchPromptPath = "FABLE_LAUNCH_PROMPT.md",
    [string]$GoalsCriteriaPath = "FABLE_GOALS_AND_CRITERIA.md"
)

$pass = 0
$fail = 0
$blockers = @()
$warnings = @()

function Check($name, $result, $required = $true, $detail = "") {
    if ($result) {
        Write-Host "  [OK] $name" -ForegroundColor Green
        $script:pass++
    } elseif ($required) {
        Write-Host "  [FAIL] $name" -ForegroundColor Red
        if ($detail) { Write-Host "        $detail" -ForegroundColor DarkRed }
        $script:blockers += $name
        $script:fail++
    } else {
        Write-Host "  [WARN] $name" -ForegroundColor Yellow
        if ($detail) { Write-Host "        $detail" -ForegroundColor DarkYellow }
        $script:warnings += $name
    }
}

Write-Host ""
Write-Host "===================================" -ForegroundColor Cyan
Write-Host "  FABLE READINESS CHECK" -ForegroundColor Cyan
Write-Host "  Project: $ProjectName" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# ---- SECTION 1: HANDOFF DOCUMENTS ----
Write-Host "1. HANDOFF DOCUMENTS" -ForegroundColor White

$hasLaunchPrompt = Test-Path $LaunchPromptPath
Check "FABLE_LAUNCH_PROMPT.md exists" $hasLaunchPrompt $true "Create this file with machine access, current state, known mines, and acceptance criteria"

$hasGoals = Test-Path $GoalsCriteriaPath
Check "FABLE_GOALS_AND_CRITERIA.md exists" $hasGoals $true "Create this file with specific, measurable acceptance gates"

if ($hasLaunchPrompt) {
    $content = Get-Content $LaunchPromptPath -Raw
    Check "Launch prompt has Known Mines section" ($content -match "KNOWN MINES") $true "Add ## KNOWN MINES section with fragile areas and failed attempts"
    Check "Launch prompt has acceptance criteria" ($content -match "ACCEPTANCE CRITERIA|ACCEPTANCE GATES|Gates must pass") $true "Add specific measurable gates"
    Check "Launch prompt has machine access details" ($content -match "ssh|SSH|sshKey") $true "Include exact SSH command syntax"
    Check "Launch prompt mentions out-of-scope items" ($content -match "OUT OF SCOPE|skip|DO NOT") $false "Consider adding what Fable should NOT fix"
    
    # Check for secrets
    $hasSecrets = ($content -match "sk-[a-zA-Z0-9]{20,}|password\s*=\s*['\"][^'\"]+['\"]|api_key\s*=\s*['\"][^'\"]+['\"]")
    Check "No secrets in launch prompt" (-not $hasSecrets) $true "Remove API keys, passwords, tokens from the handoff doc"
}

if ($hasGoals) {
    $goalContent = Get-Content $GoalsCriteriaPath -Raw
    Check "Goals doc has specific numbers/thresholds" ($goalContent -match "\d+") $true "Gates need measurable thresholds (e.g. 'dataPointCount > 50', not 'looks better')"
    Check "Goals doc has definition of DONE" ($goalContent -match "DONE|complete|success") $true "Define exactly what 'complete' means"
}

Write-Host ""

# ---- SECTION 2: RATE LIMITS / MODEL AVAILABILITY ----
Write-Host "2. MODEL AVAILABILITY" -ForegroundColor White

# Check current model by looking at gateway status (heuristic)
$modelAvailable = $false
$recommendedModel = "anthropic/claude-opus-4-6"

# Try to detect if we're on fallback model (indicates rate limits)
try {
    $gatewayStatus = & clawdbot status 2>$null | Select-String "model|Model"
    if ($gatewayStatus -match "gpt-5\.5|gpt-5\.3|gpt-5\.4") {
        Write-Host "  [FAIL] Current model is OpenAI fallback — Anthropic is rate-limited" -ForegroundColor Red
        Write-Host "         Fable requires anthropic/claude-opus-4-6 specifically." -ForegroundColor Red
        Write-Host "         Wait ~1 hour for rate limit reset, then re-run this check." -ForegroundColor Red
        Write-Host "         DO NOT substitute Gemini or GPT — that is not a Fable run." -ForegroundColor Red
        $script:blockers += "Anthropic rate-limited — Fable requires Opus 4.6, not a substitute"
        $script:fail++
    } else {
        $modelAvailable = $true
        Check "Primary model available (not rate-limited fallback)" $true $false
    }
} catch {
    Write-Host "  [WARN] Cannot detect current model — check manually with session_status()" -ForegroundColor Yellow
    $script:warnings += "Model availability unknown"
}

Write-Host "  Recommended Fable model: $recommendedModel" -ForegroundColor Cyan

Write-Host ""

# ---- SECTION 3: SSH CONNECTIVITY ----
Write-Host "3. SSH CONNECTIVITY" -ForegroundColor White

if ($RemoteHost -and $SshKey) {
    $sshTest = $null
    try {
        $sshTest = & ssh -i $SshKey -o StrictHostKeyChecking=no -o ConnectTimeout=5 $RemoteHost "Write-Host ok" 2>$null
    } catch {}
    Check "SSH connection to $RemoteHost" ($sshTest -eq "ok") $true "SSH connection failed — Fable cannot access the remote machine"
    
    if ($sshTest -eq "ok") {
        # Check if server/service is running (generic port check)
        # This would need to be customized per project
        Write-Host "  [INFO] SSH connected — check target service manually" -ForegroundColor Gray
    }
} else {
    Write-Host "  [SKIP] No remote host specified — skipping SSH check" -ForegroundColor Gray
    Write-Host "         Re-run with -RemoteHost 'user@host' -SshKey 'C:\path\key'" -ForegroundColor Gray
}

Write-Host ""

# ---- SECTION 4: PROJECT STATE ----
Write-Host "4. PROJECT STATE" -ForegroundColor White

$hasGit = Test-Path ".git"
Check "Git repository exists" $hasGit $false "Consider initializing git for checkpoint commits"

if ($hasGit) {
    $uncommitted = git status --porcelain 2>$null
    Check "Working tree committed (no pending changes)" (-not $uncommitted) $false "Commit current changes before Fable deploy so it has a clean baseline"
    
    $lastCommit = git log --oneline -1 2>$null
    Write-Host "  Last commit: $lastCommit" -ForegroundColor Gray
}

Write-Host ""

# ---- SECTION 5: GATE READINESS ----
Write-Host "5. GATE DEFINITIONS" -ForegroundColor White

if ($hasGoals) {
    $goalContent = Get-Content $GoalsCriteriaPath -Raw
    $gateCount = ([regex]::Matches($goalContent, "Gate \d+|GATE \d+|\[ \]|\[x\]")).Count
    Check "At least 3 acceptance gates defined" ($gateCount -ge 3) $true "Define specific measurable gates (at least 3)"
    Write-Host "  Found ~$gateCount gate references in goals doc" -ForegroundColor Gray
    
    # Check for vague language
    $vagueTerms = @("looks", "better", "improved", "seems", "probably", "should work")
    $hasVague = $vagueTerms | Where-Object { $goalContent -match $_ }
    Check "Gates use measurable language (no vague terms)" (-not $hasVague) $false "Replace vague terms ($($hasVague -join ', ')) with specific numbers"
}

Write-Host ""

# ---- RESULT ----
Write-Host "===================================" -ForegroundColor Cyan

if ($blockers.Count -eq 0) {
    Write-Host ""
    Write-Host "  ✅  FABLE: GO" -ForegroundColor Green
    Write-Host ""
    Write-Host "  All required checks passed. Ready to deploy." -ForegroundColor Green
    Write-Host "  Recommended model: $recommendedModel" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Next: sessions_spawn(agentId='daedalus', model='$recommendedModel', task=[launch prompt content])" -ForegroundColor White
    
    if ($warnings.Count -gt 0) {
        Write-Host ""
        Write-Host "  Warnings (non-blocking):" -ForegroundColor Yellow
        $warnings | ForEach-Object { Write-Host "  • $_" -ForegroundColor Yellow }
    }
} else {
    Write-Host ""
    Write-Host "  ❌  FABLE: NO-GO" -ForegroundColor Red
    Write-Host ""
    Write-Host "  $($blockers.Count) blocker(s) must be resolved first:" -ForegroundColor Red
    $blockers | ForEach-Object { Write-Host "  • $_" -ForegroundColor Red }
    Write-Host ""
    Write-Host "  Fix blockers, then re-run this check." -ForegroundColor White
}

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "  Passed: $pass  Failed: $fail  Warnings: $($warnings.Count)" -ForegroundColor Gray
Write-Host ""

# Return exit code for scripting
exit ($blockers.Count -gt 0 ? 1 : 0)
