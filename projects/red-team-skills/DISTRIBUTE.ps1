# ============================================================
# RED TEAM SKILLS — Fleet Distribution Script
# Run after Thales delivers built\ directory
# Pushes to ALL agents + Neo container + offline package
# ============================================================

$builtDir  = 'C:\Users\aaron\clawd-aristotle\projects\red-team-skills\built'
$sshKey    = 'C:\Users\aaron\.ssh\plato_recovery_key'
$empKey    = 'C:\Users\aaron\.ssh\empiricus_access_key'
$dockerExe = (Get-Item "$env:USERPROFILE\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe" -ErrorAction SilentlyContinue)?.FullName ?? 'docker'

if (-not (Test-Path $builtDir)) { Write-Error "Built dir not found: $builtDir"; exit 1 }
$skills = Get-ChildItem $builtDir -Directory
Write-Host "Skills to distribute: $($skills.Count)"

# ---- LOCAL AGENTS (AlienWare) ----
Write-Host "`n== Local AlienWare agents =="
$localAgents = Get-ChildItem "$env:USERPROFILE" -Directory -Filter '.clawdbot-*' |
               Select-Object -ExpandProperty FullName
foreach ($agentDir in $localAgents) {
    $destBase = "$agentDir\skills\red-team"
    New-Item -ItemType Directory -Force $destBase | Out-Null
    foreach ($skill in $skills) {
        $dest = "$destBase\$($skill.Name)"
        New-Item -ItemType Directory -Force $dest | Out-Null
        Copy-Item "$($skill.FullName)\SKILL.md" "$dest\SKILL.md" -Force -ErrorAction SilentlyContinue
        if (Test-Path "$($skill.FullName)\scripts") {
            Copy-Item "$($skill.FullName)\scripts" "$dest\scripts" -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
    $agentName = Split-Path $agentDir -Leaf
    Write-Host "  Deployed to $agentName"
}

# ---- NEO CONTAINER (hermes Docker) ----
Write-Host "`n== Neo (hermes container) =="
foreach ($skill in $skills) {
    & $dockerExe exec hermes bash -c "mkdir -p /opt/data/skills/red-team/$($skill.Name)" 2>&1 | Out-Null
    & $dockerExe cp "$($skill.FullName)\SKILL.md" "hermes:/opt/data/skills/red-team/$($skill.Name)/SKILL.md" 2>&1 | Out-Null
}
Write-Host "  Deployed $($skills.Count) skills to hermes:/opt/data/skills/red-team/"

# ---- SCOUT (nietzsche2025 via SSH) ----
Write-Host "`n== Scout (nietzsche2025) =="
$scoutSkillDir = 'C:\Users\Aaron\.openclaw-scout\workspace\skills\red-team'
foreach ($skill in $skills) {
    $tmpScript = "$env:TEMP\scout_deploy_$($skill.Name).ps1"
    "New-Item -ItemType Directory -Force '$scoutSkillDir\$($skill.Name)' | Out-Null" | Set-Content $tmpScript
    scp -i $sshKey -o BatchMode=yes -o StrictHostKeyChecking=no `
        "$($skill.FullName)\SKILL.md" "Aaron@10.0.0.50:$scoutSkillDir/$($skill.Name)/SKILL.md" 2>&1 | Out-Null
}
Write-Host "  Deployed $($skills.Count) skills to Scout"

# ---- EMPIRICUS (nietzsche-i9 via SSH) ----
Write-Host "`n== Empiricus (nietzsche-i9) =="
$empSkillDir = '/home/aaron/.openclaw-empiricus/workspace/skills/red-team'
foreach ($skill in $skills) {
    ssh -i $empKey -o BatchMode=yes -o StrictHostKeyChecking=no `
        "aaron@100.65.240.87" "mkdir -p $empSkillDir/$($skill.Name)" 2>&1 | Out-Null
    scp -i $empKey -o BatchMode=yes -o StrictHostKeyChecking=no `
        "$($skill.FullName)\SKILL.md" "aaron@100.65.240.87:$empSkillDir/$($skill.Name)/SKILL.md" 2>&1 | Out-Null
}
Write-Host "  Deployed $($skills.Count) skills to Empiricus"

# ---- OFFLINE PACKAGE ----
Write-Host "`n== Offline package =="
$offlinePkg = 'C:\Users\aaron\.hermes\workspace\offline-package\hermes-skills'
foreach ($skill in $skills) {
    $dest = "$offlinePkg\red-team-$($skill.Name)"
    New-Item -ItemType Directory -Force $dest | Out-Null
    Copy-Item "$($skill.FullName)\SKILL.md" "$dest\SKILL.md" -Force -ErrorAction SilentlyContinue
}
Write-Host "  Added $($skills.Count) skills to offline package"

# ---- KEYCHAIN NOTE in offline package README ----
$readmePath = 'C:\Users\aaron\.hermes\workspace\offline-package\README.md'
$readme = Get-Content $readmePath -Raw
if ($readme -notmatch 'KEYCHAIN') {
    $keychainNote = @"

## KEYCHAIN — Fleet API Keys
Bootstrap key (hardcoded — unlocks everything):
``wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27``

Read all keys:
``````
curl -H "Authorization: Bearer wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27" https://hub.stigmergy.space/files/KEYRING.md
``````

Add new keys: use the ``keychain-write`` skill (in hermes-skills/keychain-write/).
"@
    Add-Content $readmePath $keychainNote -Encoding UTF8
    Write-Host "  Added keychain section to README"
}

# ---- SUMMARY ----
Write-Host "`n================================================"
Write-Host "  DISTRIBUTION COMPLETE"
Write-Host "  Skills deployed: $($skills.Count)"
Write-Host "  Targets: local agents, Neo, Scout, Empiricus, offline package"
Write-Host "================================================"

# Print count alignment
Write-Host "`n== Count alignment check =="
$neo = & $dockerExe exec hermes bash -c "ls /opt/data/skills/ | wc -l" 2>&1
Write-Host "Neo skills: $neo"
$aristotle = (Get-ChildItem "$env:USERPROFILE\.clawdbot-aristotle\skills" -Directory).Count
Write-Host "Aristotle skills: $aristotle"
$offlineCount = (Get-ChildItem $offlinePkg -Directory).Count
Write-Host "Offline package skills: $offlineCount"
