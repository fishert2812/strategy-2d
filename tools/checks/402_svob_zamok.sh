#!/usr/bin/env bash
# вес: 2
# svob_zamok (test_svob_zamok): замок встречи вдвоём (zamok_vstrechi.js) — чужой номер, изменённое письмо, письмо из другой трубки и повтор не принимаются;
# связь под замком сохраняет порядок, в ящик уходит только шум. Без браузера. Самопроверки внутри теста.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — замок проверить нечем"; exit 1; }
node proby/neon/svobodno/test_svob_zamok.mjs
