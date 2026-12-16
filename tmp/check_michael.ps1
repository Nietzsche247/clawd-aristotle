Get-Volume | Select-Object DriveLetter, FileSystemLabel
Write-Host "---DOCKER---"
Test-Path "C:\Program Files\Docker\Docker\Docker Desktop.exe"
Test-Path "$env:USERPROFILE\.hermes"
Write-Host "---SERVICES---"
Get-Service Tailscale,Ollama -ErrorAction SilentlyContinue | Select-Object Name,Status
Write-Host "---INSTALL LOG---"
if (Test-Path "$env:USERPROFILE\Desktop\hermes-install-log.txt") {
    Get-Content "$env:USERPROFILE\Desktop\hermes-install-log.txt" | Select-Object -Last 20
} else { "No install log found on Desktop" }
Write-Host "---HERMES---"
Test-Path "$env:USERPROFILE\.hermes\.env"
