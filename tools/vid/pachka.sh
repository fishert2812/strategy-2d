#!/usr/bin/env bash
# Сторож вида для «Пробы 3.0» (урок L168): прошлая пачка против собранной. Зовёт vypustit.sh перед push, из рабочей копии с proba3/igra.
# Срочная починка поломки: VID_OBHOD='кто: почему' — пройдёт, запись останется в obhody.txt рядом с пачкой.
set -eu
Z=$(cd "$(dirname "$0")" && pwd) # до слияния урока L168 сторож лежит и в /mnt/project-files/proba3/vid
vetka=${1:-claude/project-thread-48miiv}; zhurnal=/mnt/project-files/proba3/obhody.txt
if [ -n "${VID_OBHOD:-}" ]; then echo "$(date -u +%FT%TZ) | $VID_OBHOD" >> "$zhurnal"; echo "  ОБХОД сторожа вида: $VID_OBHOD (записано в $zhurnal)"; exit 0; fi
T=$(mktemp -d); srv=
trap '[ -n "$srv" ] && kill $srv 2>/dev/null; rm -rf "$T"' EXIT
git fetch -q origin "$vetka"; git archive FETCH_HEAD proba3/igra | tar x -C "$T"
mv "$T/proba3/igra" "$T/bylo"; ln -s "$PWD/proba3/igra" "$T/stalo"
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$T" >/dev/null 2>&1 & srv=$!
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/bylo/" && break; sleep 0.1; done
a=http://127.0.0.1:$port
timeout 180 node "$Z/vid.mjs" storozh "$a/bylo/neon/svobodno/index.html" "$a/stalo/neon/svobodno/index.html" design out/vid
