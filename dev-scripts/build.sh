#!/bin/bash
# Builds the game into dist/.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm install
npm run build -- "$@"
