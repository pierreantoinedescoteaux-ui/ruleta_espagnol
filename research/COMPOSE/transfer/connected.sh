#!/usr/bin/env bash
# Read-only check with reviewed extracts of 5d734eb + f409427 or bca9804 + 810b7c6.
set -euo pipefail
: "${REUSE_DATA:?Prepared external REUSE cache required}"
reuse=${1:?Path to REUSE archive}
tutor=${2:?Path to TUTOR archive}
out=${3:?New directory}
mkdir "$out"
b=research/COMPOSE/transfer
export TOKENIZERS_PARALLELISM=false OPENBLAS_NUM_THREADS=1
"$REUSE_DATA/env/bin/python" -B research/scale/transfer.py CONNECT --stage 63 --reuse "$reuse" --compose "$PWD" --tutor "$tutor" --out "$out/trace.json" > "$out/connect.json"
node "$tutor/research/TUTOR/downstream.mjs" "$out/trace.json" "$PWD" > "$out/downstream.jsonl"
node research/scale/catalog.mjs 63 "$out/cards.jsonl"
python3 -B "$b/edges.py" "$reuse" "$out/trace.json" "$out/cards.jsonl" > "$out/inputs.jsonl"
node "$b/edges.mjs" "$out/inputs.jsonl" "$out" > "$out/edges.json"
python3 -B research/scale/transfer.py VARIETY --stage 63 --rows "$out/edge-stress.jsonl" > "$out/edge-variety.json"
node "$b/role-audit.mjs" "$out/audit" "${4:--}" "$out/trace.json"

if test -f "$reuse/research/REUSE/audit/linked.tsv"; then
    python3 -B "$b/edge-check.py" "$out" "$reuse" > "$out/edge-check.json"
    node "$b/feedback.mjs" "$out/trace.json" > "$out/feedback.json"
fi
