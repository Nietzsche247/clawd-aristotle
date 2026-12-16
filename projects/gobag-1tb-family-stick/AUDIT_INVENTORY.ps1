# AUDIT_INVENTORY.ps1
# Runs every time Thales delivers the inventory.
# Validates: completeness, CSV integrity, size totals, dependencies, folder structure.

$base = 'C:\Users\aaron\clawd-aristotle\projects\gobag-1tb-family-stick'
$pass=0; $warn=0; $fail=0

function Pass($l){ Write-Host "[PASS] $l" -ForegroundColor Green; $script:pass++ }
function Warn($l){ Write-Host "[WARN] $l" -ForegroundColor Yellow; $script:warn++ }
function Fail($l){ Write-Host "[FAIL] $l" -ForegroundColor Red; $script:fail++ }

Write-Host "`n=== INVENTORY AUDIT ===" -ForegroundColor Cyan

# File existence
if (Test-Path "$base\INVENTORY_1TB.md") { Pass "INVENTORY_1TB.md exists" } else { Fail "INVENTORY_1TB.md MISSING"; exit 1 }
if (Test-Path "$base\INVENTORY_1TB.csv") { Pass "INVENTORY_1TB.csv exists" } else { Fail "INVENTORY_1TB.csv MISSING"; exit 1 }

$md  = Get-Content "$base\INVENTORY_1TB.md" -Raw
$csv = Import-Csv "$base\INVENTORY_1TB.csv" -ErrorAction SilentlyContinue

# CSV validity
if ($csv) { Pass "CSV is valid (parsed OK)" } else { Fail "CSV parse failed"; exit 1 }
$rowCount = $csv.Count
if ($rowCount -ge 40) { Pass "CSV rows: $rowCount (expected 40+)" } else { Warn "CSV rows: $rowCount — may be incomplete" }

# Required columns
$requiredCols = @('ItemName','Category','Tier','DestinationFolder','Source','Status','FileFormat','SizeGB','Dependencies','HowToUse','OfflineCapable','PriorityScore')
foreach ($col in $requiredCols) {
    if ($csv[0].PSObject.Properties.Name -contains $col) { Pass "Column: $col" }
    else { Fail "Column missing: $col" }
}

# No empty critical fields
$emptyDest = $csv | Where-Object { -not $_.DestinationFolder }
$emptySrc  = $csv | Where-Object { -not $_.Source }
$emptyDep  = $csv | Where-Object { -not $_.Dependencies }
$emptyHow  = $csv | Where-Object { -not $_.HowToUse }
if (-not $emptyDest) { Pass "All rows have DestinationFolder" } else { Fail "$($emptyDest.Count) rows missing DestinationFolder" }
if (-not $emptySrc)  { Pass "All rows have Source" } else { Fail "$($emptySrc.Count) rows missing Source" }
if (-not $emptyDep)  { Pass "All rows have Dependencies" } else { Warn "$($emptyDep.Count) rows missing Dependencies" }
if (-not $emptyHow)  { Pass "All rows have HowToUse" } else { Warn "$($emptyHow.Count) rows missing HowToUse" }

# Size sanity
$sizes = $csv | ForEach-Object { [double]$_.SizeGB } | Where-Object { $_ -gt 0 }
$totalSize = ($sizes | Measure-Object -Sum).Sum
Write-Host "  Total size in CSV: $([math]::Round($totalSize,1)) GB"
if ($totalSize -ge 700 -and $totalSize -le 850) { Pass "Total size: $([math]::Round($totalSize,1)) GB (target 700-850)" }
elseif ($totalSize -lt 700) { Warn "Total size $([math]::Round($totalSize,1)) GB — under target (drive has room to fill)" }
else { Fail "Total size $([math]::Round($totalSize,1)) GB — EXCEEDS 850GB" }

# Priority scores populated
$noPriority = $csv | Where-Object { -not $_.PriorityScore -or $_.PriorityScore -eq '0' }
if (-not $noPriority) { Pass "All rows have priority scores" } else { Warn "$($noPriority.Count) rows missing priority scores" }

# Key items present
$itemNames = $csv.ItemName -join ' '
@('Wikipedia','Meditron','Hermes','iFixit','Hesperian','Kiwix','Gutenberg','Stack Overflow','Crash Course','Appropedia') | ForEach-Object {
    if ($itemNames -match $_) { Pass "Key item present: $_" }
    else { Warn "Key item missing from CSV: $_" }
}

# Folder structure check
$folders = ($csv.DestinationFolder | Sort-Object -Unique)
@('00_START_HERE','01_AI_AGENT','02_MEDICAL','03_SURVIVAL','06_EDUCATION','07_SECURITY_TOOLS') | ForEach-Object {
    if ($folders -match $_) { Pass "Folder used: $_" } else { Warn "Folder not used: $_" }
}

# Offline capable check — critical items must be YES
$criticalOffline = $csv | Where-Object { [int]$_.PriorityScore -ge 8 -and $_.OfflineCapable -ne 'YES' }
if (-not $criticalOffline) { Pass "All priority-8+ items are offline capable" }
else { Warn "$($criticalOffline.Count) high-priority items NOT marked offline capable" }

# START_HERE readme
if (Test-Path "$base\00_START_HERE\README.md") { Pass "START_HERE README exists" }
elseif ($md -match 'START_HERE.*README') { Warn "START_HERE README referenced but not at expected path" }
else { Warn "START_HERE README not found" }

Write-Host ""
Write-Host "=== RESULT: $pass PASS  $warn WARN  $fail FAIL ===" -ForegroundColor $(if($fail -eq 0 -and $warn -eq 0){'Green'}elseif($fail -eq 0){'Yellow'}else{'Red'})
