# CHANGELOG_RECONCILE: phta-build-pool-systems (2026-11-03)

Sources: Codex `/home/claude/zipin/x/phta-build-pool-systems/`, Claude synced cache copy of the same skill.

Finding: Codex is a superset in features (E211 layer, source registry, source doctor, cloud pointer, extended calculator). Claude is the better package for the manual text: same 632 pages consolidated into 14 `PAGES.md` files with anchors. Page-by-page compare: 632 of 632 Codex page files have a matching Claude page section; 474 identical, 158 differ only in cross-link syntax (`[[p502_...]]` vs `PAGES.md#p502`) and trailing whitespace. No page content lost either way.

## Kept from Codex

| Item | Note |
|---|---|
| SKILL.md base (E211 authority, source health FULL/CORE/STOP, generated-material quarantine) | merged text below |
| `references/e211/` (6 files), `source-registry.json`, `source-continuity.md`, `cloud-source-pointer.json` | unchanged |
| `scripts/hydraulic_calculator.py` (turnover, affinity, filter-size, minor-loss, NPSH, surge, Manning, weir), `extract_e211_page.py`, `source_doctor.py`, `source_registry.py`, `extract_book_asset.py` (registry plus cache) | unchanged except a 3-line path shim so they run under `python3 -I` |
| `run_regression.py` (E211 anchors, source continuity, conflict ledger checks) | plus two edits below |
| `references/hydraulic-calculator.md` | shell fence changed to bash |
| `agents/openai.yaml` | Codex-only, harmless |

## Kept from Claude

| Item | Note |
|---|---|
| `references/manual-source/` with `PAGES.md` per chapter (anchors `pNNN`) | replaces Codex's 632 loose page files; Claude's ERRATA/INDEX/manifest point at anchors |
| `scripts/search_manual.py` (scores each page section, `--page N` prints one page) | Codex version only searched whole files |
| `references/regression-cases.json` (routes to `PAGES.md` plus `expected_pages`) | Codex routes pointed at loose page files that no longer exist |
| SKILL.md "How the manual is packaged" table, anchor citations, p.387 and p.516 anchors | restored |
| source-guide.md anchor workflow and citation form | merged with Codex's E211 section 9 |

## Changed by the merge

| Item | Why |
|---|---|
| `run_regression.py` checks every `expected_pages` anchor exists in the routed `PAGES.md` | keeps Claude's page-level routing honest |
| `run_regression.py` no longer crashes when the ZIP is absent (reports a FAIL instead) | ran off the PC |
| Omni handoff points to the single contract in `omni-guardrail-layer`; no local copy | one contract |
| Arrows, en dashes, curly quotes in text we wrote replaced with plain forms | style rule; quoted manual text untouched |

## Dropped and why

| Item | Why |
|---|---|
| Codex loose `pNNN_*.md` page files | duplicate of `PAGES.md` sections |
| Claude's hard-coded figure paths in `extract_book_asset.py` | replaced by Codex registry lookup plus cache; same paths now live in `source-registry.json` |

## Test results (this workspace, Linux, off the PC)

| Check | Result |
|---|---|
| `run_regression.py` | 95 pass, 8 fail. All 8 are source availability (figure tree, both ZIPs, E211 PDF, doctor FULL) that live only on nietzsche2025. Claude's original also fails its figure checks off the PC |
| `source_doctor.py` | CORE (exit 0): bundled core OK, visual and E211 sources missing here |
| `source_doctor.py --require all` | STOP (exit 1), expected off the PC |

## Open conflicts

- Run `source_doctor.py --require all` and `run_regression.py` on nietzsche2025 to confirm FULL and 103 of 103.
- Registry cache root is a Windows path (`C:/Users/Aaron/.codex/source-cache/...`); on Linux it resolves under the cwd. Harmless, but a Claude cache path may be wanted.
- `cloud-source-pointer.json` lists a private Drive vault; sharing is unconfigured. Leave as is.
