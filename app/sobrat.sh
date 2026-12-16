#!/usr/bin/env bash
# Собирает игру «Неон» в app/www/ для обёртки Capacitor: игра целиком внутри приложения, без сети и без путей «../».
# В приложение идёт ОДНА игра: по умолчанию proby/neon/ (адрес /neon/), IGRA=svobodno — копия proby/neon/svobodno/.
# Копии-пробы (svobodno, galaktika, kniga, dovodka, fable, strategiya…) внутрь не кладём: в игре они не нужны и весят 14 МБ.
# app/www/ не хранится (см. .gitignore), а собирается этим скриптом. Запуск из любой папки: bash app/sobrat.sh
# WWW=<папка> — собрать в другую папку (так делает шаг проверки 276_sobrat).
set -euo pipefail
APP=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); KOREN=$(cd "$APP/.." && pwd)
IGRA=$KOREN/proby/neon${IGRA:+/$IGRA}; THREE=$KOREN/proby/zaplyv/three.module.min.js; WWW=${WWW:-$APP/www}
# Папки внутри игры, которые нужны ей самой: значки, шрифты, звуки. Любая другая папка — отдельная страница-проба.
PAPKI_IGRY="ik shrift zvuki"
[ -f "$IGRA/index.html" ] && [ -f "$THREE" ] || { echo "нет игры или three.js: $IGRA, $THREE"; exit 1; }
rm -rf "$WWW"; mkdir -p "$WWW"
# только то, что нужно игре на телефоне: без тестов, прогонов, документов и служебных файлов Godot
LISHNIE=()
for d in "$IGRA"/*/; do d=$(basename "$d"); case " $PAPKI_IGRY " in *" $d "*) ;; *) LISHNIE+=(--exclude="./$d"); esac; done
(cd "$IGRA" && tar -cf - "${LISHNIE[@]}" --exclude='./recepty_podgonka.json' --exclude='*.mjs' --exclude='*.import' --exclude='./README_DLYA_ISPOLNITELYA.md' --exclude='./VERSIONS.md' --exclude='./otkat.sh' --exclude='zvuki/index.html' .) | (cd "$WWW" && tar -xf -)
cp "$THREE" "$WWW/three.module.min.js"
# два пути наружу из папки игры: three.js и номер сборки
sed -i.bak -E -e "s#'(\.\./)+zaplyv/three\.module\.min\.js'#'./three.module.min.js'#" -e "s#'(\.\./)+version\.txt'#'./version.txt'#" "$WWW/main.js"; rm -f "$WWW/main.js.bak"
(cd "$KOREN" && git rev-parse --short=7 HEAD 2>/dev/null || echo app) > "$WWW/version.txt"
# сторож: ни одного пути «../» и ни одной внешней ссылки в загрузке страницы
if grep -nE "(import|from|fetch\()[^;]{0,40}['\"]\.\./" "$WWW"/*.js "$WWW/index.html"; then echo "ПРОВАЛ: остался путь «../»"; exit 1; fi
if grep -nE "<(script|link)[^>]+(src|href)=['\"]https?://" "$WWW/index.html"; then echo "ПРОВАЛ: страница тянет файл из сети"; exit 1; fi
grep -q "'./three.module.min.js'" "$WWW/main.js" || { echo "ПРОВАЛ: three.js не подключён изнутри"; exit 1; }
for d in "$WWW"/*/; do [ -d "$d" ] || continue; d=$(basename "$d"); case " $PAPKI_IGRY " in *" $d "*) ;; *) echo "ПРОВАЛ: в приложение попала проба $d/"; exit 1; esac; done
echo "собрано: $WWW, файлов $(find "$WWW" -type f | wc -l | tr -d ' '), $(du -sh "$WWW" | cut -f1), Неон $(sed -n 's/.*"versiya": *\([0-9]*\).*/\1/p' "$WWW/neon.json" | head -1)"
