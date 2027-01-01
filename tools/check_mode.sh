#!/usr/bin/env bash
# Режим проверки (справочник, раздел 3, «Три режима»). Шаг из tools/checks/ подключает этот файл и вызывает
# `run_in <режимы…> || exit 0`: в других режимах шаг печатает, что пропущен, и проходит.
#   full  — все шаги, со сторожем сторожей; раз в сутки на main (workflow full.yml, CHECK_FULL=1) и по запросу.
#   kniga — PR трогает только книгу и документы: только книжные шаги и сторожа, 2–3 минуты.
#   neon  — PR трогает только «Неон» и «Башни» (proby/neon, proby/bashni) и книгу: как fast, но без шагов 50–209
#           поставленных на паузу «Заплыва» и «Капли» (Роман 04.12: версии неона шли по 20 минут и падали на чужих тестах).
#   svob  — PR трогает только «Свободный выстрел» (proby/neon/svobodno), его шаги проверки (см. svob_file) и книгу: как neon, но ещё и без шагов 210–282
#           замороженной основной игры и её копий (18.12, доска design/doska.md, строка 3: 40 шагов из 56 проверяли
#           игру, которую правка не трогает, и давали 4 красных прогона из 7 за сутки). Шаг идёт, если в нём есть слово svobodno.
#   fast  — всё остальное: тесты, игра, кнопки, паспорт, без selftest; до 10 минут. Шаги 50–209 «Заплыва» и «Капли»
#           на паузе — только если правка трогает proby/zaplyv (см. pauza_nuzhna).

# Файлы, правка которых не меняет игру. Тексты игры (kniga/teksty_*.json) читает сама игра — это не книга.
kniga_file() {
  case "$1" in
    proby/zaplyv/kniga/teksty_*.json) return 1 ;;
    proby/zaplyv/kniga/*|docs/*|design/*|feedback/*|posts/*) return 0 ;;
    CHANGELOG.md|lessons.md|tasks.md|CLAUDE.md) return 1 ;;
    *.md) [[ "$1" != */* ]] ;;
    *) return 1 ;;
  esac
}
neon_file() { case "$1" in proby/neon/*|proby/bashni/*) return 0 ;; *) return 1 ;; esac; }
# Свои шаги копии (NNN_svob_*.sh), веса пачек, памятка исполнителю и список своих телефонов старую игру не меняют. 22.12: PR со своим
# тестом (2146–2149, 2151, 2152) уходил в fast и гонял 50 шагов замороженной игры — 2630 с из 4033.
svob_file() { case "$1" in proby/neon/svobodno/*|app/*|tools/checks/[0-9]*_svob_*.sh|tools/check_ves.txt|tools/logi_svoi.json|proby/neon/README_DLYA_ISPOLNITELYA.md) return 0 ;; *) return 1 ;; esac; }
# app/ — обёртка iPhone, в неё идёт только «Свободный выстрел» (276_sobrat). 22.12: main f61d2a3 ушёл в fast из-за одного
# app/proba/proba.js и покраснел на шаге старой игры (test_veter).
# Шаг основной игры «Неон» и её копий (210–282), который не проверяет «Свободный выстрел».
staraya_shag() { local n; n=$(basename "$1"); n=${n%%_*}; [[ "$n" =~ ^[0-9]+$ ]] && [ "$n" -ge 210 ] && [ "$n" -le 282 ] && ! grep -q svobodno "$1"; }
# Режим по списку изменённых файлов (stdin): пустой список или хоть один файл не из книги и не из неона — fast.
mode_of_files() {
  local f n=0 neon=0 svob=0
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    n=$((n + 1)); if svob_file "$f"; then svob=1; elif neon_file "$f"; then neon=1; elif ! kniga_file "$f"; then echo fast; return; fi
  done
  [ $n -eq 0 ] && { echo fast; return; }
  [ $neon = 1 ] && { echo neon; return; }
  [ $svob = 1 ] && echo svob || echo kniga
}
# Шаги 50–209 — «Заплыв» и «Капля», на паузе с 01.12.
pauza_shag() { local n; n=$(basename "$1"); n=${n%%_*}; [[ "$n" =~ ^[0-9]+$ ]] && [ "$n" -ge 50 ] && [ "$n" -le 209 ]; }
# Режим коммита в main по списку его файлов (stdin): только neon или fast.
push_mode() { case "$(mode_of_files)" in neon) echo neon ;; svob) echo svob ;; *) echo fast ;; esac; }
check_mode() {
  [ "${CHECK_FULL:-}" = 1 ] && { echo full; return; }
  [ -n "${CHECK_MODE:-}" ] && { echo "$CHECK_MODE"; return; }
  # Книжный режим только для PR (или у автора до PR). Коммит в main: fast, кроме правки одного неона — она идёт
  # в режиме neon, как шла в своём PR (14.12: за 11–14.12 main красный 39 раз из 79, две трети провалов — шаткие
  # шаги «Капли» и «Заплыва» на паузе, которых правка неона не касалась). Полная проверка — full.yml.
  if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ]; then
    git rev-parse -q --verify HEAD^1 >/dev/null || { echo fast; return; }
    git diff --name-only HEAD^1 HEAD | push_mode; return
  fi
  local base=origin/${GITHUB_BASE_REF:-main}
  git rev-parse -q --verify "$base" >/dev/null || { echo fast; return; }
  git diff --name-only "$base"...HEAD | mode_of_files
}
# Шаги «Заплыва» и «Капли» на паузе (50–209) идут только в полной проверке (full.yml, раз в сутки на main)
# и в PR, который сам правит proby/zaplyv (15.12: на PR 2028 с правкой tools/ и .claude/ они дали 4 красные
# пачки подряд в разных местах, ни одна не от дифа; аудит 14.12 — 37 из 54 красных пачек от них).
zaplyv_file() { case "$1" in proby/zaplyv/*) return 0 ;; *) return 1 ;; esac; }
pauza_nuzhna() { # stdin: список изменённых файлов; да, если среди них есть «Заплыв» или «Капля»
  local f; while IFS= read -r f; do zaplyv_file "$f" && return 0; done; return 1
}
# Архив ночью (01.01, решение координатора; Роман 24.12: «Исправь чтобы блять не было старых проверок»). Код «Заплыва» и «Капли» не менялся с 03.12,
# а их шаткие шаги красили full шесть ночей подряд. Шаги 50–209 идут в full, только если архив или его проверки изменились: отпечаток файлов
# не равен записанному в tools/arhiv_otpechatok.txt. Правило держит шаг 24_arhiv_noch. Прогнать архив всё равно: ARHIV=1. Новый отпечаток писать после
# зелёного архива: . tools/check_mode.sh; arhiv_otpechatok > tools/arhiv_otpechatok.txt
arhiv_fajly() { git ls-files -s -- proby/zaplyv 'tools/web/*zaplyv*' 'tools/web/*kaplya*' 'tools/web/*dvizhok*' 'tools/web/*miganie*' tools/web/sravnenie.mjs 'tools/selftest_*.sh'
  git ls-files -s -- tools/checks | awk '{ n = $4; sub(/.*\//, "", n); if (n + 0 >= 50 && n + 0 <= 209) print }'; }
arhiv_otpechatok() { arhiv_fajly | git hash-object --stdin; }
arhiv_stoit() { # да, если архив тот же, что записан, и в рабочей папке не правлен
  [ "${ARHIV:-}" != 1 ] && [ -s tools/arhiv_otpechatok.txt ] && [ "$(arhiv_otpechatok)" = "$(cat tools/arhiv_otpechatok.txt)" ] && git diff --quiet -- proby/zaplyv tools/web tools/checks
}
izmeneno() { # список изменённых файлов, как его видит check_mode
  if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ]; then
    git rev-parse -q --verify HEAD^1 >/dev/null && git diff --name-only HEAD^1 HEAD; return 0
  fi
  local base=origin/${GITHUB_BASE_REF:-main}
  git rev-parse -q --verify "$base" >/dev/null && git diff --name-only "$base"...HEAD; return 0
}
run_in() {
  local m; m=$(check_mode)
  if [ "$m" = full ]; then
    if pauza_shag "${BASH_SOURCE[1]:-}" && arhiv_stoit; then echo "  пропущен: архив «Заплыва» и «Капли» не менялся, отпечаток $(cut -c1-8 tools/arhiv_otpechatok.txt) (ARHIV=1 — прогнать)"; return 1; fi
    return 0
  fi
  if [ "$m" = svob ]; then
    if staraya_shag "${BASH_SOURCE[1]:-}"; then echo "  пропущен: режим svob (правка только «Свободного выстрела», шаг проверяет основную игру)"; return 1; fi
    m=neon
  fi
  if [ "$m" = neon ]; then
    if pauza_shag "${BASH_SOURCE[1]:-}"; then echo "  пропущен: режим neon (правка только неона, шаг «Заплыва» или «Капли» на паузе)"; return 1; fi
    m=fast
  fi
  if [ "$m" = fast ] && pauza_shag "${BASH_SOURCE[1]:-}" && ! izmeneno | pauza_nuzhna; then
    echo "  пропущен: шаг «Заплыва» или «Капли» на паузе идёт в полной проверке (full) и при правке proby/zaplyv"; return 1
  fi
  for want in "$@"; do [ "$m" = "$want" ] && return 0; done
  echo "  пропущен: режим $m (шаг идёт в режимах: full $*)"
  return 1
}

# Системный Chrome на машине CI (образ GitHub от 07.12.2026) не даёт WebGL без явного флага: игра падает на
# «Error creating WebGL context», тесты видят один «Timeout». Шаги берут браузер из CHROME — подставляем обёртку
# с программным WebGL. Свой CHROME и браузеры Playwright (/opt/pw-browsers, ~/.cache/ms-playwright) не трогаем.
chrome_webgl() {
  [ -n "${CHROME:-}" ] && return 0
  ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1 && return 0
  local c w=${TMPDIR:-/tmp}/chrome_webgl_$(id -u).sh
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do
    [ -x "$c" ] || continue
    printf '#!/usr/bin/env bash\nexec %s --enable-unsafe-swiftshader "$@"\n' "$c" > "$w" && chmod +x "$w" && export CHROME=$w
    return 0
  done
}
chrome_webgl
