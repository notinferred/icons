#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "$#" != 1 || "$1" != prepush ]]; then
  echo "Usage: bash scripts/verify.sh prepush" >&2
  exit 2
fi
for file in preview/*.js scripts/*.mjs collections/*.mjs lib/*.mjs worker/*.mjs counts/*.mjs \
  packages/*.mjs packages/src/*.js packages/tooling/*.js packages/adapters/*.js \
  packages/checks/*.mjs packages/checks/*/*.mjs; do
  node --check "$file"
done
node --test
node scripts/build.mjs
node scripts/verify-output.mjs
git diff --check
git diff --cached --check
