#!/usr/bin/env bash
# Only run with trusted, reviewed sibling archives supplied by the caller.
# Their outputs go to a fresh external folder. No changes to other checkouts.
set -euo pipefail
: "${REUSE_DATA:?Set REUSE_DATA}"
py="$REUSE_DATA/env/bin/python"
compose=$1
tutor=$2
out=$3
mkdir "$out"
export OPENBLAS_NUM_THREADS=1 TOKENIZERS_PARALLELISM=false
"$py" -B research/scale/transfer.py CONNECT --stage 63 --reuse . --compose "$compose" --tutor "$tutor" --out "$out/trace" > "$out/connect.json"
"$py" -B research/REUSE/sibling.py "$out/trace" "$compose" > "$out/person.json"
edges="$compose/research/COMPOSE/transfer"
if test -f "$edges/edges.py" && test -f "$edges/edges.mjs"; then
    node research/scale/catalog.mjs 63 "$out/raw"
    "$py" -B "$edges/edges.py" . "$out/trace" "$out/raw" > "$out/requests"
    node "$edges/edges.mjs" "$out/requests" "$out" > "$out/edges.json"
    "$py" -B research/REUSE/linked.py "$out" > "$out/sample.tsv"
fi
