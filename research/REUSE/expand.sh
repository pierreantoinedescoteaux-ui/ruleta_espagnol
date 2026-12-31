#!/usr/bin/env bash
# Preserve an untouched pass under a NEW path. Do not inspect a later slice early.
set -euo pipefail
: "${REUSE_DATA:?Run prepare.sh first}"
stage=$1
out=$2
mkdir "$out"
export OPENBLAS_NUM_THREADS=1 TOKENIZERS_PARALLELISM=false
git rev-parse HEAD > "$out/revision"
node research/scale/catalog.mjs "$stage" "$out/raw" > "$out/input"
py=$REUSE_DATA/env/bin/python
previous=()
if [[ -n ${3:-} ]]; then previous=(--previous "$3/index"); fi
"$py" -B research/REUSE/index.py build "$out/raw" "$out/index" "${previous[@]}" > "$out/time" 2>"$out/cost"
"$py" -B research/scale/transfer.py REUSE --stage "$stage" --out "$out/trace" > "$out/transfer"
"$py" -B research/REUSE/measure.py "$out/raw" "$out/metrics" > "$out/misses"
cat "$out/revision" "$out/input" "$out/time" "$out/cost"
(cd "$out" && sha256sum raw index trace)
