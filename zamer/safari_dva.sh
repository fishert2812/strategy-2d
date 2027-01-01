#!/usr/bin/env bash
# Один и тот же прогон карты /neon/ в WebKit на двух сайтах: a = версия 1113, b = 1118.
W=~/.webcheck; mkdir -p $W; (cd $W && npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1); export PW=$W/node_modules/playwright/index.mjs
python3 -m http.server 8771 --directory a >/dev/null 2>&1 & python3 -m http.server 8772 --directory b >/dev/null 2>&1 & sleep 1; free -m | head -2; nproc
for i in 1 2 3 4; do for s in a:8771 b:8772; do t=$(date +%s); timeout -k 10 150 node zamer/safari_karta.mjs http://127.0.0.1:${s#*:}/neon/ webkit /tmp/k_$i${s%:*} > /tmp/o 2>&1; rc=$?; echo "ZAMER $i сайт ${s%:*} код $rc за $(( $(date +%s)-t )) с, ок $(grep -c '  ok  ' /tmp/o) $(grep -oE 'page\..*closed|.*ПРОВАЛ.*' /tmp/o | head -2 | tr '\n' ' ')"; done; done
exit 0
