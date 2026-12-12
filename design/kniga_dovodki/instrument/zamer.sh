#!/usr/bin/env bash
# Проба станка целиком: рецепты → заготовки → конструктор → поля как в игре → роботы → лист полей и два сита.
# Запуск из корня: bash design/kniga_dovodki/instrument/zamer.sh   (игру не меняет; всё пишет в out/instrument/)
set -e; I=design/kniga_dovodki/instrument; O=out/instrument; N="$PWD/proby/neon"; mkdir -p $O
node $I/proba_figur.mjs $O/urovni_proba.json
node -e "import('$N/konstruktor.js').then(async K=>{const fs=require('fs');const {chisla,tekst}=await import('$N/konstruktor.mjs');const R=K.sobratVse(JSON.parse(fs.readFileSync('$O/urovni_proba.json')),chisla(JSON.parse(fs.readFileSync('$N/neon.json'))));fs.writeFileSync('$O/urovni_proba_k.json',tekst(R))})"
node $I/otpechatok.mjs "$N" 12 $O/sejchas.json
KONSTR="$PWD/$O/urovni_proba_k.json" node $I/otpechatok.mjs "$N" 12 $O/proba.json
python3 $I/sita.py $O/sejchas.json $O/proba.json
python3 $I/list_polej.py $O/sejchas.json $O/list_sejchas.png "Как сейчас: все 80 полей|строка — одна звёздная система (5 уровней); справа страж сектора" 6
python3 $I/list_polej.py $O/proba.json $O/list_proba.png "Проба станка: 15 систем — 15 лиц|строка — одна система: поле растёт от уровня к уровню" 6
# Колода лиц (четвёртый уровень каждой системы) — out/instrument/koloda.png: см. раздел 6 блока 7.
