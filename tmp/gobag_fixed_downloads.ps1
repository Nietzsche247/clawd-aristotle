# GoBag 1TB Downloads — VERIFIED WORKING URLs 2026-07-29
# Uses E:\aria2c.exe | Output: E:\ (GOBAG-1TB Corsair drive)
# All URLs verified live from Kiwix/source servers

$aria2 = "E:\aria2c.exe"
$log = "E:\_ADMIN\dl_log.txt"
Add-Content $log "$(Get-Date) STARTED"

function DL($name, $dest, $url) {
    Write-Host "DOWNLOADING: $name"
    Add-Content $log "$(Get-Date -Format HH:mm) START $name"
    New-Item -ItemType Directory -Force $dest | Out-Null
    & $aria2 --continue=true -x8 -s8 --timeout=60 --connect-timeout=30 --retry-wait=5 --max-tries=5 --dir=$dest $url 2>&1 | Tee-Object -Append $log
    Add-Content $log "$(Get-Date -Format HH:mm) DONE $name"
    Write-Host "DONE: $name"
}

# TIER 1 — SURVIVAL (most critical first)
DL "iFixit repair guides 1.2GB"        "E:\03_SURVIVAL"       "https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim"
DL "WikiMed medical encyclopedia 1.5GB" "E:\02_MEDICAL"        "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-11.zim"
DL "True Prepper survival reference"    "E:\03_SURVIVAL"       "https://download.kiwix.org/zim/other/trueprepper.com_en_all_2026-05.zim"
DL "Energypedia solar/wind/biogas"      "E:\05_INFRASTRUCTURE" "https://download.kiwix.org/zim/other/energypedia_en_all_nopic_2026-06.zim"
DL "Wikipedia all English nopic 49GB"   "E:\06_EDUCATION"      "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"

# TIER 2 — INFRASTRUCTURE
DL "Stack Overflow 2023 70GB"           "E:\08_DEVELOPMENT"    "https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2023-11.zim"
DL "Electronics SE 4GB"                 "E:\05_INFRASTRUCTURE" "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim"
DL "DIY StackExchange 2GB"              "E:\03_SURVIVAL"       "https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2026-02.zim"
DL "Cooking StackExchange food"         "E:\03_SURVIVAL"       "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim"

# TIER 3 — EDUCATION
DL "Gutenberg all books 2025"           "E:\10_CULTURE"        "https://download.kiwix.org/zim/gutenberg/gutenberg_en_all_2025-11.zim"
DL "Wikibooks full collection"          "E:\06_EDUCATION"      "https://download.kiwix.org/zim/wikibooks/wikibooks_en_all_nopic_2026-04.zim"
DL "Wikiversity courses"                "E:\06_EDUCATION"      "https://download.kiwix.org/zim/wikiversity/wikiversity_en_all_nopic_2026-05.zim"
DL "WikiSource historical texts"        "E:\10_CULTURE"        "https://download.kiwix.org/zim/wikisource/wikisource_en_all_nopic_2026-05.zim"
DL "WikiQuote"                          "E:\10_CULTURE"        "https://download.kiwix.org/zim/wikiquote/wikiquote_en_all_nopic_2026-07.zim"

# Kiwix reader (to open ZIM files)
DL "Kiwix Desktop reader Windows"       "E:\01_AI_AGENT"       "https://download.kiwix.org/bin/kiwix-desktop-windows_x64.zip"

Add-Content $log "$(Get-Date) ALL COMPLETE"
Write-Host "=== ALL DOWNLOADS COMPLETE ==="
Get-ChildItem E:\ -Recurse -File | Measure-Object -Property Length -Sum | ForEach-Object {
    Write-Host "Total: $([math]::Round($_.Sum/1GB,2)) GB in $($_.Count) files"
}
