#!/bin/sh
# Repo root. Supply absolute paths to reviewed, read-only archives and a
# Python interpreter prepared as in REUSE. No downloads or writes to siblings.
set -eu
D=$1
C=$2
R=$3
PY=$4
H=research/TUTOR/horizon
mkdir -p "$D/adapter/research/TUTOR"
ln -s "$PWD/$H/bridge.mjs" "$D/adapter/research/TUTOR/bridge.mjs"
for n in 57 63; do
  "$PY" -B research/scale/transfer.py CONNECT --stage "$n" --compose "$C" --reuse "$R" \
    --tutor "$D/adapter" --out "$D/chain$n.json" > "$D/report$n.json"
  node "$H/check-pack.mjs" "$n" "$D/chain$n.json" "$C" > "$D/pack$n.jsonl"
done
node research/TUTOR/downstream.mjs "$D/chain63.json" "$C" > "$D/downstream.jsonl"
