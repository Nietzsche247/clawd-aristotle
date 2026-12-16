#!/usr/bin/env python3
"""Ranked text search across the bundled PHTA manual.

Each chapter folder holds one PAGES.md containing every printed page as a
section delimited by `<!-- ===== PAGE pNNN ... ===== -->` markers. This
script scores each page section separately and reports results as
`Chapter/PAGES.md#pNNN` so an agent can open the file and jump to the anchor.
Companion files (INDEX, ERRATA, GLOSSARY, SYSTEM_MODEL, PHYSICAL_PLUMBING_MODEL)
are searched as whole documents.

Examples:
    python scripts/search_manual.py "bonding deck rebar" --limit 10
    python scripts/search_manual.py "Hartford loop" --chapter Ch08
    python scripts/search_manual.py "expansion joint coping" --chapter Ch09 --chapter Ch10
    python scripts/search_manual.py --page 243 --chapter Ch05      # print one page
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path


DEFAULT_ROOT = Path(__file__).resolve().parent.parent / "references" / "manual-source"
PAGE_MARKER = re.compile(r"<!-- ===== PAGE (p\d+) \| printed p\.(\d+)[^\n]*-->")
PAGE_END = re.compile(r"<!-- ===== END PAGE p\d+ ===== -->")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("query", nargs="?", default="", help="Words or phrase to search for")
    parser.add_argument(
        "--chapter",
        action="append",
        default=[],
        help="Restrict to folder names containing this text; repeat for multiple chapters",
    )
    parser.add_argument("--page", type=int, help="Print the full text of one printed page (use with --chapter)")
    parser.add_argument("--limit", type=int, default=12, help="Maximum results")
    parser.add_argument("--context", type=int, default=260, help="Snippet characters")
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT, help="Manual source root")
    parser.add_argument("--json", action="store_true", help="Emit JSON")
    return parser.parse_args()


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return path.read_text(encoding="utf-8", errors="replace")


def split_pages(text: str):
    """Yield (anchor, printed_page, section_text) for each page in a PAGES.md file."""
    markers = list(PAGE_MARKER.finditer(text))
    for i, m in enumerate(markers):
        start = m.end()
        end = markers[i + 1].start() if i + 1 < len(markers) else len(text)
        section = text[start:end]
        end_m = PAGE_END.search(section)
        if end_m:
            section = section[: end_m.start()]
        yield m.group(1), int(m.group(2)), section


def documents(root: Path, chapter_filters: list[str]):
    """Yield (display_path, text) units to score."""
    for path in sorted(root.rglob("*.md")):
        rel = path.relative_to(root).as_posix()
        if chapter_filters and not any(item in rel.casefold() for item in chapter_filters):
            continue
        text = read(path)
        if path.name == "PAGES.md":
            for anchor, printed, section in split_pages(text):
                yield f"{rel}#{anchor}", printed, section
        else:
            yield rel, None, text


def score_doc(display: str, printed, text: str, phrase: str, terms: list[str], context: int):
    folded = text.casefold()
    name_folded = display.casefold()
    headings = " ".join(
        line.lstrip("# ") for line in text.splitlines() if line.lstrip().startswith("#")
    ).casefold()

    matched = [term for term in terms if term in folded or term in name_folded]
    if not matched:
        return None

    score = 0
    for term in matched:
        score += min(folded.count(term), 12)
        if term in name_folded:
            score += 12
        if term in headings:
            score += 7

    phrase_pos = folded.find(phrase)
    if phrase_pos >= 0:
        score += 30
        pos = phrase_pos
    else:
        positions = [folded.find(term) for term in matched if folded.find(term) >= 0]
        pos = min(positions) if positions else 0

    start = max(0, pos - context // 3)
    end = min(len(text), start + context)
    snippet = normalize(text[start:end])
    if start:
        snippet = "..." + snippet
    if end < len(text):
        snippet += "..."

    return {
        "score": score,
        "path": display,
        "printed_page": printed,
        "matched_terms": matched,
        "snippet": snippet,
    }


def print_page(root: Path, chapter_filters: list[str], page: int) -> int:
    for path in sorted(root.rglob("PAGES.md")):
        rel = path.relative_to(root).as_posix()
        if chapter_filters and not any(item in rel.casefold() for item in chapter_filters):
            continue
        for anchor, printed, section in split_pages(read(path)):
            if printed == page:
                print(f"=== {rel}#{anchor} (printed p.{printed}) ===")
                print(section.strip())
                return 0
    print(f"Printed page {page} not found" + (f" in {', '.join(chapter_filters)}" if chapter_filters else "") + ".")
    return 1


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    args = parse_args()
    root = args.root.resolve()
    if not root.is_dir():
        raise SystemExit(f"Manual source root not found: {root}")
    chapter_filters = [item.casefold() for item in args.chapter]

    if args.page is not None:
        return print_page(root, chapter_filters, args.page)

    if args.limit < 1:
        raise SystemExit("--limit must be at least 1")
    phrase = normalize(args.query).casefold()
    terms = list(dict.fromkeys(re.findall(r"[a-z0-9][a-z0-9._/-]*", phrase)))
    if not terms:
        raise SystemExit("Query must contain at least one searchable term (or use --page N)")

    results = []
    for display, printed, text in documents(root, chapter_filters):
        result = score_doc(display, printed, text, phrase, terms, args.context)
        if result:
            results.append(result)

    results.sort(key=lambda item: (-item["score"], item["path"]))
    results = results[: args.limit]

    if args.json:
        print(json.dumps({"query": args.query, "results": results}, indent=2))
        return 0

    if not results:
        print("No matching manual pages found.")
        return 1

    for index, result in enumerate(results, 1):
        terms_text = ", ".join(result["matched_terms"])
        page_text = f" printed p.{result['printed_page']}" if result["printed_page"] else ""
        print(f"{index}. [{result['score']}] {result['path']}{page_text} (matched: {terms_text})")
        print(f"   {result['snippet']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
