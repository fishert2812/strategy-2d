#!/usr/bin/env bash
# Список шагов для check.sh. Без CHECK_SHARD — все шаги tools/checks/ по порядку.
# CHECK_SHARD=i/N (CI, check.yml): шаги раскладываются на N пачек равного веса, печатается пачка i. Каждая пачка идёт своим заданием CI
# одновременно с остальными: прогон 73 минуты превращается в N прогонов по 7–8 минут (правило 4.2: до 10 минут).
# Вес шага — секунды из прогона CI (tools/check_ves.txt, «имя секунды»); шага нет в списке — 20 с. Раскладка: самый тяжёлый шаг в самую лёгкую пачку.
# Новый шаг пишет вес у себя в шапке, «# вес: 25»: общий список не трогаем, и PR в нём не сталкиваются. Есть и там и там — верна шапка.
# Шаг, которому нужен другой шаг перед ним, пишет в шапке «# вместе с: имя» — оба идут в одну пачку, по порядку номеров.
# Каждый шаг попадает ровно в одну пачку — это проверяет шаг shardy (tools/checks/21_shardy.sh).
set -u
cd "$(dirname "$0")/.."
if [ -z "${CHECK_SHARD:-}" ]; then ls tools/checks/*.sh; exit 0; fi
# Шаг, который в этом режиме стоит (старая игра при правке копии, «Капля» на паузе), весит 0: иначе пачка, полная стоящих шагов, пуста, а соседняя идёт вдвое дольше.
# Отбор тот же, что в run_in (check_mode.sh): 50–209 — на паузе, 210–282 без слова svobodno — старая игра.
. tools/check_mode.sh; rezhim=$(check_mode); st=""; pz=""
case "$rezhim" in svob) st=1; pz=1 ;; neon) pz=1 ;; fast) izmeneno | pauza_nuzhna || pz=1 ;; full) arhiv_stoit && pz=1 ;; esac
stoyat=" $(ls tools/checks/*.sh | awk -v st="$st" -v pz="$pz" '{ n = $0; sub(/.*\//, "", n); n += 0 }
  pz && n >= 50 && n <= 209 { print; next }
  st && n >= 210 && n <= 282 { est = 0; while ((getline l < $0) > 0) if (l ~ /svobodno/) est = 1; close($0); if (!est) print }' | tr '\n' ' ')"
# Четыре шага сложности (tools/slozhnost.sh) без правки боя проходят за 0 с, а весят 1700: 25.12 пачка 1 шла 9 минут, пачка 6 — 29:44 при пределе 30.
bash tools/slozhnost.sh nuzhen >/dev/null; [ $? -ne 1 ] || stoyat="$stoyat$(ls tools/checks/*_svob_slozhnost_*.sh 2>/dev/null | tr '\n' ' ')"
[ "$rezhim" = full ] || stoyat="$stoyat$(ls tools/checks/*_selftest*.sh 2>/dev/null | tr '\n' ' ')" # самопроверки идут только ночью
ls tools/checks/*.sh | awk -v sh="$CHECK_SHARD" -v stoyat="$stoyat" '
  BEGIN { split(sh, a, "/"); I = a[1] + 0; N = a[2] + 0; if (N < 1 || I < 1 || I > N) { print "CHECK_SHARD=" sh ": нужно i/N, 1 ≤ i ≤ N" > "/dev/stderr"; bad = 1; exit 1 }
    while ((getline l < "tools/check_ves.txt") > 0) { split(l, p, " "); w[p[1]] = p[2] + 0 } }
  { n = $0; sub(/.*\//, "", n); sub(/\.sh$/, "", n); sub(/^[0-9]+_/, "", n); F[NR] = $0; V[NR] = index(stoyat, " " $0 " ") ? 0 : (n in w) ? w[n] : 20; G[NR] = NR; imya[n] = NR
    while ((getline l < $0) > 0) if (l ~ /^# вес: [0-9]/) { sub(/^# вес: /, "", l); if (V[NR]) V[NR] = l + 0 } else if (l ~ /^# вместе с: /) { sub(/^# вместе с: /, "", l); sub(/ .*/, "", l); s_kem[NR] = l } close($0) }
  END { if (bad) exit 1
    for (k in s_kem) { if (!(s_kem[k] in imya)) { print F[k] ": «вместе с: " s_kem[k] "» — такого шага нет" > "/dev/stderr"; exit 1 } G[k] = imya[s_kem[k]]; V[G[k]] += V[k]; V[k] = 0 } # связка весит как один шаг и идёт в пачку своего главного
    for (k = 1; k <= NR; k++) { t = 0; for (j = 1; j <= NR; j++) if (G[j] == j && !(j in vzyat) && (t == 0 || V[j] > V[t])) t = j; if (!t) break; vzyat[t] = 1
      m = 1; for (b = 2; b <= N; b++) if (S[b] + 0 < S[m] + 0) m = b; S[m] += V[t]; if (m == I) moi[t] = 1 }
    for (k = 1; k <= NR; k++) if (G[k] in moi) print F[k] }'
