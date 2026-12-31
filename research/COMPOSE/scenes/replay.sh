#!/usr/bin/env bash
set -euo pipefail
: "${REUSE_DATA:?absolute path to existing or new REUSE cache outside Git}"
: "${1:?scratch folder outside Git}"
export OPENBLAS_NUM_THREADS=1 TOKENIZERS_PARALLELISM=false
unset REUSE_LIGHT
mkdir -p "$1"
out=$(realpath "$1")
cd "$(dirname "$0")"
node test.mjs
node demo.mjs "$out/Ruleta-Atelier.html"
bash ../../REUSE/prepare.sh
(cd ../../.. && node research/scale/catalog.mjs 63 "$out/cards")
python3 -B discover.py new.tsv > "$out/new"
python3 -B discover.py "$out/cards" > "$out/catalog"
"$REUSE_DATA/env/bin/python" -B rank.py "$out/catalog" > "$out/scores"
SAMPLES="$out/samples" node scale.mjs "$out/catalog" "$out/new"
mkdir -p "$out/narrow"
LIMIT=10 OFFSET=0 node experiment.mjs "$out/catalog" "$out/scores" "$out"
node audit.mjs "$out/audit.json"
LIMIT=5 OFFSET=50 node experiment.mjs "$out/catalog" "$out/scores" "$out/narrow"
node audit.mjs "$out/narrow/audit.json" narrow
node measure.mjs "$out/catalog" "$out/scores"
