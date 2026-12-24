#!/usr/bin/env bash
# Старые копии игры на сайте играют без сети: bash tools/web/arhiv_bez_seti.sh <папка neon в собранном сайте>. Зовёт web.yml после копирования.
# Исходники и их тесты не трогаем: меняется только то, что ложится на сайт. «Свободный выстрел» (svobodno/) — живая игра, его не касаемся.
# 1. svyaz.js — единственный вход из сети: вместо него заглушка, игра видит «нет связи». 2. Из адреса уходит всё про друга и перенос прогресса.
set -eu
D=$(cd "$1" && pwd); n=0
for i in "$D"/index.html "$D"/*/index.html; do
  p=$(dirname "$i"); case "$p" in "$D/svobodno") continue ;; esac
  [ -f "$p/svyaz.js" ] || continue
  cat > "$p/svyaz.js" <<'J'
// Архивная копия: связи нет (tools/web/arhiv_bez_seti.sh). Живая игра — ../svobodno/
const net = (a, b, c, d, naSost) => { setTimeout(() => naSost && naSost('net'), 50); return { poslat: () => false, steret() {}, gotov: () => false, zakryt() {} }; };
export const svyaz = net, vkladki = net;
export const razbor = () => null; // копии с 24.12 берут из svyaz.js и её; писем нет, разбирать нечего
J
  python3 - "$i" <<'P'
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read(); a = '<meta charset="utf-8">'
assert s.count(a) == 1, p + ': нет места для чистки адреса'
s = s.replace(a, a + "\n<script>/* архив: из адреса остаются только простые настройки */ { const q = new URLSearchParams(location.search), net = ['drug', 'b', 'kopiya', 'pobej', 'im', 'imya', 'zov', 'svyaz', 'profil'], n = new URLSearchParams(); for (const [k, v] of q) if (!net.includes(k) && /^\\w+$/.test(k) && /^[\\w.,-]*$/.test(v)) n.set(k, v); if (n.toString() !== q.toString()) history.replaceState(null, '', location.pathname + (n.toString() ? '?' + n : '')); }</script>")
open(p, 'w', encoding='utf-8').write(s)
P
  n=$((n + 1))
done
[ "$n" -gt 0 ] || { echo "архив без сети: ни одной старой копии не нашёл"; exit 1; }
echo "архив без сети: копий $n"
