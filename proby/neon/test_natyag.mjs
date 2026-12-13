// Проверка «Натяжения» (подстройка соперника): node proby/neon/test_natyag.mjs
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag } from './sim.js';
import * as NT from './natyag.js';
import { seriya, rezhimy, igroki, svod } from './progon_natyag.mjs';
const json = p => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const N = json('./natyag.json'), ORIG = json('../bashni/bashni.json');
let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } };

// 1. Сила — одно число: чем больше s, тем быстрее думает и реже ошибается. s = 0 и 1 — ступени 0 и 5 первой версии.
{ let prev = NT.bot(N, N.sila.s_min); for (let s = N.sila.s_min + 0.1; s <= N.sila.s_max; s += 0.1) { const b = NT.bot(N, s); ok(b.dumaet_s < prev.dumaet_s && b.oshibka <= prev.oshibka, `сила ${s.toFixed(1)} не сильнее прежней`); prev = b; }
  ok(Math.abs(NT.bot(N, 0).dumaet_s - ORIG.bot.dumaet_s[0]) < 1e-9 && Math.abs(NT.bot(N, 1).dumaet_s - ORIG.bot.dumaet_s[5]) < 1e-9, 's = 0 и 1 не совпадают со ступенями первой версии'); }

// 2. Между партиями доля побед сходится к цели для игроков любой силы (игрок-монетка: шанс победы падает с силой соперника).
const doliM = [];
for (const umenie of [-0.2, 0.5, 1.2]) { let st = NT.novoe(N), a = 12345, pob = 0, n = 0;
  const r = () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
  for (let p = 0; p < 400; p++) { const w = r() < 1 / (1 + Math.exp(-(umenie - st.s) * 4)); if (p >= 50) { pob += w; n++; } st = NT.posle(N, st, w, 0.3); }
  doliM.push((pob / n * 100).toFixed(0)); ok(Math.abs(pob / n - N.mezhdu.cel) < 0.06, `умение ${umenie}: побед ${(pob / n * 100).toFixed(0)} %, а цель ${N.mezhdu.cel * 100} %`); }

// 3. Удар в лоб не берёт башню: толпа большая, но защитники выстаивают.
{ const D = JSON.parse(JSON.stringify(ORIG)), S = novayaPartiya(D, 7, 0), T = NT.nachalo(N, S, D, 1);
  const kr = S.doma.find(d => d.vlad === 0 && d.y < 0); kr.vlad = 1; kr.n = 24; S.doma[0].n = 4;
  for (const d of S.doma) if (d.vlad === 0 && d.y > 0) { d.vlad = 2; d.n = 30; } S.doma[1].n = 40;
  let lob = null; for (let i = 0; i < 30 * 40 && !lob; i++) { NT.shag(N, T, S, D, 1 / 30); lob = S.sob.find(e => e.tip === 'lob'); S.sob.length = 0; }
  const zashchita = kr.n * (D.doma[kr.tip].bronya || 1); let udarov = 0;
  for (let i = 0; i < 30 * 12; i++) { shag(S, D, 1 / 30); udarov += S.sob.filter(e => e.tip === 'udar' && e.dom === kr.id).length; S.sob.length = 0; }
  ok(lob && lob.dom === kr.id, 'удара в лоб по крепкой башне не было');
  ok(lob && lob.n < zashchita, `в лоб послано ${lob && lob.n}, а защита ${zashchita} — это уже не «в лоб», а взятие`);
  ok(udarov >= 5 && kr.vlad === 1, `удар в лоб не дошёл (${udarov} ударов) или взял башню игрока`); }

// 4. На партиях: с подстройкой в партии «вытащил» бывает чаще, чем без неё, а доля побед у цели. Соперник не перестаёт бить.
const bez = { ...rezhimy[2], N: (() => { const o = JSON.parse(JSON.stringify(N)); Object.assign(o.v_partii, { vyshe: 2, nizhe: -1, zhadnost: -1 }); return o; })() };
const sobrat = rz => { const v = []; for (let s = 1; s <= 6; s++) v.push(...seriya(rz, igroki[1], s)); return svod(v); };
const s1 = sobrat(rezhimy[2]), s0 = sobrat(bez), orig = sobrat(rezhimy[0]);
ok(s1.vyt > s0.vyt, `«вытащил» с подстройкой ${(s1.vyt * 100).toFixed(0)} % не чаще, чем без неё ${(s0.vyt * 100).toFixed(0)} %`);
ok(s1.pob > 0.4 && s1.pob < 0.75, `побед ${(s1.pob * 100).toFixed(0)} % далеко от цели ${N.mezhdu.cel * 100} %`);
ok(s1.udary >= orig.udary * 0.9, `соперник бьёт реже первой версии: ${s1.udary.toFixed(0)} против ${orig.udary.toFixed(0)} в минуту`);

// 5. Умная подстройка (галочка natyag_umno): правило Кестена и шкала шире. Игрок-монетка любой силы — доля побед у цели;
// роботы от новичка до быстрого после разгона получают долю побед ближе друг к другу, чем со старой подстройкой, и все в 45–75 %.
const doliU = [];
for (const umenie of [-0.5, 0.5, 1.6]) { let st = NT.novoe(N), a = 777, pob = 0, n = 0;
  const r = () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
  for (let p = 0; p < 400; p++) { const w = r() < 1 / (1 + Math.exp(-(umenie - st.s) * 4)); if (p >= 50) { pob += w; n++; } st = NT.posle(N, st, w, 0.3, { maxDol: 0.5, t: 60, umno: true }); }
  doliU.push((pob / n * 100).toFixed(0)); ok(Math.abs(pob / n - N.mezhdu.cel) < 0.06, `умно, умение ${umenie}: побед ${(pob / n * 100).toFixed(0)} %, а цель ${N.mezhdu.cel * 100} %`); }
const razbros = rz => { const d = igroki.map(ig => { const v = []; for (let s = 1; s <= 8; s++) v.push(...seriya(rz, ig, s)); return svod(v).pob; }); return { d, r: Math.max(...d) - Math.min(...d) }; };
const st0 = razbros(rezhimy[3]), st1 = razbros(rezhimy[4]), pc = a => a.map(x => (x * 100).toFixed(0)).join('/');
ok(st1.r < st0.r, `умно разброс побед у роботов ${(st1.r * 100).toFixed(0)} п. не меньше старого ${(st0.r * 100).toFixed(0)} п.`);
ok(st1.d.every(x => x >= 0.45 && x <= 0.75), `умно у роботов побед ${pc(st1.d)} % — не все в 45–75 %`);
console.log(`ПАСПОРТ умной подстройки: монетка трёх умений ${doliU.join('/')} %; роботы новичок/медленный/средний/быстрый, по ${8 * 30} партий после разгона: старая ${pc(st0.d)} % (разброс ${(st0.r * 100).toFixed(0)} п.), умная ${pc(st1.d)} % (разброс ${(st1.r * 100).toFixed(0)} п.)`);

console.log(`ПАСПОРТ натяжения: игрок-монетка трёх умений, побед ${doliM.join('/')} % при цели ${N.mezhdu.cel * 100} %; робот «медленный», ${s1.n} партий: побед ${(s1.pob * 100).toFixed(0)} %, вытащил ${(s1.vyt * 100).toFixed(0)} % (без подстройки в партии ${(s0.vyt * 100).toFixed(0)} %), ударов соперника в минуту ${s1.udary.toFixed(0)} (первая версия ${orig.udary.toFixed(0)}), партия ${s1.t.toFixed(0)} с`);
ploho += (await import('./test_um.mjs')).proverit(); // ум соперника: приёмы с прогнозом (um.js)
ploho += (await import('./test_pocherk.mjs')).proverit(); // почерк игрока: 7 чисел и уровень (pocherk.js)
console.log(ploho ? `ИТОГ натяжения: провалов ${ploho}` : 'ИТОГ натяжения: всё зелёное');
process.exit(ploho ? 1 : 0);
