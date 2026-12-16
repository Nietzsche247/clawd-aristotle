#!/usr/bin/env bash
set -uo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <authorized-domain-or-IP>" >&2
  exit 64
fi

TARGET="${1#http://}"
TARGET="${TARGET#https://}"
TARGET="${TARGET%%/*}"
TARGET="${TARGET%%:*}"
if [[ ! "$TARGET" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo "Invalid target. Supply one domain or IP only." >&2
  exit 64
fi

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
SAFE_TARGET="${TARGET//[^A-Za-z0-9._-]/_}"
OUT="/data/scans/${SAFE_TARGET}/${STAMP}"
mkdir -p "$OUT"

run_capture() {
  local name="$1"; shift
  echo "[$(date -u +%FT%TZ)] Running $name" | tee -a "$OUT/run.log"
  "$@" >"$OUT/${name}.txt" 2>&1
  local rc=$?
  printf '%s\t%s\n' "$name" "$rc" >> "$OUT/status.tsv"
  return 0
}

: > "$OUT/status.tsv"
run_capture whatweb whatweb --no-errors "$TARGET"
run_capture subfinder subfinder -silent -d "$TARGET"
{
  echo "$TARGET"
  cat "$OUT/subfinder.txt" 2>/dev/null || true
} | sort -u > "$OUT/hosts.txt"
run_capture httpx httpx -silent -l "$OUT/hosts.txt"
run_capture nmap nmap --top-ports 1000 -T4 -Pn "$TARGET"
run_capture nuclei nuclei -silent -l "$OUT/httpx.txt"

{
  echo "Authorized basic recon summary"
  echo "Target: $TARGET"
  echo "UTC timestamp: $STAMP"
  echo "Output directory: $OUT"
  echo
  echo "Tool exit status (0 = success):"
  column -t -s $'\t' "$OUT/status.tsv" 2>/dev/null || cat "$OUT/status.tsv"
  echo
  echo "Discovered subdomains: $(grep -cve '^$' "$OUT/subfinder.txt" 2>/dev/null || echo 0)"
  echo "Responsive HTTP endpoints: $(grep -cve '^$' "$OUT/httpx.txt" 2>/dev/null || echo 0)"
  echo "Nuclei findings: $(grep -cve '^$' "$OUT/nuclei.txt" 2>/dev/null || echo 0)"
} > "$OUT/summary.txt"

cat "$OUT/summary.txt"
