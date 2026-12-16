#!/usr/bin/env python3
"""Extract one PHTA page image using the local figure tree or either full ZIP."""

from __future__ import annotations

import argparse
import re
import shutil
import zipfile
from pathlib import Path, PurePosixPath

import sys as _sys
from pathlib import Path as _Path
if str(_Path(__file__).resolve().parent) not in _sys.path:
    _sys.path.insert(0, str(_Path(__file__).resolve().parent))  # works under python -I
import source_registry as sources

REGISTRY = sources.load_registry()
AUTO_EXTRACTED_ROOTS = sources.candidate_paths(
    sources.source_record(REGISTRY, "builders-manual-figure-tree")
)
AUTO_ARCHIVES = sources.candidate_paths(
    sources.source_record(REGISTRY, "builders-manual-archive")
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--printed-page", type=int, help="Printed manual page number")
    group.add_argument("--entry", help="Exact or source-root-relative entry path")
    parser.add_argument("--chapter", help="Restrict matches to a token such as Ch05")
    parser.add_argument(
        "--source-root",
        action="append",
        type=Path,
        default=[],
        help="Extracted figure root to try first; repeatable",
    )
    parser.add_argument(
        "--archive",
        action="append",
        type=Path,
        default=[],
        help="ZIP archive to try after extracted roots; repeatable",
    )
    parser.add_argument(
        "--no-auto-sources",
        action="store_true",
        help="Use only explicitly supplied roots/archives (useful for source tests)",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path.cwd() / "work" / "phta-book-figures",
        help="Destination directory",
    )
    parser.add_argument("--force", action="store_true", help="Replace existing output")
    return parser.parse_args()


def unique_paths(paths: list[Path]) -> list[Path]:
    result: list[Path] = []
    seen: set[str] = set()
    for path in paths:
        resolved = path.expanduser().resolve()
        key = str(resolved).casefold()
        if key not in seen:
            seen.add(key)
            result.append(resolved)
    return result


def safe_output_name(entry: str) -> str:
    path = PurePosixPath(entry.replace("\\", "/"))
    parts = [re.sub(r"[^A-Za-z0-9._-]+", "_", item) for item in path.parts]
    return "__".join(parts[-4:])


def target_filename(args: argparse.Namespace) -> str | None:
    if args.entry:
        return None
    if args.printed_page < 1:
        raise SystemExit("--printed-page must be positive")
    return f"page_{args.printed_page + 2:04d}.png"


def cache_key(args: argparse.Namespace) -> str:
    return (
        f"printed-{args.printed_page:04d}"
        if args.printed_page is not None
        else "entry-" + sources.safe_key(args.entry)
    )


def remember(output_path: Path, args: argparse.Namespace, entry: str, source: str) -> None:
    sources.store_cached(
        REGISTRY,
        "builders-manual-figures",
        cache_key(args),
        output_path,
        {
            "source_collection": "PHTA Builder's Manual, 5th Edition, 2025",
            "source": source,
            "entry": entry,
            "printed_page": args.printed_page,
        },
    )


def matches_filters(candidate: str, args: argparse.Namespace, filename: str | None) -> bool:
    normalized = candidate.replace("\\", "/").casefold()
    if args.entry:
        wanted = args.entry.replace("\\", "/").lstrip("/").casefold()
        if normalized != wanted and not normalized.endswith("/" + wanted):
            return False
    elif PurePosixPath(normalized).name != filename.casefold():
        return False
    return not args.chapter or args.chapter.casefold() in normalized


def find_in_tree(root: Path, args: argparse.Namespace, filename: str | None):
    if not root.is_dir():
        return None
    candidates = root.rglob(filename) if filename else root.rglob("*")
    matches = []
    for path in candidates:
        if not path.is_file():
            continue
        relative = path.relative_to(root).as_posix()
        if matches_filters(relative, args, filename):
            matches.append((relative, path))
    if not matches:
        return None
    # Prefer chapter-specific copies over the duplicate full-book image cache.
    matches.sort(key=lambda item: ("_fullbook_images" in item[0].casefold(), len(item[0]), item[0]))
    best_rank = ("_fullbook_images" in matches[0][0].casefold(), len(matches[0][0]))
    tied = [item for item in matches if ("_fullbook_images" in item[0].casefold(), len(item[0])) == best_rank]
    if len(tied) > 1:
        choices = "\n".join(f"  - {item[0]}" for item in tied)
        raise SystemExit("Multiple extracted-tree images matched; add --chapter or --entry:\n" + choices)
    return matches[0]


def find_in_archive(archive: Path, args: argparse.Namespace, filename: str | None):
    if not archive.is_file():
        return None
    with zipfile.ZipFile(archive) as zf:
        matches = [
            name
            for name in zf.namelist()
            if not name.endswith("/") and matches_filters(name, args, filename)
        ]
    if not matches:
        return None
    if len(matches) > 1:
        choices = "\n".join(f"  - {name}" for name in matches)
        raise SystemExit("Multiple ZIP images matched; add --chapter or --entry:\n" + choices)
    return matches[0]


def output_path_for(entry: str, args: argparse.Namespace) -> Path:
    output_dir = args.output_dir.expanduser().resolve()
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / safe_output_name(entry)
    if output_path.exists() and not args.force:
        raise SystemExit(f"Output already exists: {output_path}\nUse --force to replace it.")
    return output_path


def main() -> int:
    args = parse_args()
    filename = target_filename(args)
    roots = list(args.source_root)
    archives = list(args.archive)
    if not args.no_auto_sources:
        roots.extend(AUTO_EXTRACTED_ROOTS)
        archives.extend(AUTO_ARCHIVES)
    roots = unique_paths(roots)
    archives = unique_paths(archives)
    attempted: list[str] = []
    for root in roots:
        attempted.append(f"tree: {root}")
        match = find_in_tree(root, args, filename)
        if match:
            entry, source_path = match
            output_path = output_path_for(entry, args)
            shutil.copy2(source_path, output_path)
            remember(output_path, args, entry, f"tree:{root}")
            print(f"source=tree:{root}")
            print(f"entry={entry}")
            print(f"output={output_path}")
            return 0

    for archive in archives:
        attempted.append(f"zip: {archive}")
        entry = find_in_archive(archive, args, filename)
        if entry:
            output_path = output_path_for(entry, args)
            with zipfile.ZipFile(archive) as zf:
                with zf.open(entry) as source, output_path.open("wb") as destination:
                    shutil.copyfileobj(source, destination)
            remember(output_path, args, entry, f"zip:{archive}")
            print(f"source=zip:{archive}")
            print(f"entry={entry}")
            print(f"output={output_path}")
            return 0

    cached = sources.cached_item(REGISTRY, "builders-manual-figures", cache_key(args))
    if cached:
        cached_path, metadata = cached
        entry = metadata.get("entry", cached_path.name)
        output_path = output_path_for(entry, args)
        shutil.copy2(cached_path, output_path)
        print(f"source=cache:{sources.cache_root(REGISTRY)}")
        print(f"entry={entry}")
        print(f"output={output_path}")
        return 0

    target = args.entry or f"printed page {args.printed_page}"
    source_list = "\n".join(f"  - {item}" for item in attempted) or "  - no live source"
    raise SystemExit(f"No matching image for {target}. Sources tried:\n{source_list}")


if __name__ == "__main__":
    raise SystemExit(main())
