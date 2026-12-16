# ============================================================
# FORMAT_CORSAIR.ps1
# Formats a new Corsair Flash Survivor Stealth 1TB drive
# Run as Administrator AFTER plugging in the Corsair USB drive
#
# Drive: Corsair CMFSS3B-1TB (Model RMN RST007)
# Format: exFAT (cross-platform: Windows + Mac + Linux)
# Label: GOBAG-1TB
# ============================================================

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "================================================"
Write-Host "  FORMAT CORSAIR 1TB — GoBag Survival Drive"
Write-Host "================================================"
Write-Host ""

# Find the new drive (look for ~930GB-1TB disk)
$disks = Get-Disk | Where-Object {
    $_.Size -gt 900GB -and $_.Size -lt 1100GB -and
    ($_.FriendlyName -match 'Corsair|Flash|USB|Removable' -or $_.BusType -eq 'USB')
}

if (-not $disks) {
    # Try finding any large unformatted or new USB disk
    $disks = Get-Disk | Where-Object {
        $_.Size -gt 900GB -and $_.Size -lt 1100GB
    }
}

Write-Host "Detected disks (~1TB range):"
$disks | Select-Object Number, FriendlyName, @{N='SizeGB';E={[math]::Round($_.Size/1GB,1)}}, PartitionStyle, BusType | Format-Table -AutoSize

if (-not $disks) {
    Write-Host "ERROR: No ~1TB disk found. Make sure the Corsair 1TB is plugged in." -ForegroundColor Red
    Write-Host "Currently connected disks:"
    Get-Disk | Select-Object Number, FriendlyName, @{N='SizeGB';E={[math]::Round($_.Size/1GB,1)}}, BusType | Format-Table -AutoSize
    Read-Host "Press Enter to exit"
    exit 1
}

if ($disks.Count -gt 1) {
    Write-Host "WARNING: Multiple ~1TB disks found. Which disk number is the Corsair?" -ForegroundColor Yellow
    $diskNum = Read-Host "Enter disk number"
    $disk = $disks | Where-Object { $_.Number -eq [int]$diskNum }
} else {
    $disk = $disks | Select-Object -First 1
}

$sizeGB = [math]::Round($disk.Size/1GB,1)
Write-Host ""
Write-Host "Selected disk: $($disk.Number) — $($disk.FriendlyName) ($sizeGB GB)" -ForegroundColor Cyan
Write-Host ""
Write-Host "THIS WILL ERASE ALL DATA ON THIS DISK." -ForegroundColor Yellow
Write-Host "Format: exFAT | Label: GOBAG-1TB | Single partition"
Write-Host ""
$confirm = Read-Host "Type YES to continue"
if ($confirm -ne "YES") { Write-Host "Cancelled."; exit 0 }

Write-Host ""
Write-Host "Formatting... (this takes 1-3 min for 1TB exFAT)"

# Clear and initialize
Clear-Disk -Number $disk.Number -RemoveData -RemoveOEM -Confirm:$false
Initialize-Disk -Number $disk.Number -PartitionStyle MBR -Confirm:$false

# Create single partition using maximum space
$partition = New-Partition -DiskNumber $disk.Number -UseMaximumSize -AssignDriveLetter

# Format exFAT (best for cross-platform — works on Mac, Linux, Windows without drivers)
$driveLetter = $partition.DriveLetter
Format-Volume -DriveLetter $driveLetter -FileSystem exFAT -NewFileSystemLabel "GOBAG-1TB" -Confirm:$false

Write-Host ""
Write-Host "================================================"
Write-Host "  FORMAT COMPLETE"
Write-Host "  Drive:  ${driveLetter}:"
Write-Host "  Label:  GOBAG-1TB"
Write-Host "  Format: exFAT"
$vol = Get-Volume -DriveLetter $driveLetter
Write-Host "  Size:   $([math]::Round($vol.Size/1GB,1)) GB"
Write-Host "================================================"
Write-Host ""
Write-Host "Next step: run COPY_TO_1TB.ps1 to fill the drive"
Write-Host "D: drive (source) must be connected first."
Write-Host ""
Read-Host "Press Enter to close"
