#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ "${1:-}" != --offline ]; then sh baseline.sh; fi
node check.mjs
node run.mjs
