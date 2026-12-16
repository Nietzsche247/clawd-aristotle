Get-Content "C:\Users\Aaron\.openclaw-scout\openclaw.json" -ErrorAction SilentlyContinue
Write-Host "---SETTINGS---"
Get-ChildItem "C:\Users\Aaron\.openclaw-scout\settings\" -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "FILE: $($_.Name)"
    Get-Content $_.FullName | Select-String "token|port|key|gateway" -ErrorAction SilentlyContinue | Select -First 3
}
