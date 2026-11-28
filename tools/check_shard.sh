#!/usr/bin/env bash
# Список шагов для check.sh. Без CHECK_SHARD — все шаги tools/checks/ по порядку.
# CHECK_SHARD=i/N (CI, check.yml): шаги раскладываются на N пачек равного веса, печатается пачка i. Каждая пачка идёт своим заданием CI
# одновременно с остальными: прогон 73 минуты превращается в N прогонов по 7–8 минут (правило 4.2: до 10 минут).
# Вес шага — секунды из прогона CI (tools/check_ves.txt, «имя секунды»); шага нет в списке — 20 с. Раскладка: самый тяжёлый шаг в самую лёгкую пачку.
# Каждый шаг попадает ровно в одну пачку — это проверяет шаг shardy (tools/checks/21_shardy.sh).
set -u
cd "$(dirname "$0")/.."
if [ -z "${CHECK_SHARD:-}" ]; then ls tools/checks/*.sh; exit 0; fi
ls tools/checks/*.sh | awk -v sh="$CHECK_SHARD" '
  BEGIN { split(sh, a, "/"); I = a[1] + 0; N = a[2] + 0; if (N < 1 || I < 1 || I > N) { print "CHECK_SHARD=" sh ": нужно i/N, 1 ≤ i ≤ N" > "/dev/stderr"; bad = 1; exit 1 }
    while ((getline l < "tools/check_ves.txt") > 0) { split(l, p, " "); w[p[1]] = p[2] + 0 } }
  { n = $0; sub(/.*\//, "", n); sub(/\.sh$/, "", n); sub(/^[0-9]+_/, "", n); F[NR] = $0; V[NR] = (n in w) ? w[n] : 20 }
  END { if (bad) exit 1
    for (k = 1; k <= NR; k++) { t = 0; for (j = 1; j <= NR; j++) if (!(j in vzyat) && (t == 0 || V[j] > V[t])) t = j; vzyat[t] = 1
      m = 1; for (b = 2; b <= N; b++) if (S[b] + 0 < S[m] + 0) m = b; S[m] += V[t]; if (m == I) moi[t] = 1 }
    for (k = 1; k <= NR; k++) if (k in moi) print F[k] }'
