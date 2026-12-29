#!/bin/bash
# Takes pictures of the game at an exact tick, and saves them in screenshots/. Git ignores that folder.
#
# Usage:
#   ./dev-scripts/shot.sh [options] <name> "<address>" [<name> "<address>" ...]
#     <address>        settings of the test panel, as in the page address (docs/README.md, "Screenshots").
#                      Empty for the game without the panel. It then runs, so the tick is not exact.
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
