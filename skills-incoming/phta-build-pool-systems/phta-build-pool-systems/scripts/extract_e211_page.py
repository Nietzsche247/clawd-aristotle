#!/usr/bin/env python3
"""Verify and render one E211 PDF page without copying the source volume."""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
from pathlib import Path

import sys as _sys
from pathlib import Path as _Path
if str(_Path(__file__).resolve().parent) not in _sys.path:
    _sys.path.insert(0, str(_Path(__file__).resolve().parent))  # works under python -I
import source_registry as sources

SKILL_ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = SKILL_ROOT / "references" / "e211" / "source-manifest.json"
REGISTRY = sources.load_registry()


def load_manifest() -> tuple[dict, dict]:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    primary = next(item for item in manifest["sources"] if item["role"] == "primary")
    return manifest, primary


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest().upper()


def find_pdftoppm() -> Path:
    on_path = shutil.which("pdftoppm")
    if on_path:
        return Path(on_path)
    known = (
        Path.home()
        / ".cache"
        / "codex-runtimes"
        / "codex-primary-runtime"
        / "dependencies"
        / "native"
        / "poppler"
        / "Library"
        / "bin"
        / "pdftoppm.exe"
    )
    if known.is_file():
        return known
    matches = list((Path.home() / ".cache" / "codex-runtimes").glob("**/pdftoppm.exe"))
    if matches:
        return matches[0]
    raise FileNotFoundError("pdftoppm was not found; load the Codex workspace dependencies")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path)
    parser.add_argument("--discover", action="store_true")
    parser.add_argument("--search-root", type=Path, action="append", default=[])
    pages = parser.add_mutually_exclusive_group(required=True)
    pages.add_argument("--printed-page", type=int)
    pages.add_argument("--physical-page", type=int)
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--dpi", type=int, default=150)
    parser.add_argument("--allow-unverified-source", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    _, primary = load_manifest()
    if args.printed_page is not None:
        if not 2 <= args.printed_page <= 194:
            raise SystemExit("Verified printed-page mapping covers E211 printed pages 2-194")
        printed_page = args.printed_page
        physical_page = printed_page + 12
    else:
        physical_page = args.physical_page
        if not 1 <= physical_page <= int(primary["physical_pages"]):
            raise SystemExit(f"Physical page must be 1-{primary['physical_pages']}")
        printed_page = physical_page - 12 if 14 <= physical_page <= 206 else None
    if args.dpi <= 0:
        raise SystemExit("DPI must be positive")
    args.output_dir.mkdir(parents=True, exist_ok=True)
    label = (
        f"e211_printed_{printed_page:04d}_physical_{physical_page:04d}"
        if printed_page is not None
        else f"e211_physical_{physical_page:04d}"
    )
    prefix = args.output_dir / label
    output = prefix.with_suffix(".png")
    cache_key = (
        f"printed-{printed_page:04d}"
        if printed_page is not None
        else f"physical-{physical_page:04d}"
    )

    if args.source is not None:
        candidates = [args.source.expanduser().resolve()]
    else:
        candidates = sources.resolve_source(
            REGISTRY,
            "e211-primary-pdf",
            discover=args.discover,
            extra_roots=args.search_root,
        )
    source = next((path for path in candidates if path.is_file()), None)
    if source is None:
        cached = sources.cached_item(REGISTRY, "e211-rendered-pages", cache_key)
        if not cached:
            attempted = "\n".join(f"  - {path}" for path in candidates) or "  - no candidates"
            raise SystemExit(f"E211 source not found and page is not cached. Tried:\n{attempted}")
        cached_path, metadata = cached
        shutil.copy2(cached_path, output)
        result = {
            "source": f"cache:{sources.cache_root(REGISTRY)}",
            "source_sha256": metadata.get("source_sha256"),
            "source_verified": True,
            "physical_page": physical_page,
            "printed_page": printed_page,
            "output": str(output),
        }
        print(json.dumps(result, indent=2))
        return 0

    actual_hash = sha256(source)
    expected_hash = str(primary["sha256"]).upper()
    if actual_hash != expected_hash and not args.allow_unverified_source:
        raise SystemExit(
            "E211 source hash mismatch. Refusing to render an unverified edition; "
            "use --allow-unverified-source only after documenting the new source."
        )
    command = [
        str(find_pdftoppm()), "-f", str(physical_page), "-l", str(physical_page),
        "-singlefile", "-png", "-r", str(args.dpi), str(source), str(prefix),
    ]
    subprocess.run(command, check=True)
    sources.store_cached(
        REGISTRY,
        "e211-rendered-pages",
        cache_key,
        output,
        {
            "source": str(source),
            "source_sha256": actual_hash,
            "physical_page": physical_page,
            "printed_page": printed_page,
        },
    )
    result = {
        "source": str(source),
        "source_sha256": actual_hash,
        "source_verified": actual_hash == expected_hash,
        "physical_page": physical_page,
        "printed_page": printed_page,
        "output": str(output),
    }
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
