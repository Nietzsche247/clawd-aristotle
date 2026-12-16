$dockerInstalled = Test-Path "C:\Program Files\Docker\Docker\Docker Desktop.exe"
$hermesExists = Test-Path "C:\Users\mjbak\.hermes"
$ollamaRunning = (Get-Service Ollama -ErrorAction SilentlyContinue).Status -eq 'Running'
$dockerRunning = $null -ne (Get-Process "Docker Desktop" -ErrorAction SilentlyContinue)
$psCount = (Get-Process powershell -ErrorAction SilentlyContinue).Count

Write-Host "Docker installed: $dockerInstalled"
Write-Host "Hermes data dir: $hermesExists"
Write-Host "Ollama service: $ollamaRunning"
Write-Host "Docker Desktop running: $dockerRunning"
Write-Host "PowerShell processes: $psCount"

if (Test-Path "C:\Users\mjbak\Desktop\hermes-install-log.txt") {
    Write-Host "=== INSTALL LOG (last 10 lines) ==="
    Get-Content "C:\Users\mjbak\Desktop\hermes-install-log.txt" | Select-Object -Last 10
}
