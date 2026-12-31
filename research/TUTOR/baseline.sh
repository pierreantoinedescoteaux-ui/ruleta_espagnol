#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
root="$PWD"
trial=$(mktemp -d)
trap 'rm -rf "$trial"' EXIT
cp scripts/research/revisit/schedule.mjs scripts/research/revisit/package*.json "$trial/"
(cd "$trial" && npm ci --ignore-scripts --no-audit --no-fund --cache="$trial/cache" &&
 TZ=UTC node --permission --allow-fs-read="$trial" --allow-fs-read="$root/js" schedule.mjs "$root")
node --test tests/adaptive-review.test.mjs tests/verb-credit.test.mjs tests/repair-retention.test.mjs
