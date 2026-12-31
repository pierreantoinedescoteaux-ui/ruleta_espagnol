#!/usr/bin/env bash
# Linux x86-64, ICU 76, Python 3.12, Node 24. Keep downloads outside the checkout.
set -euo pipefail
cd "$(dirname "$0")"
here=$PWD
if [[ -n "${REUSE_CACHE:-}" ]]; then
    work=$(realpath "$REUSE_CACHE")
    test -f "$work/ready" || { echo 'Expected a prepared temporary directory' >&2; exit 1; }
else
    work=$(mktemp -d)
    echo "Temporary directory for offline replay: $work" >&2
    (
        cd "$work"
        fetch() {
            curl -fsSL --retry 3 "$2" -o "$1"
            echo "$3  $1" | sha256sum -c -
        }
        cp "$here"/package*.json .
        npm ci --cache="$work/npm-cache" --ignore-scripts --no-audit --no-fund
        fetch index.ts https://raw.githubusercontent.com/LibreLingoCommunity/LibreLingo/cf55736fd38c72346de52917d66d8ff783db09ea/apps/answer-corrector/src/index.ts 9c953d009d59d48dc4c6c05ecd7345741af89d32af8f66ff3f5f753c87a8569d
        fetch num2words-0.5.14-py3-none-any.whl https://files.pythonhosted.org/packages/d6/5b/545e9267a1cc080c8a1be2746113a063e34bcdd0f5173fd665a5c13cb234/num2words-0.5.14-py3-none-any.whl 1c8e5b00142fc2966fd8d685001e36c4a9911e070d1b120e1beb721fa1edb33d
        mkdir older
        cp "$here"/../../scripts/research/morphology/{package*.json,morphology.mjs,run.sh} older/
        (cd older && npm ci --cache="$work/npm-cache" --ignore-scripts --no-audit --no-fund)
        deb=https://deb.debian.org/debian/pool/main/l/lttoolbox
        fetch lib.deb "$deb/liblttoolbox3_3.8.0-2_amd64.deb" 4fa98d9f48f21afe8c7b59297875d35846c96f52f55f73f6bbd9566ac5548d00
        fetch dev.deb "$deb/lttoolbox-dev_3.8.0-2_amd64.deb" 371841b13855499596d4452efbced70a34fdcfb6a589e2df2d822da0c2f50868
        fetch tools.deb "$deb/lttoolbox_3.8.0-2_amd64.deb" d31611358cbcb5b6b6337676f4e16efb89dc9e9307971362a0eaf9157b15d1a0
        for f in *.deb; do dpkg-deb -x "$f" lt; done
        root=https://raw.githubusercontent.com/apertium/apertium-spa/510bbadf2054b9afea324a59850f9d7d813d9de9
        fetch convert.py "$root/convert-metadix-dix.py" 153fa5ca73b83bd376a09badb162d184a5d6b15ef2cd62d6f7b76bca4bb5ecce
        fetch spa.xml "$root/apertium-spa.spa.metadix" 2326075af54f2fc5ea061027f9349fd52a628902ea470a16e9d6076a74768afb
        fetch spa.acx "$root/apertium-spa.spa.acx" e0e719ded6ad0902fd97734d6fb55e0218acf6ad9b2cfe0dfc2d422ed9a2c461
        python3 -IB convert.py spa.xml spa.dix
        LD_LIBRARY_PATH="$work/lt/usr/lib/x86_64-linux-gnu" lt/usr/bin/lt-comp lr spa.dix spa.bin spa.acx
        LD_LIBRARY_PATH="$work/lt/usr/lib/x86_64-linux-gnu" lt/usr/bin/lt-comp lr spa.dix strict.bin
        python3 -m venv env
        env/bin/python -m pip install -q --disable-pip-version-check --no-cache-dir --only-binary=:all: --require-hashes -r "$here/requirements.txt"
        touch ready
    ) >&2
fi
cp dialogue.mjs "$work"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
# Run inside the disposable directory for upstream packages that open logs on import.
cd "$work"
if [[ $# -eq 0 ]]; then
    sh older/run.sh "$here/../.." > morphology.txt
    (cd "$here/../.." && node scripts/study-composition.mjs) > composition.txt
    python3 -B "$here/blind.py" > review.txt
fi
env/bin/python -B "$here/probe.py" "$work" "$@"
if [[ $# -eq 0 ]]; then
    diff -u "$here/results.tsv" results.tsv
    diff -u "$here/examples.json" examples.json
    (cd "$here/../.." && node --test tests/{catalog,word-hints,dialogue-tasks,correction,example-rotation,gloss,quantities,word-parts,measures,dictionary-forms,conjugate}.test.mjs) > tests.txt
    tail -8 tests.txt
fi
