#!/usr/bin/env bash
# rezhim_svob: правка только «Свободного выстрела» идёт в режиме svob — без шагов замороженной основной игры
# (доска design/doska.md, строка 3). Шаги самой копии и общие сторожа в этом режиме обязаны идти.
# Самопроверка: правка основной игры рядом с копией обязана вернуть режим neon, правка tools/ — fast.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast kniga || exit 0
mo() { printf '%s\n' "$@" | mode_of_files; }
pm() { printf '%s\n' "$@" | push_mode; }
fail=0; bad() { echo "  $1"; fail=1; }
[ "$(mo proby/neon/svobodno/main.js design/doska.md)" = svob ] || bad "правка копии не в режиме svob"
[ "$(mo proby/neon/svobodno/sim.js proby/neon/main.js)" = neon ] || bad "самопроверка: правка основной игры рядом с копией не вернула neon"
[ "$(mo proby/neon/svobodno/sim.js tools/check.sh)" = fast ] || bad "самопроверка: правка tools/ рядом с копией не вернула fast"
[ "$(mo proby/neon/svobodno/sim.js tools/checks/285_svob_nagrev.sh tools/check_ves.txt)" = svob ] || bad "правка копии со своим шагом svob_* не в режиме svob"
[ "$(mo proby/neon/svobodno/sim.js tools/checks/213_onlajn.sh)" = fast ] || bad "самопроверка: правка чужого шага рядом с копией не вернула fast"
[ "$(pm proby/neon/svobodno/neon.json)" = svob ] || bad "коммит в main с одной копией не в режиме svob"
[ "$(pm proby/neon/svobodno/main.js app/proba/proba.js)" = svob ] || bad "правка копии с обёрткой app/ не в режиме svob"
[ "$(mo app/proba/proba.js proby/neon/main.js)" = neon ] || bad "самопроверка: обёртка вместе с основной игрой не вернула neon"
[ "$(mo app/proba/proba.js proby/zaplyv/main.js)" = fast ] || bad "самопроверка: обёртка вместе с «Заплывом» не вернула fast"
idut=0; stoyat=0
for f in tools/checks/2[1-9][0-9]_*.sh; do if staraya_shag "$f"; then stoyat=$((stoyat + 1)); else idut=$((idut + 1)); fi; done
for f in 275_svobodno_kopiya 283_svob_slova 284_svob_zhivoj 285_svob_nagrev 286_svob_ten 276_sobrat 287_web_pr; do
  staraya_shag "tools/checks/$f.sh" && bad "шаг $f пропал бы в режиме svob"
done
for f in 20_guards 22_ariz 23_novinki 30_tests; do staraya_shag "tools/checks/$f.sh" && bad "общий шаг $f пропал бы в режиме svob"; done
staraya_shag tools/checks/211_neon.sh || bad "самопроверка: шаг основной игры 211_neon шёл бы в режиме svob"
[ "$idut" -ge 6 ] || bad "в режиме svob идёт только $idut шагов 210+, а шагов копии не меньше 6"
# 23.12: 58_rost, 58_zaplyv_evo и 59_kniga_panel режим не спрашивали и гоняли «Заплыв» на каждом PR, 3,5 минуты машины.
bez_rezhima() { local f; for f in "$@"; do if pauza_shag "$f" || staraya_shag "$f"; then grep -q '; run_in ' "$f" || basename "$f"; fi; done; }
b=$(bez_rezhima $(ls tools/checks/*.sh | grep -vE '/6[01]_(povtory|metrics)\.sh$') | tr '\n' ' ')
[ -z "$b" ] || bad "шаги старой игры идут на каждом PR, нет run_in: $b"
t=$(mktemp -d); echo 'node proby/zaplyv/test_rost.mjs' > "$t/58_rost.sh"
[ "$(bez_rezhima "$t/58_rost.sh")" = 58_rost.sh ] || bad "самопроверка: шаг «Заплыва» без run_in не замечен"; rm -rf "$t"
echo "  заказали: режим svob без шагов основной игры; получили: из шагов 210+ идут $idut, стоят $stoyat"
[ $fail = 0 ] || { echo "ПРОВАЛ: rezhim_svob"; exit 1; }
echo "rezhim_svob: ок"
