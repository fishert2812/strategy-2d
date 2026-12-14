#!/usr/bin/env bash
# Режим проверки (справочник, раздел 3, «Три режима»). Шаг из tools/checks/ подключает этот файл и вызывает
# `run_in <режимы…> || exit 0`: в других режимах шаг печатает, что пропущен, и проходит.
#   full  — все шаги, со сторожем сторожей; раз в час на main (workflow full.yml, CHECK_FULL=1) и по запросу.
#   kniga — PR трогает только книгу и документы: только книжные шаги и сторожа, 2–3 минуты.
#   neon  — PR трогает только «Неон» и «Башни» (proby/neon, proby/bashni) и книгу: как fast, но без шагов 50–209
#           поставленных на паузу «Заплыва» и «Капли» (Роман 04.12: версии неона шли по 20 минут и падали на чужих тестах).
#   fast  — всё остальное: тесты, игра, кнопки, паспорт, без selftest; до 10 минут.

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
# Режим по списку изменённых файлов (stdin): пустой список или хоть один файл не из книги и не из неона — fast.
mode_of_files() {
  local f n=0 neon=0
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    n=$((n + 1)); if neon_file "$f"; then neon=1; elif ! kniga_file "$f"; then echo fast; return; fi
  done
  [ $n -eq 0 ] && { echo fast; return; }
  [ $neon = 1 ] && echo neon || echo kniga
}
# Шаги 50–209 — «Заплыв» и «Капля», на паузе с 01.12.
pauza_shag() { local n; n=$(basename "$1"); n=${n%%_*}; [[ "$n" =~ ^[0-9]+$ ]] && [ "$n" -ge 50 ] && [ "$n" -le 209 ]; }
# Режим коммита в main по списку его файлов (stdin): только neon или fast.
push_mode() { [ "$(mode_of_files)" = neon ] && echo neon || echo fast; }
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
run_in() {
  local m; m=$(check_mode)
  [ "$m" = full ] && return 0
  if [ "$m" = neon ]; then
    if pauza_shag "${BASH_SOURCE[1]:-}"; then echo "  пропущен: режим neon (правка только неона, шаг «Заплыва» или «Капли» на паузе)"; return 1; fi
    m=fast
  fi
  for want in "$@"; do [ "$m" = "$want" ] && return 0; done
  echo "  пропущен: режим $m (шаг идёт в режимах: full $*)"
  return 1
}
