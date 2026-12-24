// «Бросок»: от стены удар тем сильнее, чем резче бросок, прямой всегда обычный, перелив долетает сквозь свои планеты, поля открывают дорогу к Ядру взятой планетой. АРИЗ: design/rezhimy_2212/ariz_brosok_otskok_2412.md
import { readFileSync } from 'fs'; import * as B from './rezhimy/boj.js'; import { vystrely } from './rezhimy/ishod_zalpa.js';
const K = JSON.parse(readFileSync(new URL('rezhimy/rezhimy.json', import.meta.url))), pasport = []; let plokho = 0;
const ok = (chto, da, est) => { pasport.push(`${da ? 'ok' : 'ПРОВАЛ'}  ${chto}: ${est}`); if (!da) plokho++; };
const pole = (KK, ...pl) => { const S = B.novyj(KK, 'brosok', 1, 0.5); S.bezBota = true; S.r = B.rng(3); S.pl = pl.map(([x, y, vlad, n], id) => ({ id, x, y, tip: 'pl', vlad, n, r: 0.7, rost: 0, potolok: 60, zar: -9, och: [], udar: 0, zamah: 0 })); return S; };
const dolet = (S, s = 4) => { for (let t = 0; t < s * 60; t++) B.shag(S, 1 / 60); return S; };

// Сколько снимет залп из 20 искр прямо и от стены, рукой со скоростью sk клеток в секунду. Зеркальная точка цели даёт точный отскок.
const snyal = (KK, stena, sk) => { const S = pole(KK, [0, -3, 1, 40], [0, 3, 2, 60]), [v] = vystrely(KK, 'brosok', { ist: [S.pl[0]], kuda: null, d: S.pl[0], vx: stena ? KK.pole.shir : 0, vy: 6, sk }, { x: 0, y: 0 }); B.zalp(S, v.id, v.ux, v.uy, { ...v.o, shir: 0.001 }); dolet(S); return Math.round((60 - S.pl[1].n) * 10) / 10; };
const RU = K.brosok.udar_ruka, sr = (RU[0] + RU[1]) / 2, pr = [RU[0], sr, RU[1]].map(v => snyal(K, false, v)), st = [RU[0], sr, RU[1]].map(v => snyal(K, true, v)), slom = snyal({ ...K, brosok: { ...K.brosok, ot_steny: [1, 1] } }, true, RU[1]);
ok('прямой удар от скорости руки не зависит', pr.every(v => v === 20), pr.join(', ')); ok('от стены: вялый как прямой, дальше чем резче, тем сильнее', Math.abs(st[0] - 20) < 0.1 && st[1] > st[0] + 4 && st[2] > st[1] + 4 && Math.abs(st[2] - 20 * K.brosok.ot_steny[1]) < 0.1, st.join(', ')); ok('самопроверка: стена без прибавки поймана', !(slom > 24), slom);

// Перелив рукой: палец отпущен на дальней своей планете, на дороге стоит другая своя.
const pereliv = bezMetki => { const S = pole(K, [0, -5, 1, 40], [0, -1, 1, 10], [0, 3, 1, 10]), ruk = { ist: [S.pl[0]], kuda: S.pl[2], d: S.pl[0], vx: 0, vy: 0, sk: 0 }; for (const v of vystrely(K, 'brosok', ruk, { x: 0, y: 3 })) B.zalp(S, v.id, v.ux, v.uy, { ...v.o, svoja: bezMetki ? undefined : v.o.svoja }); dolet(S); return Math.round(S.pl[2].n - 10); };
const doshlo = pereliv(false), bylo = pereliv(true); ok('перелив сквозь свою', doshlo >= 19, `дошло ${doshlo} из 20`); ok('самопроверка: прежний перелив пойман', bylo < 5, `дошло ${bylo}`);

// Хвост залпа остаётся во взятой планете, а не летит сквозь неё дальше.
{ const S = pole(K, [0, -5, 1, 40], [0, -1, 0, 6], [0, 4, 2, 60]); for (const v of vystrely(K, 'brosok', { ist: [S.pl[0]], kuda: null, d: S.pl[0], vx: 0, vy: 10, sk: 20 }, { x: 0, y: 0 })) B.zalp(S, v.id, v.ux, v.uy, v.o); dolet(S); ok('хвост во взятой планете', S.pl[1].vlad === 1 && S.pl[1].n >= 14 && S.pl[2].n > 59, `взятая ${Math.round(S.pl[1].n)}, дальняя ${Math.round(S.pl[2].n)}`); }

// Поля: симметричны, планеты не слиплись, на старте Ядро закрыто с обеих стен, после взятия своих ближних — открывается.
const lico = M => { const S = B.novyj({ ...K, brosok: { ...K.brosok, karty: [M] } }, 'brosok', 1, 0.5), zakryto = !B.otStoroni(S, S.pl[0], S.pl[1]), tesno = Math.min(...S.pl.flatMap((a, i) => S.pl.slice(i + 1).map(b => B.dal(a, b) - a.r - b.r))); for (const d of S.pl) if (!d.vlad) d.vlad = 1; return { zakryto, tesno, otkroetsya: !!B.otStoroni(S, S.pl[0], S.pl[1]) }; };
for (const M of K.brosok.karty) { const l = lico(M); ok('поле ' + M.id, l.zakryto && l.otkroetsya && l.tesno > 0.12, `старт ${l.zakryto ? 'закрыт' : 'ОТКРЫТ'}, откроется ${l.otkroetsya}, просвет ${l.tesno.toFixed(2)}`); }
for (const M of K.brosok.karty) { const kr = Math.max(...M.pl.map(p => p[2])); ok('крепость ' + M.id, kr >= 18, `${kr} искр`); }
ok('самопроверка: пустое поле поймано', !lico({ id: 'пустое', pl: [[0, -2, 5]] }).zakryto, 'открыто');

// Равные соперники сами выбирают стену: доля чужих планет, взятых отскоком.
const boi = KK => { let o = 0, v = 0, t = [], w = [0, 0, 0]; for (let i = 0; i < 42; i++) { const S = B.novyj(KK, 'brosok', i + 1, 0.6); S.r = B.rng(i * 13 + 5); S.bezBota = true; while (!S.itog && S.t < 150) { for (const k of i % 2 ? [1, 2] : [2, 1]) B.bot(S, k, 1 / 60); B.shag(S, 1 / 60); for (const e of S.sob) if (e.tip === 'zahvat' && e.byl) { v++; if (e.otsk) o++; } S.sob.length = 0; } t.push(S.t); w[S.itog]++; } t.sort((a, b) => a - b); return { d: o / v, t: t[21], w }; };
const b = boi(K); ok('стена нужна в бою', b.d > 0.2 && b.t > 30 && b.t < 70 && !b.w[0], `от стены ${(100 * b.d).toFixed(0)} %, бой ${b.t.toFixed(0)} с, стороны ${b.w[1]}:${b.w[2]}, без конца ${b.w[0]}`);
console.log(pasport.join('\n')); console.log(`Итог: ${pasport.length - plokho} из ${pasport.length}`); process.exit(plokho ? 1 : 0);
