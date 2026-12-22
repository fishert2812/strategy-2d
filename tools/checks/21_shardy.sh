#!/usr/bin/env bash
# shardy: пачки CI (tools/check_shard.sh, check.yml) вместе дают все шаги tools/checks/ и каждый ровно один раз; число пачек в check.yml то же, что в CHECK_SHARD.
# Самопроверка: без одной пачки и с пачкой, взятой дважды, судья обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast kniga || exit 0
y=.github/workflows/check.yml
N=$(grep -oE 'CHECK_SHARD: \$\{\{ matrix\.shard \}\}/[0-9]+' $y | grep -oE '[0-9]+$')
M=$(grep -oE '^\s*shard: \[[0-9, ]+\]' $y | grep -oE '[0-9]+' | wc -l)
[ -n "$N" ] || { echo "  в $y нет CHECK_SHARD: \${{ matrix.shard }}/N"; exit 1; }
[ "$N" -eq "$M" ] || { echo "  в $y пачек в matrix $M, а CHECK_SHARD делит на $N"; exit 1; }
vse=$(ls tools/checks/*.sh | sort)
sud() { # $@ — номера пачек; пусто, если вместе они дают все шаги по одному разу
  local got; got=$(for i in "$@"; do CHECK_SHARD=$i/$N bash tools/check_shard.sh || echo "ошибка пачки $i"; done | sort)
  [ "$got" = "$vse" ] && return 0
  echo "пачки не равны списку шагов: $(diff <(echo "$vse") <(echo "$got") | grep -c '^[<>]') расхождений"; }
r=$(sud $(seq 1 "$N")); [ -z "$r" ] || { echo "  ПРОВАЛ test_shardy: $r"; exit 1; }
n=$(echo "$vse" | wc -l); echo "  ок test_shardy: $n шагов, $N пачек, каждый шаг ровно в одной (паспорт: в пачках $(for i in $(seq 1 "$N"); do CHECK_SHARD=$i/$N bash tools/check_shard.sh | wc -l; done | tr '\n' ' '))"
[ -n "$(sud $(seq 2 "$N"))" ] && [ -n "$(sud 1 $(seq 1 "$N"))" ] || { echo "  ПРОВАЛ test_shardy_samoproverka: потерянную или двойную пачку судья не заметил"; exit 1; }
echo "  ок test_shardy_samoproverka: без одной пачки и с двойной — красное"
# Вес в шапке шага («# вес: 100»): три шага, тяжёлый по шапке идёт в пачку один. Самопроверка: без строки веса все равны, и он уже не один.
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT; mkdir -p "$t/tools/checks"; cp tools/check_shard.sh tools/check_mode.sh "$t/tools/"; : > "$t/tools/check_ves.txt"
for i in 1 2 3; do echo '#!/usr/bin/env bash' > "$t/tools/checks/0${i}_p$i.sh"; done
s_vesom() { for i in 1 2; do (cd "$t" && CHECK_MODE=full CHECK_SHARD=$i/2 bash tools/check_shard.sh 2>/dev/null | tr '\n' ' '); done; }
bez=$(s_vesom); echo '# вес: 100' >> "$t/tools/checks/01_p1.sh"; so=$(s_vesom)
[ "$so" = "tools/checks/01_p1.sh tools/checks/02_p2.sh tools/checks/03_p3.sh " ] && [ "$so" != "$bez" ] || { echo "  ПРОВАЛ test_shardy_ves: вес из шапки не прочитан: с весом «$so», без веса «$bez»"; exit 1; }
echo "  ок test_shardy_ves: шаг с «# вес: 100» идёт в пачку один, без строки веса — в паре"
