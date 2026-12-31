#!/usr/bin/env bash
# Full offline replay after preparation. Keep large derived files outside the tree.
set -euo pipefail
: "${REUSE_DATA:?Set REUSE_DATA to an external prepared directory}"
run=${1:-$(mktemp -d)}
mkdir -p "$run"
echo "Replaying into $run"
py="$REUSE_DATA/env/bin/python"
export OPENBLAS_NUM_THREADS=1 TOKENIZERS_PARALLELISM=false
node research/scale/verify.mjs
"$py" -B research/scale/test_transfer.py
"$py" -B research/scale/check_baseline.py > "$run/baseline"
prev=()
for stage in 5 20 51 57 63; do
    p="$run/$stage"
    if [ "$stage" -lt 51 ]; then
        mkdir "$p"
        node research/scale/catalog.mjs "$stage" "$p/raw"
        opt=()
        if [ "$stage" == 20 ]; then opt=(--previous "$run/5/index"); fi
        "$py" -B research/REUSE/index.py build "$p/raw" "$p/index" "${opt[@]}" | tee "$p/time"
    else
        bash research/REUSE/expand.sh "$stage" "$p" "${prev[@]}"
        "$py" -B research/REUSE/inspect_batch.py "$p" > "$p/audit"
    fi
    prev=("$p")
done
"$py" -B research/REUSE/verify.py "$p"
"$py" -B research/REUSE/evidence.py "$p"
"$py" -B research/scale/depth.py REUSE | tee "$run/depth"
"$py" -B research/REUSE/index.py build "$p/raw" "$run/rebuild"
cmp "$p/index" "$run/rebuild"
"$py" -B research/REUSE/index.py export "$p/index" > "$run/relations.jsonl"
"$py" -B research/REUSE/index.py compact "$p/index" "$run/runtime"
"$py" -B research/REUSE/index.py review "$p/index" triage --previous "$run/57/index" > "$run/review.jsonl"
"$py" -B research/REUSE/attacks.py "$run/attacks.json" > "$run/attacks"
"$py" -B research/REUSE/outcomes.py "$p"
"$py" -B research/REUSE/summary.py "$run"
# Check that the learner-facing projection works with all model paths absent.
env -u REUSE_DATA python3 -B research/REUSE/index.py exchange "$run/runtime" entrenar drink thirst
"$py" -B research/REUSE/history.py
"$py" -B research/REUSE/first_arms.py
