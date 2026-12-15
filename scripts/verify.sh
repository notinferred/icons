#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "$#" != 1 || "$1" != prepush ]]; then
  echo "Usage: bash scripts/verify.sh prepush" >&2
  exit 2
fi
for file in preview/viewer.js scripts/*.mjs; do
  node --check "$file"
done
node --test
node scripts/build.mjs
node scripts/verify-output.mjs
git diff --check
git diff --cached --check
