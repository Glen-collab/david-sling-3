#!/bin/sh
# sh tools/tests/run.sh: the battle, played by each bot (the server must be up: python tools/serve.py 8768)
cd "$(dirname "$0")/../.."
for b in good human two gate idle; do echo "== $b"; SHOT_TIMEOUT=200000 node tools/shot.mjs "?bot=$b#9-21" tools/tests/battle.js "$TEMP/d3_$b.png" | grep -v '^ERRORS'; done
