#!/usr/bin/env python3
"""Shared source discovery, verification, and content-addressed cache helpers."""

from __future__ import annotations

import hashlib
import json
import re
import shutil
import struct
import zipfile
from pathlib import Path


SKILL_ROOT = Path(__file__).resolve().parent.parent
REGISTRY_PATH = SKILL_ROOT / "references" / "source-registry.json"


def load_registry(path: Path = REGISTRY_PATH) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def source_record(registry: dict, source_id: str) -> dict:
    try:
        return next(item for item in registry["sources"] if item["id"] == source_id)
    except StopIteration as exc:
        raise KeyError(f"Unknown source id: {source_id}") from exc


def candidate_paths(record: dict) -> list[Path]:
    return [Path(item).expanduser() for item in record.get("candidates", [])]


def discover_paths(record: dict, roots: list[Path]) -> list[Path]:
    found: list[Path] = []
    names = set(record.get("discovery_names", []))
    if not names:
        return found
    for root in roots:
        root = root.expanduser()
        if not root.is_dir():
            continue
        for name in names:
            for candidate in root.rglob(name):
                if candidate not in found:
                    found.append(candidate)
    return found


def resolve_source(
    registry: dict,
    source_id: str,
    discover: bool = False,
    extra_roots: list[Path] | None = None,
) -> list[Path]:
    record = source_record(registry, source_id)
    paths = candidate_paths(record)
    if discover:
        roots = [Path(item) for item in registry.get("discovery_roots", [])]
        roots.extend(extra_roots or [])
        paths.extend(discover_paths(record, roots))
    result: list[Path] = []
    seen: set[str] = set()
    for path in paths:
        resolved = path.resolve()
        key = str(resolved).casefold()
        if key not in seen:
            seen.add(key)
            result.append(resolved)
    return result


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest().upper()


def zip_index_signature(path: Path) -> tuple[int, str]:
    digest = hashlib.sha256()
    with zipfile.ZipFile(path) as archive:
        entries = archive.infolist()
        for item in entries:
            digest.update(item.filename.encode("utf-8"))
            digest.update(b"\0")
            digest.update(struct.pack("<QQQ", item.CRC, item.file_size, item.compress_size))
    return len(entries), digest.hexdigest().upper()


def safe_key(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "_", value).strip("_") or "item"


def cache_root(registry: dict) -> Path:
    return Path(registry["cache_root"]).expanduser().resolve()


def cached_item(registry: dict, collection: str, key: str) -> tuple[Path, dict] | None:
    folder = cache_root(registry) / safe_key(collection) / safe_key(key)
    metadata_path = folder / "metadata.json"
    if not metadata_path.is_file():
        return None
    try:
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        content = folder / metadata["content_file"]
    except (KeyError, json.JSONDecodeError):
        return None
    if not content.is_file() or sha256_file(content) != metadata.get("content_sha256"):
        return None
    return content, metadata


def store_cached(
    registry: dict,
    collection: str,
    key: str,
    content: Path,
    metadata: dict,
) -> tuple[Path, Path]:
    folder = cache_root(registry) / safe_key(collection) / safe_key(key)
    folder.mkdir(parents=True, exist_ok=True)
    content_hash = sha256_file(content)
    cached_name = f"{content_hash}{content.suffix.lower()}"
    cached_path = folder / cached_name
    if not cached_path.is_file():
        shutil.copy2(content, cached_path)
    record = dict(metadata)
    record.update({"content_file": cached_name, "content_sha256": content_hash})
    metadata_path = folder / "metadata.json"
    metadata_path.write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    return cached_path, metadata_path
