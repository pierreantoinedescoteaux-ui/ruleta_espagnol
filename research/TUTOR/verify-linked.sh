#!/bin/sh
# Run from repo root using the reviewed read-only sibling trees described in
# CONTINUATION.md and the prepared offline REUSE_DATA directory.
set -eu
C=$(cd "$1" && pwd)
R=$(cd "$2" && pwd)
X=${3:-$(mktemp -d)}
mkdir -p "$X"
T=research/TUTOR
export OPENBLAS_NUM_THREADS=1 TOKENIZERS_PARALLELISM=false PYTHONDONTWRITEBYTECODE=1
"${REUSE_DATA:?missing prepared REUSE cache}/env/bin/python" -B research/scale/transfer.py CONNECT \
  --stage 63 --reuse "$R" --compose "$C" --tutor . --out "$X/chain.json" > "$X/report.json"
node "$T/census.mjs" 63 "$X" >"$X/census.log"
node "$T/gate.mjs" "$X/samples.jsonl" "$X/chain.json" "$C" "$X/audited.jsonl" >"$X/gate.json"
node "$T/downstream.mjs" "$X/chain.json" "$C" > "$X/downstream.jsonl"
node "$T/feed-safety.mjs" "$X/chain.json" "$C" > "$X/safety.json"
node "$T/feed-replay.mjs" "$X/chain.json" "$C" > "$X/feed.json"
node "$T/study.mjs" "$X/chain.json" "$C" > "$X/study.json"
printf '%s\n' '/situation les bas en nylon (Espagne)' \
  'Si mañana llueve, voy a ponerme las medias de nailon porque me gusta.' /quitter |
  node "$T/play.mjs" "$X/synthetic.json" 63 --feed "$X/chain.json" "$C" > "$X/dialogue.log"
printf '%s\n' 'la acción' /aide /quitter |
  node "$T/play.mjs" "$X/synthetic.json" 63 --feed "$X/chain.json" "$C" >> "$X/dialogue.log"
grep -q 'Les deux sens sont possibles' "$X/dialogue.log"
grep -q 'Dis que tu aimes faire cela' "$X/dialogue.log"
grep -q 'Modèle consulté.*porque me gusta\.' "$X/dialogue.log"
for f in report.json gate.json downstream.jsonl safety.json feed.json study.json; do
  cmp "$T/evidence/continuation/$f" "$X/$f"
done
printf 'Verified linked run in %s\n' "$X"
