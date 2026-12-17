#!/usr/bin/env bash
# perf.sh: «не тяжелее / легче» доказывается только замером до слияния (правила проекта, 3.4).
# Сравнивает работу устройства на «Свободном выстреле» в базе (по умолчанию origin/main) и в рабочей папке:
# бой — мс процессора на кадр поля, пауза — % процессора, частые таймеры. По N прогонов вперемежку, берётся середина;
# шум = разброс прогонов; «легче» засчитывается, только если выигрыш больше шума. Тяжелее на шум и больше — провал.
# Запуск: bash tools/perf.sh [база] [N]. Итог — out/perf.txt.
set -u
cd "$(dirname "${BASH_SOURCE[0]}")/.."
BAZA=${1:-origin/main}; N=${2:-3}; mkdir -p out
PW=${PW:-$(npm root -g 2>/dev/null)/playwright/index.mjs}; [ -f "$PW" ] || { echo "нет playwright"; exit 1; }
tmp=$(mktemp -d); git worktree add -q --detach "$tmp/baza" "$BAZA" || exit 1
port() { python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])'; }
p1=$(port); p2=$(port)
python3 -m http.server "$p1" --bind 127.0.0.1 --directory "$tmp/baza/proby" >/dev/null 2>&1 & s1=$!
python3 -m http.server "$p2" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & s2=$!
trap 'kill $s1 $s2 2>/dev/null; git worktree remove --force "$tmp/baza" 2>/dev/null; rm -rf "$tmp"' EXIT
sleep 1; : > "$tmp/do.txt"; : > "$tmp/posle.txt"
for i in $(seq "$N"); do
  PW=$PW timeout 120 node proby/neon/svobodno/zamer_nagrev.mjs "http://127.0.0.1:$p1/neon/svobodno/" >> "$tmp/do.txt" || exit 1
  PW=$PW timeout 120 node proby/neon/svobodno/zamer_nagrev.mjs "http://127.0.0.1:$p2/neon/svobodno/" >> "$tmp/posle.txt" || exit 1
done
python3 - "$tmp/do.txt" "$tmp/posle.txt" "$BAZA" "$(git rev-parse --short HEAD)" <<'PY' | tee out/perf.txt
import json, sys
do, posle = ([json.loads(l) for l in open(f) if l.strip()] for f in sys.argv[1:3])
sered = lambda a: sorted(a)[len(a) // 2]
print(f"ПАСПОРТ: база {sys.argv[3]}, стало {sys.argv[4]} + рабочая папка; прогонов {len(do)} и {len(posle)}; поле {posle[0]['pole']}, меню паузы «{posle[0]['menu']}»")
plokho = 0
for k, imya in [("boj_ms_na_kadr", "бой, мс процессора на кадр поля"), ("boj_tajmerov_s", "бой, частых таймеров в секунду"), ("pauza_proc_pct", "пауза, % процессора"), ("pauza_tajmerov_s", "пауза, частых таймеров в секунду"), ("pauza_risovanie_s", "пауза, вызовов рисования в секунду")]:
    a, b = [x[k] for x in do], [x[k] for x in posle]; ma, mb = sered(a), sered(b); shum = max(max(a) - min(a), max(b) - min(b), 0.25 if k.endswith('tajmerov_s') else 0)  # таймеры: два события за окно замера (8 с) — не нагрузка. Когда кадр легче, бой за окно уходит дальше, и в окно попадает событие игры (17.12: первая нота мелодии захвата на 6-й секунде боя, setTimeout 0, во всех пяти прогонах). Рисование на паузе меряется строго
    slovo = "легче" if ma - mb > shum else "ТЯЖЕЛЕЕ" if mb - ma > shum else "в пределах шума"
    plokho += slovo == "ТЯЖЕЛЕЕ"; print(f"  {imya}: было {ma} ({a}), стало {mb} ({b}), шум {shum:.1f} — {slovo}")
print("ИТОГ perf: " + ("ПРОВАЛ, стало тяжелее" if plokho else "не тяжелее")); sys.exit(1 if plokho else 0)
PY
