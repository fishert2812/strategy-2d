# Общая часть самопроверок (40_selftest, selftest_arhiv.sh): копия репозитория и case_ — поломка, шаг, ожидание. Подключать через «.».
ROOT=$(pwd); fail=0
WT=$(mktemp -d)/wt
git worktree add -q --detach "$WT" HEAD 2>/dev/null || { echo "  selftest: не создать копию"; exit 1; }
git update-ref refs/remotes/origin/selftest-base HEAD
cleanup() { git -C "$ROOT" worktree remove --force "$WT"; git -C "$ROOT" update-ref -d refs/remotes/origin/selftest-base; }
trap cleanup EXIT
# case <имя> <шаг> <ждём: red|green> <команды поломки>
case_() {
  local name=$1 step=$2 want=$3; shift 3
  (cd "$WT" && git reset -q --hard HEAD && git clean -qfd && eval "$*" &&
   git -c user.name=selftest -c user.email=selftest@local commit -qam selftest --allow-empty >/dev/null)
  # поломка, которая не изменила ни одного файла (код ушёл из-под sed), ничего не проверяет: это провал самопроверки, а не «зелёный сторож»
  if [ "$want" = red ] && [ -z "$(cd "$WT" && git diff --name-only origin/selftest-base HEAD)" ]; then
    echo "  SELFTEST: $name — поломка не легла (sed не нашёл код), сторож не проверен"; fail=1
    (cd "$WT" && git reset -q --hard origin/selftest-base); return; fi
  (cd "$WT" && BASE_REF=selftest-base bash "$ROOT/tools/checks/$step" >/dev/null 2>&1); rc=$?
  (cd "$WT" && git reset -q --hard selftest-base 2>/dev/null || git reset -q --hard origin/selftest-base)
  got=green; [ $rc -ne 0 ] && got=red
  if [ "$got" = "$want" ]; then echo "  ок: $name ($want)"; else echo "  SELFTEST: $name — ждали $want, а вышло $got"; fail=1; fi
}
