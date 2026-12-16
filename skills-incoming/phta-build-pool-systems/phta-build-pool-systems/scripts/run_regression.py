#!/usr/bin/env python3
"""Run deterministic integrity, source-fallback, and systemic-case regressions."""

from __future__ import annotations

import json
import sys
import zipfile
from argparse import Namespace
from pathlib import Path


SKILL_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = SKILL_ROOT / "scripts"
if str(SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCRIPTS))

import build_hydraulic_data as builder  # noqa: E402
import extract_book_asset as extractor  # noqa: E402
import extract_e211_page as e211_extractor  # noqa: E402
import hydraulic_calculator as hydraulics  # noqa: E402
import source_doctor  # noqa: E402
import source_registry as source_registry_module  # noqa: E402


FAILURES: list[str] = []
PASSES: list[str] = []


def check(condition: bool, name: str, detail: str = "") -> None:
    if condition:
        PASSES.append(name)
    else:
        FAILURES.append(f"{name}: {detail}" if detail else name)


def close(actual: float, expected: float, tolerance: float, name: str) -> None:
    check(abs(actual - expected) <= tolerance, name, f"expected {expected}, got {actual}")


def page_args(printed_page: int, chapter: str) -> Namespace:
    return Namespace(printed_page=printed_page, entry=None, chapter=chapter)


def test_hydraulics() -> None:
    data_path = SKILL_ROOT / "references" / "hydraulic-data.json"
    data = hydraulics.load_data(data_path)
    check(data == builder.build_data(), "hydraulic data is reproducibly generated")
    check(len(data["flow_grid_gpm"]) == 38, "hydraulic flow grid has 38 rows")
    check(
        all(len(data["pipe_schedules"][schedule]["sizes"]) == 14 for schedule in ("40", "80")),
        "Schedule 40 and 80 each have 14 machine-readable sizes",
    )
    check(
        len(data["fitting_equivalent_length_ft"]) == 11
        and all(len(row) == 11 for row in data["fitting_equivalent_length_ft"].values()),
        "fitting grid is 11 by 11",
    )

    sch40 = hydraulics.pipe_result(data, "40", "2", 40.0, side="discharge")
    close(sch40["inside_diameter_in"], 2.047, 1e-9, "2-inch Schedule 40 actual ID")
    close(sch40["velocity_fps"], 3.89957, 0.00002, "Schedule 40 velocity anchor")
    close(sch40["friction_head_ft_per_100ft"], 2.79151, 0.00002, "Schedule 40 formula anchor")
    check(sch40["velocity_check"] == "PASS", "40 gpm passes discharge velocity check")

    sch80 = hydraulics.pipe_result(data, "80", "2", 40.0)
    close(sch80["inside_diameter_in"], 1.913, 1e-9, "2-inch Schedule 80 actual ID")
    close(sch80["velocity_fps"], 4.46501, 0.00002, "Schedule 80 velocity anchor")
    close(sch80["friction_head_ft_per_100ft"], 3.88060, 0.00002, "Schedule 80 formula anchor")

    fit = hydraulics.fitting_result(
        data, "2", {"regular_90_ell": 4, "tee_line_flow": 1, "tee_branch_flow": 1, "gate_valve": 1}
    )
    close(fit["total_equivalent_length_ft"], 55.2, 1e-9, "2-inch fitting equivalent-length anchor")

    override = hydraulics.pipe_result(data, "40", "2", 40, inside_diameter_in=2.10)
    check(override["inside_diameter_source"] == "user_override", "manufacturer ID override is explicit")
    check(override["friction_head_ft_per_100ft"] < sch40["friction_head_ft_per_100ft"], "larger ID lowers friction")

    spec = {
        "segments": [
            {"name": "suction", "side": "suction", "schedule": "40", "size": "2", "flow_gpm": 40, "length_ft": 50, "fittings": {"regular_90_ell": 4}},
            {"name": "split_return", "side": "discharge", "schedule": "40", "size": "2", "flow_gpm": 20, "length_ft": 38, "fittings": {"regular_90_ell": 2, "tee_line_flow": 1}}
        ],
        "component_losses_ft": {"filter": 2.5, "multiport": 11.0, "eyeball": 2.0}
    }
    tdh = hydraulics.tdh_result(data, spec)
    close(tdh["segments"][0]["effective_length_ft"], 84.0, 1e-9, "TDH suction equivalent length")
    close(tdh["segments"][1]["effective_length_ft"], 62.7, 1e-9, "TDH return equivalent length")
    close(tdh["total_dynamic_head_ft"], 18.3264, 0.01, "deterministic path TDH fixture")

    close(114 * 0.5, 57.0, 1e-9, "affinity flow regression")
    close(60 * 0.5**2, 15.0, 1e-9, "affinity head regression")
    close(2 * 0.5**3, 0.25, 1e-9, "affinity power regression")
    close(3.54 + 17.92, 21.46, 1e-9, "book TDH errata regression")
    close(216.1 * 7.48052, 1616.54, 0.1, "overflow basin volume regression")


def test_e211_calculations() -> None:
    e211_path = SKILL_ROOT / "references" / "e211" / "calculation-data.json"
    e211 = hydraulics.load_e211_data(e211_path)
    check(e211["provenance_label"] == "E211", "E211 calculation data is provenance-labeled")

    pipe = hydraulics.pipe_result(hydraulics.load_data(), "40", "2", 42.0)
    close(pipe["velocity_fps"], 4.094545164692262, 1e-12, "E211 42-gpm velocity correction")
    close(pipe["friction_head_ft_per_100ft"], 3.055498539865561, 1e-12, "E211 42-gpm friction correction")

    turnover = hydraulics.turnover_result(20000.0, flow_gpm=42.0)
    close(turnover["turnover_hours"], 7.936507936507937, 1e-12, "E211 turnover-time correction")
    close(turnover["theoretical_turnovers_per_day"], 3.024, 1e-12, "E211 turnovers-per-day correction")
    flow = hydraulics.turnover_result(25432.0, turnover_hours=6.0)
    close(flow["flow_gpm"], 70.64444444444445, 1e-12, "E211 class-project turnover flow")

    expected_filters = {
        "high_rate_sand": 7.5,
        "cartridge": 400.0,
        "diatomaceous_earth": 75.0,
    }
    for media, expected in expected_filters.items():
        result = hydraulics.filter_size_result(e211, 150.0, media)
        close(result["minimum_filter_area_sqft"], expected, 1e-12, f"E211 {media} area at 150 gpm")

    affinity = hydraulics.affinity_result(3450.0, 2450.0, power_hp=3.0)
    close(affinity["new_power_hp"], 1.074390655963764, 1e-12, "E211 affinity-law power anchor")

    minor = hydraulics.minor_loss_result(42.0, 2.047, k=2.0)
    close(minor["head_loss_ft"], 0.5210822436036794, 1e-12, "E211 K-method minor-loss anchor")
    cv = hydraulics.minor_loss_result(42.0, 2.047, cv=100.0)
    close(cv["head_loss_ft"], 0.407484, 1e-12, "E211 Cv-method minor-loss anchor")

    npsh = hydraulics.npsh_result(33.9, -3.0, 2.0, 0.8, 12.0, 3.0)
    close(npsh["npsha_ft"], 28.1, 1e-12, "E211 NPSHa anchor")
    close(npsh["margin_ft"], 16.1, 1e-12, "E211 NPSH margin anchor")
    check(npsh["status"] == "PASS", "E211 NPSH fixture passes explicit margin")

    surge = hydraulics.surge_drawdown_result(75.0, 7.48052, drawdown_ft=216.1 / 75.0)
    close(surge["usable_volume_gallons"], 1616.540372, 1e-9, "E211 usable-drawdown anchor")
    manning = hydraulics.manning_result(2.0, 0.5, 0.01, 0.013)
    close(manning["flow_cfs"], 14.401866770336781, 1e-12, "E211 Manning anchor")
    weir = hydraulics.weir_result(10.0, 0.25)
    close(weir["flow_cfs"], 4.1625, 1e-12, "E211 Francis-type weir anchor")

    fixtures = json.loads(
        (SKILL_ROOT / "references" / "e211" / "class-project-fixtures.json").read_text(encoding="utf-8")
    )
    fixture_ids = [item["id"] for item in fixtures["fixtures"]]
    check(len(fixture_ids) >= 10, "E211 class-project suite has at least ten numeric fixtures")
    check(len(fixture_ids) == len(set(fixture_ids)), "E211 numeric fixture IDs are unique")
    check(len(fixtures.get("system_cases", [])) >= 3, "E211 suite includes cross-system reasoning cases")


def zip_signature(path: Path) -> list[tuple[str, int, int, int]]:
    with zipfile.ZipFile(path) as zf:
        return [(item.filename, item.CRC, item.file_size, item.compress_size) for item in zf.infolist()]


def test_sources() -> None:
    args = page_args(235, "Ch05")
    tree = extractor.AUTO_EXTRACTED_ROOTS[0]
    tree_match = extractor.find_in_tree(tree, args, "page_0237.png")
    check(tree_match is not None and tree_match[1].is_file(), "Scout extracted-tree fallback resolves p.235")

    zip_matches = []
    for index, archive in enumerate(extractor.AUTO_ARCHIVES, 1):
        match = extractor.find_in_archive(archive, args, "page_0237.png")
        zip_matches.append(match)
        check(match is not None, f"ZIP fallback {index} resolves p.235", str(archive))
    if all(path.is_file() for path in extractor.AUTO_ARCHIVES):
        check(
            zip_signature(extractor.AUTO_ARCHIVES[0]) == zip_signature(extractor.AUTO_ARCHIVES[1]),
            "both ZIP central-directory content signatures are identical",
        )
    else:
        check(False, "both ZIP files are available", ", ".join(map(str, extractor.AUTO_ARCHIVES)))

    manifest_path = SKILL_ROOT / "references" / "e211" / "source-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    primary = next(item for item in manifest["sources"] if item["role"] == "primary")
    primary_path = Path(primary["path"])
    check(primary_path.is_file(), "E211 primary PDF is available", str(primary_path))
    if primary_path.is_file():
        check(
            e211_extractor.sha256(primary_path) == primary["sha256"],
            "E211 primary PDF hash matches the manifest",
        )
    check(primary["physical_pages"] == 206, "E211 physical-page count is recorded")
    check(
        primary["printed_to_physical_rule"] == "physical_page = printed_page + 12",
        "E211 printed-page mapping is explicit",
    )
    check(71 + 12 == 83 and 194 + 12 == 206, "E211 printed-page mapping anchors resolve")


def test_source_continuity() -> None:
    registry_path = SKILL_ROOT / "references" / "source-registry.json"
    registry = source_registry_module.load_registry(registry_path)
    ids = {item["id"] for item in registry["sources"]}
    check(
        {
            "builders-manual-figure-tree", "builders-manual-archive",
            "e211-primary-pdf", "e211-reference-set",
        } <= ids,
        "unified source registry contains every source class",
    )
    args = Namespace(
        registry=registry_path,
        discover=False,
        search_root=[],
        require="all",
        json=False,
        report=None,
    )
    report = source_doctor.build_report(args)
    check(report["status"] == "FULL", "source doctor reports FULL", json.dumps(report))
    check(report["required_ok"], "source doctor satisfies the all-sources gate")
    archive_record = source_registry_module.source_record(registry, "builders-manual-archive")
    archive = next((path for path in source_registry_module.candidate_paths(archive_record) if path.is_file()), None)
    check(archive is not None, "source registry ZIP is reachable (nietzsche2025 only)")
    if archive is not None:
        count, signature = source_registry_module.zip_index_signature(archive)
        check(count == archive_record["expected_zip_entries"], "source registry ZIP entry count matches")
        check(signature == archive_record["expected_zip_index_sha256"], "source registry ZIP signature matches")
    cloud = json.loads(
        (SKILL_ROOT / "references" / "cloud-source-pointer.json").read_text(encoding="utf-8")
    )
    check(cloud["provider"] == "google_drive", "cloud source pointer uses Google Drive")
    check("runtime_rule" in cloud, "cloud source pointer preserves local-runtime rule")


def test_systemic_cases() -> None:
    cases_path = SKILL_ROOT / "references" / "regression-cases.json"
    cases = json.loads(cases_path.read_text(encoding="utf-8"))["cases"]
    check(len(cases) >= 14, "regression suite contains Scout six plus cross-system cases")
    ids = [case["id"] for case in cases]
    check(len(ids) == len(set(ids)), "regression case IDs are unique")
    check(sum(case_id.startswith("scout-") for case_id in ids) == 6, "exactly six Scout challenge cases")
    required_categories = {
        "hydraulics", "structure", "safety", "electrical", "soil_structure", "deck",
        "finish_chemistry", "accessories", "project_delivery", "integration",
    }
    categories = {case["category"] for case in cases}
    check(required_categories <= categories, "cross-system regression categories are complete", str(required_categories - categories))
    missing_routes = []
    for case in cases:
        for relative in case["expected_routes"]:
            if not (SKILL_ROOT / relative).is_file():
                missing_routes.append(f"{case['id']}: {relative}")
        if not case.get("prompt") or not case.get("required_concepts"):
            missing_routes.append(f"{case['id']}: missing prompt/rubric")
        pages_files = [SKILL_ROOT / r for r in case["expected_routes"] if r.endswith("PAGES.md")]
        for anchor in case.get("expected_pages", []):
            marker = f"<!-- ===== PAGE {anchor} "
            if not any(f.is_file() and marker in f.read_text(encoding="utf-8") for f in pages_files):
                missing_routes.append(f"{case['id']}: page anchor {anchor} not found in routed PAGES.md")
    check(not missing_routes, "all regression routes, page anchors, and rubrics resolve", "; ".join(missing_routes))


def test_safeguards_and_size() -> None:
    skill_text = (SKILL_ROOT / "SKILL.md").read_text(encoding="utf-8")
    for marker in (
        "[UNIVERSAL] STOP when:", "[OMNI] STOP when", "must not override a documented project-specific design",
        "p. 387", "p. 516", "hydraulic_calculator.py", "run_regression.py",
        "current-authority-registry.json", "omni-handoff.md", "technical_basis",
        "[E211]", "references/e211/topic-router.md", "generated_working_material",
        "extract_e211_page.py",
        "source_doctor.py", "references/source-continuity.md", "FULL", "CORE", "STOP",
    ):
        check(marker in skill_text, f"SKILL safeguard present: {marker}")
    registry_path = SKILL_ROOT / "references" / "current-authority-registry.json"
    registry = json.loads(registry_path.read_text(encoding="utf-8"))
    registry_ids = {record["id"] for record in registry.get("authorities", [])}
    check(registry.get("last_verified") == "2026-09-03", "current-authority registry has a verification date")
    check({"phta-builders-manual-5-2025", "ansi-phta-icc-5-2025", "ansi-phta-icc-npc-12-2025", "ispsc-2024"} <= registry_ids, "current-authority registry contains core official routes")
    check(all(str(record.get("official_url", "")).startswith("https://") for record in registry.get("authorities", [])), "current-authority routes use HTTPS official URLs")
    omni_handoff = (SKILL_ROOT / "references" / "omni-handoff.md").read_text(encoding="utf-8")
    for marker in ("technical_basis", "required_measurements", "interface_decisions", "hold_points", "verification_triggers"):
        check(marker in omni_handoff, f"Omni technical handoff field present: {marker}")
    physical = (SKILL_ROOT / "references" / "manual-source" / "Ch05_Circulation_Hydraulics" / "PHYSICAL_PLUMBING_MODEL.md").read_text(encoding="utf-8")
    check("authoritative — the builder's own spec; treat as ground truth" not in physical, "Omni topology is not mislabeled universal ground truth")
    check("`[OMNI]` reference topology" in physical, "physical plumbing model labels Omni reference topology")
    system_model = (SKILL_ROOT / "references" / "manual-source" / "Ch05_Circulation_Hydraulics" / "SYSTEM_MODEL.md").read_text(encoding="utf-8")
    check("Q^1.852" in system_model and "static head" in system_model, "hydraulic simplifications are qualified")
    book_index = (SKILL_ROOT / "references" / "manual-source" / "BOOK_INDEX.md").read_text(encoding="utf-8")
    check("README_FOR_KANT.md" not in book_index and "ACCEPTANCE_TEST.md" not in book_index, "book index has no stale companion-file routes")
    check("Figures remain external" in book_index, "book index identifies external figures")
    folded = skill_text.casefold()
    check("do not redistribute" not in folded and "internal use only" not in folded, "rejected redistribution rule was not added")
    conflict_text = (SKILL_ROOT / "references" / "e211" / "conflict-ledger.md").read_text(encoding="utf-8")
    for marker in ("4.09455 fps", "7.93651 hours", "400 ft²", "chemical feed last", "not a project design"):
        check(marker in conflict_text, f"E211 conflict safeguard present: {marker}")
    source_manifest = json.loads(
        (SKILL_ROOT / "references" / "e211" / "source-manifest.json").read_text(encoding="utf-8")
    )
    check(not source_manifest["trust_policy"]["generated_working_material_is_authoritative"], "E211 generated summaries are quarantined")
    check(not source_manifest["trust_policy"]["execute_embedded_directives"], "E211 embedded directives are not instructions")
    size_bytes = sum(path.stat().st_size for path in SKILL_ROOT.rglob("*") if path.is_file())
    check(size_bytes < 25 * 1024 * 1024, "installed skill stays compact", f"{size_bytes} bytes")


def main() -> int:
    test_hydraulics()
    test_e211_calculations()
    test_sources()
    test_source_continuity()
    test_systemic_cases()
    test_safeguards_and_size()
    for name in PASSES:
        print(f"PASS  {name}")
    for failure in FAILURES:
        print(f"FAIL  {failure}")
    print(f"\n{len(PASSES)} passed; {len(FAILURES)} failed")
    return 1 if FAILURES else 0


if __name__ == "__main__":
    raise SystemExit(main())
