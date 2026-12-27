#!/bin/bash
# Checks formatting, lint rules and types. Add --fix to correct what can be corrected.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm install
if [ "${1:-}" = "--fix" ]; then npx biome check --write .; fi
npm run lint
