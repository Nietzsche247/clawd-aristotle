# GoBag 1TB Direct Downloader
# Uses E:\aria2c.exe (already installed)
# Runs all T1+T2+T3 downloads in priority order
# Resume-safe — can be stopped and restarted

$aria2 = "E:\aria2c.exe"
$log   = "E:\_ADMIN\download_log.txt"

function Get-File($name, $dest, $url) {
    $size = if (Test-Path "$dest\$(Split-Path $url -Leaf)") {
        [math]::Round((Get-Item "$dest\$(Split-Path $url -Leaf)").Length/1GB,2)
    } else { 0 }
    Add-Content $log "[$((Get-Date).ToString('HH:mm:ss'))] START: $name -> $dest"
    Write-Host "[$name] Downloading to $dest..."
    & $aria2 --continue=true -x8 -s8 --dir="$dest" --log="$log" --log-level=warn $url 2>&1 | Out-Null
    Add-Content $log "[$((Get-Date).ToString('HH:mm:ss'))] DONE: $name"
    Write-Host "[$name] Done."
}

# === TIER 1: SURVIVAL (do first) ===
Write-Host "=== TIER 1: SURVIVAL ==="
Get-File "Hesperian PDFs (survival medicine)" "E:\02_MEDICAL" "https://hesperian.org/wp-content/uploads/pdf/en_wtnd_2025/en_wtnd_2025.pdf"
Get-File "MedlinePlus (NIH health reference 1.8GB)" "E:\02_MEDICAL" "https://download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim"
Get-File "WikiMed medical encyclopedia 1.5GB" "E:\02_MEDICAL" "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim"
Get-File "iFixit repair guides 3.3GB" "E:\03_SURVIVAL" "https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim"
Get-File "True Prepper survival reference 1.4GB" "E:\03_SURVIVAL" "https://download.kiwix.org/zim/other/trueprepper.com_en_all_2024-05.zim"
Get-File "Wikipedia nopic all English 49GB" "E:\06_EDUCATION" "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"

# === TIER 2: INFRASTRUCTURE ===
Write-Host "=== TIER 2: INFRASTRUCTURE ==="
Get-File "Appropedia off-grid engineering 555MB" "E:\05_INFRASTRUCTURE" "https://download.kiwix.org/zim/other/appropedia.org_en_all_2025-05.zim"
Get-File "Energypedia solar/wind/biogas 763MB" "E:\05_INFRASTRUCTURE" "https://download.kiwix.org/zim/other/energypedia.info_en_all_2024-11.zim"
Get-File "Stack Overflow programming 70GB" "E:\08_DEVELOPMENT" "https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2024-05.zim"
Get-File "Electronics StackExchange 4.7GB" "E:\05_INFRASTRUCTURE" "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2024-05.zim"
Get-File "Gutenberg Science/Tech books 5GB" "E:\10_CULTURE" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_technology_2023-10.zim"
Get-File "DIY StackExchange repair/build 2.1GB" "E:\03_SURVIVAL" "https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2024-05.zim"
Get-File "Cooking StackExchange food preservation 600MB" "E:\03_SURVIVAL" "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2024-05.zim"

# === TIER 3: EDUCATION ===
Write-Host "=== TIER 3: EDUCATION ==="
Get-File "Wikibooks full collection 3.7GB" "E:\06_EDUCATION" "https://download.kiwix.org/zim/wikibooks/wikibooks_en_all_maxi_2024-01.zim"
Get-File "Wikiversity courses 1.8GB" "E:\06_EDUCATION" "https://download.kiwix.org/zim/wikiversity/wikiversity_en_all_maxi_2024-01.zim"
Get-File "Gutenberg English literature 26GB" "E:\10_CULTURE" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_all_2023-10.zim"
Get-File "TED Talks 92 videos 6.8GB" "E:\10_CULTURE" "https://download.kiwix.org/zim/ted/ted_en_all_2024-12.zim"
Get-File "Khan Academy Kolibri" "E:\06_EDUCATION" "https://github.com/learningequality/kolibri/releases/download/v0.16.3/kolibri-0.16.3.exe"

# === TIER 4: CULTURE ===
Write-Host "=== TIER 4: CULTURE ==="
Get-File "WikiSource historical texts 9.4GB" "E:\10_CULTURE" "https://download.kiwix.org/zim/wikisource/wikisource_en_all_maxi_2024-01.zim"
Get-File "Wikiquote 375MB" "E:\10_CULTURE" "https://download.kiwix.org/zim/wikiquote/wikiquote_en_all_nopic_2024-01.zim"

Add-Content $log "[$((Get-Date).ToString('HH:mm:ss'))] ALL DOWNLOADS COMPLETE"
Write-Host "=== ALL DOWNLOADS COMPLETE ==="
Get-ChildItem E:\ -Recurse -File | Measure-Object -Property Length -Sum | ForEach-Object {
    Write-Host "Total on E:: $([math]::Round($_.Sum/1GB,1)) GB in $($_.Count) files"
}
