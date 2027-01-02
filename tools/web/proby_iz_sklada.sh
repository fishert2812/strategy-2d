#!/usr/bin/env bash
# Папки проб PR из склада (ветка web-proby) — на сайт: bash tools/web/proby_iz_sklada.sh <папка сайта> <адрес git>. Зовут vylozhit_main.sh и vylozhit_proby.sh.
# OTKRYTY="12 15" — номера открытых PR: папки остальных убираем. Пусто (не смогли спросить) — не трогаем ничего. v4 — постоянная ссылка версии 4.0 (web_v4.yml), остаётся всегда.
set -u
D=$1; URL=$2; S=$(mktemp -d); trap 'rm -rf "$S"' EXIT
est=$(git ls-remote "$URL" refs/heads/web-proby) || exit 1
if [ -n "$est" ]; then
  git clone -q --depth 1 -b web-proby "$URL" "$S/s" || exit 1
  for q in "$S"/s/pr/*/; do [ -d "$q" ] || continue; n=$(basename "$q"); mkdir -p "$D/pr"; rm -rf "$D/pr/$n"; cp -r "$q" "$D/pr/$n"; done
fi
[ -z "${OTKRYTY:-}" ] || for q in "$D"/pr/*/; do [ -d "$q" ] || continue; [[ " v4 $OTKRYTY " == *" $(basename "$q") "* ]] || rm -rf "$q"; done
