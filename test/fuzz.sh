#!/usr/bin/env bash
# Runs every fuzz target for FUZZTIME (default 30s) each.
set -euo pipefail
: "${FUZZTIME:=30s}"
targets=(
  "internal/adit FuzzParseRange"
  "internal/adit FuzzParseCredential"
  "internal/adit FuzzChunkedReader"
  "internal/ec FuzzParseBlob"
  "internal/ec FuzzDecode"
  "internal/nugget FuzzChunker"
  "internal/nugget FuzzParse"
  "internal/vein FuzzDecodeEntry"
)
for t in "${targets[@]}"; do
  read -r pkg fn <<<"$t"
  echo "== $pkg $fn"
  go test "./$pkg" -run '^$' -fuzz "^$fn\$" -fuzztime "$FUZZTIME"
done
