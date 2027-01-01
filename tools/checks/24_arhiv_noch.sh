#!/usr/bin/env bash
# вес: 15
# arhiv_noch: ночью шаги архива (50–209) стоят, только пока код архива и его проверки те же, что в tools/arhiv_otpechatok.txt; шаги «Неона» идут всегда.
# Самопроверка на копии: правка игры архива, его шага, его теста и пропавший отпечаток обязаны вернуть архив в ночь, правка «Неона» — нет.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast kniga || exit 0
fail=0; no() { echo "  ПРОВАЛ arhiv_noch: $*"; fail=1; }
WT=$(mktemp -d)/wt; git worktree add -q --detach "$WT" HEAD || { echo "  arhiv_noch: не создать копию"; exit 1; }
trap 'git worktree remove --force "$WT"' EXIT
cp tools/check_mode.sh tools/check_shard.sh "$WT/tools/"; cd "$WT" || exit 1; export CHECK_MODE=full; unset ARHIV CHECK_FULL
arhiv_otpechatok > tools/arhiv_otpechatok.txt
[ "$(arhiv_fajly | wc -l)" -gt 500 ] || no "в отпечатке $(arhiv_fajly | wc -l) файлов — архив не найден"
shag() { printf '. tools/check_mode.sh; run_in fast >/dev/null && echo идёт || echo стоит\n' > "$1"; bash "$1"; rm -f "$1"; } # что решит шаг с таким номером
[ "$(shag tools/checks/99_proba.sh)" = стоит ] || no "архив не менялся, а его шаг ночью идёт"
for n in 24 40 210 399; do [ "$(shag tools/checks/${n}_proba.sh)" = идёт ] || no "шаг $n не из архива, а ночью стоит"; done
[ "$(ARHIV=1 shag tools/checks/99_proba.sh)" = идёт ] || no "ARHIV=1 не пускает архив"
proba() { # $1 — что ждём, $2 — файл, который правим
  echo "// проба" >> "$2"; local do_ posle; do_=$(shag tools/checks/99_proba.sh); git add "$2"; posle=$(shag tools/checks/99_proba.sh); git reset -q -- "$2"; git checkout -q -- "$2"
  [ "$do_$posle" = "$1$1" ] || no "правка $2: ждали «$1», вышло до записи «$do_», после «$posle»"; }
proba идёт proby/zaplyv/sim.js; proba идёт proby/zaplyv/kaplya/main.js; proba идёт tools/checks/52_zaplyv_tap.sh; proba идёт tools/web/zaplyv_tap.mjs; proba стоит proby/neon/svobodno/main.js
mv tools/arhiv_otpechatok.txt /tmp/arhiv_$$; [ "$(shag tools/checks/99_proba.sh)" = идёт ] || no "отпечаток пропал, а архив стоит"; rm -f /tmp/arhiv_$$
cd "$OLDPWD" || exit 1
if arhiv_stoit; then s="архив тот же, ночью стоит"; else s="архив изменился, ночью пойдёт; после зелёной ночи записать новый отпечаток"; fi
[ $fail = 0 ] && echo "  ok arhiv_noch: $s; самопроверка: 5 правок и пропавший отпечаток разобраны верно"
exit $fail
