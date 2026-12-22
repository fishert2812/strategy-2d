#!/usr/bin/env bash
# Сборка main ложится в ветку Pages: bash tools/web/vylozhit_main.sh <папка сайта> <адрес git> <ветка>. Зовёт web.yml.
# Папки проб открытых PR (web_pr.yml, …/pr/<N>/) переживают выкладку: берём их из ветки перед самым пушем.
# Между чтением и пушем проба могла записать своё: тогда GitHub отказывает, и мы повторяем с её папкой. 22.12 без повтора выкладка 72d9d45 упала.
set -u
D=$1; URL=$2; V=$3; B=$(mktemp -d); trap 'rm -rf "$B"' EXIT
g() { git -C "$D" -c user.name=github-actions -c user.email=github-actions@users.noreply.github.com "$@"; }
for i in 1 2 3 4 5 6; do
  [ "$i" -gt 1 ] && sleep "${PAUZA_S:-$((2 + RANDOM % 4))}"
  rm -rf "$D/.git" "$D/pr" "$B/p"
  bylo=$(git ls-remote "$URL" "refs/heads/$V") || continue
  bylo=${bylo%%[[:space:]]*}
  if [ -n "$bylo" ]; then
    git clone -q --depth 1 -b "$V" "$URL" "$B/p" || continue # ветка есть, а прочитать не вышло: пробы не стираем, пробуем ещё
    bylo=$(git -C "$B/p" rev-parse HEAD)
    [ -d "$B/p/pr" ] && cp -r "$B/p/pr" "$D/pr"
  fi
  bash "$(dirname "${BASH_SOURCE[0]}")/proby_iz_sklada.sh" "$D" "$URL" || continue # свежие пробы и уборка закрытых PR
  git init -q -b "$V" "$D" && g add -A && g commit -q -m "Веб-сборка $(cat "$D/version.txt") из main" || exit 1
  g push -q --force-with-lease="refs/heads/$V:$bylo" "$URL" "$V" && { echo "main выложен, попытка $i"; exit 0; }
done
echo "не удалось выложить main за 6 попыток"; exit 1
