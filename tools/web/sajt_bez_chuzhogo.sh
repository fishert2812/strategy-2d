#!/usr/bin/env bash
# С сайта убираем чужие снимки архивного «Заплыва»: bash tools/web/sajt_bez_chuzhogo.sh <папка сайта>. Зовёт web.yml после копирования проб.
# stend/obrazcy — образцы для стенда движка, один из них CC BY-NC (продавать рядом с ним нельзя); kniga/img/ref — образцы без записи об авторе и правах.
# Игры на этих снимках не держатся: их показывают только стенд и книга. Правим копию для сайта, исходники на месте.
set -euo pipefail
S=$1; [ -d "$S/zaplyv" ] || { echo "sajt_bez_chuzhogo: нет папки $S/zaplyv"; exit 1; }
n=0
for d in zaplyv/stend/obrazcy zaplyv/kniga/img/ref; do
  [ -d "$S/$d" ] || { echo "sajt_bez_chuzhogo: нет $d — папку перенесли, проверьте путь"; exit 1; }
  k=$(find "$S/$d" -type f | wc -l); n=$((n + k)); rm -rf "${S:?}/$d"
done
[ "$n" -gt 0 ] || { echo "sajt_bez_chuzhogo: убирать было нечего"; exit 1; }
echo "sajt_bez_chuzhogo: с сайта убрано файлов $n"
