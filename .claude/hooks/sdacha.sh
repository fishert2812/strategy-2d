#!/usr/bin/env bash
# Стоп-хук «сдача только с зелёной проверкой» (документ design/rabota_s_opus_1512.md, приём 1).
# Claude Code зовёт его, когда сессия хочет закончить ход. Если в ветке есть правка кода
# (не документы), а out/check.txt не зелёный, не от этого коммита или старше правки — ход не кончается:
# хук пишет причину в stderr и выходит с кодом 2. Правило «запусти check.sh перед PR» в CLAUDE.md
# модель может пропустить; хук исполняет сама программа Claude Code.
# Выход есть всегда: третий отказ подряд на одном и том же состоянии хук пропускает (красное не по твоей вине,
# ждёшь CI) — тогда скажи об этом в отчёте. Самопроверка: tools/checks/276_hook_sdacha.sh.
set -u
cat >/dev/null 2>&1 || true # вход хука (JSON) не нужен
dir=${SDACHA_DIR:-${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}}
cd "$dir" 2>/dev/null || exit 0
git rev-parse -q --verify HEAD >/dev/null 2>&1 || exit 0
base=$(git merge-base HEAD origin/main 2>/dev/null) || exit 0

kod_file() { # правка, которую проверяет check.sh; документы и настройки сессий — нет
  case "$1" in
    design/*|docs/*|feedback/*|posts/*|out/*|.claude/*|*.md|*.txt|*.png|*.jpg|*.jpeg|*.webp|*.gif|*.pdf) return 1 ;;
    *) return 0 ;;
  esac
}
kod=()
while IFS= read -r f; do
  [ -n "$f" ] && kod_file "$f" && kod+=("$f")
done < <( { git diff --name-only "$base"; git ls-files --others --exclude-standard; } | sort -u)
[ ${#kod[@]} -eq 0 ] && exit 0

sha=$(git rev-parse --short HEAD)
itog=$(head -n 1 out/check.txt 2>/dev/null || true)
prichina=""
if [ -z "$itog" ]; then prichina="out/check.txt нет: проверку не запускали"
elif [[ "$itog" != *ЗЕЛЁНЫЙ* ]]; then prichina="проверка не зелёная: $itog"
elif [[ "$itog" == *пачка=* ]]; then prichina="прогнана одна пачка, а не вся проверка: $itog"
elif [[ "$itog" != *"sha=$sha "* ]]; then prichina="проверка от другого коммита (сейчас $sha): $itog"
else
  for f in "${kod[@]}"; do
    if [ -e "$f" ] && [ "$f" -nt out/check.txt ]; then prichina="файл $f изменён после проверки"; break; fi
  done
fi
[ -z "$prichina" ] && { rm -f out/.sdacha_schet; exit 0; }

# Счётчик отказов на одном состоянии: третий раз отпускаем, чтобы хук не держал вечно.
mkdir -p out
klyuch="$sha $(printf '%s\n' "${kod[@]}" | cksum | cut -d' ' -f1) $prichina"
schet=0
if [ -f out/.sdacha_schet ] && [ "$(sed -n 1p out/.sdacha_schet)" = "$klyuch" ]; then schet=$(sed -n 2p out/.sdacha_schet); fi
schet=$((schet + 1))
printf '%s\n%s\n' "$klyuch" "$schet" > out/.sdacha_schet
if [ "$schet" -ge 3 ]; then
  echo "Хук сдачи: отпускаю после 3-го отказа. Причина осталась: $prichina. Напиши её в отчёте прямо." >&2
  exit 0
fi
{
  echo "Хук сдачи: ход не закончен. В ветке правка кода (${#kod[@]} файл., например ${kod[0]}), а зелёной проверки этого кода нет."
  echo "Причина: $prichina."
  echo "Сделай: bash tools/check.sh (итог в out/check.txt), почини красное, итоговую строку и sha — в отчёт."
  echo "Если красное не от твоей правки или ты ждёшь чужого — скажи это прямо; на 3-й раз хук отпустит."
} >&2
exit 2
