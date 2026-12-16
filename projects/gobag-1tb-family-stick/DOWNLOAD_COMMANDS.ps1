#!/usr/bin/env pwsh
#Requires -Version 5.1
<#
.SYNOPSIS
    Download Tier 1+2+3 content for 1TB "Restart Society" drive.
    Estimated total: ~500GB downloads (T1+T2+T3, excluding Core which comes from D:\GoBag)
    
.DESCRIPTION
    Downloads all survival/rebuild/education content to D:\GoBag\_STAGING\1TB\
    Uses aria2c for fast parallel downloads with resume support.
    
    RUN THIS WHEN:
    1. You have a fast internet connection
    2. D: drive is plugged in with enough space
    3. aria2c is installed (winget install aria2.aria2)
    
.NOTES
    Generated: 2026-07-30
    Source: C:\Users\aaron\clawd-aristotle\projects\gobag-1tb-family-stick\MANIFEST_1TB.md
    
    PREREQUISITES:
    - aria2c: winget install aria2.aria2
    - Kiwix Desktop: https://kiwix.org/en/applications/
    - Kolibri (for Khan Academy): https://learningequality.org/download/
    
    After downloading, copy Core items from D:\GoBag using COPY_FROM_GOBAG.ps1
#>

param(
    [string]$Destination = "D:\GoBag\_STAGING\1TB",
    [switch]$DryRun,
    [switch]$Tier1Only,
    [switch]$Tier2Only,
    [switch]$Tier3Only,
    [switch]$SkipLarge    # Skip files >20GB (Wikipedia maxi, SO, Gutenberg science)
)

# ============================================================
# CONFIGURATION
# ============================================================
$DEST = $Destination
$ARIA2 = "aria2c"  # Must be on PATH: winget install aria2.aria2
$ARIA2_ARGS = "--continue=true --max-connection-per-server=8 --split=8 --min-split-size=5M --file-allocation=falloc"
$LOG_FILE = "$DEST\_download_log.txt"

# ============================================================
# HELPERS
# ============================================================
function Write-Status($msg) {
    $ts = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $line = "[$ts] $msg"
    Write-Host $line -ForegroundColor Cyan
    if (-not $DryRun) { Add-Content -Path $LOG_FILE -Value $line }
}

function Download-File {
    param(
        [string]$Url,
        [string]$Dir,
        [string]$Label,
        [string]$Filename = "",
        [long]$EstimatedSizeMB = 0
    )
    
    $targetDir = Join-Path $DEST $Dir
    
    if ($DryRun) {
        $sizeStr = if ($EstimatedSizeMB -gt 0) { " (~${EstimatedSizeMB}MB)" } else { "" }
        Write-Host "[DRY-RUN] Would download: $Label$sizeStr" -ForegroundColor Yellow
        Write-Host "  URL: $Url" -ForegroundColor DarkGray
        Write-Host "  Dir: $targetDir" -ForegroundColor DarkGray
        return
    }
    
    # Create target directory
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
    }
    
    # Check if file already exists
    $fnameFromUrl = Split-Path $Url -Leaf
    $targetFile = if ($Filename) { Join-Path $targetDir $Filename } else { Join-Path $targetDir $fnameFromUrl }
    
    if (Test-Path $targetFile) {
        Write-Status "SKIP (exists): $Label -> $targetFile"
        return
    }
    
    Write-Status "START: $Label"
    
    $argsArr = $ARIA2_ARGS.Split(" ")
    $argsArr += "--dir=$targetDir"
    if ($Filename) { $argsArr += "--out=$Filename" }
    $argsArr += $Url
    
    try {
        & $ARIA2 @argsArr
        if ($LASTEXITCODE -ne 0) {
            Write-Status "ERROR: $Label — aria2c exited with code $LASTEXITCODE"
        } else {
            Write-Status "DONE: $Label"
        }
    }
    catch {
        Write-Status "EXCEPTION: $Label — $_"
    }
}

function Download-MultipleFiles {
    param(
        [string[]]$Urls,
        [string]$Dir,
        [string]$Label
    )
    foreach ($url in $Urls) {
        $fname = Split-Path $url -Leaf
        Download-File -Url $url -Dir $Dir -Label "$Label ($fname)"
    }
}

# ============================================================
# PREFLIGHT CHECKS
# ============================================================
Write-Status "=== 1TB Restart Society Drive Downloader ==="
Write-Status "Destination: $DEST"

if (-not $DryRun) {
    # Check aria2c
    if (-not (Get-Command $ARIA2 -ErrorAction SilentlyContinue)) {
        Write-Host "ERROR: aria2c not found! Install with: winget install aria2.aria2" -ForegroundColor Red
        Write-Host "Or download from: https://aria2.github.io/" -ForegroundColor Red
        exit 1
    }
    
    # Check destination drive
    $drive = Split-Path $DEST -Qualifier
    if (-not (Test-Path $drive)) {
        Write-Host "ERROR: Drive $drive not available! Plug in the destination drive first." -ForegroundColor Red
        exit 1
    }
    
    # Check available space
    $disk = Get-PSDrive ($drive.TrimEnd(':'))
    $freeGB = [Math]::Round($disk.Free / 1GB, 1)
    Write-Status "Available space on $drive : ${freeGB}GB"
    if ($freeGB -lt 50) {
        Write-Host "WARNING: Less than 50GB free on $drive — downloads may fail!" -ForegroundColor Yellow
    }
    
    # Create destination dirs
    New-Item -ItemType Directory -Force -Path $DEST | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\kiwix" | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\medical" | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\radio" | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\hesperian" | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\stack_exchange" | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\gutenberg" | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\maps" | Out-Null
    New-Item -ItemType Directory -Force -Path "$DEST\tools" | Out-Null
    
    # Start log
    Set-Content -Path $LOG_FILE -Value "=== Download log started $(Get-Date) ==="
}

# ============================================================
# TIER 1 — IMMEDIATE SURVIVAL (~115GB)
# ============================================================
if (-not $Tier2Only -and -not $Tier3Only) {
    Write-Status ""
    Write-Status "===== TIER 1: IMMEDIATE SURVIVAL ====="
    Write-Status "Target: ~115GB"
    
    # T1.1 — Wikipedia English nopic (49GB)
    if (-not $SkipLarge) {
        Download-File `
            -Url "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim" `
            -Dir "kiwix" `
            -Label "Wikipedia EN (no images, 19M articles)" `
            -EstimatedSizeMB 49000
    }
    
    # T1.2 — WikiMed Medical Encyclopedia
    Download-File `
        -Url "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim" `
        -Dir "kiwix" `
        -Label "WikiMed Medical Encyclopedia (75K+ medical articles)" `
        -EstimatedSizeMB 1500
    
    # T1.3 — MedlinePlus
    Download-File `
        -Url "https://download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim" `
        -Dir "medical" `
        -Label "MedlinePlus (NIH Health Reference)" `
        -EstimatedSizeMB 1800
    
    # T1.4 — iFixit Repair Guides
    Download-File `
        -Url "https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim" `
        -Dir "kiwix" `
        -Label "iFixit Repair Guides (70K+ guides, with photos)" `
        -EstimatedSizeMB 3300
    
    # T1.5 — Hesperian Health Guides (PDFs)
    $hesperianBooks = @(
        "https://hesperian.org/wp-content/uploads/pdf/en_wtnd_2025/en_wtnd_2025_fm.pdf",
        "https://hesperian.org/wp-content/uploads/pdf/en_wtntd_2016/en_wtntd_2016_all.pdf",
        "https://hesperian.org/wp-content/uploads/pdf/en_bfm_2013/en_bfm_2013_all.pdf"
    )
    Download-MultipleFiles -Urls $hesperianBooks -Dir "hesperian" -Label "Hesperian Health PDFs"
    
    # T1.6 — DIY Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "DIY StackExchange (home repair, plumbing, electrical)" `
        -EstimatedSizeMB 1900
    
    # T1.7 — Cooking Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Cooking SE (food preservation, fermentation, improvised cooking)" `
        -EstimatedSizeMB 226
    
    # T1.8 — Outdoors Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/outdoors.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Outdoors SE (survival, foraging, wilderness skills)" `
        -EstimatedSizeMB 300
    
    # T1.9 — True Prepper
    Download-File `
        -Url "https://download.kiwix.org/zim/zimit/trueprepper.com_en_all_2026-05.zim" `
        -Dir "kiwix" `
        -Label "True Prepper (prepping, bug-out, food storage, water filtration)" `
        -EstimatedSizeMB 1400
    
    # T1.11 — Gutenberg Medicine
    Download-File `
        -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-r_2026-03.zim" `
        -Dir "gutenberg" `
        -Label "Gutenberg: Medicine Books (1,094 medical texts)" `
        -EstimatedSizeMB 2000
    
    # T1.12 — Gardening Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/gardening.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Gardening SE (food growing, composting, seed saving)" `
        -EstimatedSizeMB 200
    
    # T1.13 — Biology Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/biology.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Biology SE (disease ID, toxicology, plant/animal biology)" `
        -EstimatedSizeMB 403
    
    Write-Status "===== TIER 1 COMPLETE ====="
}

# ============================================================
# TIER 2 — REBUILD INFRASTRUCTURE (~175GB)
# ============================================================
if (-not $Tier1Only -and -not $Tier3Only) {
    Write-Status ""
    Write-Status "===== TIER 2: REBUILD INFRASTRUCTURE ====="
    Write-Status "Target: ~175GB"
    
    # T2.1 — Appropedia
    Download-File `
        -Url "https://download.kiwix.org/zim/other/appropedia_en_all_maxi_2026-02.zim" `
        -Dir "kiwix" `
        -Label "Appropedia (appropriate technology, sustainable living)" `
        -EstimatedSizeMB 555
    
    # T2.2 — Energypedia
    Download-File `
        -Url "https://download.kiwix.org/zim/other/energypedia_en_all_maxi_2026-06.zim" `
        -Dir "kiwix" `
        -Label "Energypedia (solar, wind, hydro, biogas)" `
        -EstimatedSizeMB 763
    
    # T2.3 — Electronics Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Electronics SE (circuit repair, radio, solar, generators)" `
        -EstimatedSizeMB 3900
    
    # T2.4 — Engineering Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/engineering.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Engineering SE (mechanical, civil, structural, water systems)" `
        -EstimatedSizeMB 242
    
    # T2.5 — Gutenberg Agriculture
    Download-File `
        -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-s_2026-03.zim" `
        -Dir "gutenberg" `
        -Label "Gutenberg: Agriculture (1,258 farming/husbandry books)" `
        -EstimatedSizeMB 4500
    
    # T2.6 — Gutenberg Technology (12.2GB)
    if (-not $SkipLarge) {
        Download-File `
            -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-t_2026-03.zim" `
            -Dir "gutenberg" `
            -Label "Gutenberg: Technology (2,550 engineering/manufacturing books)" `
            -EstimatedSizeMB 12200
    }
    
    # T2.7 — Wikibooks English
    Download-File `
        -Url "https://download.kiwix.org/zim/wikibooks/wikibooks_en_all_maxi_2026-07.zim" `
        -Dir "kiwix" `
        -Label "Wikibooks English (complete textbook collection)" `
        -EstimatedSizeMB 3000
    
    # T2.8 — Ham Radio Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/ham.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Ham Radio SE (emergency comms, antennas, Winlink)" `
        -EstimatedSizeMB 200
    
    # T2.9 — ARRL Handbook PDF
    Download-File `
        -Url "https://archive.org/download/arrlhandbookforr0000arrl/arrlhandbookforr0000arrl.pdf" `
        -Dir "radio" `
        -Filename "ARRL_Handbook_2018.pdf" `
        -Label "ARRL Handbook for Radio Communications (PDF)" `
        -EstimatedSizeMB 100
    
    # T2.10 — Physics Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/physics.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Physics SE (thermodynamics, electromagnetism, nuclear)" `
        -EstimatedSizeMB 1700
    
    # T2.11 — Chemistry Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/chemistry.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Chemistry SE (water purification, fuel, materials)" `
        -EstimatedSizeMB 397
    
    # T2.12 — Gutenberg Science (16.5GB)
    if (-not $SkipLarge) {
        Download-File `
            -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-q_2026-03.zim" `
            -Dir "gutenberg" `
            -Label "Gutenberg: Science (3,663 science books)" `
            -EstimatedSizeMB 16500
    }
    
    # T2.13 — Stack Overflow English (~85GB — LARGE)
    if (-not $SkipLarge) {
        Write-Status "Attempting Stack Overflow download (may be ~85GB — verify URL exists first)"
        Download-File `
            -Url "https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2026-02.zim" `
            -Dir "stack_exchange" `
            -Label "Stack Overflow English (ALL programming Q&A)" `
            -EstimatedSizeMB 85000
    }
    
    # T2.14 — Bicycles Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/bicycles.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Bicycles SE (repair, maintenance — primary transport)" `
        -EstimatedSizeMB 467
    
    # T2.15 — 3D Printing Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/3dprinting.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "3D Printing SE (print parts, tools, medical devices)" `
        -EstimatedSizeMB 115
    
    # T2.16 — Mechanics Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/mechanics.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Motor Vehicle Mechanics SE (vehicle repair)" `
        -EstimatedSizeMB 500
    
    # T2.17 — Homebrew Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/homebrew.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Homebrew SE (fermentation, distillation, brewing)" `
        -EstimatedSizeMB 200
    
    Write-Status "===== TIER 2 COMPLETE ====="
}

# ============================================================
# TIER 3 — EDUCATION & KNOWLEDGE (~210GB)
# ============================================================
if (-not $Tier1Only -and -not $Tier2Only) {
    Write-Status ""
    Write-Status "===== TIER 3: EDUCATION & KNOWLEDGE ====="
    Write-Status "Target: ~210GB"
    
    # T3.1 — Wikipedia English MAXI (115GB) — LARGEST SINGLE FILE
    if (-not $SkipLarge) {
        Write-Status "WARNING: Wikipedia MAXI is 115GB. This will take hours on most connections."
        Write-Status "Using torrent magnet for faster multi-source download..."
        
        if ($DryRun) {
            Write-Host "[DRY-RUN] Would download Wikipedia EN MAXI (115GB) via torrent" -ForegroundColor Yellow
        } else {
            $wikiDir = Join-Path $DEST "kiwix"
            & $ARIA2 --continue=true --seed-time=0 --dir="$wikiDir" `
                "magnet:?xt=urn:btih:339c442c27c0af4c2b80e24f67ec4fa0e4260cab&dn=wikipedia_en_all_maxi_2026-02.zim&tr=https://tracker.openzim.org/announce&tr=udp://tracker.openzim.org:6969/announce&ws=https://mirror.accum.se/mirror/kiwix.org/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim&ws=https://mirrors.dotsrc.org/kiwix/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim&ws=https://ftp.fau.de/kiwix/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim"
        }
    }
    
    # T3.2 — Crash Course videos (21GB)
    if (-not $SkipLarge) {
        Download-File `
            -Url "https://download.kiwix.org/zim/other/crashcourse_en_all_2026-05.zim" `
            -Dir "kiwix" `
            -Label "Crash Course Education Videos (21GB — ALL subjects)" `
            -EstimatedSizeMB 21000
    }
    
    # T3.3 — Gutenberg Education
    Download-File `
        -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-l_2026-03.zim" `
        -Dir "gutenberg" `
        -Label "Gutenberg: Education textbooks (594 books)" `
        -EstimatedSizeMB 600
    
    # T3.4 — Gutenberg Philosophy/Social Sciences
    Download-File `
        -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-b_2026-03.zim" `
        -Dir "gutenberg" `
        -Label "Gutenberg: Philosophy & Religion" `
        -EstimatedSizeMB 5900
    
    Download-File `
        -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-h_2026-03.zim" `
        -Dir "gutenberg" `
        -Label "Gutenberg: Social Sciences" `
        -EstimatedSizeMB 4200
    
    # T3.5 — Gutenberg Law
    Download-File `
        -Url "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-k_2026-03.zim" `
        -Dir "gutenberg" `
        -Label "Gutenberg: Law (342 books — constitutions, governance)" `
        -EstimatedSizeMB 235
    
    # T3.7 — Arduino Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/arduino.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Arduino SE (microcontrollers for automation)" `
        -EstimatedSizeMB 247
    
    # T3.8 — Astronomy Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/astronomy.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Astronomy SE (celestial navigation, star charts)" `
        -EstimatedSizeMB 187
    
    # T3.9 — Aviation Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/aviation.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Aviation SE (aircraft maintenance, navigation, radio)" `
        -EstimatedSizeMB 482
    
    # T3.10 — Earth Science Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/earthscience.stackexchange.com_en_all_2026-02.zim" `
        -Dir "stack_exchange" `
        -Label "Earth Science SE (weather, geology, hydrology)" `
        -EstimatedSizeMB 126
    
    # T3.11 — AskUbuntu Stack Exchange
    Download-File `
        -Url "https://download.kiwix.org/zim/stack_exchange/askubuntu.com_en_all_2026-06.zim" `
        -Dir "stack_exchange" `
        -Label "AskUbuntu SE (Linux administration, networking, servers)" `
        -EstimatedSizeMB 2600
    
    # T3.12 — Wikipedia Medicine (focused)
    Download-File `
        -Url "https://download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_maxi_2026-04.zim" `
        -Dir "kiwix" `
        -Label "Wikipedia EN Medicine (anatomy diagrams, disease classifications)" `
        -EstimatedSizeMB 511
    
    # T3.13 — Wikipedia WP1 Top Articles
    Download-File `
        -Url "https://download.kiwix.org/zim/wikipedia/wikipedia_en_wp1-0.8_maxi_2026-07.zim" `
        -Dir "kiwix" `
        -Label "Wikipedia WP1-0.8 (highest quality 1M articles with images)" `
        -EstimatedSizeMB 7900
    
    Write-Status "===== TIER 3 COMPLETE ====="
}

# ============================================================
# KIWIX READER INSTALLER
# ============================================================
Write-Status ""
Write-Status "===== DOWNLOADING TOOLS ====="

Download-File `
    -Url "https://mirror.download.kiwix.org/release/kiwix-desktop/kiwix-desktop_windows_x86_64_2.4.0.zip" `
    -Dir "tools" `
    -Label "Kiwix Desktop Reader (Windows)" `
    -EstimatedSizeMB 150

# ============================================================
# KHAN ACADEMY NOTE
# ============================================================
Write-Status ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "KHAN ACADEMY — MANUAL STEP REQUIRED" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host "Khan Academy is NOT available as a Kiwix ZIM file." -ForegroundColor Yellow
Write-Host "Use Kolibri platform instead:" -ForegroundColor White
Write-Host "  1. Download Kolibri: https://learningequality.org/download/" -ForegroundColor White
Write-Host "  2. Install and run: kolibri start" -ForegroundColor White
Write-Host "  3. Open: http://localhost:8080" -ForegroundColor White
Write-Host "  4. Go to Device > Channels > Import" -ForegroundColor White
Write-Host "  5. Import Khan Academy (en) — requires internet during import" -ForegroundColor White
Write-Host "  6. Copy .kolibri folder to drive when done" -ForegroundColor White
Write-Host "" -ForegroundColor White

# ============================================================
# PROTOMAPS US EXTRACT NOTE
# ============================================================
Write-Host "============================================================" -ForegroundColor Green
Write-Host "MAPS — OPTIONAL US EXTRACTION" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host "If D:\GoBag\07_MAPS\PMTiles\Mapterhorn\planet.pmtiles is available:" -ForegroundColor White
Write-Host "  pmtiles extract D:\GoBag\07_MAPS\PMTiles\Mapterhorn\planet.pmtiles" -ForegroundColor Cyan
Write-Host "    D:\GoBag\_STAGING\1TB\maps\north_america.pmtiles" -ForegroundColor Cyan
Write-Host "    --bbox=-168.0,14.5,-52.0,72.0" -ForegroundColor Cyan
Write-Host "  Result: ~25GB North America extract vs 705GB full planet" -ForegroundColor White
Write-Host "" -ForegroundColor White

# ============================================================
# FINAL SUMMARY
# ============================================================
Write-Status ""
Write-Status "=== DOWNLOAD SESSION COMPLETE ==="

if (-not $DryRun -and (Test-Path $DEST)) {
    Write-Status "Calculating downloaded content size..."
    $totalSize = (Get-ChildItem -Recurse $DEST -File | Measure-Object -Property Length -Sum).Sum
    $totalGB = [Math]::Round($totalSize / 1GB, 2)
    Write-Status "Total downloaded: ${totalGB}GB to $DEST"
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Green
Write-Host "1. Run COPY_FROM_GOBAG.ps1 to copy core items from D:\GoBag" -ForegroundColor White
Write-Host "2. Install Kiwix Desktop reader onto the drive" -ForegroundColor White
Write-Host "3. Download Khan Academy via Kolibri (manual step above)" -ForegroundColor White
Write-Host "4. Extract North America PMTiles if planet.pmtiles available" -ForegroundColor White
Write-Host "5. Verify total size fits on 1TB drive (target: <800GB)" -ForegroundColor White
