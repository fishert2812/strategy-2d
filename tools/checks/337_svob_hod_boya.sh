#!/usr/bin/env bash
# вес: 1
# svob_hod_boya: кто вёл бой вдвоём и где его переломили — нить моста показывает это проигравшему (hod_boya.js; АРИЗ design/neon_svobodno/duel_sport_2312/ariz_mig_dvoih.md). Без браузера.
set -u
cd "$(dirname "$0")/../.." || exit 1
node proby/neon/svobodno/test_svob_hod_boya.mjs
