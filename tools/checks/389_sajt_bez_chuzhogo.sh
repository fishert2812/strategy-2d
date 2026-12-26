#!/usr/bin/env bash
# sajt_bez_chuzhogo: чужие снимки архивного «Заплыва» (один CC BY-NC, 14 без записи о правах) не едут на сайт, игры «Заплыв» и Three.js остаются.
# Самопроверка: без папки со снимками сценарий обязан дать красное, а не молча пропустить.
# вес: 3
set -uo pipefail; cd "$(dirname "$0")/../.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cp -r proby/zaplyv "$T/zaplyv"
bylo=$(find "$T/zaplyv" -type f | wc -l); chuzhih=$(find "$T/zaplyv/stend/obrazcy" "$T/zaplyv/kniga/img/ref" -type f | wc -l)
bash tools/web/sajt_bez_chuzhogo.sh "$T" >/dev/null || { echo "sajt_bez_chuzhogo ПРОВАЛ: сценарий упал"; exit 1; }
stalo=$(find "$T/zaplyv" -type f | wc -l)
[ ! -e "$T/zaplyv/stend/obrazcy" ] && [ ! -e "$T/zaplyv/kniga/img/ref" ] && [ "$chuzhih" -gt 0 ] && [ $((bylo - stalo)) -eq "$chuzhih" ] || { echo "sajt_bez_chuzhogo ПРОВАЛ: было $bylo, чужих $chuzhih, осталось $stalo"; exit 1; }
for f in index.html three.module.min.js LICENSE-three.txt kaplya/index.html; do [ -s "$T/zaplyv/$f" ] || { echo "sajt_bez_chuzhogo ПРОВАЛ: вместе со снимками пропал $f"; exit 1; }; done
bash tools/web/sajt_bez_chuzhogo.sh "$T" >/dev/null 2>&1 && { echo "sajt_bez_chuzhogo ПРОВАЛ: самопроверка не дала красное"; exit 1; }
awk '/cp -r proby\/zaplyv out\/site\/zaplyv/{a=NR} /sajt_bez_chuzhogo.sh out\/site/{b=NR} /name: Выложить в ветку Pages/{c=NR} END{exit !(a && b>a && c>b)}' .github/workflows/web.yml || { echo "sajt_bez_chuzhogo ПРОВАЛ: web.yml не убирает снимки между копированием и выкладкой"; exit 1; }
echo "  ок sajt_bez_chuzhogo: заказали убрать $chuzhih чужих файлов, убрано $((bylo - stalo)); игра и Three.js на месте; без папки — красное"
