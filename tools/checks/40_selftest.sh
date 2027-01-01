#!/usr/bin/env bash
# вес: 60
# selftest (М10): каждому сторожу подаём нарочно сломанный пример и ждём красного,
# а исправный пример обязан пройти. Сторож, который перестал ловить, делает этот шаг красным.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in || exit 0
. tools/selftest_case.sh
NUM='python3 -c "import json;print(json.load(open(\"data/version.json\"))[\"number\"])"'
BUMP='n=$('"$NUM"'); m=${n%.*}.$(( ${n#*.} + 1 )); printf "{\n\t\"number\": \"%s\"\n}\n" "$m" > data/version.json'
case_ "вторая команда в check.yml" 20_guards.sh red 'echo "      - run: echo второй" >> .github/workflows/check.yml'
case_ "полная проверка без расписания" 20_guards.sh red "sed -i '/- cron:/d' .github/workflows/full.yml"
case_ "книжный режим глотает игру" 20_guards.sh red "sed -i 's/proby\/zaplyv\/kniga\/teksty_\*.json) return 1/nothing) return 1/' tools/check_mode.sh"
case_ "пауза «Заплыва» глотает правку «Капли»" 20_guards.sh red "sed -i 's/proby\/zaplyv\/\*) return 0 ;; \*) return 1 ;; esac; }/nothing) return 0 ;; *) return 1 ;; esac; }/' tools/check_mode.sh"
case_ "урок без защиты" 20_guards.sh red 'echo "| L999 | проба | проба | нет |" >> lessons.md'
case_ "номер не сходится с CHANGELOG" 25_changelog.sh red 'printf "{\"number\": \"9.99\"}\n" > data/version.json'
case_ "test_L004: видимое без строки в CHANGELOG" 25_changelog.sh red 'echo "# проба" >> scripts/main.gd'
case_ "test_L005: новая версия без «Зачем игроку»" 26_meaning.sh red "$BUMP"' && sed -i "0,/^- \*\*/s//- **$m** (проба, PR #0): проба.\n&/" CHANGELOG.md'
case_ "доказывает несуществующий тест" 26_meaning.sh red "$BUMP"' && sed -i "0,/^- \*\*/s//- **$m** (проба, PR #0): проба. Зачем игроку: проба. Доказывает: \`test_nonexistent_probe\`.\n&/" CHANGELOG.md'
case_ "исправная новая версия" 26_meaning.sh green "$BUMP"' && sed -i "0,/^- \*\*/s//- **$m** (проба, PR #0): проба. Зачем игроку: проба. Доказывает: \`test_selftest_probe\`.\n&/" CHANGELOG.md && printf "extends RefCounted\nfunc test_selftest_probe() -> String:\n\treturn \"\"\n" > tests/test_selftest_probe.gd && git add -A'
case_ "test_L166: правка «Неона» без документа АРИЗ" 22_ariz.sh red 'echo "// проба" >> proby/neon/main.js'
case_ "test_L166: правка «Неона» с документом АРИЗ" 22_ariz.sh green 'echo "// проба" >> proby/neon/main.js && mkdir -p design/proba && python3 -c "import sys; sys.path.insert(0, \"tools\"); import ariz_storozh as a; open(\"design/proba/ariz_proba.md\", \"w\").write(a.PRIMER)" && git add -A'
case_ "больше 300 строк кода «Неона» в PR" 20_guards.sh red 'for i in $(seq 301); do echo "// проба $i"; done >> proby/neon/main.js'
case_ "300 строк: тесты «Неона» не в счёт" 20_guards.sh green 'for i in $(seq 301); do echo "// проба $i"; done >> proby/neon/test_imena.mjs'
case_ "test_L167: новинка «Неона» включена сразу" 23_novinki.sh red "python3 -c \"import json;p='proby/neon/neon.json';d=json.load(open(p));d['proba_novinka']={'vkl':True};json.dump(d,open(p,'w'),ensure_ascii=False)\""
case_ "test_L167: новинка «Неона» выключена" 23_novinki.sh green "python3 -c \"import json;p='proby/neon/neon.json';d=json.load(open(p));d['proba_novinka']={'vkl':False};json.dump(d,open(p,'w'),ensure_ascii=False)\""
# 83 случая «Заплыва» (уроки L008–L067) — в tools/selftest_arhiv.sh, шаги 207–209: вместе они шли больше 30 минут и срывали ночь по времени (01.01).
# Остановка: открытая issue stop делает PR красным, метка fix пропускает.
GITHUB_BASE_REF=main STOP_ISSUES="#0 проба" PR_LABELS= bash tools/checks/05_stop.sh >/dev/null 2>&1 &&
  { echo "  SELFTEST: остановка не сделала PR красным"; fail=1; } || echo "  ок: остановка (red)"
GITHUB_BASE_REF=main STOP_ISSUES="#0 проба" PR_LABELS=fix bash tools/checks/05_stop.sh >/dev/null 2>&1 &&
  echo "  ок: остановка и метка fix (green)" || { echo "  SELFTEST: метка fix не прошла остановку"; fail=1; }
exit $fail
