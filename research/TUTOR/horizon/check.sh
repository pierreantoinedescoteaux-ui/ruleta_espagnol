#!/bin/sh
# Repo root. Keep every artifact outside source control for inspection.
set -eu
D=${1:-$(mktemp -d)}
H=research/TUTOR/horizon
mkdir -p "$D/adapter/research/TUTOR"
ln -s "$PWD/$H/bridge.mjs" "$D/adapter/research/TUTOR/bridge.mjs"
node "$H/review.mjs" > "$D/review.txt"
node "$H/expansion.mjs" > "$D/expansion.json"
node "$H/same.mjs" > "$D/same.jsonl"
for n in 5 20 51 57 63; do
  mkdir "$D/$n"
  node "$H/census.mjs" "$n" "$D/$n" >> "$D/runs.jsonl"
  if [ "$n" -ge 51 ]; then
    python3 -B research/scale/transfer.py TUTOR --stage "$n" --tutor "$D/adapter" \
      --out "$D/$n/transfer.json" > "$D/$n/check.json"
    python3 -c 'import json,sys; assert not any(json.load(open(sys.argv[1]))["results"].values())' "$D/$n/check.json"
  fi
done
python3 -B research/scale/depth.py TUTOR --file "$D/63/coverage.jsonl" --observations "$D/63/observations.json" > "$D/depth.json"
python3 -B "$H/sample.py" "$D/63/samples.jsonl" > "$D/sample.txt"
node "$H/invite-check.mjs" 63 > "$D/invitations.jsonl"
printf '%s\n' /envie '' de 'Tengo ganas de correr.' /passé abrí /quitter |
  node "$H/play.mjs" "$D/local.json" 5 > "$D/demo.log"
printf '%s\n' abriste /passer /quitter | node "$H/play.mjs" "$D/local.json" 5 >> "$D/demo.log"
grep -q 'Hier · tú · abrir' "$D/demo.log"
grep -q '¿Qué hacemos después del trabajo?' "$D/demo.log"
if [ "${2:-}" = months ]; then
  POLICIES=protected,balanced,rehearse node "$H/replay.mjs" 63 891737 full > "$D/months.jsonl"
  python3 -B "$H/report.py" "$D/months.jsonl" > "$D/months.csv"
  python3 -B "$H/snapshots.py" "$D/months.jsonl" > "$D/profiles.json"
fi
printf '%s\n' '/présent abrir' abro '/passé salir' salí /quitter |
  node "$H/play.mjs" "$D/formes.json" 5 > "$D/formes.log"
grep -q 'Aujourd’hui · tú · abrir' "$D/formes.log"
grep -q 'Hier · tú · salir' "$D/formes.log"
printf '%s\n' '/thème Vêtements et boutiques' /quitter |
  node "$H/play.mjs" "$D/formes.json" 5 >> "$D/formes.log"
grep -q 'révision.*le magasin' "$D/formes.log"
printf "Horizon evidence in %s\n" "$D"
