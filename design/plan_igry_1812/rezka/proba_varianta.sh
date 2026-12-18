#!/usr/bin/env bash
# Собирает пробную папку /tmp/rezka/proba/<вариант> (новая, без удаления) из vyhod/<вариант> и гоняет образцы, eslint, дым, шаг 275.
v=$1; R=/home/user/strategy-2d; P=/tmp/rezka/proba/$v; cd /tmp/rezka
[ -e "$P" ] && { echo "папка $P уже есть"; exit 1; }
mkdir -p $P/proby/zaplyv; cp -r $R/proby/neon $P/proby/neon; cp $R/proby/zaplyv/three.module.min.js $R/proby/zaplyv/LICENSE-three.txt $P/proby/zaplyv/
for e in $R/* $R/.[a-z]*; do b=$(basename $e); [ "$b" = proby ] || [ "$b" = .git ] || ln -sfn $e $P/$b; done
m=$(ls vyhod/$v/ | grep -v -e main.js -e otchet); cp vyhod/$v/main.js vyhod/$v/$m $P/proby/neon/svobodno/
sed -i "s/CHASTI = \['main.js'\]/CHASTI = ['main.js', '$m']/" $P/proby/neon/svobodno/kod_main.mjs
echo "== $v"; node obrazcy.mjs /tmp/rezka/proba/iskhod/proby/neon/svobodno $P/proby/neon/svobodno
echo "eslint лишних ошибок: $(eslint -c eslint.config.mjs --no-config-lookup $P/proby/neon/svobodno/main.js $P/proby/neon/svobodno/$m 2>&1 | grep error | grep -vc speechSynth)"
timeout 200 node dym.mjs $P/proby $2 dym_$v.json
(cd $P && timeout 300 bash tools/checks/275_svobodno_kopiya.sh | tail -1)
node -e "const A=require('/tmp/rezka/dym_iskhod.json'),B=require('/tmp/rezka/dym_$v.json');console.log('$v', Object.keys(A).map(k=>k+':'+(JSON.stringify(A[k])===JSON.stringify(B[k])?'=':'≠')).join(' '))"
