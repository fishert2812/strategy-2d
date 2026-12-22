#!/usr/bin/env bash
# Пробы PR со склада ложатся на сайт одной публикацией: bash tools/web/vylozhit_proby.sh <адрес git> <ветка Pages>. Зовёт web_proby.yml.
# Сайт занят и за 15 минут не освободился — уходим: пробы заберёт следующая выкладка. Публикацию main не отменяем никогда.
set -u
URL=$1; V=$2; B=$(mktemp -d); trap 'rm -rf "$B"' EXIT; MY=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
for i in 1 2 3 4 5 6; do
  bash "$MY/zhdat_vykladku.sh" || { echo "пробы заберёт следующая выкладка"; exit 0; }
  rm -rf "$B/p"; git clone -q --depth 1 -b "$V" "$URL" "$B/p" || continue
  bash "$MY/proby_iz_sklada.sh" "$B/p" "$URL" || continue
  git -C "$B/p" add -A
  git -C "$B/p" diff --cached --quiet && { echo "без изменений"; exit 0; }
  git -C "$B/p" -c user.name=github-actions -c user.email=github-actions@users.noreply.github.com commit -q -m "Пробы PR: $(ls "$B/p/pr" 2>/dev/null | tr '\n' ' ')"
  git -C "$B/p" push -q "$URL" "$V" && { echo "пробы выложены, попытка $i"; exit 0; }
  sleep "${PAUZA_S:-5}"
done
echo "не удалось выложить пробы за 6 попыток"; exit 1
