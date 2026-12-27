#!/bin/bash
# Starts the development server, also for phones on the local network.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules ] || npm install
npm run dev -- "$@"
