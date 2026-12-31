#!/bin/bash
# Takes pictures of the game at an exact tick, and saves them in screenshots/. Git ignores that folder.
#
# Usage:
#   ./dev-scripts/shot.sh [options] <name> "<address>" [<name> "<address>" ...]
#     <address>        the page address without the "?" (docs/README.md, "Settings in the address").
#                      Without "tick" the game runs, so the picture is not exact. Empty for the select screen.
#     --webkit         use WebKit, which is close to Safari, in place of Chromium
#     --full           the whole page, with the bars and buttons
#     --crop=x,y,w,h   a part of the stage, in units. The stage is 180 by 180
#     --scale=<n>      pixels for each point of the screen (2)
#
# It fails if an address is wrong or if the page reports an error.
#
# Example:
#   ./dev-scripts/shot.sh knockout "left=postal&repeat=punch&result=knockout&tick=60"
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d node_modules/playwright-core ] || npm install
node dev-scripts/shot.ts "$@"
