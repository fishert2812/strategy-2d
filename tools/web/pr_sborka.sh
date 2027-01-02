#!/usr/bin/env bash
# Адрес на телефоне для PR до слияния: bash tools/web/pr_sborka.sh <номер PR> <sha> <корень сайта>.
# Кладёт «Свободный выстрел» из рабочей копии в <корень>/pr/<N>/neon/svobodno/ (план design/plan_igry_1812/plan.md, раздел 7; доска, строка 1).
# Путь именно такой: игра берёт ../../version.txt и ../../zaplyv/three.module.min.js.
# У каждого адреса своя приставка сохранений (sv_prN_) и своя метка пробы в журнале: проба не портит прогресс игрока и не мешается с его партиями.
# Вместо номера — v4: постоянная ссылка версии 4.0 (web_v4.yml), …/pr/v4/neon/svobodno/. Закрытие PR её не убирает (proby_iz_sklada.sh), прогресс при первом входе
# копируется из основной игры (нет его там — из пробы 3.0), номер версии настоящий (svob_versiya.sh, нужна полная история).
set -eu
cd "$(dirname "$0")/../.."
N=$1; SHA=$2; ROOT=$3
IM="pr$N"; case "$N" in v4) IM=v4;; ''|*[!0-9]*) echo "номер PR не число: $N"; exit 1;; esac
D="$ROOT/pr/$N"
rm -rf "$D"; mkdir -p "$D/neon" "$D/zaplyv"
cp -r proby/neon/svobodno "$D/neon/svobodno"
cp proby/zaplyv/three.module.min.js proby/zaplyv/LICENSE-three.txt "$D/zaplyv/"
echo "${SHA:0:7}" > "$D/version.txt"
P="$D/neon/svobodno/proba.js"
sed -i "s/var P = 'sv_'/var P = 'sv_${IM}_'/; s/imya: 'svobodno'/imya: 'svobodno_${IM}'/" "$P"
grep -q "var P = 'sv_${IM}_'" "$P" || { echo "приставка сохранений не заменена в proba.js"; exit 1; }
grep -q "imya: 'svobodno_${IM}'" "$P" || { echo "метка пробы не заменена в proba.js"; exit 1; }
if [ "$N" = v4 ]; then python3 - "$P" <<'PY'
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
# Игра берёт прогресс из ключей «neon_…» старой игры. Ссылке 4.0 нужен прогресс основной: «sv_neon_…». Не легла запись (память полна) — идём дальше: без приставки игра писала бы в чужой прогресс.
for a, b in (("kk.forEach(function (k) { if (k && k.indexOf('neon_') === 0", "var O = g.call(L, 'sv_neon_blok') ? 'sv_' : 'sv_proba3_'; kk.forEach(function (k) { k = k && k.indexOf(O) === 0 ? k.slice(O.length) : ''; if (k && k.indexOf('neon_') === 0"),
             ("s.call(L, P + k, g.call(L, k)); });", "try { s.call(L, P + k, g.call(L, O + k)); } catch (_) {} });")):
    assert s.count(a) == 1, 'pr_sborka: в proba.js нет строки копирования прогресса: ' + a
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
PY
  bash tools/web/svob_versiya.sh "$D/neon/svobodno"; fi
python3 tools/web/svob_zapas.py "$D/neon/svobodno" "${SHA:0:7}"
python3 tools/web/svob_legche.py "$D/neon/svobodno"
echo "$IM ${SHA:0:7} -> $D/neon/svobodno/"
