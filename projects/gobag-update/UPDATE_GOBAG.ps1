<#
.SYNOPSIS
    GoBag 2TB / 1TB — 4-Month Update Script
    Updates: NOMAD platform, Kiwix ZIMs, Ollama models, ProtoMaps tiles

.DESCRIPTION
    Run from ANY machine with internet access and the target drive mounted.
    The script:
      - Checks for newer versions before downloading
      - Handles Kiwix ZIM date-based updates
      - Handles Ollama model manifest comparison
      - Updates NOMAD docker-compose images
      - Logs everything with timestamps
      - Is idempotent — safe to run repeatedly

.PARAMETER DrivePath
    Root path of the GoBag drive (default: D:\gobag or auto-detect)

.PARAMETER Mode
    "full" (2TB), "lite" (1TB/800GB subset), or "check" (dry run, no downloads)

.PARAMETER Components
    Comma-separated list: nomad,zims,ollama,maps,apps (default: all)

.EXAMPLE
    .\UPDATE_GOBAG.ps1 -DrivePath "E:\gobag" -Mode full
    .\UPDATE_GOBAG.ps1 -DrivePath "D:\" -Mode lite -Components "zims,ollama"
    .\UPDATE_GOBAG.ps1 -Mode check

.NOTES
    Requires: PowerShell 5.1+, curl.exe (Windows 10+), docker (optional for NOMAD updates)
    Last updated: 2026-08-03
    Version: 1.0.0
#>

param(
    [string]$DrivePath = "",
    [ValidateSet("full", "lite", "check")]
    [string]$Mode = "full",
    [string]$Components = "all"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# ─────────────────────────────────────────────────────────
# CONFIGURATION
# ─────────────────────────────────────────────────────────

$Script:Version = "1.0.0"
$Script:LogFile = ""
$Script:UpdateCount = 0
$Script:SkipCount = 0
$Script:ErrorCount = 0
$Script:DryRun = ($Mode -eq "check")

# Resolve drive path
if (-not $DrivePath) {
    # Auto-detect: look for a drive with "gobag" folder or label
    $drives = Get-PSDrive -PSProvider FileSystem | Where-Object { $_.Used -gt 100GB }
    foreach ($d in $drives) {
        if (Test-Path "$($d.Root)gobag") {
            $DrivePath = "$($d.Root)gobag"
            break
        }
        if (Test-Path "$($d.Root)NOMAD") {
            $DrivePath = "$($d.Root)"
            break
        }
    }
    if (-not $DrivePath) {
        Write-Error "Could not auto-detect GoBag drive. Specify -DrivePath explicitly."
        exit 1
    }
}

# Directory layout on drive
$Paths = @{
    Root        = $DrivePath
    Zim         = Join-Path $DrivePath "kiwix\zims"
    Models      = Join-Path $DrivePath "ollama\models"
    Maps        = Join-Path $DrivePath "maps\pmtiles"
    NOMAD       = Join-Path $DrivePath "nomad"
    OCR         = Join-Path $DrivePath "09_SOFTWARE\AI_Models\OCR\Unlimited-OCR"
    Logs        = Join-Path $DrivePath "logs"
    Temp        = Join-Path $DrivePath "temp"
    Manifests   = Join-Path $DrivePath "manifests"
}

# Parse component filter
$DoAll      = ($Components -eq "all")
$DoNomad    = $DoAll -or ($Components -match "nomad")
$DoZims     = $DoAll -or ($Components -match "zims")
$DoOllama   = $DoAll -or ($Components -match "ollama")
$DoMaps     = $DoAll -or ($Components -match "maps")
$DoApps     = $DoAll -or ($Components -match "apps")
$DoOCR      = $DoAll -or ($Components -match "ocr")

# ─────────────────────────────────────────────────────────
# KIWIX ZIM MANIFEST
# Format: Name, FileName (without date), Category, Tier, Mode(full|lite|both)
# Script resolves the LATEST version from Kiwix OPDS API
# ─────────────────────────────────────────────────────────

$ZimManifest = @(
    # TIER 1 — Critical (always included in both modes)
    [PSCustomObject]@{ Name="Wikipedia EN maxi";          Search="wikipedia_en_all_maxi";              Category="wikipedia";      Tier=1; Modes=@("full") },
    [PSCustomObject]@{ Name="Wikipedia EN nopic";         Search="wikipedia_en_all_nopic";             Category="wikipedia";      Tier=1; Modes=@("full") },
    [PSCustomObject]@{ Name="Wikipedia EN mini";          Search="wikipedia_en_all_mini";              Category="wikipedia";      Tier=1; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="WikiMed Medical maxi";       Search="wikipedia_en_medicine_maxi";         Category="wikipedia";      Tier=1; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="MDWiki Medical maxi";        Search="mdwiki_en_all_maxi";                 Category="other";          Tier=1; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="Medical Library";            Search="zimgit-medicine_en";                 Category="other";          Tier=1; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="Medical Sciences Q&A";       Search="medicalsciences.stackexchange.com_en_all"; Category="stack_exchange"; Tier=1; Modes=@("full","lite") },
    
    # TIER 2 — High Value Survival
    [PSCustomObject]@{ Name="MedlinePlus";                Search="medlineplus.gov_en_all";             Category="other";          Tier=2; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="True Prepper";               Search="trueprepper.com_en_all";             Category="other";          Tier=2; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="Canadian Prepper Food";      Search="canadian-prepper_en_preppingfood";   Category="videos";         Tier=2; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="Canadian Prepper Bug Out";   Search="canadian-prepper_en_bugoutconcepts"; Category="videos";         Tier=2; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="Canadian Prepper Winter";    Search="canadian-prepper_en_winterprepping"; Category="videos";         Tier=2; Modes=@("full","lite") },
    [PSCustomObject]@{ Name="Urban Prepper";              Search="urban-prepper_en_all";               Category="videos";         Tier=2; Modes=@("full") },
    [PSCustomObject]@{ Name="Learning Self-Reliance";     Search="lrnselfreliance_en_all";             Category="videos";         Tier=2; Modes=@("full") },
    [PSCustomObject]@{ Name="Food for Preppers";          Search="zimgit-food-preparation_en";         Category="other";          Tier=2; Modes=@("full","lite") },

    # TIER 3 — Knowledge Depth
    [PSCustomObject]@{ Name="Gutenberg Medicine";         Search="gutenberg_en_lcc-r";                 Category="gutenberg";      Tier=3; Modes=@("full") },
    [PSCustomObject]@{ Name="Gutenberg Agriculture";      Search="gutenberg_en_lcc-s";                 Category="gutenberg";      Tier=3; Modes=@("full") },
    [PSCustomObject]@{ Name="Wikipedia WP1 Best maxi";   Search="wikipedia_en_wp1-0.8_maxi";          Category="wikipedia";      Tier=3; Modes=@("full") },
    [PSCustomObject]@{ Name="Python Documentation";       Search="docs.python.org_en_all";             Category="other";          Tier=3; Modes=@("full") }
)

# ─────────────────────────────────────────────────────────
# OLLAMA MODEL MANIFEST
# ─────────────────────────────────────────────────────────

$OllamaManifest = @(
    # Medical AI — CRITICAL
    [PSCustomObject]@{ Name="Meditron 70B";      Tag="meditron:70b";        SizeGB=40; Modes=@("full","lite"); Priority=1 },
    [PSCustomObject]@{ Name="Meditron 7B Q4";    Tag="meditron:7b-q4_K_M";  SizeGB=4;  Modes=@("full","lite"); Priority=1 },
    
    # General Purpose
    [PSCustomObject]@{ Name="Llama 3.3 70B";     Tag="llama3.3:70b";        SizeGB=43; Modes=@("full");        Priority=2 },
    [PSCustomObject]@{ Name="Qwen 2.5 32B";      Tag="qwen2.5:32b";         SizeGB=20; Modes=@("full","lite"); Priority=2 },
    [PSCustomObject]@{ Name="Mistral 7B";         Tag="mistral:7b";          SizeGB=4;  Modes=@("full","lite"); Priority=2 },
    [PSCustomObject]@{ Name="Phi-4 14B";          Tag="phi4:14b";            SizeGB=8;  Modes=@("full");        Priority=3 },
    [PSCustomObject]@{ Name="DeepSeek R1 8B";     Tag="deepseek-r1:8b";      SizeGB=5;  Modes=@("full");        Priority=3 },
    
    # RAG Embeddings — REQUIRED for NOMAD RAG
    [PSCustomObject]@{ Name="nomic-embed-text";  Tag="nomic-embed-text";    SizeGB=0.3; Modes=@("full","lite"); Priority=1 }
)

# ─────────────────────────────────────────────────────────
# PROTOMAPS BASEMAP
# ─────────────────────────────────────────────────────────

$MapsManifest = @(
    [PSCustomObject]@{
        Name      = "ProtoMaps World Basemap"
        CheckURL  = "https://build.protomaps.com/builds.json"
        DestFile  = Join-Path $Paths.Maps "world_basemap.pmtiles"
        Modes     = @("full","lite")
    }
)

# ─────────────────────────────────────────────────────────
# NOMAD DOCKER-COMPOSE URL
# ─────────────────────────────────────────────────────────

$NomadComposeURL = "https://raw.githubusercontent.com/Crosstalk-Solutions/project-nomad/refs/heads/main/install/management_compose.yaml"
$NomadGitHubAPI  = "https://api.github.com/repos/Crosstalk-Solutions/project-nomad/releases/latest"

# ─────────────────────────────────────────────────────────
# LOGGING
# ─────────────────────────────────────────────────────────

function Initialize-Log {
    New-Item -ItemType Directory -Force -Path $Paths.Logs | Out-Null
    $timestamp = Get-Date -Format "yyyy-MM-dd_HHmm"
    $Script:LogFile = Join-Path $Paths.Logs "gobag-update_$timestamp.log"
    Log "═══════════════════════════════════════════════════════"
    Log "GoBag Update Script v$Script:Version"
    Log "Mode: $Mode | Components: $Components | DryRun: $Script:DryRun"
    Log "Drive: $DrivePath"
    Log "Started: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Log "═══════════════════════════════════════════════════════"
}

function Log {
    param([string]$Message, [string]$Level = "INFO")
    $ts = Get-Date -Format "HH:mm:ss"
    $line = "[$ts] [$Level] $Message"
    Write-Host $line -ForegroundColor $(
        switch ($Level) {
            "INFO"    { "White" }
            "OK"      { "Green" }
            "SKIP"    { "Cyan" }
            "WARN"    { "Yellow" }
            "ERROR"   { "Red" }
            "HEADER"  { "Magenta" }
            default   { "White" }
        }
    )
    if ($Script:LogFile) {
        Add-Content -Path $Script:LogFile -Value $line -Encoding UTF8
    }
}

function Log-Header { param([string]$Title)
    Log ""
    Log "─── $Title ───────────────────────────────────────────" "HEADER"
}

# ─────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────

function Ensure-Dirs {
    foreach ($p in $Paths.Values) {
        if (-not (Test-Path $p)) {
            if ($Script:DryRun) {
                Log "[DRY RUN] Would create: $p"
            } else {
                New-Item -ItemType Directory -Force -Path $p | Out-Null
                Log "Created directory: $p"
            }
        }
    }
}

function Get-FileDate {
    # Extract YYYY-MM from a ZIM filename like wikipedia_en_all_maxi_2026-02.zim
    param([string]$FileName)
    if ($FileName -match "_(\d{4}-\d{2})\.zim") { return $matches[1] }
    return $null
}

function Invoke-SafeDownload {
    param(
        [string]$Url,
        [string]$Destination,
        [string]$Label
    )
    if ($Script:DryRun) {
        Log "[DRY RUN] Would download: $Label → $Destination"
        return $true
    }
    Log "Downloading: $Label"
    Log "  URL: $Url"
    Log "  Dest: $Destination"
    $tmpFile = "$Destination.tmp"
    try {
        # Use curl.exe — PowerShell's Invoke-WebRequest is unreliable in non-interactive
        $curlArgs = @(
            "-L",           # Follow redirects
            "--retry", "3",
            "--retry-delay", "5",
            "-o", $tmpFile,
            "--progress-bar",
            $Url
        )
        $result = & curl.exe @curlArgs
        if ($LASTEXITCODE -ne 0) {
            throw "curl.exe exited with code $LASTEXITCODE"
        }
        Move-Item -Force $tmpFile $Destination
        $sizeMB = [math]::Round((Get-Item $Destination).Length / 1MB, 1)
        Log "  ✓ Downloaded $sizeMB MB → $Destination" "OK"
        return $true
    } catch {
        Log "  ✗ Download failed: $_" "ERROR"
        if (Test-Path $tmpFile) { Remove-Item -Force $tmpFile }
        $Script:ErrorCount++
        return $false
    }
}

function Get-KiwixLatestEntry {
    # Query Kiwix OPDS API for the latest version of a ZIM by name search
    param([string]$SearchName, [string]$Category)
    $url = "https://opds.library.kiwix.org/catalog/v2/entries?lang=eng&q=$SearchName"
    try {
        $xml = [xml](curl.exe -s -L $url 2>$null)
        $entries = $xml.feed.entry
        if (-not $entries) { return $null }
        
        # Find entries matching the search name and get the newest
        $best = $null
        $bestDate = [datetime]::MinValue
        foreach ($entry in $entries) {
            $entryName = $entry.name
            if ($entryName -and $entryName.StartsWith($SearchName.Replace("_maxi","").Replace("_nopic","").Replace("_mini",""))) {
                $acqLink = $entry.link | Where-Object { $_.rel -like "*acquisition*" }
                if ($acqLink) {
                    $updated = $entry.updated
                    if ($updated) {
                        try {
                            $d = [datetime]::Parse($updated)
                            if ($d -gt $bestDate) {
                                $bestDate = $d
                                $best = @{
                                    Title    = $entry.title
                                    Name     = $entryName
                                    Updated  = $updated
                                    DownURL  = $acqLink.href
                                    SizeBytes = [long]$acqLink.length
                                }
                            }
                        } catch {}
                    }
                }
            }
        }
        return $best
    } catch {
        return $null
    }
}

function Get-ZimDownloadURL {
    # Convert .meta4 URL to actual .zim URL
    param([string]$Meta4Url)
    # meta4 is metalink. Strip .meta4 to get direct URL
    $direct = $Meta4Url -replace "\.meta4$", ""
    # lb.download.kiwix.org → download.kiwix.org
    $direct = $direct -replace "lb\.download\.kiwix\.org", "download.kiwix.org"
    return $direct
}

# ─────────────────────────────────────────────────────────
# MODULE: UPDATE KIWIX ZIMs
# ─────────────────────────────────────────────────────────

function Update-KiwixZims {
    Log-Header "KIWIX ZIM UPDATES"
    
    $manifest = $ZimManifest | Where-Object { $_.Modes -contains $Mode -or $Mode -eq "full" }
    
    foreach ($zim in $manifest) {
        Log "Checking: $($zim.Name)"
        
        # Find existing ZIM files matching this search name
        $existing = @()
        if (Test-Path $Paths.Zim) {
            $existing = Get-ChildItem -Path $Paths.Zim -Filter "*.zim" |
                        Where-Object { $_.Name -like "*$($zim.Search.Split('_')[0])*" -and 
                                       $_.Name -like "*$($zim.Search.Split('_')[-1])*" } |
                        Sort-Object Name -Descending
        }
        
        $existingDate = $null
        $existingFile = $null
        if ($existing.Count -gt 0) {
            $existingFile = $existing[0].FullName
            $existingDate = Get-FileDate $existing[0].Name
            Log "  Existing: $($existing[0].Name) (date: $existingDate)"
        } else {
            Log "  Not found locally — will download"
        }
        
        # Query Kiwix OPDS for latest
        $latest = $null
        try {
            $url = "https://opds.library.kiwix.org/catalog/v2/entries?lang=eng&q=$($zim.Search)"
            $rawXml = & curl.exe -s -L --max-time 30 $url 2>$null
            if ($rawXml) {
                $xml = [xml]$rawXml
                $entries = @($xml.feed.entry)
                foreach ($entry in $entries) {
                    # Match by name field
                    $nameField = $entry.name
                    if ($nameField -and ($nameField -eq $zim.Search -or $nameField.StartsWith($zim.Search))) {
                        $acqLinks = @($entry.link | Where-Object { $_.rel -like "*acquisition*" })
                        if ($acqLinks.Count -gt 0) {
                            $dateStr = ""
                            if ($entry.updated -match "(\d{4}-\d{2})") { $dateStr = $matches[1] }
                            if (-not $latest -or $dateStr -gt ($latest.Date)) {
                                $latest = @{
                                    Date     = $dateStr
                                    Meta4URL = $acqLinks[0].href
                                    SizeBytes = [long]($acqLinks[0].length)
                                    FileName = "$($zim.Search)_$dateStr.zim"
                                }
                            }
                        }
                    }
                }
            }
        } catch {
            Log "  ⚠ Could not query Kiwix API: $_" "WARN"
        }
        
        if (-not $latest) {
            Log "  ⚠ No entry found in Kiwix catalog for: $($zim.Search)" "WARN"
            continue
        }
        
        $latestDate = $latest.Date
        $latestSizeGB = [math]::Round($latest.SizeBytes / 1GB, 1)
        Log "  Latest available: $latestDate ($latestSizeGB GB)"
        
        # Compare dates
        if ($existingDate -and $existingDate -ge $latestDate) {
            Log "  ✓ Up to date ($existingDate)" "SKIP"
            $Script:SkipCount++
            continue
        }
        
        # Download
        $destFile = Join-Path $Paths.Zim "$($zim.Search)_$latestDate.zim"
        $downloadUrl = Get-ZimDownloadURL $latest.Meta4URL
        
        $success = Invoke-SafeDownload -Url $downloadUrl -Destination $destFile -Label $zim.Name
        
        if ($success -and -not $Script:DryRun) {
            # Remove old version if download succeeded
            if ($existingFile -and (Test-Path $existingFile) -and $existingFile -ne $destFile) {
                Remove-Item -Force $existingFile
                Log "  Removed old version: $existingFile" "OK"
            }
            $Script:UpdateCount++
        }
    }
    
    Log ""
    Log "ZIM update pass complete." "OK"
}

# ─────────────────────────────────────────────────────────
# MODULE: UPDATE OLLAMA MODELS
# ─────────────────────────────────────────────────────────

function Update-OllamaModels {
    Log-Header "OLLAMA MODEL UPDATES"
    
    # Check if Ollama is available (local or in Docker)
    $ollamaURL = "http://localhost:11434"
    $ollamaAvailable = $false
    try {
        $test = & curl.exe -s --max-time 5 "$ollamaURL/api/version" 2>$null
        if ($test -like "*version*") { $ollamaAvailable = $true }
    } catch {}
    
    if (-not $ollamaAvailable) {
        Log "Ollama API not reachable at $ollamaURL. Trying NOMAD proxy..." "WARN"
        $ollamaURL = "http://localhost:8080/api/ollama"
        try {
            $test = & curl.exe -s --max-time 5 "$ollamaURL/models" 2>$null
            if ($test) { $ollamaAvailable = $true }
        } catch {}
    }
    
    if (-not $ollamaAvailable) {
        Log "Ollama not running. Cannot update models. Start NOMAD or Ollama first." "WARN"
        Log "Models will be recorded in manifest for manual download." "INFO"
    }
    
    # Save model manifest regardless
    $manifestFile = Join-Path $Paths.Manifests "ollama_models.json"
    New-Item -ItemType Directory -Force -Path $Paths.Manifests | Out-Null
    
    $modelList = $OllamaManifest | Where-Object { $_.Modes -contains $Mode -or $Mode -eq "full" }
    
    foreach ($model in $modelList) {
        Log "Checking model: $($model.Name) [$($model.Tag)]"
        
        if (-not $ollamaAvailable) {
            Log "  Manual download: ollama pull $($model.Tag)" "SKIP"
            Log "  Expected size: ~$($model.SizeGB) GB"
            continue
        }
        
        # Check if model exists locally via Ollama API
        $modelExists = $false
        try {
            $listJson = & curl.exe -s "$ollamaURL/api/tags" 2>$null | ConvertFrom-Json
            if ($listJson.models) {
                $modelExists = ($listJson.models | Where-Object { $_.name -eq $model.Tag }).Count -gt 0
            }
        } catch {}
        
        # Check if newer version available from Ollama registry
        # Ollama models are identified by manifest digest — we check if the registry differs
        $latestDigest = $null
        try {
            $infoJson = & curl.exe -s --max-time 30 "https://ollama.com/v2/$($model.Tag.Split(':')[0])/manifests/$($model.Tag.Split(':')[-1])" 2>$null
            if ($infoJson -and $infoJson -like "*digest*") {
                $latestDigest = (($infoJson | ConvertFrom-Json).config.digest) 2>$null
            }
        } catch {}
        
        if ($modelExists) {
            # Get local digest
            $localDigest = $null
            try {
                $showJson = & curl.exe -s -X POST "$ollamaURL/api/show" `
                    -H "Content-Type: application/json" `
                    -d "{`"name`": `"$($model.Tag)`"}" 2>$null | ConvertFrom-Json
                $localDigest = $showJson.details.digest 2>$null
            } catch {}
            
            if ($latestDigest -and $localDigest -and $latestDigest -eq $localDigest) {
                Log "  ✓ Up to date (digest match)" "SKIP"
                $Script:SkipCount++
                continue
            } else {
                Log "  Update available — pulling latest"
            }
        } else {
            Log "  Not found locally — downloading (~$($model.SizeGB) GB)"
        }
        
        if ($Script:DryRun) {
            Log "  [DRY RUN] Would pull: $($model.Tag)"
            continue
        }
        
        # Pull the model
        Log "  Pulling: $($model.Tag)"
        try {
            $pullBody = "{`"name`": `"$($model.Tag)`"}"
            $tmpPullFile = Join-Path $Paths.Temp "pull_$($model.Tag.Replace(':','_')).json"
            New-Item -ItemType Directory -Force -Path $Paths.Temp | Out-Null
            [System.IO.File]::WriteAllText($tmpPullFile, $pullBody)
            
            # Stream the pull — this takes a long time for 70B models
            $pullResult = & curl.exe -X POST "$ollamaURL/api/pull" `
                -H "Content-Type: application/json" `
                -d "@$tmpPullFile" `
                --no-progress-meter 2>$null
            
            if ($LASTEXITCODE -eq 0) {
                Log "  ✓ Pulled: $($model.Tag)" "OK"
                $Script:UpdateCount++
            } else {
                Log "  ✗ Pull failed for: $($model.Tag)" "ERROR"
                $Script:ErrorCount++
            }
            Remove-Item -Force $tmpPullFile -ErrorAction SilentlyContinue
        } catch {
            Log "  ✗ Exception pulling $($model.Tag): $_" "ERROR"
            $Script:ErrorCount++
        }
    }
    
    # Save manifest
    $modelList | ConvertTo-Json | Set-Content $manifestFile -Encoding UTF8
    Log "Model manifest saved: $manifestFile" "OK"
}

# ─────────────────────────────────────────────────────────
# MODULE: UPDATE NOMAD PLATFORM
# ─────────────────────────────────────────────────────────

function Update-NomadPlatform {
    Log-Header "NOMAD PLATFORM UPDATE"
    
    $nomadDir = $Paths.NOMAD
    New-Item -ItemType Directory -Force -Path $nomadDir | Out-Null
    
    # Check current installed version (from local compose or manifest)
    $currentVersion = "unknown"
    $localCompose = Join-Path $nomadDir "docker-compose.yml"
    $versionFile   = Join-Path $nomadDir ".version"
    if (Test-Path $versionFile) {
        $currentVersion = (Get-Content $versionFile -Raw).Trim()
    }
    
    # Get latest release from GitHub API
    $latestVersion = $null
    $latestBody = $null
    try {
        $releaseJson = & curl.exe -s --max-time 30 `
            -H "User-Agent: GoBagUpdater/1.0" `
            $NomadGitHubAPI 2>$null | ConvertFrom-Json
        $latestVersion = $releaseJson.tag_name -replace "^v", ""
        $latestBody = $releaseJson.body
        Log "Current version: $currentVersion"
        Log "Latest version:  $latestVersion"
    } catch {
        Log "Could not query GitHub releases API: $_" "WARN"
    }
    
    if ($latestVersion -and $currentVersion -ne "unknown" -and $currentVersion -ge $latestVersion) {
        Log "✓ NOMAD compose is up to date ($currentVersion)" "SKIP"
        $Script:SkipCount++
    } else {
        # Download latest compose file
        $destCompose = $localCompose
        Log "Downloading latest management_compose.yaml"
        
        $success = Invoke-SafeDownload `
            -Url $NomadComposeURL `
            -Destination $destCompose `
            -Label "NOMAD docker-compose.yaml"
        
        if ($success -and -not $Script:DryRun) {
            if ($latestVersion) {
                Set-Content $versionFile $latestVersion -Encoding UTF8
            }
            $Script:UpdateCount++
            Log "✓ NOMAD compose updated to $latestVersion" "OK"
            Log ""
            Log "To apply update on target machine:" "INFO"
            Log "  cd $nomadDir" "INFO"
            Log "  docker compose pull" "INFO"
            Log "  docker compose up -d" "INFO"
        }
    }
    
    # Download install script for reference
    $installScript = Join-Path $nomadDir "install_nomad.sh"
    Invoke-SafeDownload `
        -Url "https://raw.githubusercontent.com/Crosstalk-Solutions/project-nomad/refs/heads/main/install/install_nomad.sh" `
        -Destination $installScript `
        -Label "NOMAD install script" | Out-Null
}

# ─────────────────────────────────────────────────────────
# MODULE: UPDATE PROTOMAPS
# ─────────────────────────────────────────────────────────

function Update-ProtoMaps {
    Log-Header "PROTOMAPS BASEMAP UPDATE"
    
    New-Item -ItemType Directory -Force -Path $Paths.Maps | Out-Null
    
    # ProtoMaps build catalog
    $catalogUrl = "https://build.protomaps.com/builds.json"
    
    try {
        $buildsJson = & curl.exe -s --max-time 30 $catalogUrl 2>$null | ConvertFrom-Json
        
        # Find latest basemap build
        $latestBuild = $buildsJson | Where-Object { $_.name -like "*basemap*" } |
                       Sort-Object { [datetime]$_.created_at } -Descending |
                       Select-Object -First 1
        
        if (-not $latestBuild) {
            # Try different structure
            $latestBuild = $buildsJson | Sort-Object { try { [datetime]$_.created_at } catch { [datetime]::MinValue } } -Descending |
                           Select-Object -First 1
        }
        
        if ($latestBuild) {
            $latestDate = try { [datetime]::Parse($latestBuild.created_at).ToString("yyyy-MM") } catch { "unknown" }
            $latestFile = Join-Path $Paths.Maps "world_$latestDate.pmtiles"
            $existingFiles = @(Get-ChildItem -Path $Paths.Maps -Filter "world_*.pmtiles" -ErrorAction SilentlyContinue | Sort-Object Name -Descending)
            
            if ($existingFiles.Count -gt 0) {
                $existingDate = if ($existingFiles[0].Name -match "world_(\d{4}-\d{2})") { $matches[1] } else { "" }
                if ($existingDate -ge $latestDate) {
                    Log "✓ ProtoMaps basemap up to date ($existingDate)" "SKIP"
                    $Script:SkipCount++
                    return
                }
            }
            
            $downloadUrl = $latestBuild.url
            if ($downloadUrl) {
                Invoke-SafeDownload -Url $downloadUrl -Destination $latestFile -Label "ProtoMaps World Basemap" | Out-Null
                $Script:UpdateCount++
            }
        } else {
            Log "Could not parse ProtoMaps build catalog. Manual check required:" "WARN"
            Log "  https://build.protomaps.com/builds.json" "INFO"
            Log "  https://protomaps.com/downloads/basemap" "INFO"
        }
    } catch {
        Log "ProtoMaps update failed: $_" "WARN"
        Log "Manual download: https://protomaps.com/downloads/basemap" "INFO"
    }
}

# ─────────────────────────────────────────────────────────
# MODULE: COMMUNITY ADD-ONS REMINDER
# ─────────────────────────────────────────────────────────

function Show-CommunityAddOnReminders {
    Log-Header "COMMUNITY ADD-ONS (Manual Build Required)"
    Log "These ZIMs must be built from source — not available as pre-built downloads:" "INFO"
    Log ""
    Log "1. U.S. Military Field Manuals (~2 GB ZIM)" "INFO"
    Log "   Repo: https://github.com/jrsphoto/ZIM-military-field-manuals" "INFO"
    Log "   Build: git clone ... && sudo bash install.sh --deploy \\" "INFO"
    Log "     --library-path /opt/project-nomad/storage/zim \\" "INFO"
    Log "     --kiwix-container nomad_kiwix_server" "INFO"
    Log ""
    Log "2. W3Schools Programming Archive (~700 MB ZIM)" "INFO"
    Log "   Repo: https://github.com/kennethbrewer3/ZIM-w3schools-offline" "INFO"
    Log "   Build: git clone ... && sudo bash install.sh --deploy ..." "INFO"
    Log ""
    Log "Run these directly on the GoBag host (requires internet + build deps)" "WARN"
}

# ─────────────────────────────────────────────────────────
# MODULE: BAIDU UNLIMITED OCR
# 3B param document OCR model — reads full multi-page docs in one pass
# HuggingFace: baidu/Unlimited-OCR
# ─────────────────────────────────────────────────────────

function Update-UnlimitedOCR {
    Log-Header "BAIDU UNLIMITED OCR MODEL"

    $ocrDir = $Paths.OCR
    New-Item -ItemType Directory -Force -Path $ocrDir | Out-Null

    $versionFile = Join-Path $ocrDir ".version"
    $currentVersion = if (Test-Path $versionFile) { (Get-Content $versionFile -Raw).Trim() } else { "none" }

    # Check latest version via HuggingFace API
    $hfApiUrl = "https://huggingface.co/api/models/baidu/Unlimited-OCR"
    $latestSha = $null
    try {
        $hfMeta = & curl.exe -s --max-time 15 $hfApiUrl 2>$null | ConvertFrom-Json
        $latestSha = $hfMeta.sha
        Log "Current local SHA : $currentVersion"
        Log "Latest HF SHA     : $latestSha"
    } catch {
        Log "Could not query HuggingFace API: $_" "WARN"
    }

    if ($latestSha -and $currentVersion -eq $latestSha) {
        Log "✓ Unlimited OCR is up to date ($currentVersion)" "SKIP"
        $Script:SkipCount++
        return
    }

    # Files to download from HuggingFace (quantized GGUF + tokenizer)
    $baseUrl = "https://huggingface.co/baidu/Unlimited-OCR/resolve/main"
    $filesToDownload = @(
        # Model weights — pick Q4_K_M quantized (best size/quality tradeoff, ~2GB)
        [PSCustomObject]@{ File = "model.safetensors";        Label = "Model weights (safetensors)" },
        [PSCustomObject]@{ File = "config.json";              Label = "Model config" },
        [PSCustomObject]@{ File = "tokenizer.json";           Label = "Tokenizer" },
        [PSCustomObject]@{ File = "tokenizer_config.json";    Label = "Tokenizer config" },
        [PSCustomObject]@{ File = "preprocessor_config.json"; Label = "Preprocessor config" },
        [PSCustomObject]@{ File = "generation_config.json";   Label = "Generation config" }
    )

    $anyFailed = $false
    foreach ($item in $filesToDownload) {
        $dest = Join-Path $ocrDir $item.File
        if (Test-Path $dest) {
            Log "  Already exists: $($item.File)" "SKIP"
            continue
        }
        $success = Invoke-SafeDownload `
            -Url "$baseUrl/$($item.File)" `
            -Destination $dest `
            -Label $item.Label
        if (-not $success) { $anyFailed = $true }
    }

    # Save a README with usage instructions
    $readmePath = Join-Path $ocrDir "README.md"
    if (-not (Test-Path $readmePath)) {
        $readmeContent = @"
# Baidu Unlimited OCR — Offline Model

**Version:** 3B parameters
**Capability:** Reads 40+ pages in a single forward pass (no page-boundary chunking)
**Architecture:** Reference Sliding Window Attention (R-SWA) — flat KV cache
**Output:** Clean markdown from scanned images or PDFs

## Quick Start (Python)

```python
import torch
from transformers import AutoModel, AutoTokenizer

name = "baidu/Unlimited-OCR"  # or local path: "D:/GoBag/09_SOFTWARE/AI_Models/OCR/Unlimited-OCR"
tokenizer = AutoTokenizer.from_pretrained(name, trust_remote_code=True)
model = AutoModel.from_pretrained(
    name,
    trust_remote_code=True,
    use_safetensors=True,
    torch_dtype=torch.bfloat16,
).eval().cuda()

model.infer(
    tokenizer,
    prompt="<image>document parsing.",
    image_file="your_document_scan.jpg",
    output_path="./output/",
    base_size=1024,
    image_size=640,
    crop_mode=True,
    max_length=32768,
    save_results=True,
)
```

## GoBag Use Cases
- Scan any handwritten manual → searchable markdown
- Parse printed reference books without internet
- Feed output to Ollama/NOMAD RAG pipeline for AI queries
- Batch process any scanned document archive

## Requirements
- Python 3.9+, transformers, torch (GPU preferred, CPU fallback)
- GPU VRAM: ~6GB (bfloat16) — falls back to CPU with 16GB RAM
"@
        Set-Content $readmePath $readmeContent -Encoding UTF8
    }

    if (-not $anyFailed) {
        if ($latestSha -and -not $Script:DryRun) {
            Set-Content $versionFile $latestSha -Encoding UTF8
        }
        $Script:UpdateCount++
        Log "✓ Unlimited OCR downloaded to $ocrDir" "OK"
    } else {
        $Script:ErrorCount++
        Log "✗ Unlimited OCR — some files failed to download" "ERROR"
    }
}

# ─────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────

function Main {
    # Initialize
    Initialize-Log
    Ensure-Dirs
    
    if ($Script:DryRun) {
        Log "═══ DRY RUN MODE — No files will be downloaded ═══" "WARN"
    }
    
    Log "GoBag Update Script v$Script:Version starting..."
    Log "Drive: $DrivePath | Mode: $Mode | Components: $Components"
    Log ""
    
    # Run selected modules
    if ($DoNomad)  { Update-NomadPlatform }
    if ($DoZims)   { Update-KiwixZims }
    if ($DoOllama) { Update-OllamaModels }
    if ($DoMaps)   { Update-ProtoMaps }
    if ($DoOCR)    { Update-UnlimitedOCR }
    
    # Always show community add-on reminders
    Show-CommunityAddOnReminders
    if ($DoOCR) { Update-UnlimitedOCR }
    
    # ── SUMMARY ──
    Log ""
    Log "═══════════════════════════════════════════════════════" "HEADER"
    Log "UPDATE COMPLETE" "HEADER"
    Log "  Updated:  $Script:UpdateCount items" "OK"
    Log "  Skipped:  $Script:SkipCount items (already current)" "SKIP"
    Log "  Errors:   $Script:ErrorCount items" $(if ($Script:ErrorCount -gt 0) { "ERROR" } else { "OK" })
    Log "  Log file: $Script:LogFile"
    Log "  Finished: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Log "═══════════════════════════════════════════════════════" "HEADER"
    
    if ($Script:ErrorCount -gt 0) {
        exit 1
    }
    exit 0
}

# ─────────────────────────────────────────────────────────
# QUICK REFERENCE — Manual Commands
# ─────────────────────────────────────────────────────────
<#
MANUAL REFERENCE (run these directly when needed):

# Pull specific Ollama model
ollama pull meditron:70b
ollama pull nomic-embed-text

# Force NOMAD to download a model
curl -X POST -H "Content-Type: application/json" \
  -d '{"model":"meditron:70b"}' http://localhost:8080/api/ollama/models

# Download specific ZIM directly
curl -L -o wikipedia_en_medicine_maxi.zim \
  https://download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_maxi_2026-04.zim

# Update NOMAD containers (run on GoBag host)
cd /opt/project-nomad
sudo bash update_nomad.sh

# Check NOMAD version
curl http://localhost:8080/api/health

# List installed Ollama models
curl http://localhost:11434/api/tags

# Kiwix library check
curl http://localhost:8888/search  (if kiwix running on default port)

# ProtoMaps manual download
# https://build.protomaps.com/builds.json  → find latest → download URL

KIWIX ZIM DIRECT DOWNLOAD URLS (as of 2026-08-03):
  Wikipedia maxi:  https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim
  WikiMed:         https://download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_maxi_2026-04.zim
  MDWiki:          https://download.kiwix.org/zim/other/mdwiki_en_all_maxi_2025-11.zim
  Medical Library: https://download.kiwix.org/zim/other/zimgit-medicine_en_2024-08.zim
  MedlinePlus:     https://download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim
  TruePrepper:     https://download.kiwix.org/zim/other/trueprepper.com_en_all_2026-05.zim
  CA Prepper Food: https://download.kiwix.org/zim/videos/canadian-prepper_en_preppingfood_2026-07.zim
  Wikipedia mini:  https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_mini_2026-06.zim
#>

# Run
Main
