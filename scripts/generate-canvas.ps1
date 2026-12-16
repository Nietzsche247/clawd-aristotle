<#
.SYNOPSIS
    Generates an Obsidian Canvas (.canvas) file from vault wikilink connections.

.DESCRIPTION
    Scans a directory of Markdown files, parses all [[wikilink]] and [[wikilink|alias]]
    references, builds a graph of file relationships, auto-layouts nodes in a grid,
    and writes a valid Obsidian Canvas JSON file.

.PARAMETER VaultPath
    Root directory to scan for .md files.
    Default: C:\bravo-team\shared

.PARAMETER OutputFile
    Path to write the generated .canvas file.
    Default: C:\bravo-team\shared\diagrams\vault-map.canvas

.PARAMETER FocusDir
    Optional subdirectory (relative to VaultPath) to restrict the scan to.

.EXAMPLE
    .\generate-canvas.ps1
    .\generate-canvas.ps1 -VaultPath "C:\my-vault" -OutputFile "C:\my-vault\map.canvas"
    .\generate-canvas.ps1 -FocusDir "projects"
#>
param(
    [string]$VaultPath  = "C:\bravo-team\shared",
    [string]$OutputFile = "C:\bravo-team\shared\diagrams\vault-map.canvas",
    [string]$FocusDir   = ""
)

$ErrorActionPreference = "Stop"

# ── resolve scan root ──────────────────────────────────────────────────────────

$scanRoot = $VaultPath
if ($FocusDir -ne "") {
    $scanRoot = Join-Path $VaultPath $FocusDir
    if (-not (Test-Path $scanRoot)) {
        Write-Error "FocusDir '$scanRoot' does not exist."
        exit 1
    }
}

if (-not (Test-Path $VaultPath)) {
    Write-Error "VaultPath '$VaultPath' does not exist."
    exit 1
}

Write-Host "Scanning: $scanRoot" -ForegroundColor Cyan

# ── collect all .md files ──────────────────────────────────────────────────────

$rawFiles = Get-ChildItem -Path $scanRoot -Recurse -Filter "*.md" |
    Where-Object { $_.FullName -notlike "*\.obsidian\*" } |
    Sort-Object FullName

# Force into a regular array
$allFiles = @($rawFiles)

Write-Host "   Found $($allFiles.Count) markdown files" -ForegroundColor Gray

if ($allFiles.Count -eq 0) {
    Write-Warning "No .md files found in '$scanRoot'. Nothing to generate."
    exit 0
}

# ── build lookup: stem → id & relative path ─────────────────────────────────────

$stemToId      = @{}
$stemToRelPath = @{}
$idList        = @()

for ($i = 0; $i -lt $allFiles.Count; $i++) {
    $f    = $allFiles[$i]
    $stem = $f.BaseName.ToLower()
    $rel  = $f.FullName.Substring($VaultPath.Length).TrimStart('\', '/').Replace('\', '/')
    $id   = "n{0:d4}" -f $i

    if (-not $stemToId.ContainsKey($stem)) {
        $stemToId[$stem]      = $id
        $stemToRelPath[$stem] = $rel
    }
    $idList += $id
}

# ── parse wikilinks & build edges ─────────────────────────────────────────────

$wikilinkPattern = '\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]'
$edgeSet         = New-Object System.Collections.Generic.HashSet[string]
$edges           = New-Object System.Collections.Generic.List[string]
$edgeSeq         = 0

for ($i = 0; $i -lt $allFiles.Count; $i++) {
    $f         = $allFiles[$i]
    $fromStem  = $f.BaseName.ToLower()
    $fromId    = $stemToId[$fromStem]

    try {
        $content = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    } catch {
        $content = ""
    }

    $matches = [regex]::Matches($content, $wikilinkPattern)
    foreach ($m in $matches) {
        $raw        = $m.Groups[1].Value.Trim()
        $targetStem = ($raw -split '#')[0].Trim().ToLower()

        if ($targetStem -ne "" -and $targetStem -ne $fromStem -and $stemToId.ContainsKey($targetStem)) {
            $toId    = $stemToId[$targetStem]
            $edgeKey = "${fromId}->${toId}"
            if ($edgeSet.Add($edgeKey)) {
                $edgeSeq++
                $edgeJson = '  {"id":"e' + $edgeSeq + '","fromNode":"' + $fromId + '","toNode":"' + $toId + '"}'
                $edges.Add($edgeJson) | Out-Null
            }
        }
    }
}

# ── grid layout ───────────────────────────────────────────────────────────────

$nodeWidth  = 400
$nodeHeight = 200
$padX       = 60
$padY       = 60
$cols       = [Math]::Max(1, [Math]::Ceiling([Math]::Sqrt($allFiles.Count)))
$stepX      = $nodeWidth  + $padX
$stepY      = $nodeHeight + $padY

# ── build node JSON lines ──────────────────────────────────────────────────────

$nodeLines = New-Object System.Collections.Generic.List[string]

for ($i = 0; $i -lt $allFiles.Count; $i++) {
    $f    = $allFiles[$i]
    $stem = $f.BaseName.ToLower()
    $id   = $stemToId[$stem]
    $rel  = $stemToRelPath[$stem]
    $col  = $i % $cols
    $row  = [Math]::Floor($i / $cols)
    $x    = $col * $stepX
    $y    = $row * $stepY

    $line = '  {"id":"' + $id + '","type":"file","file":"' + $rel + '","x":' + $x + ',"y":' + $y + ',"width":' + $nodeWidth + ',"height":' + $nodeHeight + '}'
    $nodeLines.Add($line) | Out-Null
}

# ── write canvas JSON ──────────────────────────────────────────────────────────

$outputDir = Split-Path $OutputFile -Parent
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
    Write-Host "   Created output directory: $outputDir" -ForegroundColor Gray
}

$nodeBlock = $nodeLines -join ",`n"
$edgeBlock = $edges     -join ",`n"

$canvasJson = "{`n`"nodes`":[`n$nodeBlock`n],`n`"edges`":[`n$edgeBlock`n]`n}"

[System.IO.File]::WriteAllText($OutputFile, $canvasJson, [System.Text.Encoding]::UTF8)

# ── report ─────────────────────────────────────────────────────────────────────

Write-Host ""
Write-Host "Canvas generated!" -ForegroundColor Green
Write-Host "   Output : $OutputFile"
Write-Host "   Nodes  : $($nodeLines.Count)"
Write-Host "   Edges  : $($edges.Count)"
Write-Host ""

[PSCustomObject]@{
    OutputFile = $OutputFile
    NodeCount  = $nodeLines.Count
    EdgeCount  = $edges.Count
}
