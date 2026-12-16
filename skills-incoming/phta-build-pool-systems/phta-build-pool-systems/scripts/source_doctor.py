#!/usr/bin/env python3
"""Report PHTA skill source health, verification, discovery, and cache coverage."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import sys as _sys
from pathlib import Path as _Path
if str(_Path(__file__).resolve().parent) not in _sys.path:
    _sys.path.insert(0, str(_Path(__file__).resolve().parent))  # works under python -I
import source_registry as sources


SKILL_ROOT = Path(__file__).resolve().parent.parent


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--registry", type=Path, default=sources.REGISTRY_PATH)
    parser.add_argument("--discover", action="store_true")
    parser.add_argument("--search-root", type=Path, action="append", default=[])
    parser.add_argument("--require", choices=["none", "manual-figures", "e211", "all"], default="none")
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--report", type=Path)
    return parser.parse_args()


def inspect_source(registry: dict, record: dict, args: argparse.Namespace) -> dict:
    checks = []
    valid_paths = []
    paths = sources.resolve_source(
        registry, record["id"], discover=args.discover, extra_roots=args.search_root
    )
    for path in paths:
        check = {"path": str(path), "exists": path.exists(), "valid": False}
        if not path.exists():
            checks.append(check)
            continue
        try:
            if record["kind"] == "directory":
                probe = next(path.glob(record["probe_glob"]), None)
                check.update({"probe": str(probe) if probe else None, "valid": probe is not None})
            elif record["kind"] == "zip":
                count, signature = sources.zip_index_signature(path)
                check.update(
                    {
                        "bytes": path.stat().st_size,
                        "zip_entries": count,
                        "zip_index_sha256": signature,
                        "valid": (
                            path.stat().st_size == record.get("expected_bytes")
                            and count == record.get("expected_zip_entries")
                            and signature == record.get("expected_zip_index_sha256")
                        ),
                    }
                )
            else:
                digest = sources.sha256_file(path)
                size_ok = record.get("expected_bytes") in (None, path.stat().st_size)
                check.update(
                    {
                        "bytes": path.stat().st_size,
                        "sha256": digest,
                        "valid": size_ok and digest == record.get("expected_sha256"),
                    }
                )
        except (OSError, ValueError) as exc:
            check["error"] = str(exc)
        if check["valid"]:
            valid_paths.append(str(path))
        checks.append(check)
    return {
        "id": record["id"],
        "role": record["role"],
        "available": bool(valid_paths),
        "valid_paths": valid_paths,
        "checks": checks,
    }


def cache_summary(registry: dict) -> dict:
    root = sources.cache_root(registry)
    metadata = list(root.glob("**/metadata.json")) if root.is_dir() else []
    return {"root": str(root), "exists": root.is_dir(), "verified_items": len(metadata)}


def build_report(args: argparse.Namespace) -> dict:
    registry = sources.load_registry(args.registry)
    reports = [inspect_source(registry, record, args) for record in registry["sources"]]
    available = {item["id"]: item["available"] for item in reports}
    bundled_missing = [
        relative for relative in registry["capabilities"]["core"]
        if not (SKILL_ROOT / relative).exists()
    ]
    core = not bundled_missing
    manual_visual = available.get("builders-manual-figure-tree", False) or available.get(
        "builders-manual-archive", False
    )
    e211 = available.get("e211-primary-pdf", False)
    status = "FULL" if core and manual_visual and e211 else "CORE" if core else "STOP"
    required_ok = {
        "none": core,
        "manual-figures": core and manual_visual,
        "e211": core and e211,
        "all": core and manual_visual and e211,
    }[args.require]
    if not required_ok:
        status = "STOP"
    return {
        "status": status,
        "required": args.require,
        "required_ok": required_ok,
        "capabilities": {
            "bundled_core": core,
            "manual_visual": manual_visual,
            "e211_primary": e211,
        },
        "bundled_missing": bundled_missing,
        "cache": cache_summary(registry),
        "sources": reports,
    }


def text_report(report: dict) -> str:
    lines = [f"STATUS {report['status']}"]
    for name, value in report["capabilities"].items():
        lines.append(f"{'PASS' if value else 'MISS'}  {name}")
    lines.append(
        f"CACHE {report['cache']['verified_items']} verified item(s) at {report['cache']['root']}"
    )
    for source in report["sources"]:
        state = "PASS" if source["available"] else "MISS"
        location = source["valid_paths"][0] if source["valid_paths"] else "no verified candidate"
        lines.append(f"{state}  {source['id']}: {location}")
    if report["bundled_missing"]:
        lines.append("Bundled missing: " + ", ".join(report["bundled_missing"]))
    return "\n".join(lines)


def main() -> int:
    args = parse_args()
    report = build_report(args)
    rendered = json.dumps(report, indent=2) if args.json else text_report(report)
    print(rendered)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return 0 if report["required_ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
