# Project: GoBag 1TB Family/Friends Survival USB

Created: 2026-07-23
Owner: Aaron + Aristotle/Thales
Status: Planning / ranking needed

## Mission
Create a ranked portable subset from `D:\GoBag` for a 1TB military-grade USB stick intended for friends/family.

Goal: maximize practical restart-life capability in ~800GB-1TB, not mirror the full ~2TB master.

## Interpretation
Aaron likely means create a **partition/package/functionality subset** from the D drive, not repartition the master drive unless explicitly requested. Do not alter D-drive partitioning without explicit confirmation.

## Selection principles
Prioritize content that is:
1. Immediately usable by non-experts.
2. Offline executable/viewable on normal Windows machines.
3. Hard to recreate after internet loss.
4. Broadly useful for survival/restart-life.
5. Self-contained with dependencies and START_HERE docs.

Deprioritize:
- Generic textbooks if covered by local AI models.
- Massive datasets that require advanced tooling unless they unlock core function.
- Research stacks that are not one-click/field usable.
- Duplicate software versions.

## Proposed top tiers

### Tier 0 — Navigation + access layer
- START_HERE root docs.
- Kiwix Desktop.
- AnythingLLM/RAG basics if functional.
- Offline search/index docs.
- Windows bootstrap essentials: 7zip, Node, Python, Git, VC++/.NET, Kiwix, QGIS/QField where appropriate.

### Tier 1 — Local AI assistant
- Small/medium models that run on ordinary laptops: Phi-3 Mini, Mistral 7B, Llama 8B/Hermes 8B, Qwen 14B if space permits.
- Ollama installer + llama.cpp CPU.
- Hermes/Clawdbot portable package if safe to distribute without private credentials.
- Clear offline chat instructions.

### Tier 2 — Medical / CBRN / field references
- TCCC, AFRRI radiation, START triage, WikiMed, Army pubs if present.
- Emergency war surgery / SF medical if eventually captured.
- OCR tools for scanning paper docs.

### Tier 3 — Repair / trades / homesteading videos
- Curated highest-signal videos: repair, power, water, food, shelter, medical, mechanical.
- iFixit ZIM.
- Avoid duplicate/low-signal entertainment.

### Tier 4 — Maps/GIS practical subset
- Protomaps or OAM extracts for relevant regions, not full planet if space-constrained.
- USFS roads/trails, NHD water, public lands, mining/geology overlays.
- QGIS/QField + viewers + instructions.
- Mapterhorn full planet likely too large for 1TB stick; use regional extracts if/when created.

### Tier 5 — Comms/SDR/mesh
- Meshtastic, Reticulum, NomadNet, SDR++/rtl_433, drivers, repeater CSVs.

### Tier 6 — Education/governance/society
- Only high-signal content needed to restart a community: law/governance templates, agriculture, sanitation, basic engineering.

## Deliverables
1. `USB_SELECTION_MANIFEST.csv` with path, size, tier, reason, dependencies.
2. `COPY_TO_USB.ps1` with dry-run and copy modes.
3. Root `START_HERE_FAMILY_USB.md` written for non-technical recipients.
4. Hash manifest after copy.

## Audit completed — 2026-07-23

Audit directory:
`D:\GoBag\_ADMIN\audit-2026-07-23\`

Generated:
- `FULL_FILE_INVENTORY.csv` — 251,891 files / 1683.46 GiB inventoried
- `TOP_LEVEL_SIZES.csv`
- `EXTENSION_SUMMARY.csv`
- `LARGEST_FILES_TOP500.csv`
- `AGENT_AUDIT_BRIEF.md`
- `USB_800GB_SELECTION_WORKSHEET.md`
- `USB_800GB_SELECTION_MANIFEST_DRAFT.csv`
- `USB_800GB_SELECTION_DRAFT_SUMMARY.md`

Root offline orientation doc created:
`D:\GoBag\START_HERE_INTERNET_DOWN.md`

First USB selection draft total: **813.72 GiB**. This should fit a nominal 1TB stick with buffer (formatted capacity ~931 GiB), pending final review.

Important note: the draft includes a Mistral row but it resolved to 0 files at the expected path; omit unless later found/downloaded.

## Next step
Review the 813.72 GiB draft with Aaron, decide whether to keep Protomaps full planet vs replace with regional extracts, then generate `COPY_TO_USB.ps1` and a final `START_HERE_FAMILY_USB.md`. Physical loading can wait a few days; switch to wife Windows 11 Hermes project after audit approval.
