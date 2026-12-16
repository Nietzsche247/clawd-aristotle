#!/usr/bin/env pwsh
#Requires -Version 5.1
<#
.SYNOPSIS
    Copy Core items from D:\GoBag to the 1TB staging area.
    Run this FIRST (before DOWNLOAD_COMMANDS.ps1) when D: drive is connected.
    
.NOTES
    Generated: 2026-07-30
    These are items already on D:\GoBag that do NOT need to be re-downloaded.
    Total expected: ~129GB from D: drive
    
    EXCLUDES (too large for 1TB drive):
    - D:\GoBag\07_MAPS\PMTiles\Mapterhorn\planet.pmtiles (~705GB)
    - D:\GoBag\07_MAPS\PMTiles\Protomaps\*.pmtiles (~136GB)
#>

param(
    [string]$Source = "D:\GoBag",
    [string]$Destination = "D:\GoBag\_STAGING\1TB",
    [switch]$DryRun,
    [switch]$VerifyOnly
)

$DEST = $Destination

function Copy-Item-Safe {
    param($Src, $Dst, $Label)
    
    if (-not (Test-Path $Src)) {
        Write-Host "[MISSING] $Label — not found at: $Src" -ForegroundColor Red
        return
    }
    
    $sizeGB = [Math]::Round((Get-ChildItem -Recurse $Src -File | Measure-Object -Property Length -Sum).Sum / 1GB, 2)
    Write-Host "[FOUND] $Label — ${sizeGB}GB at: $Src" -ForegroundColor Green
    
    if ($VerifyOnly) { return }
    
    if ($DryRun) {
        Write-Host "[DRY-RUN] Would copy $Src -> $Dst" -ForegroundColor Yellow
        return
    }
    
    New-Item -ItemType Directory -Force -Path $Dst | Out-Null
    Write-Host "Copying: $Src -> $Dst ..." -ForegroundColor Cyan
    
    # Use robocopy for reliable large file transfers
    robocopy "$Src" "$Dst" /E /COPYALL /R:3 /W:10 /MT:8 /NP /LOG+:"$DEST\_copy_log.txt"
    Write-Host "Done: $Label" -ForegroundColor Green
}

# Check D: drive
if (-not (Test-Path $Source)) {
    Write-Host "ERROR: D:\GoBag not found! Plug in the GoBag drive first." -ForegroundColor Red
    exit 1
}

Write-Host "=== Copy Core Items from D:\GoBag ===" -ForegroundColor Cyan
Write-Host "Source: $Source" -ForegroundColor White
Write-Host "Destination: $Destination" -ForegroundColor White
Write-Host ""

# ---- CORE ITEMS TO COPY ----

# Meditron 70B (~38GB)
Copy-Item-Safe `
    -Src "$Source\meditron" `
    -Dst "$DEST\models\meditron" `
    -Label "Meditron 70B (medical AI)"

# LiDAR Offline Toolkit (~27GB)
Copy-Item-Safe `
    -Src "$Source\09_SOFTWARE\LiDAR_Offline_Toolkit" `
    -Dst "$DEST\tools\LiDAR_Offline_Toolkit" `
    -Label "LiDAR Offline Toolkit"

# LANDFIRE geodata (~12GB)
Copy-Item-Safe `
    -Src "$Source\01_LANDFIRE" `
    -Dst "$DEST\maps\LANDFIRE" `
    -Label "LANDFIRE geodata"

# Security tools (~30GB)
Copy-Item-Safe `
    -Src "$Source\09_SOFTWARE\Security_Tools" `
    -Dst "$DEST\tools\Security_Tools" `
    -Label "Security tools"

# Windows Bootstrap + installers (~20GB)
Copy-Item-Safe `
    -Src "$Source\09_SOFTWARE\Windows_Offline_Bootstrap" `
    -Dst "$DEST\tools\Windows_Offline_Bootstrap" `
    -Label "Windows Bootstrap + installers"

# PMTiles viewer (NOT planet files) (~2GB)
Copy-Item-Safe `
    -Src "$Source\07_MAPS\PMTiles\viewer" `
    -Dst "$DEST\maps\pmtiles_viewer" `
    -Label "PMTiles viewer app"

# Hermes offline bundle (~23GB) — on C: not D:
if (Test-Path "C:\Users\aaron\.hermes\workspace\offline-package") {
    $hermesSize = [Math]::Round((Get-ChildItem -Recurse "C:\Users\aaron\.hermes\workspace\offline-package" -File | Measure-Object -Property Length -Sum).Sum / 1GB, 2)
    Write-Host "[FOUND] Hermes offline bundle — ${hermesSize}GB" -ForegroundColor Green
    if (-not $DryRun -and -not $VerifyOnly) {
        New-Item -ItemType Directory -Force -Path "$DEST\hermes" | Out-Null
        robocopy "C:\Users\aaron\.hermes\workspace\offline-package" "$DEST\hermes" /E /COPYALL /R:3 /W:10 /MT:8 /NP /LOG+:"$DEST\_copy_log.txt"
    }
} else {
    Write-Host "[MISSING] Hermes offline bundle — not at C:\Users\aaron\.hermes\workspace\offline-package" -ForegroundColor Yellow
}

# AI Models from Hermes (~13GB) — on C:
if (Test-Path "C:\Users\aaron\.hermes\models") {
    Write-Host "[FOUND] Hermes AI models" -ForegroundColor Green
    if (-not $DryRun -and -not $VerifyOnly) {
        New-Item -ItemType Directory -Force -Path "$DEST\models\hermes" | Out-Null
        robocopy "C:\Users\aaron\.hermes\models" "$DEST\models\hermes" /E /COPYALL /R:3 /W:10 /MT:8 /NP /LOG+:"$DEST\_copy_log.txt"
    }
}

Write-Host ""
Write-Host "=== Copy complete! ===" -ForegroundColor Green
Write-Host "Now run DOWNLOAD_COMMANDS.ps1 to fetch the remaining content." -ForegroundColor White
