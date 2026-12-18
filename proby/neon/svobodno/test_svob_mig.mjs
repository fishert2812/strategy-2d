// Сторож «Мига» (mig.js, neon.json → svob.mig, design/neon_svobodno/ariz_mig_1812.md): перелом у Ядра слышно и видно — от руки, без замедлений.
// node proby/neon/svobodno/test_svob_mig.mjs — без браузера, ≈ 6 с. Поля руками: «Вдох» (залп по весу берёт Ядро и входит), тон по остатку к октаве, «Выдох» (спасла моя подмога), «Щит треснул» (одно начало Осады, у ученика — ноль).
// Роботы с дрожью руки (noch_1812/prikoly/r3/mig_zamer.mjs): частоты в коридорах, партии с «Мигом» и без совпадают (боя он не трогает). Крючки в main.js и shchit.js на месте.
// Самопроверка: на нарочно сломанных числах проверки полей обязаны дать красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, bronya, vesVoina, rPop } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { sozdat } from './mig.js';
import { boj, svod, udivlenie } from '../../../design/neon_svobodno/noch_1812/prikoly/r3/mig_zamer.mjs';
const T0 = Date.now(), RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (pravka = null) => { const P = primenit(RAW, vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; delete P.sshibka; if (pravka) pravka(P); return P; };
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
// id: 0 моё Ядро (0, −5.6), 1 Ядро соперника (0, 5.6), 2 моя (−2, −3) n 40, 3 ничья (2, 0)
const POLE = { doma: [[-2, -3, 'korzina', 40, 0, 1], [2, 0, 'korzina', 6, 0, 0]] };
const pole = P => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; return S; };
const mig = (S, P) => { const zv = []; const M = sozdat({ S: () => S, P: () => P, zvuk: (imya, f0) => zv.push([imya, f0]), kolco() {}, tryaska() {}, otklik() {}, CV: [0, 1, 2], drozh: () => true }); M.zv = zv; return M; };
const iskra = (S, h, vlad, L, id) => { const w = { id: S.sled++, vlad, x: h.x, y: h.y - Math.sign(h.y) * L, ux: 0, uy: Math.sign(h.y), sk: 2.4, cel: h.id, v: h.id }; S.voiny.push(w); return w; };

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, C = P.svob.mig;
  // 1. «Вдох»: моих искр по весу ровно на взятие, ближняя у края щита — да; на одну меньше — нет; чужие — нет; далёкий залп — нет
  const vdoh = (n, vlad = 1, L = null) => { const S = pole(P), h = S.doma[1]; h.n = 10; const M = mig(S, P), R = rPop(P, h); for (let k = 0; k < n; k++) iskra(S, h, vlad, L ?? R + 0.2 + k * 0.05); M.kadr(0); return M.vid().vdoh; };
  { const S = pole(P), h = S.doma[1]; h.n = 10; const w = { vlad: 1, usil: 1 }, N = Math.ceil((Math.floor(10 * bronya(S, P, h)) + 1) * C.vdoh.zapas / vesVoina(P, w, h));
    nado(vdoh(N) === 1, `«Вдох» молчит: ${N} моих искр берут Ядро на 10 и входят`); nado(vdoh(N - 1) === 0, `«Вдох» на ${N - 1} искрах — их не хватает`);
    nado(vdoh(N, 2) === 0, '«Вдох» от чужих искр в чужое Ядро'); nado(vdoh(N, 1, rPop(P, h) + 4) === 0, '«Вдох» на залпе, которому лететь ещё 1,5 с'); }
  // 2. Тон по остатку: удары по чужому Ядру 10 → 0 звучат всё выше, последний — октава от первого тона серии
  { const S = pole(P), h = S.doma[1], M = mig(S, P), f = []; for (let o = 10; o >= 0; o--) { const e = { tip: 'udar', dom: 1, vlad: 1, ost: o }; M.sob(e, h); M.ton(h, e); S.t += 0.1; } for (const [i, q] of M.zv.entries()) if (q[0] === 'mig_ost') f.push(q[1]);
    nado(f.length === 11 && f.every((x, k) => !k || x > f[k - 1]) && Math.abs(f[10] / C.ostatok.ton[0] - 2) < 0.01, `тон по остатку не идёт вверх к октаве: ${f.map(x => x.toFixed(0)).join(' ')}`);
    const M2 = mig(S, P); nado(!M2.ton(S.doma[0], { tip: 'udar', dom: 0, vlad: 2, ost: 3 }), 'тон остатка звучит на ударе соперника по моему Ядру'); }
  // 3. «Выдох»: удар соперника оставил Ядру 1, моя подмога пришла, чужих искр нет — да; без подмоги — нет; остаток 20 — нет; пока летит чужая искра — ждёт
  const vydoh = (ost, podm, chuzh = false) => { const S = pole(P), A = S.doma[0], M = mig(S, P); M.sob({ tip: 'udar', dom: 0, vlad: 2, ost }, A); S.t += 0.3; if (podm) M.sob({ tip: 'podmoga', dom: 0, vlad: podm }, A); const w = chuzh ? iskra(S, A, 2, 1.5) : null; M.kadr(0.03); const v0 = M.vid().vydoh; if (w) { S.voiny.length = 0; S.t += 0.2; M.kadr(0.03); } S.t += 2; M.kadr(0.03); return [v0, M.vid().vydoh, M.zv.some(q => q[0] === 'mig_vydoh')]; };
  { const a = vydoh(1, 1); nado(a[0] === 1 && a[1] === 1 && a[2], `«Выдох» молчит: Ядро 1, моя подмога пришла (${a})`); nado(vydoh(1, 0)[1] === 0, '«Выдох» без подмоги'); nado(vydoh(20, 1)[1] === 0, '«Выдох» на Ядре 20 — спасать было нечего');
    nado(vydoh(1, 2)[1] === 0, '«Выдох» от подмоги соперника'); const c = vydoh(1, 1, true); nado(c[0] === 0 && c[1] === 1, `«Выдох» не ждёт чужую искру у Ядра или не звучит после неё (${c})`); }
  // 4. «Щит треснул»: у соперника 5 искр против моих 55 — за 6 с одно начало Осады у него и ни одного у меня; у ученика моё Ядро не гаснет
  const osada = (pravka) => { const S = pole(P), M = mig(S, P); pravka(S); for (let k = 0; k < 60; k++) { shag(S, P, 0.1); S.sob.length = 0; M.kadr(0.1); } return M.vid().osada; };
  { const o = osada(S => { S.doma[1].n = 5; }); nado(o[2] === 1 && o[1] === 0, `Осада соперника: начал ${o[2]} (нужно 1), у меня ${o[1]}`);
    const Pu = { ...P, uchenik: 30 }, S = pole(Pu), M = mig(S, Pu); S.doma[0].n = 3; S.doma[2].n = 1; S.doma[2].vlad = 2; S.doma[2].n = 40; for (let k = 0; k < 60; k++) { shag(S, Pu, 0.1); S.sob.length = 0; M.kadr(0.1); }
    nado(M.vid().osada[1] === 0 || !(P.svob.osada.uchenik === false), `у ученика Осада легла на моё Ядро ${M.vid().osada[1]} раз`); }
  return bed; }

{ const P = cfg(); ok(!!(P.svob && P.svob.mig && P.svob.mig.vkl), 'в neon.json нет svob.mig или он выключен'); for (const b of pravilo(P)) ok(false, b);
  // Без vkl «Мига» нет: ни звука, ни счёта
  { const P0 = cfg(Q => { Q.svob.mig.vkl = false; }), S = pole(P0), M = mig(S, P0); M.sob({ tip: 'udar', dom: 1, vlad: 1, ost: 0 }, S.doma[1]); ok(!M.ton(S.doma[1], { tip: 'udar', vlad: 1, ost: 0 }) && M.vid() === null, 'при vkl: false «Миг» звучит'); }
  // Роботы с дрожью руки: частоты и «боя не трогает»
  const z = [], z0 = []; for (const [a, b] of [['Z12', 'Z12'], ['R', 'R']]) for (let i = 0; i < 15; i++) { z.push(boj(P, i, a, b, true, 90)); if (i < 6) z0.push([z.at(-1), boj(P, i, a, b, false, 90)]); }
  const s = svod(z), u = udivlenie(z), pr = x => (100 * x).toFixed(0) + ' %';
  console.log(`  роботы (${z.length} боёв): «Вдох» в ${pr(s.vdoh)} боёв (в победах ${pr(s.vdohPob)}, вне побед ${s.vdohBezPob.toFixed(2)} на бой), сорвалось ${s.sorv.toFixed(2)}; «Выдох» в ${pr(s.vydoh)} боёв; Осада ${s.osada.toFixed(2)} начала на бой; удивление последней трети ${u.tret.toFixed(3)}`);
  ok(s.vdohPob >= 0.7, `«Вдох» перед победой только в ${pr(s.vdohPob)} — миг не случается`); ok(s.vdohBezPob <= 1, `«Вдох» без взятия ${s.vdohBezPob.toFixed(2)} на бой — дрожит впустую`);
  ok(s.vydohNa <= 2, `«Выдох» ${s.vydohNa.toFixed(2)} на бой — звенит на каждый тычок`); ok(s.osada <= 2 && s.osadaMax <= 3, `Осада трещит ${s.osada.toFixed(2)} на бой (наиб. ${s.osadaMax}) — дребезг`);
  ok(z0.every(([a, b]) => a.itog === b.itog && a.t === b.t && a.sily.join() === b.sily.join()), '«Миг» изменил ход партии — он только вид');
  // Крючки: main.js зовёт mig.js, оболочка щита берёт mash
  const MJ = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), SJ = readFileSync(new URL('./shchit.js', import.meta.url), 'utf8');
  for (const k of ["import('./mig.js", 'MIG.sob(e, d)', 'MIG.ton(d, e)', 'MIG.kadr(dt)', 'mash: c => MIG.mash(c)']) ok(MJ.includes(k), 'в main.js нет крючка ' + k);
  ok(SJ.includes('K.mash(c)'), 'оболочка щита не слушает «Миг» (shchit.js → K.mash)');
  ok(!/setTimeout|setInterval|blur\(|style\.filter|backdrop/.test(readFileSync(new URL('./mig.js', import.meta.url), 'utf8')), 'в mig.js таймер или размытие — нагрев');
  // Самопроверка: сломанные числа обязаны дать красное
  const Slom = cfg(Q => { const C = Q.svob.mig; C.vdoh.zapas = 0.5; C.vdoh.t_vhod_s = 9; C.vydoh.ost_max = 99; C.osada.nach = 0; C.ostatok.ton[0] = 0; }), sb = pravilo(Slom).length;
  ok(sb >= 4, 'самопроверка: на сломанных числах проверки зелёные (' + sb + ' провалов)'); }

const s = ((Date.now() - T0) / 1000).toFixed(1); ok(+s <= 15, `сторож шёл ${s} с — дольше 15`);
console.log(oshibok ? `test_svob_mig: ${oshibok} из ${shagov} проверок красные (${s} с)` : `test_svob_mig: все ${shagov} проверок зелёные (${s} с)`); process.exit(oshibok ? 1 : 0);
