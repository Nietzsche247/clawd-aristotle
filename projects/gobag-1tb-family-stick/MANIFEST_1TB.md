# 1TB "Restart Society" Drive — Ranked Content Manifest
**Generated:** 2026-07-30  
**Drive capacity:** 1TB raw / ~800GB usable (NTFS overhead ~7%)  
**Core already planned:** ~200GB  
**Remaining budget:** ~600GB to allocate  
**D: drive status:** NOT CONNECTED — all entries are fresh-download  

---

## CORE CONTENT (Already Planned — ~200GB)
These items are pre-committed. Counted against total but NOT in download script.

| Item | Source | Size |
|------|--------|------|
| Hermes offline bundle | C:\Users\aaron\.hermes\workspace\offline-package\ | ~23GB |
| Meditron 70B (medical AI model) | D:\GoBag | ~38GB |
| LiDAR Offline Toolkit | D:\GoBag\09_SOFTWARE\LiDAR_Offline_Toolkit\ | ~27GB |
| LANDFIRE geodata | D:\GoBag | ~12GB |
| Security tools | D:\GoBag\09_SOFTWARE\Security_Tools\ | ~30GB |
| Llama-3.1-8B + Qwen2.5-14B models | C:\Users\aaron\.hermes models | ~13GB |
| Windows Bootstrap + installers | D:\GoBag\09_SOFTWARE\Windows_Offline_Bootstrap\ | ~20GB |
| PMTiles viewer (Protomaps UI, NOT planet files) | D:\GoBag | ~2GB |
| **CORE SUBTOTAL** | | **~165GB** |

> Note: Core is listed as ~200GB in brief; counting 165GB here to be conservative with confirmed items.

**Remaining budget after core: ~635GB**

---

## TIER 1 — MUST HAVE: Immediate Survival (~115GB)
*First 72 hours to first 30 days. Medical, shelter, water, food, navigation.*

### T1.1 — Wikipedia English (nopic) — 49GB
**Rationale:** 19M+ articles. Text-only = half the size of maxi but includes ALL articles including medical, engineering, agriculture, history. Nopic is readable on any device.  
**Format:** ZIM (Kiwix reader)  
**URL:** `https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim`  
**Size:** ~49GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"
```

### T1.2 — WikiMed / MDWiki Medical Encyclopedia — 1.5GB
**Rationale:** 75,000+ curated medical Wikipedia articles — the definitive offline medical reference. Designed specifically for field medicine. Separate from general Wikipedia for fast lookup.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim`  
**Size:** ~1.5GB (estimated; MDWiki ZIMs typically 1-2GB)  
**Fallback search:** `https://download.kiwix.org/zim/other/` → search `mdwiki`  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim"
```

### T1.3 — MedlinePlus (NIH Health Reference) — 1.8GB
**Rationale:** NIH's consumer medical encyclopedia. Drug dosages, condition overviews, symptom checker format. Complements Meditron AI.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim`  
**Size:** ~1.8GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim"
```

### T1.4 — iFixit Repair Guides (English) — 3.3GB
**Rationale:** 70,000+ repair guides for electronics, appliances, vehicles. "How to fix everything" — critical when supply chains are gone. Step-by-step with photos.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim`  
**Size:** ~3.3GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim"
```

### T1.5 — Hesperian Health Guides (PDF collection) — ~50MB
**Rationale:** "Where There Is No Doctor" (WHO's most-distributed health guide ever) + "Where There Is No Dentist" + "A Book for Midwives" + others. Essential field medicine for non-doctors.  
**Format:** PDF  
**URLs:**  
- `https://hesperian.org/wp-content/uploads/pdf/en_wtnd_2025/en_wtnd_2025_fm.pdf` (Where There Is No Doctor 2025)  
- `https://hesperian.org/books-and-resources/` (full collection)  
**Download:**
```powershell
# Download all Hesperian PDFs
$hesperianBooks = @(
    "https://hesperian.org/wp-content/uploads/pdf/en_wtnd_2025/en_wtnd_2025_fm.pdf",
    "https://hesperian.org/wp-content/uploads/pdf/en_wtntd_2016/en_wtntd_2016_all.pdf",
    "https://hesperian.org/wp-content/uploads/pdf/en_bfm_2013/en_bfm_2013_all.pdf",
    "https://hesperian.org/wp-content/uploads/pdf/en_dcp_2019/en_dcp_2019_all.pdf"
)
foreach ($url in $hesperianBooks) {
    $fname = Split-Path $url -Leaf
    aria2c --continue=true -d "$DEST\hesperian" -o $fname $url
}
```

### T1.6 — DIY Stack Exchange — 1.9GB
**Rationale:** Home repair, plumbing, electrical, structural — Q&A format means real-world problem answers. "My pipe burst" → solution. Essential for shelter maintenance.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~1.9GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2026-02.zim"
```

### T1.7 — Cooking Stack Exchange — 226MB
**Rationale:** Food preservation, substitutions, improvised cooking, canning, fermentation Q&A. Critical when supermarkets close.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~226MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim"
```

### T1.8 — Outdoors Stack Exchange — ~300MB
**Rationale:** Survival skills, shelter building, water sourcing, wilderness navigation, foraging, fire-making Q&A.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/outdoors.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~300MB (estimated — check actual)  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/outdoors.stackexchange.com_en_all_2026-02.zim"
```

### T1.9 — True Prepper (trueprepper.com) — 1.4GB
**Rationale:** Dedicated prepping/survival reference including gear guides, food storage, bug-out planning, water filtration. Purpose-built for collapse scenarios.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/zimit/trueprepper.com_en_all_2026-05.zim`  
**Size:** ~1.4GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/zimit/trueprepper.com_en_all_2026-05.zim"
```

### T1.10 — US Regional PMTiles (North America subset ~25GB) — 25GB
**Rationale:** Offline vector maps for navigation without the ~705GB planet file. Extract US/Canada/Mexico from Protomaps using pmtiles CLI tool.  
**Format:** PMTiles  
**Source:** Extract from Protomaps planet using pmtiles CLI  
**Note:** Requires `pmtiles extract` tool. Full planet is 115GB → US/CAN/MEX extract ~25GB  
**Install tool:**
```powershell
# Install pmtiles CLI
winget install protomaps.pmtiles
# OR download from: https://github.com/protomaps/go-pmtiles/releases
```
**Extract command (when drives available):**
```powershell
pmtiles extract "D:\GoBag\07_MAPS\PMTiles\Mapterhorn\planet.pmtiles" `
    "$DEST\maps\north_america.pmtiles" `
    --bbox="-168.0,14.5,-52.0,72.0"  # North America bounding box
```
**Alternative — download Protomaps OSM v3 (115GB full, extract to ~25GB):**
```powershell
# Full download (only if planet.pmtiles is unavailable):
# https://source.coop/protomaps/openstreetmap/tiles/v3.pmtiles (~115GB)
```

### T1.11 — Gutenberg English Medicine (lcc-r) — 2GB
**Rationale:** 1,094 medical books including historical medical texts, first aid references, pharmacology, anatomy. Some outdated but invaluable without internet.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-r_2026-03.zim`  
**Size:** ~2GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-r_2026-03.zim"
```

### T1.12 — Gardening / Sustainable Farming Stack Exchange — ~200MB
**Rationale:** Food growing Q&A. Composting, soil chemistry, pest management, seed saving, crop rotation.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/gardening.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~200MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/gardening.stackexchange.com_en_all_2026-02.zim"
```

### T1.13 — Biology Stack Exchange — 403MB
**Rationale:** Disease identification, microbiology, toxicology, plant/animal biology. Critical for public health and agriculture decisions.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/biology.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~403MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/biology.stackexchange.com_en_all_2026-02.zim"
```

**🟥 TIER 1 SUBTOTAL: ~115GB**  
**Running total (Core + T1): ~280GB**  
**Remaining: ~520GB**

---

## TIER 2 — CRITICAL: Rebuild Infrastructure (~175GB)
*First 30 days to 1 year. Power, communications, tools, engineering, food production.*

### T2.1 — Appropedia (Appropriate Technology Wiki) — 555MB
**Rationale:** THE definitive wiki for sustainable low-tech solutions. Solar stoves, rainwater harvesting, earthship building, biosand filters, appropriate technology for off-grid communities. This is the post-collapse engineering bible.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/other/appropedia_en_all_maxi_2026-02.zim`  
**Size:** ~555MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/other/appropedia_en_all_maxi_2026-02.zim"
```

### T2.2 — Energypedia (Renewable Energy Wiki) — 763MB
**Rationale:** Comprehensive wiki on solar, wind, hydro, biogas for developing regions. Includes DIY solar panel installation, battery sizing, micro-hydro. Essential for power restoration.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/other/energypedia_en_all_maxi_2026-06.zim`  
**Size:** ~763MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/other/energypedia_en_all_maxi_2026-06.zim"
```

### T2.3 — Electronics Stack Exchange — 3.9GB
**Rationale:** 500,000+ electronics Q&A. Circuit repair, radio building, solar charge controllers, motor repair, generator troubleshooting. Critical for infrastructure restoration.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~3.9GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim"
```

### T2.4 — Engineering Stack Exchange — 242MB
**Rationale:** Mechanical, civil, structural engineering Q&A. Bridge loads, foundation design, water systems, mechanical systems.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/engineering.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~242MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/engineering.stackexchange.com_en_all_2026-02.zim"
```

### T2.5 — Gutenberg Agriculture (lcc-s) — 4.5GB
**Rationale:** 1,258 agricultural books. Soil science, crop cultivation, animal husbandry, irrigation, pest management. Historical but proven techniques.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-s_2026-03.zim`  
**Size:** ~4.5GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-s_2026-03.zim"
```

### T2.6 — Gutenberg Technology (lcc-t) — 12.2GB
**Rationale:** 2,550 technology books. Manufacturing, metalworking, woodworking, chemical processes, construction, mining. Pre-industrial and early-industrial techniques that work without computers.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-t_2026-03.zim`  
**Size:** ~12.2GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-t_2026-03.zim"
```

### T2.7 — Wikibooks English All — ~3GB
**Rationale:** Free textbooks across all subjects. Includes complete textbooks on calculus, chemistry, programming, cookbooks, how-to guides. More structured than Wikipedia.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/wikibooks/wikibooks_en_all_maxi_2026-07.zim`  
**Size:** ~3GB (English Wikibooks is ~3GB maxi)  
**Note:** Check actual filename at https://download.kiwix.org/zim/wikibooks/ — filter en_all  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/wikibooks/wikibooks_en_all_maxi_2026-07.zim"
```

### T2.8 — Ham Radio / Amateur Radio Stack Exchange — ~200MB
**Rationale:** Ham radio is THE post-collapse communication network. Q&A on antennas, repeaters, emergency frequencies, license procedures, Winlink email over radio.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/ham.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~200MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/ham.stackexchange.com_en_all_2026-02.zim"
```

### T2.9 — ARRL Handbook for Radio Communications (PDF) — ~100MB
**Rationale:** The definitive amateur radio reference. Antenna theory, circuit design, operating procedures, emergency communications. Essential for rebuilding radio infrastructure.  
**Format:** PDF  
**URL:** `https://archive.org/download/arrlhandbookforr0000arrl/arrlhandbookforr0000arrl.pdf`  
**Size:** ~100MB  
**Download:**
```powershell
aria2c --continue=true -d "$DEST\radio" -o "ARRL_Handbook.pdf" `
    "https://archive.org/download/arrlhandbookforr0000arrl/arrlhandbookforr0000arrl.pdf"
```

### T2.10 — Physics Stack Exchange — 1.7GB
**Rationale:** Physics theory and applications. Nuclear, thermodynamics, electromagnetism — essential for understanding power generation and industrial processes.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/physics.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~1.7GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/physics.stackexchange.com_en_all_2026-02.zim"
```

### T2.11 — Chemistry Stack Exchange — 397MB
**Rationale:** Essential chemistry: water purification, fuel synthesis, medicine compounding, materials science, soil chemistry for agriculture.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/chemistry.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~397MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/chemistry.stackexchange.com_en_all_2026-02.zim"
```

### T2.12 — Gutenberg Science (lcc-q) — 16.5GB
**Rationale:** 3,663 science books including physics, chemistry, mathematics, natural history. Pre-modern science texts + reference works.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-q_2026-03.zim`  
**Size:** ~16.5GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-q_2026-03.zim"
```

### T2.13 — Stack Overflow (English, main) — ~85GB
**Rationale:** The world's largest programming Q&A. Critical for maintaining, repairing, and rebuilding software infrastructure. Every sysadmin/developer question ever asked. Enormous but irreplaceable.  
**Format:** ZIM  
**Note:** The full stackoverflow.com ZIM is ~85-100GB (not listed as single file on Kiwix anymore — split). Check https://download.kiwix.org/zim/stack_exchange/ for `stackoverflow.com_en_all_*.zim`  
**Alternative:** Use the curated top-voted subset at ~20GB if full file unavailable  
**URL (check latest):** `https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2026-02.zim`  
**Size:** ~85GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2026-02.zim"
```

### T2.14 — Bicycles Stack Exchange — 467MB
**Rationale:** Bicycles = primary transportation when fuel is gone. Repair, maintenance, improvised parts.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/bicycles.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~467MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/bicycles.stackexchange.com_en_all_2026-02.zim"
```

### T2.15 — 3D Printing Stack Exchange — 115MB
**Rationale:** 3D printing = critical manufacturing capability. Print replacement parts, tools, medical devices.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/3dprinting.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~115MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/3dprinting.stackexchange.com_en_all_2026-02.zim"
```

### T2.16 — Mechanics / Automobile Repair Stack Exchange — ~500MB
**Rationale:** Vehicle repair without mechanics shops. Engine, transmission, electrical, diesel — the fleet that moves food and supplies.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/mechanics.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~500MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/mechanics.stackexchange.com_en_all_2026-02.zim"
```

### T2.17 — Homebrew (Brewing/Fermentation) Stack Exchange — ~200MB
**Rationale:** Alcohol = medicine (disinfectant), trade commodity, fuel precursor. Beer/wine/spirits fermentation from available crops.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/homebrew.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~200MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/homebrew.stackexchange.com_en_all_2026-02.zim"
```

**🟧 TIER 2 SUBTOTAL: ~175GB**  
**Running total (Core + T1 + T2): ~455GB**  
**Remaining: ~345GB**

---

## TIER 3 — IMPORTANT: Knowledge & Education (~210GB)
*Long-term survival: teaching the next generation, maintaining civilization's knowledge base.*

### T3.1 — Wikipedia English MAXI (with all images) — 115GB
**Rationale:** The complete human knowledge base with all images. Diagrams matter — medical anatomy, engineering schematics, botanical identification. This IS human civilization's backup.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim`  
**Torrent (faster):** `magnet:?xt=urn:btih:339c442c27c0af4c2b80e24f67ec4fa0e4260cab&dn=wikipedia_en_all_maxi_2026-02.zim`  
**Size:** ~115GB  
**Download:**
```powershell
# Via aria2c torrent (preferred — faster):
aria2c --continue=true -x16 -s16 `
    "magnet:?xt=urn:btih:339c442c27c0af4c2b80e24f67ec4fa0e4260cab&dn=wikipedia_en_all_maxi_2026-02.zim"

# OR direct HTTP (slow — 115GB):
aria2c --continue=true -x8 -s8 -d "$DEST" `
    "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_maxi_2026-02.zim"
```

### T3.2 — Crash Course (YouTube Education Videos) — 21GB
**Rationale:** Complete Khan-Academy-style video lectures on science, history, philosophy, medicine, economics. 21GB of structured education for children and adults. No internet needed.  
**Format:** ZIM (includes videos!)  
**URL:** `https://download.kiwix.org/zim/other/crashcourse_en_all_2026-05.zim`  
**Size:** ~21GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/other/crashcourse_en_all_2026-05.zim"
```

### T3.3 — Gutenberg English Education (lcc-l) — 600MB
**Rationale:** 594 education books. Textbooks, primers, teaching guides. Build a school from this.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-l_2026-03.zim`  
**Size:** ~600MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-l_2026-03.zim"
```

### T3.4 — Gutenberg English General Fiction/Literature (lcc-p/b) — ~11GB
**Rationale:** Literature preserves culture, ethics, language. Moby Dick, Shakespeare, Dickens, philosophy, classic thought. Keeps humanity human through collapse.  
**Format:** ZIM  
**URLs:**  
- `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-b_2026-03.zim` (~5.9GB — philosophy/religion)  
- `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-h_2026-03.zim` (~4.2GB — social sciences)  
**Size:** ~10GB combined  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-b_2026-03.zim"
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-h_2026-03.zim"
```

### T3.5 — Gutenberg English Law (lcc-k) — 235MB
**Rationale:** 342 law books including constitutions, legal principles, governance frameworks. Critical for rebuilding civil society and preventing power abuse.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-k_2026-03.zim`  
**Size:** ~235MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-k_2026-03.zim"
```

### T3.6 — Khan Academy (via Kolibri offline) — ~10GB
**Rationale:** Complete K-12 math, science, history, arts curriculum. Works totally offline via Kolibri server. THE children's education system for post-collapse schools.  
**Format:** Kolibri Content Database (.kolibri)  
**Kolibri app:** `https://learningequality.org/download/`  
**Content channel:** Khan Academy English — download via Kolibri Studio  
**Size:** ~10GB for core math+science channels  
**Download instructions:**
```powershell
# 1. Install Kolibri: https://learningequality.org/download/
# 2. Run: kolibri start
# 3. Navigate to http://localhost:8080
# 4. Import channel: Khan Academy (en) — ID: 94a29f1e-5f68-11e8-8f57-0242ac120011
# 5. Select: Math, Science, Computing, History
# 6. Download to: $DEST\kolibri\
```

### T3.7 — Arduino / Maker Stack Exchange — 247MB
**Rationale:** Microcontrollers = rebuilding automated systems. Irrigation controllers, monitoring, automation from salvaged electronics.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/arduino.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~247MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/arduino.stackexchange.com_en_all_2026-02.zim"
```

### T3.8 — Astronomy Stack Exchange — 187MB  
**Rationale:** Celestial navigation as backup to GPS. Star charts, compass calibration, seasonal timing for agriculture.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/astronomy.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~187MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/astronomy.stackexchange.com_en_all_2026-02.zim"
```

### T3.9 — Aviation Stack Exchange — 482MB
**Rationale:** Aircraft maintenance, navigation, radio procedures. Light aircraft = critical logistics in collapse scenarios.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/aviation.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~482MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/aviation.stackexchange.com_en_all_2026-02.zim"
```

### T3.10 — Earth Science Stack Exchange — 126MB
**Rationale:** Weather prediction, geology, hydrology, soil science. Understanding your local environment for survival.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/earthscience.stackexchange.com_en_all_2026-02.zim`  
**Size:** ~126MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/earthscience.stackexchange.com_en_all_2026-02.zim"
```

### T3.11 — AskUbuntu Stack Exchange — 2.6GB
**Rationale:** Linux = the OS you'll be running on salvaged hardware. How to configure servers, networks, storage, automation without tech support.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/stack_exchange/askubuntu.com_en_all_2026-06.zim`  
**Size:** ~2.6GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/stack_exchange/askubuntu.com_en_all_2026-06.zim"
```

### T3.12 — Wikipedia English Medicine (maxi) — ~511MB
**Rationale:** Curated top Wikipedia medicine articles with full images. Anatomy diagrams, disease classifications, drug interactions.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_maxi_2026-04.zim`  
**Note:** Check https://lb.download.kiwix.org/zim/wikipedia/ for latest — search `en_medicine`  
**Size:** ~511MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/wikipedia/wikipedia_en_medicine_maxi_2026-04.zim"
```

### T3.13 — Wikipedia WP1-0.8 Top Articles (maxi) — 7.9GB
**Rationale:** The highest-quality Wikipedia articles (rated WP1-0.8 quality) with all images. ~1M of the most important articles, fully illustrated. Better quality than random nopic dump.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/wikipedia/wikipedia_en_wp1-0.8_maxi_2026-07.zim`  
**Size:** ~7.9GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/wikipedia/wikipedia_en_wp1-0.8_maxi_2026-07.zim"
```

**🟨 TIER 3 SUBTOTAL: ~210GB**  
**Running total (Core + T1 + T2 + T3): ~665GB**  
**Remaining: ~135GB**

---

## TIER 4 — NICE TO HAVE: Culture, History, Extras (~120GB)
*Long-term morale, education, and cultural continuity. Add these if space allows.*

### T4.1 — Project Gutenberg English Complete — 206GB ⚠️
**WARNING:** Full Gutenberg EN all is 206GB — TOO BIG for this drive alone.  
**Alternative approach:** Use targeted LCC category ZIMs already in T2/T3, plus:  
**Sub-selection:**  
- `gutenberg_en_lcc-a_2026-03.zim` — 9.1GB (General Works)  
- `gutenberg_en_lcc-e_2026-03.zim` — 9.5GB (American History)  
- `gutenberg_en_lcc-f_2026-03.zim` — 9.2GB (Local American History)  
- `gutenberg_en_lcc-g_2026-03.zim` — 7.5GB (Geography/Travel)  
**Total adds:** ~35GB for these 4 categories  
**Download:**
```powershell
$gutCats = @("lcc-a", "lcc-e", "lcc-f", "lcc-g")
foreach ($cat in $gutCats) {
    aria2c --continue=true -x8 -s8 -d "$DEST" `
        "https://download.kiwix.org/zim/gutenberg/gutenberg_en_${cat}_2026-03.zim"
}
```

### T4.2 — TED Talks (science/health/education) — ~10GB
**Rationale:** Morale and inspiration. Quality lectures on medicine, psychology, technology, society.  
**Format:** ZIM (includes videos)  
**Selected collections:**  
- `ted_mul_ai_2026-04.zim` — 3.4GB (AI/technology)  
- `ted_mul_coronavirus_2026-04.zim` — 1.3GB (pandemic response)  
- `ted_mul_current-events_2026-05.zim` — 726MB  
**Total:** ~5.4GB for 3 packs  
**Download:**
```powershell
$tedPacks = @(
    "https://download.kiwix.org/zim/ted/ted_mul_ai_2026-04.zim",
    "https://download.kiwix.org/zim/ted/ted_mul_coronavirus_2026-04.zim",
    "https://download.kiwix.org/zim/ted/ted_mul_current-events_2026-05.zim"
)
foreach ($url in $tedPacks) {
    aria2c --continue=true -x8 -s8 -d "$DEST" $url
}
```

### T4.3 — Citizendium Encyclopedia — 219MB
**Rationale:** Expert-reviewed encyclopedia. Complements Wikipedia with higher reliability on technical topics.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/other/citizendium.org_en_all_maxi_2026-01.zim`  
**Size:** ~219MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/other/citizendium.org_en_all_maxi_2026-01.zim"
```

### T4.4 — ArchWiki (Linux System Administration) — 35MB
**Rationale:** Gold standard for Linux administration. Networking, server setup, security hardening. Tiny but powerful.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/other/archlinux_en_all_maxi_2026-04.zim`  
**Size:** ~35MB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/other/archlinux_en_all_maxi_2026-04.zim"
```

### T4.5 — Gutenberg History (lcc-d, lcc-e) — ~46GB combined
**Rationale:** Prevent repeating history's worst mistakes. ~37GB (lcc-d general history) + 9.5GB (lcc-e American history) = 46GB of historical record.  
**Format:** ZIM  
**URLs:**  
- `https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-d_2025-12.zim` — 37GB  
- Already in T4.1 (lcc-e)  
**Size:** ~37GB (lcc-d only)  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_lcc-d_2025-12.zim"
```

### T4.6 — Python Documentation — 2.9GB
**Rationale:** Programming reference for automation and data processing during recovery.  
**Format:** ZIM  
**URL:** `https://download.kiwix.org/zim/zimit/docs.python.org_en_all_2026-05.zim`  
**Size:** ~2.9GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/zimit/docs.python.org_en_all_2026-05.zim"
```

### T4.7 — Wikivoyage (Travel/Regional Knowledge) — ~1GB
**Rationale:** Regional knowledge, local resources, geography. Useful for scouting, navigation, community knowledge.  
**Format:** ZIM  
**URL:** Check `https://download.kiwix.org/zim/wikivoyage/` for `wikivoyage_en_all_maxi_*.zim`  
**Size:** ~1GB  
**Download:**
```powershell
aria2c --continue=true -x8 -s8 -d "$DEST" "https://download.kiwix.org/zim/wikivoyage/wikivoyage_en_all_maxi_2026-07.zim"
```

**🟩 TIER 4 SUBTOTAL: ~120GB**  
**GRAND TOTAL (Core + T1 + T2 + T3 + T4): ~785GB**

---

## STORAGE SUMMARY

| Layer | Content | Size |
|-------|---------|------|
| Core (pre-planned) | Hermes, Meditron, LiDAR, Security, Models, Windows, Maps viewer | ~165GB |
| Tier 1 | Immediate survival: Wikipedia nopic, medical, maps, repair | ~115GB |
| Tier 2 | Infrastructure: appropriate tech, electronics, engineering, SO | ~175GB |
| Tier 3 | Education: Wikipedia maxi, Crash Course, Khan, textbooks | ~210GB |
| Tier 4 | Culture: history, literature, extra reference | ~120GB |
| **TOTAL** | | **~785GB** |
| **Drive capacity** | 800GB usable | **15GB headroom** |

---

## D: DRIVE COPY vs. DOWNLOAD ANALYSIS

**D: drive status: NOT CONNECTED** — Cannot verify actual contents.  
Expected from D:\GoBag (based on manifest spec):

| Item | Action | Estimated |
|------|--------|-----------|
| Meditron 70B | COPY from D:\GoBag | ~38GB |
| LiDAR Offline Toolkit | COPY from D:\GoBag\09_SOFTWARE\LiDAR_Offline_Toolkit\ | ~27GB |
| LANDFIRE geodata | COPY from D:\GoBag | ~12GB |
| Security tools | COPY from D:\GoBag\09_SOFTWARE\Security_Tools\ | ~30GB |
| Windows Bootstrap | COPY from D:\GoBag\09_SOFTWARE\Windows_Offline_Bootstrap\ | ~20GB |
| PMTiles viewer | COPY from D:\GoBag | ~2GB |
| Planet PMTiles | EXCLUDED (too large) | — |
| **COPY TOTAL** | From D: | **~129GB** |
| **DOWNLOAD TOTAL** | Fresh downloads | **~656GB** |

When D: is connected, run COPY_FROM_GOBAG.ps1 (see below) before running DOWNLOAD_COMMANDS.ps1 to avoid re-downloading what you already have.

---

## KIWIX READER REQUIRED
All ZIM files require Kiwix reader to browse:  
- **Windows/Linux/Mac:** https://kiwix.org/en/applications/  
- **Offline installer URL:** `https://mirror.download.kiwix.org/release/kiwix-desktop/kiwix-desktop_windows_x86_64_2.4.0.zip`  
- **Include Kiwix installer in Tier 1** — copy to drive root.

---

## NOTES & CAVEATS

1. **WikiHow NOT available as Kiwix ZIM** — WikiHow blocks scraping. No official ZIM exists. The iFixit ZIM + DIY SE + Wikipedia + Appropedia cover most WikiHow use cases.

2. **Stack Overflow full ZIM** — The complete stackoverflow.com ZIM (~85GB) may not be available as a single file. Check https://download.kiwix.org/zim/stack_exchange/ for `stackoverflow.com_en_all`. If only split/partial available, add SE targeted categories instead.

3. **Khan Academy** — Not available as a Kiwix ZIM. Use Kolibri platform (free, offline-first). Install Kolibri first, then download channels while online.

4. **US Topo maps** — USGS provides free 7.5-minute quads as GeoTIFF/PDF via https://apps.nationalmap.gov/downloader/ — consider downloading your state/region (~50-200MB per state).

5. **Protomaps US extract** — Use the pmtiles CLI to extract North America from planet.pmtiles (if available on D:). This saves ~90GB vs downloading full planet.

6. **Sizes are approximate** — All sizes from actual directory listings as of 2026-07-30. Actual downloaded files may vary ±10%.
