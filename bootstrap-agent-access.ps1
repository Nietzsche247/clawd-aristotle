<#
Windows Agent Access Bootstrap
Run as Administrator. Requires only built-in Windows PowerShell 5.1 plus internet for Tailscale/OpenSSH downloads.

Creates/repairs:
- Computer rename
- Tailscale install/login
- OpenSSH Server install (Windows capability first; Win32-OpenSSH fallback)
- Firewall rule
- Authorized SSH keys
- Temporary local admin account
- Power settings for setup session
#>
param(
  [string]$TargetComputerName = "elizabeth2026",
  [string]$TempAdminUser = "aristotle_admin",
  [string]$TempAdminPassword = "HermesTemp!2026-07-23",
  [switch]$SkipTempAdmin
)

$ErrorActionPreference = "Continue"

$Keys = @(
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIIkkzE4931G15nX/F9d4dgvLfKTh6ZVpeGjavMxXmkXw aaron@Omni-AlienWare2025",
  "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQDltf7JIFKeddedEUKp5QSv53au4w0+QoxdJgV6Z5y55pW2Ke2JnmOSckc33rR1qCgVLTdsKGBwBDkD0Re29IsM+Fwl6zssa5EP45q9yQpWOlmeob/w2YrNIZ3MSSXfdt3jod9yRX0JoZYXCL978w2DFdPYSrDR6KkR3d1BMBwsLS7bcXAEqYqHL4tXDVnCqHBbN/xDmuPsgBzoeyRzSjnX81iO4Q23BwcdpFGDddBq+AhKYz0qHaMBNe/28HL9c1rAC12MsqZsifpmosQsOEdm1qqhfO5Dl3NrmPb4u4biwUGSI4m2HMnC49QHtaEjdbzukb945vkrk416Fo9dd7EqmnehPB/Lko6o6Jfq89+eAXr9sS9/QBKNDgHYX5268v3B8ZaWo2nd9d8R0XfkPmbUjpqTtLHlEh0eVWOwqwCiPXG87KZkLRjqPVe1BEcuNszYZz5TRQj8cWhw1rmYDxf+VHSKT278m1N2DH89QFWn4zfQLwsI2r1ukYtxK6/cIHPMgf9k0yHJPrr1FGMTzwN1Nn4yrecx07SVFxNDEt8uvbybf9YHkj3J+GvHK/B/pcAj5emELzcWkD6Q2hVrfIF3UpFocP2DDa3mTvob4SL8CurNO7Sq/VJ5xQ6iRrzHGTO4IUK6pq2vdiN9nGNsGI2MMJwats7BlFJA86DAm5Qo7w== aristotle-to-elizabeth2026-paramiko"
)

function Is-Admin {
  $p = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
  return $p.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}
function Add-KeyUnique($Path, [string[]]$Keys) {
  New-Item -ItemType Directory -Force -Path (Split-Path $Path) | Out-Null
  if (-not (Test-Path $Path)) { New-Item -ItemType File -Force -Path $Path | Out-Null }
  $existing = @(Get-Content $Path -ErrorAction SilentlyContinue)
  foreach ($k in $Keys) { if ($existing -notcontains $k) { Add-Content -Path $Path -Value $k -Encoding ascii } }
}
function Ensure-OpenSSH {
  Write-Host "=== OpenSSH ===" -ForegroundColor Cyan
  $svc = Get-Service sshd -ErrorAction SilentlyContinue
  if ($svc) { Write-Host "sshd already exists"; return }

  try {
    $cap = Get-WindowsCapability -Online | Where-Object Name -like 'OpenSSH.Server*'
    if ($cap.State -ne 'Installed') { Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0 }
  } catch { Write-Host "Windows capability OpenSSH failed: $($_.Exception.Message)" -ForegroundColor Yellow }

  $svc = Get-Service sshd -ErrorAction SilentlyContinue
  if ($svc) { return }

  Write-Host "Installing Win32-OpenSSH fallback..." -ForegroundColor Yellow
  $zip = "$env:TEMP\OpenSSH-Win64.zip"
  $url = "https://github.com/PowerShell/Win32-OpenSSH/releases/latest/download/OpenSSH-Win64.zip"
  curl.exe -L -o $zip $url
  if (Test-Path "C:\Program Files\OpenSSH") { Remove-Item "C:\Program Files\OpenSSH" -Recurse -Force }
  Expand-Archive -Path $zip -DestinationPath "C:\Program Files" -Force
  if (Test-Path "C:\Program Files\OpenSSH-Win64") { Rename-Item "C:\Program Files\OpenSSH-Win64" "OpenSSH" -Force }
  Push-Location "C:\Program Files\OpenSSH"
  powershell.exe -ExecutionPolicy Bypass -File .\install-sshd.ps1
  Pop-Location
}

if (-not (Is-Admin)) { Write-Host "ERROR: Run as Administrator." -ForegroundColor Red; exit 1 }

Write-Host "=== Windows Agent Access Bootstrap ===" -ForegroundColor Cyan
Write-Host "TargetComputerName=$TargetComputerName"
Write-Host "CurrentComputerName=$env:COMPUTERNAME"
Write-Host "CurrentUser=$(whoami)"

if ($env:COMPUTERNAME -ne $TargetComputerName) {
  Write-Host "Queueing rename to $TargetComputerName (reboot required)" -ForegroundColor Yellow
  Rename-Computer -NewName $TargetComputerName -Force
}

# Tailscale
Write-Host "=== Tailscale ===" -ForegroundColor Cyan
$tailscale = "C:\Program Files\Tailscale\tailscale.exe"
if (-not (Test-Path $tailscale)) {
  winget install --id Tailscale.Tailscale -e --source winget --accept-package-agreements --accept-source-agreements
}
if (Test-Path "C:\Program Files\Tailscale\tailscale-ipn.exe") { Start-Process "C:\Program Files\Tailscale\tailscale-ipn.exe" -ErrorAction SilentlyContinue }
if (Test-Path $tailscale) { & $tailscale up }

Ensure-OpenSSH
Start-Service sshd
Set-Service sshd -StartupType Automatic
if (-not (Get-NetFirewallRule -Name sshd -ErrorAction SilentlyContinue)) {
  New-NetFirewallRule -Name sshd -DisplayName "OpenSSH Server" -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22 | Out-Null
} else { Enable-NetFirewallRule -Name sshd | Out-Null }

# sshd config
$cfg = "C:\ProgramData\ssh\sshd_config"
@"
Port 22
AddressFamily any
ListenAddress 0.0.0.0
ListenAddress ::

PubkeyAuthentication yes
PasswordAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys
PubkeyAcceptedAlgorithms +ssh-rsa,rsa-sha2-256,rsa-sha2-512

Subsystem sftp sftp-server.exe

Match Group administrators
    AuthorizedKeysFile __PROGRAMDATA__/ssh/administrators_authorized_keys
"@ | Set-Content $cfg -Encoding ascii

# Keys
Write-Host "=== SSH keys ===" -ForegroundColor Cyan
Add-KeyUnique "$env:USERPROFILE\.ssh\authorized_keys" $Keys
Add-KeyUnique "C:\ProgramData\ssh\administrators_authorized_keys" $Keys
icacls "C:\ProgramData\ssh\administrators_authorized_keys" /inheritance:r | Out-Null
icacls "C:\ProgramData\ssh\administrators_authorized_keys" /grant "BUILTIN\Administrators:F" "SYSTEM:F" | Out-Null

# Temp admin
if (-not $SkipTempAdmin) {
  Write-Host "=== Temp admin ===" -ForegroundColor Cyan
  $pass = ConvertTo-SecureString $TempAdminPassword -AsPlainText -Force
  if (-not (Get-LocalUser -Name $TempAdminUser -ErrorAction SilentlyContinue)) {
    New-LocalUser -Name $TempAdminUser -Password $pass -FullName "Aristotle Remote Admin" -Description "Temporary setup account for Hermes deployment"
  }
  Set-LocalUser -Name $TempAdminUser -Password $pass -PasswordNeverExpires $true
  if (-not ((Get-LocalGroupMember Administrators | Select-Object -ExpandProperty Name) -match $TempAdminUser)) {
    Add-LocalGroupMember -Group Administrators -Member $TempAdminUser
  }
}

Restart-Service sshd
powercfg /change standby-timeout-ac 0
powercfg /change hibernate-timeout-ac 0

Write-Host "=== FINAL REPORT ===" -ForegroundColor Cyan
whoami
hostname
Get-Service sshd
if (Test-Path $tailscale) { & $tailscale ip -4; & $tailscale status }
Write-Host "If rename was queued, reboot after remote access is confirmed or when instructed."
