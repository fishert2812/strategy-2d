#!/usr/bin/env bash
# guards: сторожа без запуска игры (справочник, раздел 3).
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast kniga || exit 0
fail=0
bad() { echo "  СТОРОЖ: $1"; fail=1; }

# 1. check.yml запускает только tools/check.sh: ровно одна команда run, и это она.
y=.github/workflows/check.yml
if [ ! -f $y ]; then bad "нет $y"; else
  runs=$(grep -cE '^\s*(- )?run:' $y)
  only=$(grep -cE '^\s*(- )?run: bash tools/check.sh\s*$' $y)
  [ "$runs" -ne 1 ] || [ "$only" -ne 1 ] && bad "в $y команд run: $runs, а должна быть одна — bash tools/check.sh"
fi

# 2. Правила не больше 8192 байт.
size=$(wc -c < docs/pravila_proekta.md)
[ "$size" -gt 8192 ] && bad "docs/pravila_proekta.md $size байт, больше 8192"

# 3. В scripts/ не рисуем кодом (исключения — tools/draw_allowed.txt).
while IFS= read -r hit; do
  file=${hit%%:*}
  grep -qxF "$file" tools/draw_allowed.txt 2>/dev/null || bad "рисование кодом: $hit"
done < <(grep -rnE 'draw_[a-z]+\(|Polygon2D' scripts/ 2>/dev/null || true)

# 4. Каждый файл в art/ и audio/ записан в art/LICENSES.md.
while IFS= read -r f; do
  grep -qF "$f" art/LICENSES.md || bad "нет в art/LICENSES.md: $f"
done < <(find art audio -type f ! -name 'LICENSES.md' ! -name '*.import' 2>/dev/null)

# 5. У каждого урока в lessons.md есть защита test_Lxxx.
for id in $(grep -oE '\bL[0-9]{3}\b' lessons.md 2>/dev/null | sort -u); do
  grep -rqE "test_$id\b" tests/ tools/ proby/ || bad "урок $id без защиты test_$id"
done

# 6. Не больше 300 строк кода в PR (метка big снимает предел; CI передаёт PR_LABELS).
# Считаем против базы PR: в CI это GITHUB_BASE_REF (PR цепочкой стоит на другой ветке), иначе main.
base=origin/${BASE_REF:-${GITHUB_BASE_REF:-main}}
if git rev-parse -q --verify "$base" >/dev/null && [[ "${PR_LABELS:-}" != *big* ]]; then
  # 16.12 (аудит правил Романа): раньше .js не считались, и PR 2030 с 767 строками кода «Неона» прошёл. Тесты (test_*) и замеры в design/ не в счёт.
  lines=$(git diff --numstat "$base"...HEAD -- '*.gd' '*.sh' '*.py' '*.yml' '*.js' '*.mjs' '*.cjs' '*.html' '*.css' ':!design/' ':!*test_*' | awk '{s+=$1+$2} END {print s+0}')
  [ "$lines" -gt 300 ] && bad "в PR $lines строк кода, больше 300"
  echo "  строк кода против ${base#origin/}: $lines"
fi

# 7. Полная проверка со всеми защитами не пропала: full.yml раз в сутки гонит check.sh с CHECK_FULL=1.
fy=.github/workflows/full.yml
if [ ! -f $fy ]; then bad "нет $fy — полная проверка не идёт"; else
  grep -qE "^\s*- cron: '[^']+'" $fy || bad "в $fy нет расписания cron"
  grep -qE '^\s*CHECK_FULL: "1"' $fy || bad "в $fy нет CHECK_FULL: \"1\""
  grep -qE '^\s*(- )?run: bash tools/check.sh\s*$' $fy || bad "$fy не запускает bash tools/check.sh"
fi
# 8. Книжный режим не глотает игру: правка кода или текстов игры — всегда fast.
. ./tools/check_mode.sh
mo() { printf '%s\n' "$@" | mode_of_files; }
[ "$(mo proby/zaplyv/kniga/geny.md docs/spravochnik.md)" = kniga ] || bad "книжная правка не в режиме kniga"
[ "$(mo proby/zaplyv/kniga/geny.md proby/zaplyv/main.js)" = fast ] || bad "правка игры попала в режим kniga"
[ "$(mo proby/zaplyv/kniga/teksty_genov.json)" = fast ] || bad "тексты игры попали в режим kniga"
[ "$(mo tools/checks/55_kniga.sh)" = fast ] || bad "правка проверки попала в режим kniga"
[ "$(mo)" = fast ] || bad "пустой PR не в режиме fast"
# 9. Режим neon: правка только неона пропускает лишь шаги «Заплыва» и «Капли»; правка неона вместе с чем-то ещё — fast.
[ "$(mo proby/neon/main.js proby/bashni/index.html docs/spravochnik.md)" = neon ] || bad "правка только неона не в режиме neon"
[ "$(mo proby/neon/main.js proby/zaplyv/main.js)" = fast ] || bad "правка неона и «Заплыва» попала в режим neon"
[ "$(mo proby/neon/main.js tools/check_mode.sh)" = fast ] || bad "правка неона и проверки попала в режим neon"
pm() { printf '%s\n' "$@" | push_mode; }
[ "$(pm proby/neon/main.js proby/neon/neon.json)" = neon ] || bad "коммит в main с одним неоном не в режиме neon"
[ "$(pm proby/neon/main.js proby/zaplyv/sim.js)" = fast ] || bad "коммит в main с «Заплывом» попал в режим neon"
[ "$(pm design/plan.md)" = fast ] || bad "коммит в main с одним документом не в режиме fast"
[ "$(pm proby/neon/main.js tools/check_mode.sh)" = fast ] || bad "коммит в main с правкой проверки попал в режим neon"
pauza_shag tools/checks/50_zaplyv.sh && pauza_shag tools/checks/200_kaplya_dovodka.sh || bad "шаги «Заплыва» и «Капли» не считаются паузой"
! pauza_shag tools/checks/211_neon.sh && ! pauza_shag tools/checks/213_onlajn.sh && ! pauza_shag tools/checks/30_tests.sh || bad "шаг неона или общий шаг считается паузой — его бы пропустили"
printf '%s\n' tools/check_mode.sh .claude/settings.json proby/neon/main.js | pauza_nuzhna && bad "правка без «Заплыва» требует шагов «Заплыва» и «Капли» на паузе"
printf '%s\n' tools/check_mode.sh proby/zaplyv/kaplya/main.js | pauza_nuzhna || bad "правка «Капли» пропустит её шаги"

[ $fail -eq 0 ] && echo "  сторожа: все чисто"
exit $fail
