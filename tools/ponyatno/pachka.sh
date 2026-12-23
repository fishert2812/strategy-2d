#!/usr/bin/env bash
# Сторож понятности для «Пробы 3.0» (урок L170): прошлая пачка против собранной. Зовёт vypustit.sh перед push, из рабочей копии с proba3/igra.
# Паспорта берёт из design рабочей копии и из общей папки проекта. Срочная починка: PONYATNO_OBHOD='кто: почему', запись останется в obhody.txt.
set -eu
Z=$(cd "$(dirname "$0")" && pwd)
vetka=${1:-claude/project-thread-48miiv} obshchaya=${2:-/mnt/project-files/proba3/pasporta} zhurnal=/mnt/project-files/proba3/obhody.txt
if [ -n "${PONYATNO_OBHOD:-}" ]; then echo "$(date -u +%FT%TZ) | понятность | $PONYATNO_OBHOD" >> "$zhurnal"; echo "  ОБХОД сторожа понятности: $PONYATNO_OBHOD (записано в $zhurnal)"; exit 0; fi
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
git fetch -q origin "$vetka"; git archive FETCH_HEAD proba3/igra/neon/svobodno | tar x -C "$T"
mkdir "$T/pasporta"; for p in design "$obshchaya"; do [ -d "$p" ] && cp -r "$p" "$T/pasporta/"; done
python3 "$Z/ponyatno.py" storozh "$T/proba3/igra/neon/svobodno" proba3/igra/neon/svobodno "$T/pasporta"
