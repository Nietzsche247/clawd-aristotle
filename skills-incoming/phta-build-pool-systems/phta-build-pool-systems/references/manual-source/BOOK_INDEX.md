<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE ONLY -->

# PHTA Builder's Manual (5th Ed) — Agent Knowledge Pack — BOOK INDEX

**Status: FULL TEXT PACK COMPLETE (all 13 chapter-units transcribed and taught; figures are externally retrievable when source archives are available).**

Each chapter is a text-first training unit: one `PAGES.md` holding every printed page as a marked section (`<!-- ===== PAGE pNNN ... ===== -->`, anchor `pNNN`), plus `INDEX.md`, `ERRATA.md`, `GLOSSARY.md`, and `manifest.json`.
Page images are not bundled in this installed skill; use the extractor described in `../source-guide.md`. To answer a
question: open the relevant chapter's `INDEX.md` → route to the page → read that page section in `PAGES.md`
(search for `PAGE pNNN`, or run `scripts/search_manual.py --page NNN --chapter ChXX`). Do not load a whole `PAGES.md`. Cite by **printed** page number. Printed page = PDF index − 2.

Every page is written **teach-first v2**: 🎓 TEACH-FIRST (prereqs, plain intuition, why-the-constants,
whole-system tie, terms→GLOSSARY, common wrong guesses) → 📖 FAITHFUL TRANSCRIPTION (verbatim) →
Independent check (recompute every number; misprints→ERRATA) → 🖼 Figure prose → JSON sidecar. The
coupled-system frame injected into every page is `Ch05_Circulation_Hydraulics/SYSTEM_MODEL.md` +
`Ch05_Circulation_Hydraulics/PHYSICAL_PLUMBING_MODEL.md`.

## Chapters (book order)

| Chapter | Folder | Title | Printed pp. | Taught | Figures | Status |
|---|---|---|---|---|---|---|
| 1 | `Ch01_Safety/` | Safety | p16–p63 | 48 | 48 | ✅ |
| 2 | `Ch02_Business_Practices/` | Business Practices | p64–p130 | 67 | 67 | ✅ |
| 3 | `Ch03_Planning_Layout/` | Planning & Layout (Site, Plans/Specs, Layout & Staking) | p131–p155 | 25 | 25 | ✅ |
| 3-6 | `Ch03-6_Mathematical_Calculations/` | Mathematical Calculations for Pools & Spas | p149–p155 | 7 | (in-page) | ✅ |
| 4 | `Ch04_Soils_Excavation/` | Soils & Excavation | p156–p190 | 35 | 35 | ✅ |
| 5 | `Ch05_Circulation_Hydraulics/` | Circulation / Filtration / Hydraulics | p194–p247 | 54 | external source archive | ✅ |
| 6 | `Ch06_Electrical/` | Electrical Requirements (NEC / NFPA 70, Art. 680) | p245–p305* | 61 | 61 | ✅ |
| 7 | `Ch07_Basic_Structures/` | Basic Structures (concrete, rebar, shotcrete, form-poured) | p306–p371 | 66 | 66 | ✅ |
| 8 | `Ch08_VanishingEdge_Overflow/` | Vanishing Edge & Perimeter Overflow | p372–p427 | 56 | 56 | ✅ |
| 9 | `Ch09_Deck/` | Deck Work | p428–p455 | 28 | 28 | ✅ |
| 10 | `Ch10_Coping_Tile_Finishes/` | Coping / Tile / Interior Finishes | p456–p477 | 22 | 22 | ✅ |
| 11 | `Ch11_Accessories/` | Accessories | p478–p559 | 82 | 82 | ✅ |
| 12 | `Ch12_Startup_Maintenance/` | Start-up & Maintenance | p560–p591 | 32 | 32 | ✅ |
| A | `Appendix/` | Appendix (Conversions / Glossary) | p592–p640 | 49 | 49 | ✅ |

\* Ch06 range p245–p305; **p304–p305 are the Chapter 7 opener/Learning-Objectives front matter** that
fell inside the Ch06 extraction range and were taught there. Chapter 7 proper (p306+) lives in
`Ch07_Basic_Structures/`. All pages present and figure-linked.

**Totals:** 13 chapter-units + the Math sub-unit · **632 teach-first pages** · every chapter carries an
`INDEX.md`, `PAGES.md`, and `manifest.json`; most carry `GLOSSARY.md` and `ERRATA.md`. Figures remain external.

## How to use this pack
1. Start here (`BOOK_INDEX.md`) → pick a chapter → open that chapter's `INDEX.md`.
2. Each `INDEX.md` has a printed→pdf→file→figure table and per-page one-liners.
3. Read the teach-first page section (`PAGES.md#pNNN`). When the figure matters, extract printed page N with the figure tool; its source image is normally page index N+2.
4. For the coupled hydraulic/physical mental model that grounds the whole book, read
   `Ch05_Circulation_Hydraulics/SYSTEM_MODEL.md` and `PHYSICAL_PLUMBING_MODEL.md` first.

## Global / companion files
- `KANT_PACK_INDEX.md` — the Wave-1 hydraulic-slice index (Ch03,04,05,07,08).
- `../regression-cases.json` and `../../scripts/run_regression.py` — installed deterministic acceptance cases and runner.
- Per-chapter `GLOSSARY.md` / `ERRATA.md` — terms (zero assumed knowledge) and confirmed book misprints.

**Book errors caught during recompute** are logged in each chapter's `ERRATA.md` (e.g. Ch05 affinity-law
"14 ft"→15 ft; Ch12 pH lower bound "2"→7.2). OCR preserves the book's printed values so the VERIFY layer
can flag misprints without silently "fixing" them.
