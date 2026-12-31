#!/usr/bin/env bash
# Собирает игру «Неон» в app/www/ для обёртки Capacitor: игра целиком внутри приложения, без сети и без путей «../».
# В приложение идёт ОДНА игра: по умолчанию «Свободный выстрел» (proby/neon/svobodno/), IGRA=neon — прежняя основная игра proby/neon/.
# Копии-пробы (svobodno, galaktika, kniga, dovodka, fable, strategiya…) внутрь не кладём: в игре они не нужны и весят 14 МБ.
# app/www/ не хранится (см. .gitignore), а собирается этим скриптом. Запуск из любой папки: bash app/sobrat.sh
# WWW=<папка> — собрать в другую папку (так делает шаг проверки 276_sobrat).
set -euo pipefail
APP=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); KOREN=$(cd "$APP/.." && pwd)
IMYA=${IGRA:-svobodno}; IGRA=$KOREN/proby/neon; [ "$IMYA" = neon ] || IGRA=$IGRA/$IMYA; THREE=$KOREN/proby/zaplyv/three.module.min.js; WWW=${WWW:-$APP/www}
# Папки внутри игры, которые нужны ей самой: значки, шрифты, звуки, режимы кнопки «Игры», картины сети, новая пауза (pauza2), меню «вся сеть» (menyu). Любая другая папка — отдельная страница-проба.
PAPKI_IGRY="ik shrift zvuki rezhimy kartiny pauza2 menyu nastr_ik bez_pricela"
[ -f "$IGRA/index.html" ] && [ -f "$THREE" ] || { echo "нет игры или three.js: $IGRA, $THREE"; exit 1; }
rm -rf "$WWW"; mkdir -p "$WWW"
# «Свободный выстрел»: уровни выключенных проб (галочки recept и konstr; без файла игра берёт urovni.json) и большие значки ярлыка в приложении не читаются
[ "$IMYA" = neon ] || LISHNIE_FAJLY="--exclude=./urovni_r.json --exclude=./urovni_k.json --exclude=./icon-512.png --exclude=./icon-maskable-512.png"
# только то, что нужно игре на телефоне: без тестов, прогонов, документов и служебных файлов Godot
LISHNIE=()
for d in "$IGRA"/*/; do d=$(basename "$d"); case " $PAPKI_IGRY " in *" $d "*) ;; *) LISHNIE+=(--exclude="./$d"); esac; done
(cd "$IGRA" && tar -cf - ${LISHNIE[@]+"${LISHNIE[@]}"} ${LISHNIE_FAJLY:-} --exclude='./recepty_podgonka.json' --exclude='*.mjs' --exclude='*.import' --exclude='./README_DLYA_ISPOLNITELYA.md' --exclude='./VERSIONS.md' --exclude='./otkat.sh' --exclude='zvuki/index.html' --exclude='rezhimy/index.html' --exclude='menyu/index.html' --exclude='menyu/proba.js' --exclude='menyu/CHITAT.md' .) | (cd "$WWW" && tar -xf -)
cp "$THREE" "$WWW/three.module.min.js"
# два пути наружу из папки игры: three.js и номер сборки; three.js зовёт не только main.js
sed -i.bak -E -e "s#'(\.\./)+zaplyv/three\.module\.min\.js'#'./three.module.min.js'#" -e "s#'(\.\./)+version\.txt'#'./version.txt'#" "$WWW"/*.js; rm -f "$WWW"/*.js.bak
# режимы лежат папкой глубже, список загрузки в index.html зовёт three.js тоже снаружи
[ ! -f "$WWW/rezhimy/vid.js" ] || { sed -i.bak -E "s#'(\.\./)+zaplyv/three\.module\.min\.js'#'../three.module.min.js'#" "$WWW/rezhimy/vid.js"; rm -f "$WWW/rezhimy/vid.js.bak"; }
sed -i.bak -E "s#(\.\./)+zaplyv/three\.module\.min\.js#three.module.min.js#" "$WWW/index.html"; rm -f "$WWW/index.html.bak"
(cd "$KOREN" && git rev-parse --short=7 HEAD 2>/dev/null || echo app) > "$WWW/version.txt"
# номер версии «Свободного выстрела» — тот же, что ставит выкладка сайта (доска, строка 2); считается по истории, поэтому в неполной копии репозитория остаётся номер из исходников
if [ "$IMYA" = svobodno ] && [ "$(cd "$KOREN" && git rev-parse --is-shallow-repository 2>/dev/null)" = false ]; then (cd "$KOREN" && bash tools/web/svob_versiya.sh "$WWW"); fi
# сторож: ни одного пути «../» и ни одной внешней ссылки в загрузке страницы
if grep -nE "(import|from|fetch\()[^;]{0,40}['\"]\.\./" "$WWW"/*.js "$WWW/index.html"; then echo "ПРОВАЛ: остался путь «../»"; exit 1; fi
if grep -nE "<(script|link)[^>]+(src|href)=['\"]https?://" "$WWW/index.html"; then echo "ПРОВАЛ: страница тянет файл из сети"; exit 1; fi
grep -q "'./three.module.min.js'" "$WWW/main.js" || { echo "ПРОВАЛ: three.js не подключён изнутри"; exit 1; }
for d in "$WWW"/*/; do [ -d "$d" ] || continue; d=$(basename "$d"); case " $PAPKI_IGRY " in *" $d "*) ;; *) echo "ПРОВАЛ: в приложение попала проба $d/"; exit 1; esac; done
# пояснения и пробелы долой: в приложении их никто не читает, а весят они больше мегабайта
node "$APP/szhat.mjs" "$WWW"
echo "собрано: $WWW, игра $IMYA, версия $(grep -oE '"versiya": *[0-9]+' "$WWW/neon.json" | head -1 | grep -oE '[0-9]+'), файлов $(find "$WWW" -type f | wc -l | tr -d ' '), $(du -sh "$WWW" | cut -f1)"
