#!/bin/sh
# Reviewed cross-topic material is already local. No sibling checkout needed.
set -eu
T=research/TUTOR
out=${1:-$(mktemp -d)}
mkdir -p "$out"
node "$T/contexts/attacks.mjs"
node "$T/contexts/prove.mjs" > "$out/contexts.json"
cmp "$T/contexts/evidence.json" "$out/contexts.json"
node "$T/positions.mjs" --bare > "$out/bare.json"
node "$T/positions.mjs" > "$out/positions.json"
cmp "$T/evidence/continuation/positions.json" "$out/positions.json"
printf '%s\n' '/nouvelle diez minutos' '' 'diez minutos' '' 'Acabo de' /jour \
  'diez minutos' 'Acabo de' 'Acabo de descubrir que el tren llega en diez minutos.' /quitter |
  node "$T/play.mjs" "$out/synthetic.json" 63 --topics > "$out/topics.log"
printf '%s\n' /semaine '/suite diez minutos' '' /jour a \
  'Voy a contarles que la obra de teatro empieza en diez minutos.' /quitter |
  node "$T/play.mjs" "$out/synthetic.json" 63 --topics >> "$out/topics.log"
grep -q 'La pièce de théâtre commence dans dix minutes' "$out/topics.log"
node --input-type=module - "$out/synthetic.json" <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {restore} from './research/TUTOR/tutor.mjs'
const s=restore(JSON.parse(readFileSync(process.argv[2])).state)
const e=s.log.at(-1)
assert.equal(e.day,10)
assert.equal(e.context,'reportage')
assert.deepEqual(e.credit,[e.target,'plan'])
assert.equal(s.memory[e.target].transfers,1)
JS
echo "Verified topic changes in $out"
