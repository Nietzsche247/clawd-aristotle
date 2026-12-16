$zip      = 'C:\Users\Aaron\.openclaw-scout\workspace\skills.zip'
$skillsDir = 'C:\Users\Aaron\.openclaw-scout\workspace\skills'

if (-not (Test-Path $zip)) { Write-Host "ZIP NOT FOUND: $zip"; exit 1 }

# Extract to a temp location, then merge (don't clobber existing)
$tmp = 'C:\Users\Aaron\.openclaw-scout\workspace\_skills_extract_tmp'
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
Expand-Archive -Path $zip -DestinationPath $tmp -Force

# Move each skill folder into the skills dir
$extracted = Get-ChildItem "$tmp\skills" -Directory -ErrorAction SilentlyContinue
if (-not $extracted) {
    $extracted = Get-ChildItem $tmp -Directory -ErrorAction SilentlyContinue
}

foreach ($skillDir in $extracted) {
    $dest = Join-Path $skillsDir $skillDir.Name
    if (Test-Path $dest) {
        # Overwrite existing (update to latest version)
        Copy-Item $skillDir.FullName $skillsDir -Recurse -Force
        Write-Host "Updated: $($skillDir.Name)"
    } else {
        Copy-Item $skillDir.FullName $skillsDir -Recurse -Force
        Write-Host "New:     $($skillDir.Name)"
    }
}

# Cleanup tmp
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "=== Scout skills after extract ==="
(Get-ChildItem $skillsDir -Directory).Name
