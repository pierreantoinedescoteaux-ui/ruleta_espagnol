#!/bin/sh
# Optional full source replication. Use a temporary directory with GF 3.12 on PATH.
set -eu
cd "$(dirname "$0")"
d=$(mktemp -d)
echo "Temporary sources and logs in $d"
omw=https://raw.githubusercontent.com/omwn/omw-data/406bf83b3c507a3d1f26e88252d5d66893fd36bf/wns
curl -fLsS "$omw/mcr/wn-data-spa.tab" -o "$d/wn-data-spa.tab"
curl -fLsS "$omw/fra/wn-data-fra.tab" -o "$d/wn-data-fra.tab"
curl -fLsS https://wordnetcode.princeton.edu/3.0/WNdb-3.0.tar.gz -o "$d/wn.tar.gz"
tar -xOf "$d/wn.tar.gz" dict/data.noun > "$d/data.noun"
curl -fLsS https://object.pouta.csc.fi/OPUS-Tatoeba/v2023-04-12/moses/es-fr.txt.zip -o "$d/opus.zip"
python3 -IB mine.py "$d" > "$d/signals.json"
cmp "$d/signals.json" signals.json
node ../../scripts/study-transfer.mjs "$d/opus.zip" > "$d/transfer.json"
node -e "let s=require(process.argv[1]);console.log(s.acquisition,s.grading)" "$d/transfer.json"
curl -fLsS https://github.com/GrammaticalFramework/gf-rgl/releases/download/20260403/gf-rgl-20260403.zip -o "$d/rgl.zip"
echo "a1a9424e59e3adf73b34647f51c036a03040c9cd002ce77d7d55452006250eeb  $d/rgl.zip" | sha256sum -c -
unzip -q "$d/rgl.zip" -d "$d"
gf --version | grep 'version 3.12'
python3 -IB ../../scripts/research/grammar/check_gf.py "$d/gf-rgl-20260403"
python3 -IB gf/check.py "$d/gf-rgl-20260403"
