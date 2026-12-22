#!/usr/bin/env bash
# web_pr: у каждого PR свой адрес на телефоне до слияния (…/pr/<N>/neon/svobodno/, доска design/doska.md, строка 1).
# Собираем tools/web/pr_sborka.sh во временную папку: игра, three.js и version.txt лежат там, где их ищет main.js (../../),
# приставка сохранений и метка пробы свои (проба не портит прогресс игрока), а выкладка main не стирает папки pr/.
# Самопроверка: на нарочно испорченной сборке (приставка осталась «sv_») та же проверка обязана дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
proverit() { # $1 — корень сайта, $2 — номер PR
  local d="$1/pr/$2" g="$1/pr/$2/neon/svobodno"
  [ -f "$g/index.html" ] && [ -f "$g/main.js" ] || { echo "  нет игры в $g"; return 1; }
  [ -s "$d/zaplyv/three.module.min.js" ] || { echo "  нет ../../zaplyv/three.module.min.js"; return 1; }
  [ -s "$d/version.txt" ] || { echo "  нет ../../version.txt"; return 1; }
  grep -q "var P = 'sv_pr$2_'" "$g/proba.js" || { echo "  приставка сохранений общая с игрой: проба испортит прогресс игрока"; return 1; }
  grep -q "imya: 'svobodno_pr$2'" "$g/proba.js" || { echo "  метка пробы общая: партии пробы смешаются с партиями игры в журнале"; return 1; }
  echo "  заказали: PR $2 -> pr/$2/neon/svobodno/; получили: $(find "$g" -type f | wc -l | tr -d ' ') файлов, версия $(cat "$d/version.txt"), приставка sv_pr$2_"
}
bash tools/web/pr_sborka.sh 9999 0123456789abcdef "$T/site" >"$T/log" 2>&1 || { cat "$T/log"; echo "ПРОВАЛ: pr_sborka.sh упал"; exit 1; }
proverit "$T/site" 9999 || { echo "ПРОВАЛ: web_pr"; exit 1; }
[ "$(cat "$T/site/pr/9999/version.txt")" = 0123456 ] || { echo "ПРОВАЛ: version.txt не sha PR"; exit 1; }
bash tools/web/pr_sborka.sh 12x abc "$T/site" >/dev/null 2>&1 && { echo "ПРОВАЛ: номер PR «12x» принят"; exit 1; }
# самопроверка
cp -r "$T/site" "$T/isp"; cp proby/neon/svobodno/proba.js "$T/isp/pr/9999/neon/svobodno/proba.js"
proverit "$T/isp" 9999 >/dev/null && { echo "ПРОВАЛ: самопроверка — общая приставка сохранений не поймана"; exit 1; }
# выкладка main возвращает папки pr/ до своего пуша, а web_pr не пушит силой
grep -q 'bash tools/web/vylozhit_main.sh out/site' .github/workflows/web.yml || { echo "ПРОВАЛ: web.yml выкладывает не через vylozhit_main.sh"; exit 1; }
# Сцена 22.12: между чтением ветки и пушем main проба PR 2 записала свою папку. Подставной git делает это перед первым пушем main.
(
  R=$T/pages.git; git init -q --bare "$R"; export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
  proba() { rm -rf "$T/k"; git clone -q "$R" "$T/k" -b pages 2>/dev/null || git init -q -b pages "$T/k"; mkdir -p "$T/k/pr/$1"; echo "$1" > "$T/k/pr/$1/f"; git -C "$T/k" add -A; git -C "$T/k" commit -qm "$1"; git -C "$T/k" push -q "$R" pages; }
  proba 1; NAST=$(command -v git); mkdir -p "$T/gb" "$T/main"; echo novyj > "$T/main/version.txt"
  export R T NAST; export -f proba
  printf '%s\n' '#!/usr/bin/env bash' 'case " $* " in *" push "*) [ -f "$T/bylo" ] || { touch "$T/bylo"; PATH=${PATH#*:} proba 2; } ;; esac' 'exec "$NAST" "$@"' > "$T/gb/git"; chmod +x "$T/gb/git"
  o=$(PATH=$T/gb:$PATH PAUZA_S=0 bash tools/web/vylozhit_main.sh "$T/main" "$R" pages 2>/dev/null)
  f=$(git -C "$R" ls-tree -r --name-only pages | tr '\n' ' ')
  [ "$o" = "main выложен, попытка 2" ] && [ "$f" = "pr/1/f pr/2/f version.txt " ] || { echo "ПРОВАЛ: столкновение main и пробы: «$o», в ветке: $f"; exit 1; }
  OTKRYTY="2 7 " PAUZA_S=0 bash tools/web/vylozhit_main.sh "$T/main" "$R" pages >/dev/null 2>&1
  z=$(git -C "$R" ls-tree -r --name-only pages | tr '\n' ' '); [ "$z" = "pr/2/f version.txt " ] || { echo "ПРОВАЛ: открыт только PR 2, а в ветке: $z"; exit 1; }
  echo "  закрытый PR 1 убран: $z"
  # склад: проба 5 ждёт выкладки, 6 уже закрыта; сайт занят — ничего не пишем, свободен — кладём 5 рядом с игрой
  rm -rf "$T/k"; git init -q -b web-proby "$T/k"; mkdir -p "$T/k/pr/5" "$T/k/pr/6"; touch "$T/k/pr/5/f" "$T/k/pr/6/f"; git -C "$T/k" add -A; git -C "$T/k" commit -qm s; git -C "$T/k" push -q "$R" web-proby
  mkdir -p "$T/zb"; printf '%s\n' '#!/usr/bin/env bash' 'case "$2" in *"/runs?per_page=40") echo "$ZANYAT" ;; esac' > "$T/zb/gh"; chmod +x "$T/zb/gh"
  pr() { ZANYAT=$1 PATH=$T/zb:$PATH GITHUB_REPOSITORY=a/b ZHDAT_S=1 ZHDAT_SHAG_S=1 OTKRYTY="2 5" bash tools/web/vylozhit_proby.sh "$R" pages 2>/dev/null | tail -1; git -C "$R" ls-tree -r --name-only pages | tr '\n' ' '; }
  a=$(pr 1); b=$(pr 0)
  [ "$a" = $'пробы заберёт следующая выкладка\npr/2/f version.txt ' ] && [ "$b" = $'пробы выложены, попытка 1\npr/2/f pr/5/f version.txt ' ] || { echo "ПРОВАЛ: склад проб: занято «$a», свободно «$b»"; exit 1; }
  echo "  склад проб: сайт занят — не тронут; свободен — ${b//$'\n'/: }"
  echo "  проба записала раньше main: $o; в ветке: $f"
) || exit 1
# зелёная выкладка = игра на живом адресе: старая версия на сайте обязана дать красное
grep -q 'sajt_dohodit.sh "$SITE"' .github/workflows/web.yml || { echo "ПРОВАЛ: web.yml не сверяет живой адрес"; exit 1; }
mkdir -p "$T/zhivoj"; echo abc1234 > "$T/zhivoj/version.txt"
( cd "$T/zhivoj" && exec python3 -m http.server 8797 --bind 127.0.0.1 >/dev/null 2>&1 ) & HS=$!; sleep 1
d=$(RAZ=3 SHAG=1 NO_PROXY=127.0.0.1 bash tools/web/sajt_dohodit.sh http://127.0.0.1:8797 abc1234); n=$(RAZ=1 SHAG=0 NO_PROXY=127.0.0.1 bash tools/web/sajt_dohodit.sh http://127.0.0.1:8797 def5678) && n="зелёное: $n"; kill "$HS"
[[ "$d" == "сайт обновился: abc1234"* ]] && [[ "$n" == "ПРОВАЛ: сайт отдаёт «abc1234»"* ]] || { echo "ПРОВАЛ: сверка живого адреса: «$d», «$n»"; exit 1; }
echo "  живой адрес: своя версия — «$d»; старая — красное"
# выкладка main не отменяется следующим слиянием и ждёт конца своей публикации
python3 - <<'P' || exit 1
import re, sys
s = open('.github/workflows/web.yml', encoding='utf-8').read()
def plokho(s):
    web = s[s.index('\n  web:\n'):s.index('\n  webkit:\n')]
    return 'cancel-in-progress: false' not in web or 'TOLKO_PUBLIKACIYA=1' not in web or re.search(r'^concurrency:', s, re.M) is not None
if plokho(s): sys.exit('ПРОВАЛ: web.yml — новое слияние отменит идущую выкладку main')
if not plokho(s.replace('cancel-in-progress: false', 'cancel-in-progress: true')): sys.exit('ПРОВАЛ: самопроверка — отмена выкладки не поймана')
P
grep -qE 'push -q --force|8epzcj-web' .github/workflows/web_pr.yml && { echo "ПРОВАЛ: web_pr.yml пишет прямо в ветку Pages или пушит силой: публикация игры отменится"; exit 1; }
grep -q 'bash tools/web/pr_sborka.sh "\$N" "\$SHA" out/sklad' .github/workflows/web_pr.yml || { echo "ПРОВАЛ: web_pr.yml не зовёт pr_sborka.sh"; exit 1; }
# проба ждёт свободного сайта (zhdat_vykladku.sh). Вместо GitHub — подставной gh: первые $T/zan ответов «идёт публикация», потом свободно.
grep -q 'web_proby.yml/dispatches' .github/workflows/web_pr.yml && grep -q 'actions: write' .github/workflows/web_pr.yml && grep -q 'vylozhit_proby.sh' .github/workflows/web_proby.yml || { echo "ПРОВАЛ: проба лежит на складе, а выложить её некому"; exit 1; }
mkdir -p "$T/bin"; cat > "$T/bin/gh" <<'G'
#!/usr/bin/env bash
case "$2" in *"/runs?per_page=40") k=$(cat "$ZAN"); [ "$k" -gt 0 ] && { echo $((k - 1)) > "$ZAN"; echo 1; } || echo 0 ;; *workflows/web.yml*) [ "${MAIN:-0}" = 1 ] && echo 7 || true ;; *"/runs/7/jobs") echo 0 ;; *) echo "неожиданный запрос $2" >&2; exit 1 ;; esac
G
chmod +x "$T/bin/gh"; zh() { echo "$1" > "$T/zan"; ZAN=$T/zan PATH=$T/bin:$PATH GITHUB_REPOSITORY=a/b ZHDAT_SHAG_S=1 ZHDAT_S=3 MAIN=${2:-0} bash tools/web/zhdat_vykladku.sh | tail -1; }
a=$(zh 0); b=$(zh 2); v=$(zh 99); g=$(zh 0 1); d=$(TOLKO_PUBLIKACIYA=1 zh 0 1)
[ "$a" = "сайт свободен, ждал 0 с" ] && [ "$b" = "сайт свободен, ждал 2 с" ] && [[ "$v" == *"дольше 3 с (идёт публикация)"* ]] && [[ "$g" == *"дольше 3 с (main собирает сайт)"* ]] && [ "$d" = "сайт свободен, ждал 0 с" ] || { echo "ПРОВАЛ: ожидание публикации: свободно «$a», занято дважды «$b», занято всегда «$v», main собирает «$g»"; exit 1; }
echo "  проба ждёт сайт: свободно «$a»; занято дважды «$b»; занято всегда «$v»; main собирает «$g»"
echo "web_pr: ок"
