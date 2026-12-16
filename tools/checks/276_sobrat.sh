#!/usr/bin/env bash
# sobrat: в приложение для App Store идёт одна игра, без копий-проб (svobodno, galaktika, kniga…), и паспорт приватности на месте.
# Собираем app/sobrat.sh во временную папку: только папки ik/shrift/zvuki, меньше 6 МБ, есть index.html и three.js;
# PrivacyInfo.xcprivacy читается как plist и включён в ресурсы проекта Xcode.
# Самопроверка: та же проверка на нарочно испорченной сборке (подложена папка-проба) обязана дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
proverit() { # $1 — папка сборки; печатает причину и возвращает 1 при провале
  local w=$1 d kb
  [ -f "$w/index.html" ] && [ -f "$w/three.module.min.js" ] || { echo "  нет index.html или three.js в $w"; return 1; }
  for d in "$w"/*/; do [ -d "$d" ] || continue; d=$(basename "$d")
    case " ik shrift zvuki " in *" $d "*) ;; *) echo "  в приложение попала проба $d/"; return 1; esac; done
  kb=$(du -sk "$w" | cut -f1); [ "$kb" -lt 6144 ] || { echo "  сборка $kb КБ, больше 6 МБ"; return 1; }
  echo "  сборка: $(find "$w" -type f | wc -l | tr -d ' ') файлов, $kb КБ, папки: $(cd "$w" && ls -d */ 2>/dev/null | tr -d '/' | tr '\n' ' ')"
}
# оба варианта игры: основная /neon/ и копия «Свободный выстрел» (IGRA=svobodno) — смена игры не требует других правок
WWW=$T/www bash app/sobrat.sh >"$T/log" 2>&1 || { cat "$T/log"; echo "ПРОВАЛ: sobrat.sh упал"; exit 1; }
proverit "$T/www" || { echo "ПРОВАЛ: sobrat"; exit 1; }
IGRA=svobodno WWW=$T/svob bash app/sobrat.sh >"$T/log" 2>&1 || { cat "$T/log"; echo "ПРОВАЛ: sobrat.sh упал (IGRA=svobodno)"; exit 1; }
proverit "$T/svob" || { echo "ПРОВАЛ: sobrat (IGRA=svobodno)"; exit 1; }
cmp -s "$T/www/main.js" "$T/svob/main.js" && { echo "ПРОВАЛ: IGRA=svobodno собрал основную игру"; exit 1; }
# паспорт приватности
P=app/ios/App/App/PrivacyInfo.xcprivacy
python3 -c "import plistlib,sys; d=plistlib.load(open(sys.argv[1],'rb')); assert d['NSPrivacyTracking'] is False; assert d['NSPrivacyAccessedAPITypes']" "$P" \
  || { echo "ПРОВАЛ: $P не читается или пуст"; exit 1; }
grep -q "PrivacyInfo.xcprivacy in Resources" app/ios/App/App.xcodeproj/project.pbxproj || { echo "ПРОВАЛ: PrivacyInfo не в ресурсах Xcode"; exit 1; }
# самопроверка: подложенная проба обязана дать красное
cp -r "$T/www" "$T/plohaya"; mkdir -p "$T/plohaya/svobodno"; : > "$T/plohaya/svobodno/index.html"
if proverit "$T/plohaya" >/dev/null; then echo "ПРОВАЛ: самопроверка — сборка с пробой прошла"; exit 1; fi
echo "  самопроверка: сборка с подложенной пробой — красное, как надо"
echo "sobrat: ок"
