#!/bin/sh
set -eu
root=$(realpath "${1:?Pass the Ruleta root directory}")
cd "$(dirname "$0")"
node --permission --allow-fs-read="$PWD" --allow-fs-read="$root/js" morphology.mjs "$root"
