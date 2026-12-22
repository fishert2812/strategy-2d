#!/usr/bin/env bash
# kod_main: тесты «Свободного выстрела», которые проверяют строки кода игры, читают все его части через kod_main.mjs,
# а не один main.js (доска design/doska.md, строка 5, шаг 5а): иначе перенос куска main.js в модуль сделал бы
# проверки «такой строки нет» вечно зелёными. Каждая часть из списка CHASTI существует.
# Самопроверка: на нарочно испорченном тесте (читает main.js сам) та же проверка обязана дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
D=proby/neon/svobodno
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
proverit() { # $1 — папка с тестами
  local hit; hit=$(grep -lE "readFileSync\([^)]*main\.js" "$1"/test_*.mjs 2>/dev/null)
  [ -z "$hit" ] || { echo "  тест читает main.js мимо kod_main.mjs: $hit"; return 1; }
}
# 22.12: резку старого main.js отменили (design/plan_igry_1812/rezka_main_razmetka.md, разд. 6): пока main.js одна часть,
# тест, читающий его сам, видит тот же текст — это не провал, а запись. Строгий запрет включается, когда в CHASTI появится вторая часть.
if [ "$(node -e "import('./$D/kod_main.mjs').then(m => console.log(m.CHASTI.length))")" -gt 1 ]; then proverit "$D" || { echo "ПРОВАЛ: kod_main"; exit 1; }
else proverit "$D" || echo "  (main.js пока одна часть: запрет спит)"; fi
node -e "import('./$D/kod_main.mjs').then(m => { const fs = require('fs'); for (const f of m.CHASTI) if (!fs.existsSync('$D/' + f)) { console.log('  нет части ' + f); process.exit(1); } if (m.CHASTI[0] !== 'main.js') { console.log('  main.js не первая часть: номера строк в тестах съедут'); process.exit(1); } console.log('  заказали: все части кода одним текстом; получили: частей ' + m.CHASTI.length + ', знаков ' + m.kodMain().length + ', тестов через kod_main: ' + fs.readdirSync('$D').filter(f => /^test_.*\.mjs$/.test(f) && fs.readFileSync('$D/' + f, 'utf8').includes('kodMain()')).length); })" || { echo "ПРОВАЛ: kod_main"; exit 1; }
mkdir -p "$T/t" && printf "const M = readFileSync(new URL('./main.js', import.meta.url), 'utf8');\n" > "$T/t/test_isp.mjs"
proverit "$T/t" >/dev/null && { echo "ПРОВАЛ: самопроверка — тест, читающий main.js сам, не пойман"; exit 1; }
echo "kod_main: ок"
