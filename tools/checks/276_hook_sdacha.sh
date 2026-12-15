#!/usr/bin/env bash
# hook_sdacha: стоп-хук .claude/hooks/sdacha.sh не даёт сессии сдать правку кода без зелёной проверки этого коммита.
# Самопроверка на учебном репозитории: правка кода без проверки, красная проверка, проверка старого коммита,
# правка после проверки — обязаны дать отказ (код 2); зелёная свежая проверка и правка одних документов — пропуск (код 0);
# третий отказ подряд на одном состоянии — пропуск, чтобы хук не держал сессию вечно.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast kniga || exit 0
hook=$(pwd)/.claude/hooks/sdacha.sh
[ -f "$hook" ] || { echo "  нет $hook"; exit 1; }
t=$(mktemp -d); e=$(mktemp); trap 'rm -rf "$t" "$e"' EXIT
cd "$t" && git init -q . && git config user.email t@t && git config user.name t
mkdir -p proby/neon design out && echo out/ > .gitignore && echo 1 > proby/neon/a.js && git add . && git commit -qm base && git update-ref refs/remotes/origin/main HEAD
ploho=0
zhdu() { # ожидаемый код, что проверяем
  rm -f out/.sdacha_schet
  local kod; SDACHA_DIR="$t" bash "$hook" </dev/null 2>"$e"; kod=$?
  if [ "$kod" = "$1" ]; then echo "  ок ($kod): $2"; else echo "  ПРОВАЛ: $2 — ждали $1, вышло $kod"; sed 's/^/    /' "$e"; ploho=1; fi
}
zeleno() { echo "ИТОГ: ЗЕЛЁНЫЙ sha=$(git rev-parse --short HEAD) шагов=5 время=1м0с" > out/check.txt; }

zhdu 0 "правок нет — сдавать можно"
echo d > design/plan.md; git add .; git commit -qm doc
zhdu 0 "правка одних документов — проверка не нужна"
echo 2 > proby/neon/a.js; git add .; git commit -qm kod; rm -f out/check.txt
zhdu 2 "правка кода, проверки нет"
echo "ИТОГ: КРАСНЫЙ sha=$(git rev-parse --short HEAD) шагов=5 время=1м0с" > out/check.txt
zhdu 2 "проверка красная"
echo "ИТОГ: ЗЕЛЁНЫЙ sha=$(git rev-parse --short HEAD) шагов=5 пачка=1/10 время=1м0с" > out/check.txt
zhdu 2 "прогнана одна пачка"
zeleno; echo 3 > proby/neon/a.js; git add .; git commit -qm kod2
zhdu 2 "проверка от прошлого коммита"
zeleno
zhdu 0 "зелёная проверка этого коммита"
sleep 1; echo 4 > proby/neon/a.js
zhdu 2 "файл изменён после проверки"
rm -f out/.sdacha_schet
for i in 1 2; do SDACHA_DIR="$t" bash "$hook" </dev/null 2>/dev/null; done
SDACHA_DIR="$t" bash "$hook" </dev/null 2>/dev/null; k=$?
if [ "$k" = 0 ]; then echo "  ок (0): третий отказ подряд отпускает"; else echo "  ПРОВАЛ: третий отказ не отпустил ($k)"; ploho=1; fi
exit $ploho
