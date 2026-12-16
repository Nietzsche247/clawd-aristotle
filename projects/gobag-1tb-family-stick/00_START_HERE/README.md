# Restart Society Drive — START HERE

**Welcome.** This drive contains everything a small community needs to survive, rebuild, and preserve human knowledge without internet access.

If you just found this drive and don't know what it is — start here. Read this entire file first.

---

## What Is This Drive?

This is the **Restart Society Drive** — a 1TB portable library and toolkit designed for:

- **Immediate survival** (first 72 hours): medical reference, maps, repair guides, food/water
- **Infrastructure rebuild** (weeks to months): power, communications, engineering, agriculture  
- **Long-term civilization**: education, law, history, culture, software

It contains an offline AI assistant, all of Wikipedia, medical encyclopedias, repair guides, agricultural libraries, ham radio references, engineering textbooks, Khan Academy, and much more — **all usable without any internet connection.**

This drive was built for scenarios where normal infrastructure is unavailable. It does not require cloud services, accounts, or internet access after initial setup.

---

## STEP 1: Install the Hermes AI Agent (Do This First)

The most powerful tool on this drive is **Hermes** — an AI assistant that can answer questions, search the drive's content, help with medical decisions, and guide you through any task.

**To install Hermes:**

1. Navigate to: `[DRIVE]:\01_AI_AGENT\`
2. On **Windows**: double-click `install.bat`
3. On **Linux**: run `bash install.sh` in a terminal
4. Wait for installation to complete (requires Docker — see below if Docker is missing)
5. Open a web browser and go to: `http://localhost:8080`
6. You now have an offline AI assistant

**If Docker is not installed:**
- Find the Docker Desktop installer in: `[DRIVE]:\08_DEVELOPMENT\Windows_Bootstrap\`
- Install Docker first, then return to step 2 above

**The Hermes AI can:**
- Answer any question using the content on this drive
- Help diagnose medical conditions (using Meditron 70B medical AI)
- Search all ZIM libraries simultaneously
- Guide you through survival, repair, and technical tasks
- Run without any internet connection

---

## STEP 2: Install Kiwix to Read Libraries

**Nearly all the knowledge on this drive is in `.zim` files** — a format that packages entire websites (Wikipedia, iFixit, Stack Exchange, etc.) into single searchable files.

**To read any `.zim` file you need Kiwix Desktop:**

1. Find the installer: `[DRIVE]:\08_DEVELOPMENT\Windows_Bootstrap\kiwix-desktop_windows_x86_64_2.4.0.zip`
2. Extract the ZIP and run the installer
3. Open Kiwix Desktop
4. Click the **"+"** button to add a library file
5. Browse to any `.zim` file on this drive and open it
6. Search and browse exactly like a website — fully offline

**OR** — just use the Hermes AI (Step 1) and it will search the ZIM files for you.

---

## Folder Structure — What's Where

```
[DRIVE]:\
│
├── 00_START_HERE\          ← YOU ARE HERE. README and index files.
│
├── 01_AI_AGENT\            ← Hermes offline AI bundle.
│                             INSTALL THIS FIRST.
│                             Run install.bat (Windows) or install.sh (Linux)
│
├── 02_MEDICAL\             ← Medical references and AI
│   ├── kiwix\              ← WikiMed, MedlinePlus, Wikipedia Medicine (ZIM files)
│   ├── hesperian\          ← "Where There Is No Doctor" + companion PDFs
│   └── gutenberg\          ← 1,094 medical books (ZIM)
│   (Meditron 70B AI model is in 09_AI_MODELS\meditron\)
│
├── 03_SURVIVAL\            ← Immediate survival guides
│   └── kiwix\              ← iFixit repairs; DIY home repair; outdoor survival;
│                             cooking/preservation; gardening; prepper reference;
│                             astronomy navigation; earth science (ZIM files)
│
├── 04_MAPS\                ← Offline maps (no GPS required)
│   ├── pmtiles_viewer\     ← Protomaps viewer app (open this to view maps)
│   ├── north_america\      ← Offline map of US/Canada/Mexico (.pmtiles)
│   ├── LiDAR_Offline_Toolkit\ ← Terrain visualization tools
│   └── LANDFIRE\           ← Fire/vegetation/terrain data (US)
│
├── 05_INFRASTRUCTURE\      ← Rebuild civilization
│   ├── kiwix\              ← Appropedia; Energypedia; Electronics; Engineering;
│   │                         Ham radio; Physics; Chemistry; Bicycles; Mechanics;
│   │                         3D Printing; Homebrew; Aviation (ZIM files)
│   ├── gutenberg\          ← Agriculture; Technology; Science books (ZIM)
│   └── radio\              ← ARRL Handbook PDF
│
├── 06_EDUCATION\           ← Knowledge for the next generation
│   ├── kiwix\              ← Wikipedia (full + nopic); Wikibooks; Crash Course videos;
│   │                         Gutenberg education; Citizendium; Wikipedia WP1 (ZIM)
│   ├── gutenberg\          ← Law; Social Sciences; Education textbooks (ZIM)
│   └── kolibri\            ← Khan Academy K-12 platform (run kolibri start)
│
├── 07_SECURITY_TOOLS\      ← Security and red-team toolkit
│                             See README.md inside for individual tool descriptions.
│
├── 08_DEVELOPMENT\         ← Code tools, documentation, offline references
│   ├── Windows_Bootstrap\  ← ALL offline installers (Kiwix; Docker; Python; Node.js;
│   │                         QGIS; Kolibri; SumatraPDF; pmtiles CLI; etc.)
│   └── kiwix\              ← Stack Overflow; AskUbuntu; Arduino; ArchWiki;
│                             Python docs (ZIM files)
│
├── 09_AI_MODELS\           ← AI model files
│   ├── hermes_models\      ← Llama-3.1-8B + Qwen2.5-14B (used by Hermes)
│   └── meditron\           ← Meditron 70B medical AI
│
├── 10_CULTURE\             ← Cultural preservation
│   ├── kiwix\              ← TED Talks; Wikivoyage (ZIM files)
│   └── gutenberg\          ← Philosophy; History; Geography; Literature (ZIM)
│
└── _ADMIN\                 ← Drive metadata
    ├── INVENTORY_1TB.md    ← Complete item-by-item inventory (SOURCE OF TRUTH)
    ├── INVENTORY_1TB.csv   ← Same inventory as spreadsheet
    └── logs\               ← Download and copy logs
```

---

## How to Find What You Need

### Medical Emergency
1. Ask Hermes AI (`http://localhost:8080`) — it uses the Meditron 70B medical model
2. Open Kiwix → `02_MEDICAL\kiwix\` → Open `mdwiki` or `medlineplus` ZIM
3. For field medicine without AI: Open `02_MEDICAL\hesperian\en_wtnd_2025_fm.pdf`

### Navigation Without GPS
1. Open `04_MAPS\pmtiles_viewer\protomaps-viewer.exe`
2. Load `04_MAPS\north_america\north_america.pmtiles`
3. Full interactive US/Canada/Mexico map — no internet, no GPS signal needed

### Repairing Something
1. Open Kiwix → `03_SURVIVAL\kiwix\` → Open `ifixit` ZIM
2. For home repair: open `diy.stackexchange` ZIM
3. For vehicle repair: open `mechanics.stackexchange` ZIM
4. For electronics: `05_INFRASTRUCTURE\kiwix\` → `electronics.stackexchange` ZIM

### Growing Food
1. Kiwix → `03_SURVIVAL\kiwix\` → `gardening.stackexchange` ZIM
2. Kiwix → `05_INFRASTRUCTURE\gutenberg\` → `gutenberg_en_lcc-s` (agriculture) ZIM

### Building Power Systems
1. Kiwix → `05_INFRASTRUCTURE\kiwix\` → `energypedia` or `appropedia` ZIM
2. Ask Hermes: "How do I build a solar power system for a small community?"

### Radio Communication
1. Kiwix → `05_INFRASTRUCTURE\kiwix\` → `ham.stackexchange` ZIM
2. Open `05_INFRASTRUCTURE\radio\ARRL_Handbook_2018.pdf`

### Teaching Children
1. Navigate to `06_EDUCATION\kolibri\`
2. Run `kolibri start` in a terminal
3. Open browser to `http://localhost:8080`
4. Khan Academy K-12 content — math, science, history, computing

### Looking Up Anything Else
1. Kiwix → `06_EDUCATION\kiwix\` → Open the `wikipedia_en_all_nopic` or `wikipedia_en_all_maxi` ZIM
2. Search exactly like Wikipedia — all 19M+ articles are here

---

## Inventory and Sizing

Full item-by-item inventory is in: `_ADMIN\INVENTORY_1TB.md`

**Summary:**
| Category | Contents | Size |
|----------|----------|------|
| AI Agent (Hermes) | Offline AI + models | ~23 GB |
| AI Models | Meditron 70B + Llama + Qwen | ~51 GB |
| Maps & Geodata | PMTiles NA + LANDFIRE + LiDAR | ~41 GB |
| Security Tools | Security toolkit | ~30 GB |
| Dev Bootstrap | All offline installers | ~20 GB |
| Survival & Medical | ZIM libraries + PDFs | ~65 GB |
| Infrastructure | Engineering + energy ZIMs | ~100 GB |
| Education | Wikipedia + Khan + Crash Course | ~210 GB |
| Culture | History + literature ZIMs | ~120 GB |
| **TOTAL** | | **~785 GB** |

---

## If the AI Doesn't Start

1. Check Docker is running (look for Docker Desktop in system tray)
2. If Docker is not installed: `08_DEVELOPMENT\Windows_Bootstrap\` contains the Docker installer
3. After installing Docker, run the Hermes installer again
4. If port 8080 is in use, check the Hermes config for alternate port settings

## If Kiwix Won't Open a ZIM

1. Make sure Kiwix Desktop is installed (installer in `08_DEVELOPMENT\Windows_Bootstrap\`)
2. ZIM files are large — wait for the file index to build on first open (may take 1-2 minutes)
3. If a ZIM file seems corrupted, check `_ADMIN\logs\` for download errors

---

## About This Drive

This drive was assembled by the Restart Society project as a hedge against civilizational disruption. All content is:
- Freely licensed (Wikipedia, Gutenberg, Stack Exchange, Kiwix ZIMs are all CC/open)
- Verified to work offline
- Designed to be usable by non-technical people

**The single most important action:** Get the Hermes AI running (Step 1 above). Everything else is easier once you have an intelligent guide to the drive's contents.

---

*Drive manifest version: 1.0 | Generated: 2026-07-30*  
*Full inventory: `_ADMIN\INVENTORY_1TB.md`*
