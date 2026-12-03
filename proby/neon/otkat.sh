#!/usr/bin/env bash
# Откат неона по номеру выкладки: bash proby/neon/otkat.sh 5 — вернёт папку proby/neon к «Неон 5».
# Коммит берётся из таблицы «Выкладки» в VERSIONS.md. Дальше обычный порядок: проверка, PR, слияние.
set -eu
n=${1:?номер выкладки, например 5}; here=$(cd "$(dirname "$0")" && pwd)
sha=$(grep -E "^\| Неон $n \|" "$here/VERSIONS.md" | head -1 | awk -F'|' '{gsub(/ /,"",$3); print $3}')
echo "$sha" | grep -Eq '^[0-9a-f]{7,40}$' || { echo "В таблице нет коммита для «Неон $n»"; exit 1; }
cd "$here/../.." && git checkout "$sha" -- proby/neon && echo "proby/neon возвращён к «Неон $n» ($sha). Осталось проверить и слить."
