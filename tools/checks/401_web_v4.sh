#!/usr/bin/env bash
# вес: 5
# web_v4: постоянная ссылка версии 4.0 (…/pr/v4/neon/svobodno/). Свои сохранения (sv_v4_) и метка журнала; при первом входе прогресс основной игры копируется, основная не меняется;
# закрытие PR папку не убирает. Самопроверка: сборка обычной пробы PR прогресс основной игры не берёт, и без строки v4 уборка стирает папку — обе обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
plokho() { echo "ПРОВАЛ: web_v4: $1"; exit 1; }
export SVOB_N=4321 # история в проверке бывает неполной
for n in v4 77; do bash tools/web/pr_sborka.sh $n 0123456789ab "$T/s" > "$T/log" 2>&1 || { cat "$T/log"; plokho "сборка $n упала"; }; done
G=$T/s/pr/v4/neon/svobodno
[ "$(cat "$G/versiya.txt")" = 4321 ] && grep -q "imya: 'svobodno_v4'" "$G/proba.js" || plokho "номер версии или метка журнала"
cat > "$T/p.js" <<'J'
const fs = require('fs'), vm = require('vm');
// вход: proba.js и память телефона; выход: память после входа и одной записи игры
function vhod(f, pam, polna) { class Storage { getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; } setItem(k, v) { if (polna && /^sv_v4_neon_/.test(k)) throw Error('полна'); this[k] = String(v); } removeItem(k) { delete this[k]; } key(i) { return Object.keys(this)[i]; } }
  Object.defineProperty(Storage.prototype, 'length', { get() { return Object.keys(this).length; } });
  const L = Object.assign(new Storage(), pam), w = { Storage, localStorage: L, sessionStorage: new Storage(), addEventListener() {}, performance: { getEntriesByType: () => [] }, setTimeout, name: '' }; w.window = w; vm.runInNewContext(fs.readFileSync(f, 'utf8'), w); L.setItem('neon_partij', '9'); return { L, chit: k => L.getItem(k) }; }
const [v4, pr] = process.argv.slice(2), B = '{"blok":7,"uroven":2,"boss":0}', O = { sv_neon_blok: B, sv_neon_partij: '5', sv_neon_logi: 'x', sv__gotovo: '1' }, nado = (v, t) => { console.log((v ? '  ok  ' : '  ПЛОХО  ') + t); if (!v) process.exitCode = 1; };
const a = vhod(v4, O); nado(a.chit('neon_blok') === B && a.L.sv_v4_neon_partij === '9', 'первый вход: место в походе взято из основной игры');
nado(a.L.sv_neon_blok === B && a.L.sv_neon_partij === '5' && !('sv_v4_neon_logi' in a.L), 'основная игра не тронута, журнал не скопирован');
const b = vhod(v4, { ...a.L, sv_neon_blok: '{"blok":9,"uroven":0,"boss":0}' }); nado(b.chit('neon_blok') === B, 'второй вход: свой прогресс, основная его не перезаписывает');
nado(vhod(v4, { sv_proba3_neon_blok: B }).chit('neon_blok') === B, 'в основной пусто: прогресс взят из пробы 3.0');
nado(vhod(v4, {}).chit('neon_blok') === null, 'новый телефон: пусто, игра с начала');
const p = vhod(v4, O, true); nado(p.L.sv_neon_partij === '5' && !('neon_partij' in p.L), 'память полна: основная игра всё равно не тронута');
nado(vhod(pr, O).chit('neon_blok') === null, 'самопроверка: обычная проба PR прогресс не берёт — проверка это видит');
J
node "$T/p.js" "$G/proba.js" "$T/s/pr/77/neon/svobodno/proba.js" || plokho "прогресс"
# уборка закрытых PR
( export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t; git init -q --bare "$T/r.git"; git init -q -b web-proby "$T/k"; mkdir -p "$T/k/pr/v4" "$T/k/pr/77"; touch "$T/k/pr/v4/f" "$T/k/pr/77/f"; git -C "$T/k" add -A; git -C "$T/k" commit -qm s; git -C "$T/k" push -q "$T/r.git" web-proby )
uborka() { rm -rf "$T/d"; mkdir "$T/d"; OTKRYTY="5" bash "$1" "$T/d" "$T/r.git"; ls "$T/d/pr" | tr '\n' ' '; }
sed 's/" v4 \$OTKRYTY "/" $OTKRYTY "/' tools/web/proby_iz_sklada.sh > "$T/lom.sh"; a=$(uborka tools/web/proby_iz_sklada.sh); b=$(uborka "$T/lom.sh")
[ "$a" = "v4 " ] && [ -z "$b" ] || plokho "уборка: осталось «$a», у сломанной «$b»"
echo "  ok  закрытый PR 77 убран, v4 остался; самопроверка: без строки v4 папка пропадает"
echo "web_v4: ок"
