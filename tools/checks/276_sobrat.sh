#!/usr/bin/env bash
# sobrat: в приложение для App Store идёт одна игра — «Свободный выстрел» (svobodno), без других копий-проб, и паспорт приватности на месте.
# Собираем app/sobrat.sh во временную папку: только папки ik/shrift/zvuki/rezhimy/kartiny/pauza2/menyu/nastr_ik/bez_pricela, меньше 7 МБ, есть index.html и three.js;
# PrivacyInfo.xcprivacy читается как plist и включён в ресурсы проекта Xcode.
# Родной запас прогресса (Zapas.swift, zapas.js) включён в проект; сценарий пробы PROBA_JS живёт только под #if DEBUG.
# Самопроверка: та же проверка на нарочно испорченной сборке (подложена папка-проба) и на коде без #if DEBUG обязана дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
proverit() { # $1 — папка сборки; печатает причину и возвращает 1 при провале
  local w=$1 d kb
  [ -f "$w/index.html" ] && [ -f "$w/three.module.min.js" ] || { echo "  нет index.html или three.js в $w"; return 1; }
  for d in "$w"/*/; do [ -d "$d" ] || continue; d=$(basename "$d")
    case " ik shrift zvuki rezhimy kartiny pauza2 menyu nastr_ik bez_pricela " in *" $d "*) ;; *) echo "  в приложение попала проба $d/"; return 1; esac; done
  python3 - "$w" <<'P' || return 1
# каждый файл, который код зовёт по относительному адресу, лежит внутри сборки (22.12 папка rezhimy/ в приложение не попала, и кнопки «Игры» в нём не было)
import pathlib, re, sys
w = pathlib.Path(sys.argv[1]).resolve(); n = 0; net = []
for f in w.rglob('*.js'):
    for a in re.findall(r"""(?:from\s*|import\(?\s*|new URL\(\s*)['"](\.{0,2}/?[\w./-]+\.(?:js|json|css))(?=['\"?])""", f.read_text(encoding='utf-8')):
        n += 1; c = (f.parent / a).resolve()
        if not c.is_relative_to(w) or not c.is_file(): net.append(f'{f.relative_to(w)} → {a}')
# картинки, названные в данных: путь от корня игры или от самого файла данных (23.12 фон боя kartiny/dal.webp в приложение не попадал)
for f in w.rglob('*.json'):
    for a in re.findall(r'"([\w./-]+\.webp)"', f.read_text(encoding='utf-8')):
        n += 1
        if not (w / a).is_file() and not (f.parent / a).is_file(): net.append(f'{f.relative_to(w)} → {a}')
if net or n < 20: sys.exit(f'  код зовёт файл, которого в сборке нет: {"; ".join(net) or "ссылок всего " + str(n)}')
print(f'  ссылок из кода {n}, все файлы на месте')
P
  kb=$(du -sk "$w" | cut -f1); [ "$kb" -lt 7168 ] || { echo "  сборка $kb КБ, больше 7 МБ"; return 1; } # 24.12: было 6 МБ; обложки игр в меню и записи уроков в настройках довели сборку до 6,4 МБ
  echo "  сборка: $(find "$w" -type f | wc -l | tr -d ' ') файлов, $kb КБ, папки: $(cd "$w" && ls -d */ 2>/dev/null | tr -d '/' | tr '\n' ' ')"
}
# оба варианта игры: по умолчанию «Свободный выстрел», прежняя основная игра — явным IGRA=neon; смена игры не требует других правок
WWW=$T/www bash app/sobrat.sh >"$T/log" 2>&1 || { cat "$T/log"; echo "ПРОВАЛ: sobrat.sh упал"; exit 1; }
proverit "$T/www" || { echo "ПРОВАЛ: sobrat"; exit 1; }
grep -qE "imya: ?['\"]svobodno['\"]" "$T/www/proba.js" 2>/dev/null || { echo "ПРОВАЛ: по умолчанию собран не «Свободный выстрел»"; exit 1; }
# пояснения для людей в приложение не едут (app/szhat.mjs); самопроверка: исходник с ними обязан дать красное
bez_poyasnenij() { ! grep -qE '"_[a-z]*" *:' "$1/neon.json" && ! grep -qE '^ *// ' "$1/main.js" "$1/sim.js"; }
bez_poyasnenij "$T/www" || { echo "ПРОВАЛ: в сборке остались пояснения — app/szhat.mjs не сработал"; exit 1; }
if bez_poyasnenij proby/neon/svobodno; then echo "ПРОВАЛ: самопроверка — исходник с пояснениями прошёл"; exit 1; fi
IGRA=neon WWW=$T/neon bash app/sobrat.sh >"$T/log" 2>&1 || { cat "$T/log"; echo "ПРОВАЛ: sobrat.sh упал (IGRA=neon)"; exit 1; }
proverit "$T/neon" || { echo "ПРОВАЛ: sobrat (IGRA=neon)"; exit 1; }
cmp -s "$T/www/main.js" "$T/neon/main.js" && { echo "ПРОВАЛ: IGRA=neon собрал ту же игру"; exit 1; }
grep -q "bash sobrat.sh" .github/workflows/ios.yml && ! grep -q "IGRA=" .github/workflows/ios.yml || { echo "ПРОВАЛ: ios.yml собирает не игру по умолчанию"; exit 1; }
# родной запас в проекте Xcode; сценарий пробы — только в сборке Debug
X=app/ios/App/App.xcodeproj/project.pbxproj
grep -q "Zapas.swift in Sources" $X && grep -q "zapas.js in Resources" $X || { echo "ПРОВАЛ: Zapas.swift или zapas.js не в проекте Xcode"; exit 1; }
v_debug() { awk '/^#if DEBUG/ { d = 1 } /^#endif/ { d = 0 } /PROBA_JS|Pisar\(/ { n++; if (!d) plokho = 1 } END { exit (n && !plokho) ? 0 : 1 }' "$1"; }
v_debug app/ios/App/App/CapacitorView.swift || { echo "ПРОВАЛ: сценарий пробы (PROBA_JS) вне #if DEBUG — попадёт в магазин"; exit 1; }
grep -v '^#if DEBUG' app/ios/App/App/CapacitorView.swift > "$T/bez.swift"
if v_debug "$T/bez.swift"; then echo "ПРОВАЛ: самопроверка — код без #if DEBUG прошёл"; exit 1; fi
# паспорт приватности
P=app/ios/App/App/PrivacyInfo.xcprivacy
python3 -c "import plistlib,sys; d=plistlib.load(open(sys.argv[1],'rb')); assert d['NSPrivacyTracking'] is False; assert d['NSPrivacyAccessedAPITypes']" "$P" \
  || { echo "ПРОВАЛ: $P не читается или пуст"; exit 1; }
grep -q "PrivacyInfo.xcprivacy in Resources" app/ios/App/App.xcodeproj/project.pbxproj || { echo "ПРОВАЛ: PrivacyInfo не в ресурсах Xcode"; exit 1; }
# самопроверка: подложенная проба обязана дать красное
cp -r "$T/www" "$T/plohaya"; mkdir -p "$T/plohaya/svobodno"; : > "$T/plohaya/svobodno/index.html"
if proverit "$T/plohaya" >/dev/null; then echo "ПРОВАЛ: самопроверка — сборка с пробой прошла"; exit 1; fi
rm -rf "$T/plohaya"; cp -r "$T/www" "$T/plohaya"; rm -rf "$T/plohaya/rezhimy"
if proverit "$T/plohaya" >/dev/null 2>&1; then echo "ПРОВАЛ: самопроверка — сборка без папки режимов прошла"; exit 1; fi
rm -rf "$T/plohaya"; cp -r "$T/www" "$T/plohaya"; rm -rf "$T/plohaya/kartiny"
if proverit "$T/plohaya" >/dev/null 2>&1; then echo "ПРОВАЛ: самопроверка — сборка без картины фона прошла"; exit 1; fi
echo "  самопроверка: сборка без картины фона и без папки режимов — красное, как надо"
echo "  самопроверка: сборка с подложенной пробой — красное, как надо"
echo "sobrat: ок"
