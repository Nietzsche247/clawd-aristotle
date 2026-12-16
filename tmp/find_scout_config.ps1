Get-ChildItem "C:\Users\Aaron\.openclaw-scout\" -ErrorAction SilentlyContinue
Get-ChildItem "C:\Users\Aaron\.openclaw-scout\workspace\" -ErrorAction SilentlyContinue | Select Name
# Look for gateway token
$configPaths = @(
    "C:\Users\Aaron\.openclaw-scout\config.yaml",
    "C:\Users\Aaron\.openclaw-scout\config.json",
    "C:\Users\Aaron\.openclaw-scout\workspace\config.yaml",
    "C:\Users\Aaron\.openclaw-scout\workspace\config.json"
)
foreach ($p in $configPaths) {
    if (Test-Path $p) {
        Write-Host "FOUND: $p"
        Get-Content $p | Select-String "token|port|gateway" | Select -First 5
    }
}
