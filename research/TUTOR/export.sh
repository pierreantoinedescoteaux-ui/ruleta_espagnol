#!/bin/sh
# Rebuild the depth evidence from a single stage-63 run.
set -eu
out=$(mktemp -d)
node research/TUTOR/census.mjs 63 "$out"
cp "$out/coverage.jsonl" "$out/observations.json" research/TUTOR/
cp "$out/reach.json" research/TUTOR/evidence/
python3 -B research/scale/depth.py TUTOR
printf 'Full per-family traces and samples in %s\n' "$out"
