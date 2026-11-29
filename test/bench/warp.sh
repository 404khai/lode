#!/usr/bin/env bash
# Runs MinIO's warp S3 benchmark against an Adit (default: `make up` on :9000)
# and writes the summary to test/bench/warp-<op>.txt.
set -euo pipefail
: "${LODE_ENDPOINT:=localhost:9000}" "${WARP_ACCESS_KEY:=lode}" "${WARP_SECRET_KEY:?set WARP_SECRET_KEY (the dev cluster uses the secret in deploy/adit.example.yaml)}" "${WARP_DURATION:=1m}" "${WARP_CONCURRENT:=16}" "${WARP_OBJ_SIZE:=4MiB}"
export WARP_ACCESS_KEY WARP_SECRET_KEY
here=$(cd "$(dirname "$0")" && pwd)
for op in put get mixed; do
  echo "== warp $op ($WARP_OBJ_SIZE objects, $WARP_CONCURRENT clients, $WARP_DURATION)"
  docker run --rm --network host -e WARP_ACCESS_KEY -e WARP_SECRET_KEY minio/warp:latest "$op" \
    --host "$LODE_ENDPOINT" \
    --duration "$WARP_DURATION" --concurrent "$WARP_CONCURRENT" --obj.size "$WARP_OBJ_SIZE" \
    --bucket "warp-$op" --noclear 2>&1 | tee "$here/warp-$op.txt"
done
