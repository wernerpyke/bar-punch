#!/bin/bash
# Runs the unit tests once.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm install
npm test -- "$@"
