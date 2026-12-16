# KANT HYDRAULIC DESIGN PACK — Wave 1 (PHTA Builder's Manual)

**What this is:** the hydraulic/structural slice of the PHTA Builder's Manual, rebuilt as a *teach-first knowledge pack* so a zero-knowledge agent (KANT) can (a) **learn** pool circulation, filtration, hydraulics, soils, layout, and shell structures from the ground up, and (b) **audit its own designs** against an authoritative, recomputed answer-key. Every page is transcribed faithfully, taught in the whole-system frame, has its numbers independently recomputed, and links its original book image.

**Start here, in order:**
1. `Ch05_Circulation_Hydraulics/SYSTEM_MODEL.md` — the coupled mental model of a pool circulation system. Read this FIRST; every teach page is written against it.
2. `Ch05_Circulation_Hydraulics/PHYSICAL_PLUMBING_MODEL.md` — the **centerpiece**: the physical/spatial model (the pipe lives OUTSIDE the sealed shell; the perimeter return loop). §9 is Aaron's authoritative Omni design spec (6-port valve → in-floor heads + 4 venturi returns; 8-jet spa loop; skimmer outside the perimeter; single pump in dual mode). §10 holds real design-review corrections.
3. Then work the chapters below. For hydraulics, Ch05 is the core.

## Chapters in this pack

| Chapter | Folder | Printed pages | Teach pages | Figures | Index |
|---|---|---|---|---|---|
| Ch03 Planning & Layout (Site, Plans/Specs, Layout & Staking) | `Ch03_Planning_Layout/` | p131–p155 | 25 | 25 | `INDEX.md` |
| Ch03-6 Mathematical Calculations | `Ch03-6_Mathematical_Calculations/` | (math reference) | ✅ | — | — |
| Ch04 Soils & Excavation | `Ch04_Soils_Excavation/` | p156–p190 | 35 | 35 | `INDEX.md` |
| **Ch05 Circulation / Filtration / Hydraulics** (5-1 Piping, 5-2 Filtration, 5-3 Hydraulics) | `Ch05_Circulation_Hydraulics/` | p194–p247 | 55 | 54 (`figures/ch5/`) | `INDEX.md` |
| Ch07 Basic Structures (concrete, rebar, shotcrete/gunite shell, form-poured, support) | `Ch07_Basic_Structures/` | p306–p371 | 66 | 66 | `INDEX.md` |
| Ch08 Vanishing Edge & Perimeter Overflow | `Ch08_VanishingEdge_Overflow/` | p372–p427 | 56 | 56 | `INDEX.md` |

*(Numbering: printed page = PDF index − 2. Figures are the book's own page PNGs, one per page, linked from each teach page.)*

## How each teach page is structured (teach-first v2)
1. **🎓 TEACH-FIRST** — prerequisites · plain-language intuition · why the constants/exponents · terms introduced (also in the chapter `GLOSSARY.md`) · **common wrong guesses**.
2. **📖 FAITHFUL TRANSCRIPTION** — the verbatim book text, tables (HTML), and formulas (LaTeX).
3. **Independent check** — every number recomputed step by step; book misprints flagged ⚠️ and logged to the chapter `ERRATA.md`.
4. **🖼 Figure** — structured prose description of the page's figure, plus a link to `figures/…page_0NNN.png`.
5. **JSON sidecar** — machine-readable summary.

## Per-chapter answer-key files
Each chapter folder contains:
- `INDEX.md` — ordered list of its teach pages.
- `manifest.json` — machine-readable page inventory.
- `GLOSSARY.md` — every term, zero assumed knowledge.
- `ERRATA.md` — book misprints caught during the recompute pass (e.g. Ch05 affinity-law "14 ft" that should be 15 ft).
- `extract/` — raw OCR per page (provenance).
- `figures/` — the chapter's page PNGs (Ch05 uses `figures/ch5/`).

## How KANT should use this pack
- **To learn:** read the two models, then read chapters in book order (or jump to Ch05 for hydraulics). Each teach page assumes nothing.
- **To self-audit a design:** recompute against the worked examples in Ch05 (TDH, friction loss, GPM/velocity, pump/system curves, affinity law, Hazen-Williams C-coefficient), and check plumbing/shell decisions against `PHYSICAL_PLUMBING_MODEL.md` §9–§10.
- **Cross-page reasoning is required:** the meaning is system-level. A single page rarely answers a real design question on its own — chain pages (e.g. pipe sizing in 5-1 ↔ velocity limits ↔ pump curve in 5-3).

---
*Wave 1 of 2. Wave 2 (the rest of the book — Safety, Business, Electrical, Deck, Coping/Tile/Finishes, Accessories, Start-up, Appendix) follows. Built by Scout's autonomous extraction pipeline from `Builders_Manual_Complete.pdf` (642 pp).*
