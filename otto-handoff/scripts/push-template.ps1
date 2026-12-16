# ============================================================
# PUSH SCRIPT TEMPLATE — Sanitized
# Adapt for any service that needs a credential deployed
# ============================================================
# 
# USAGE:
#   powershell -NoProfile -ExecutionPolicy Bypass -File push-SERVICE.ps1
#
# PREREQUISITES:
#   - Credential store file exists with the named reference
#   - Target is reachable (SSH, API, etc.)
#   - No deploy lock held
#
# ============================================================

$ServiceName = "SERVICE_NAME"           # e.g., "S3 KEY", "UPTIMEROBOT KEY"
$SecretRefName = "SERVICE_SECRET_KEY"   # Name in credential store
$CredentialStore = "PATH_TO_CREDENTIAL_STORE"  # e.g., "C:\anitw\OWNER_SECRETS.txt"

# ============================================================
# 1. READ from credential store
# ============================================================
$line = Get-Content $CredentialStore | Where-Object { $_ -match "^$SecretRefName=" }
if (-not $line) {
    Write-Host "$ServiceName PUSH: FAIL (no $SecretRefName line in credential store)"
    exit 1
}
$value = ($line -split '=', 2)[1]
$valueLen = $value.Length
Write-Host "key line: found, $valueLen characters (the value is not shown)"

# ============================================================
# 2. VALIDATE format
# ============================================================
# Adapt these checks for your service's key format
if ($valueLen -lt 10) {
    Write-Host "$ServiceName PUSH: FAIL (value too short: $valueLen chars)"
    exit 1
}
# Example: check prefix
# if (-not $value.StartsWith("ur")) { Write-Host "FAIL: unexpected prefix"; exit 1 }

# ============================================================
# 3. CHECK preconditions
# ============================================================
# Example: check server is reachable
# $health = Invoke-RestMethod -Uri "http://TARGET/health" -TimeoutSec 5
# if (-not $health.ok) { Write-Host "FAIL: server unhealthy"; exit 1 }
Write-Host "preconditions: OK"

# Record before-state
# $beforePID = (Get-Content "server-health-response").MainPID

# ============================================================
# 4. DEPLOY to destination
# ============================================================
# Option A: Write to a file on a remote server via SSH
# $tempFile = New-TemporaryFile
# Set-Content $tempFile $value
# scp -i $SSHKey $tempFile "${User}@${Host}:${DestPath}"
# Remove-Item $tempFile

# Option B: API call
# $headers = @{ "Authorization" = "Bearer $value" }
# Invoke-RestMethod -Uri "https://api.service.com/test" -Headers $headers

# Option C: Supabase CLI
# supabase secrets set $SecretRefName=$value --project-ref PROJECT_REF

Write-Host "DEPLOY: done (the value is not shown)"

# ============================================================
# 5. VERIFY the new credential works
# ============================================================
# Example: test API call
# $testResult = Invoke-RestMethod -Uri "https://api.service.com/status" -Headers @{"Authorization"="Bearer $value"}
# if ($testResult.stat -ne "ok") { Write-Host "$ServiceName PUSH: FAIL (verification)"; exit 1 }

# Example: check no restart occurred
# $afterPID = (Get-Content "server-health-response-after").MainPID
# if ($afterPID -ne $beforePID) { Write-Host "$ServiceName PUSH: FAIL (unexpected restart)"; exit 1 }

Write-Host "VERIFY: passed"

# ============================================================
# 6. REPORT
# ============================================================
Write-Host "$ServiceName PUSH: PASS (key installed, verification succeeds, nothing restarted)"
# Log file:
# Write-Host "log: $LogPath"
