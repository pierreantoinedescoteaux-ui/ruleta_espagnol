#!/bin/sh
# Offline, dependency-free checks. Run from the repository root.
set -eu
here=research/TUTOR
out=${1:-$(mktemp -d)}
mkdir -p "$out"
node research/scale/verify.mjs
python3 -B research/scale/check_baseline.py >"$out/baseline.json"
python3 -B research/scale/test_transfer.py
node --test tests/adaptive-review.test.mjs tests/verb-credit.test.mjs tests/repair-retention.test.mjs >"$out/services.log"
node "$here/checks.mjs" >"$out/weeks.json"
node "$here/attacks.mjs"
node "$here/integrity.mjs"
node "$here/expansion.mjs" >"$out/expansion.json"
cmp "$here/evidence/expansion.json" "$out/expansion.json"
node "$here/audit.mjs" >"$out/inputs.json"
for n in 5 20 51 57 63; do
  mkdir "$out/s$n"
  node "$here/census.mjs" "$n" "$out/s$n" >"$out/s$n/timing.txt"
  if [ "$n" -ge 51 ]; then
    python3 -B research/scale/transfer.py TUTOR --stage "$n" --out "$out/s$n/transfer.json"
    node "$here/cross.mjs" "$n" >"$out/s$n/cross.json"
  fi
done
cmp "$here/coverage.jsonl" "$out/s63/coverage.jsonl"
cmp "$here/observations.json" "$out/s63/observations.json"
cmp "$here/evidence/reach.json" "$out/s63/reach.json"
node "$here/cost.mjs" "$out/s63/samples.jsonl" >"$out/cost.json"
cmp "$here/evidence/cost.json" "$out/cost.json"
cmp "$here/evidence/inputs.json" "$out/inputs.json"
python3 -B research/scale/depth.py TUTOR
node "$here/journey.mjs" >"$out/journey.json"
cmp "$here/evidence/journey.json" "$out/journey.json"
printf '%s\n' /envie 'Quiero correr.' de 'Tengo ganas de correr.' /passé abrí /quitter |
  node "$here/play.mjs" "$out/synthetic.json" 5 >"$out/play.log"
printf '%s\n' abriste /quitter | node "$here/play.mjs" "$out/synthetic.json" 5 >>"$out/play.log"
grep -q 'Reprends la conversation' "$out/play.log"
grep -q 'Hier · tú · abrir' "$out/play.log"
printf '%s\n' '/présent abrir' abro '/thème Vêtements et boutiques' /quitter |
  node "$here/play.mjs" "$out/review.json" 63 >"$out/review.log"
grep -q 'Aujourd’hui · tú · abrir' "$out/review.log"
grep -q 'Révision choisie.*le magasin' "$out/review.log"
printf 'Verified. See %s\n' "$out"
