# SINGLE-NODE-VERIFY-v1

Run these checks after setup or after any machine migration.

## 1. Runtime Prerequisites

```powershell
# Node.js ≥ 24
node -v

# npm ≥ 11
npm -v

# PM2 installed
pm2 --version

# Git
git --version

# Ollama
C:\Users\<user>\AppData\Local\Programs\Ollama\ollama.exe --version
```

**PASS:** All commands return version numbers. No "not found" errors.

## 2. PM2 Services Online

```powershell
pm2 list
```

Expected:

| Name | Status | Port |
|------|--------|------|
| comms-hub | online | 3001 |
| ledger | online | 3002 |

```powershell
# Staging (separate PM2)
$env:PM2_HOME = "C:\Users\<user>\.pm2_fresh"
pm2 list
```

Expected:

| Name | Status | Port |
|------|--------|------|
| ledger-staging | online | 3003 |

**PASS:** All 3 services show `online`.

## 3. HTTP Health Checks

```powershell
# Comms Hub
curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:3001/

# Ledger production
curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:3002/health

# Ledger staging
curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:3003/health

# Ollama
curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:11434/
```

**PASS:** All return `200`.

## 4. Recovery Bootstrap Integrity

```powershell
curl.exe -s http://127.0.0.1:3003/recovery/bootstrap | node -e "process.stdin.on('data',d=>{let j=JSON.parse(d);console.log('integrity:',j.integrity,'violations:',j.invariant_violations.length)})"
```

**PASS:** `integrity: OK violations: 0`

**ACCEPTABLE:** `integrity: FAILED` with only `lease_unknown_agent` violations from known internal services (infranodus-ingest, reconciler) — this is the stale lease debt being fixed in P1.

## 5. ChangeOrder Domain Functional

```powershell
# Create a test change order
curl.exe -s -X POST http://127.0.0.1:3003/change-orders -H "Content-Type: application/json" -d "{\"project_id\":\"verify-test\",\"owner\":\"verifier\",\"description\":\"Setup verification\"}"
```

**PASS:** Returns HTTP 201 with `status: "created"` and `status: "draft"`.

## 6. Ollama Embeddings

```powershell
curl.exe -s -X POST http://127.0.0.1:11434/api/embeddings -H "Content-Type: application/json" -d "{\"model\":\"nomic-embed-text\",\"prompt\":\"test embedding\"}"
```

**PASS:** Returns JSON with `embedding` array (768 floats).

## 7. cloudflared Running

```powershell
tasklist /FI "IMAGENAME eq cloudflared.exe" /NH
```

**PASS:** Shows `cloudflared.exe` with a PID.

## 8. PM2 Resurrect Configured

```powershell
schtasks /Query /TN "PM2-Resurrect-OnBoot" /FO LIST
```

**PASS:** Task exists, Status = Ready, Run As User = `<user>`.

## 9. Database Files Exist and Non-Empty

```powershell
dir C:\North_Star_Projects\ledger\ledger.db
dir C:\North_Star_Projects\ledger\ledger-staging.db
```

**PASS:** Both files exist, size > 0.

## 10. Git Repo Clean

```powershell
cd C:\North_Star_Projects\ledger
git status
git log --oneline -3
```

**PASS:** Working tree clean (or only expected untracked files). Recent commits visible.

## Verification Script (Automated)

Save as `verify.ps1` and run:

```powershell
$pass = 0; $fail = 0; $results = @()

function Check($name, $test) {
    try {
        $r = & $test
        if ($r) { $script:pass++; $results += "PASS: $name" }
        else { $script:fail++; $results += "FAIL: $name" }
    } catch {
        $script:fail++; $results += "FAIL: $name ($_)"
    }
}

Check "Node.js" { (node -v) -match "v2[4-9]" }
Check "PM2" { (pm2 --version) -match "\d+\.\d+" }
Check "Comms Hub HTTP" { (curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:3001/) -eq "200" }
Check "Ledger HTTP" { (curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:3002/health) -eq "200" }
Check "Ledger Staging HTTP" { (curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:3003/health) -eq "200" }
Check "Ollama HTTP" { (curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:11434/) -eq "200" }
Check "cloudflared" { (tasklist /FI "IMAGENAME eq cloudflared.exe" /NH) -match "cloudflared" }
Check "ledger.db exists" { Test-Path "C:\North_Star_Projects\ledger\ledger.db" }
Check "ledger-staging.db exists" { Test-Path "C:\North_Star_Projects\ledger\ledger-staging.db" }

$results | ForEach-Object { Write-Host $_ }
Write-Host "`n$pass PASS / $fail FAIL"
```

## Known Failure Modes

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| PM2 services not online after reboot | PM2 resurrect task missing or `pm2 save` not run | Run `pm2 save`, verify scheduled task |
| ledger-staging on wrong port | PM2_HOME not set when starting staging | Set `PM2_HOME=~/.pm2_fresh` before PM2 commands |
| Ollama 404 on embeddings | `nomic-embed-text` model not pulled | `ollama pull nomic-embed-text` |
| recovery/bootstrap integrity=FAILED | Stale leases from dead PIDs | P1 fix (in progress) or manual: restart ledger-staging |
| ChangeOrder create returns 500 | Database locked or corrupted | Check PM2 logs: `pm2 logs ledger-staging --lines 50` |
| cloudflared not running | Service stopped or tunnel config expired | Restart cloudflared, check Cloudflare dashboard |
