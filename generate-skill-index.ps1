<#
.SYNOPSIS
    Generates skill-index.json from all installed skills.
    
.DESCRIPTION
    Scans Plato, Scout, and Clawdbot skill directories.
    Extracts name and description from SKILL.md frontmatter.
    Outputs to C:\Users\Aaron\clawd\skills\skill-index.json
    
.EXAMPLE
    .\generate-skill-index.ps1
#>

$allSkills = @()

# Plato's skills
Get-ChildItem "C:\Users\Aaron\clawd\skills" -Directory | ForEach-Object {
    $skillPath = "$($_.FullName)\SKILL.md"
    if (Test-Path $skillPath) {
        $content = Get-Content $skillPath -Raw -ErrorAction SilentlyContinue
        $name = $_.Name
        $desc = ""
        if ($content -match '(?s)description:\s*[>|]?\s*(.+?)(?=\n[a-z]+:|---)') {
            $desc = $Matches[1].Trim() -replace '\s+', ' '
        }
        $allSkills += @{ name = $name; description = $desc; path = $_.FullName; agent = "plato" }
    }
}

# Scout's skills
Get-ChildItem "C:\Users\Aaron\.openclaw-scout\workspace\skills" -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    $skillPath = "$($_.FullName)\SKILL.md"
    if (Test-Path $skillPath) {
        $content = Get-Content $skillPath -Raw -ErrorAction SilentlyContinue
        $name = $_.Name
        $desc = ""
        if ($content -match '(?s)description:\s*[>|]?\s*(.+?)(?=\n[a-z]+:|---)') {
            $desc = $Matches[1].Trim() -replace '\s+', ' '
        }
        $allSkills += @{ name = $name; description = $desc; path = $_.FullName; agent = "scout" }
    }
}

# Clawdbot built-in skills
Get-ChildItem "C:\Users\Aaron\AppData\Roaming\npm\node_modules\clawdbot\skills" -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    $skillPath = "$($_.FullName)\SKILL.md"
    if (Test-Path $skillPath) {
        $content = Get-Content $skillPath -Raw -ErrorAction SilentlyContinue
        $name = $_.Name
        $desc = ""
        if ($content -match '(?s)description:\s*[>|]?\s*(.+?)(?=\n[a-z]+:|---)') {
            $desc = $Matches[1].Trim() -replace '\s+', ' '
        }
        $allSkills += @{ name = $name; description = $desc; path = $_.FullName; agent = "clawdbot" }
    }
}

$output = @{
    generated = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    count = $allSkills.Count
    skills = $allSkills
}

$json = $output | ConvertTo-Json -Depth 3
$outPath = "C:\Users\Aaron\clawd\skills\skill-index.json"
[System.IO.File]::WriteAllText($outPath, $json)

Write-Host "Generated $outPath with $($allSkills.Count) skills" -ForegroundColor Green

