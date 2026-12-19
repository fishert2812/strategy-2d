// Сторож «Прицел виден» (ТРИЗ: точность сама создаёт свою цену) в пробе «Свободный выстрел». Числа — neon.json → um.teleg, um.ves.teleg/strelok, svob.vid.chuzhoj.
// 1. Компьютер, пока держит палец (sim.js → botFokus, plan.pora), показывает прицел: um.js → botTeleg — его планета, точка, ширина сужается от веера, время удержания растёт; выстрелил — прицела нет.
// 2. Ум читает иглу игрока (S.teleg[1] — то же, что видит экран): игла держится 0,6 с (≥ um.teleg.s) на его слабую планету — он её подкрепляет; на сильную — бьёт в стрелка, что сейчас опустеет.
//    Короткий взгляд (0,1 с) — ход как без телеграфа: будущего ум не знает.
// 3. Вид: main.js рисует чужой прицел — короткий ус его цвета, моя планета под ударом отзывается (svTeleg каждый кадр; Роман 16.12), onlajn.js шлёт свой прицел другу не чаще svob.vid.chuzhoj.shag_s (0,1–0,15 с) и гасит старый.
// node proby/neon/svobodno/test_svob_teleg.mjs — без браузера, секунды. Самопроверка: без um.teleg, с порогом 99 с, без вида chuzhoj проверка обязана дать красное.
// Замер (робот «читает телеграф» и «скрытный»): design/neon_svobodno/duel/cel.sh.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const MAIN = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), ONL = readFileSync(new URL('./onlajn.js', import.meta.url), 'utf8');
const cfg = (f) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (f) f(P); return P; };
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [-2, -3, 'korzina', 20, 0, 1], [-2, 2, 'korzina', 5, 0, 0]] }; // 0 Ядро игрока, 1 Ядро компьютера, 2 ничья в центре, 3 игрока (−2, −3), 4 компьютера (−2, 2)
const pole = (P, n2, n3, n4) => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.botT = 1e9; S.doma[4].vlad = 2; S.doma[4].n = n4; S.doma[3].n = n3; if (n2) { S.doma[2].vlad = 1; S.doma[2].n = n2; } return S; };
const igla = (S, P, s) => { S.teleg = { 1: { ist: [3], cel: 4, x: S.doma[4].x, y: S.doma[4].y, rb: P.svob.fokus.igla, s } }; };
const odinHod = (S, n) => { const d = S.doma[4], q = d.ochered.reduce((a, o) => a + o.ost, 0); return d.ochered.length === 1 && !d.plan && q === n ? '' : `залпов ${d.ochered.length} (${q} искр), план ${d.plan ? 'есть' : 'нет'}, вернул ${n}`; }; // один ход компьютера с планеты 4: один залп, без плана
const kratko = h => h ? h.c.id + ':' + h.vid : '—';

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, pas = {}, F = P.svob.fokus;
  // 1. Прицел компьютера виден, пока он держит
  { const S = pole(P, 0, 30, 30); S.botT = 50; poslat(S, P, 4, 0); const a = UM.botTeleg(S, P, 2); for (let i = 0; i < 10; i++) shag(S, P, 1 / 30); const b = UM.botTeleg(S, P, 2);
    let t = 0; while (UM.botTeleg(S, P, 2) && t < 3) { shag(S, P, 1 / 30); t += 1 / 30; } pas.botA = a && a.rb; pas.botB = b && b.rb; pas.botS = b && b.s; pas.botDo = t;
    nado(a && b && a.ist[0] === 4 && a.cel === 0, 'прицел компьютера не виден, пока он держит палец'); nado(a && b && b.rb < a.rb && b.s > a.s, `прицел компьютера не сужается: ${a && a.rb} → ${b && b.rb}`);
    nado(!UM.botTeleg(S, P, 2) && t < F.s + 0.2, 'прицел компьютера не гаснет после выстрела'); }
  // 2. Ум читает иглу игрока
  { const S = pole(P, 0, 30, 8), bez = UM.hod(S, P, 2); igla(S, P, 0.6); const s = UM.hod(S, P, 2); igla(S, P, 0.1); const kor = UM.hod(S, P, 2);
    pas.cel = [kratko(bez), kratko(s), kratko(kor)]; nado(s && s.c.id === 4 && s.vid === 'zashchita' && !(bez && bez.c.id === 4), `игла на слабую планету: не подкрепил (${pas.cel})`); nado(kratko(kor) === kratko(bez), `короткий взгляд уже меняет ход (${pas.cel})`); }
  { const S = pole(P, 40, 20, 30), bez = UM.hod(S, P, 2); igla(S, P, 0.6); const s = UM.hod(S, P, 2); pas.strel = [kratko(bez), kratko(s)];
    nado(s && s.c.id === 3 && !(bez && bez.c.id === 3), `игла с сильной планетой под прицелом: не ударил в стрелка (${pas.strel})`); }
  // 4. Финт без удержания: в игре компьютер ходит через natyag (S.botT = Infinity), прицел не держит — выпавший финт (um.fint) обязан стать одним ходом, не двумя залпами (находка А, design/neon_svobodno/konkurs_1712/dovodka/kompyuter_pricel.md)
  if (P.um.fint) { const P2 = structuredClone(P); P2.um.fint.shans = 1; const S = pole(P2, 0, 30, 30); S.botT = Infinity; const n = UM.sdelat(S, P2, { c: S.doma[0], ist: [S.doma[4]], vid: 'zahvat' }, 1); pas.fintBez = odinHod(S, n); nado(pas.fintBez === '', `финт без удержания: ход ушёл не один раз (${pas.fintBez})`); }
  // 3. Вид и сеть
  const C = P.svob.vid && P.svob.vid.chuzhoj; pas.shag = C && C.shag_s;
  nado(C && C.prognoz && C.prognoz.otzyv > 0 && P.svob.vid.us && C.zhivet_s > C.shag_s && C.shag_s >= 0.1 && C.shag_s <= 0.15, `svob.vid.chuzhoj: ${JSON.stringify(C)}`);
  nado(/svTeleg\(\); if \(P\.svob && svSled/.test(MAIN) && /function svTeleg\(\)/.test(MAIN) && MAIN.includes('UMt.botTeleg(S, P, 2)') && MAIN.includes('ON.pricel(T[1], C.shag_s)'), 'main.js не рисует чужой конус каждый кадр');
  nado(ONL.includes("t: 'pricel'") && /chuzhoj\(zhivet\)/.test(ONL), 'onlajn.js не шлёт прицел другу');
  return { bed, pas }; }

let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const R = pravilo(cfg()); for (const b of R.bed) ok(false, b); ok(R.bed.length === 0, 'правило телеграфа');
const porchi = { 'um.teleg нет': P => { delete P.um.teleg; }, 'порог 99 с': P => { P.um.teleg.s = 99; }, 'вида chuzhoj нет': P => { delete P.svob.vid.chuzhoj; }, 'компьютер не держит': P => { P.svob.bot.igla_k = 0; } };
for (const [im, f] of Object.entries(porchi)) ok(pravilo(cfg(f)).bed.length > 0, `самопроверка: порча «${im}» не дала красного`);
{ const P = cfg(), S = pole(P, 0, 30, 30); S.botT = Infinity; const n = poslat(S, P, 4, 0) + poslat(S, P, 4, 0); ok(odinHod(S, n) !== '', 'самопроверка: ход, посланный дважды, проверка «финт без удержания» не видит'); }
const p = R.pas, r2 = x => x == null ? '—' : Math.round(x * 1000) / 1000;
console.log(`ПАСПОРТ: заказано: прицел компьютера при удержании, чтение иглы игрока (слабая цель, сильная цель, короткий взгляд), вид и сеть; вышло: ширина компьютера ${r2(p.botA)} → ${r2(p.botB)} за ${r2(p.botS)} с, гаснет через ${r2(p.botDo)} с; ход без/с иглой/коротко ${p.cel.join(' / ')}; сильная цель без/с ${p.strel.join(' / ')}; шаг сети ${p.shag} с`);
// Сторож прицела без прицела (Роман 16.12: короткий тусклый ус, без колец и золота) — идёт вместе с этим тестом
{ const { spawnSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url'); const g = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_pricel.mjs', import.meta.url))], { stdio: 'inherit' }); ok(g.status === 0, `test_svob_pricel.mjs красный (код ${g.status})`); const g2 = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_vdvoem.mjs', import.meta.url))], { stdio: 'inherit' }); ok(g2.status === 0, `test_svob_vdvoem.mjs красный (код ${g2.status})`); } /* и сторож полей «Вдвоём» */
{ const { spawnSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url'); const g = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_varianty.mjs', import.meta.url))], { stdio: 'inherit' }); ok(g.status === 0, `test_svob_varianty.mjs красный (код ${g.status})`); const g2 = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_vdvoem.mjs', import.meta.url))], { stdio: 'inherit' }); ok(g2.status === 0, `test_svob_vdvoem.mjs красный (код ${g2.status})`); } /* и сторож полей «Вдвоём» */
{ const { spawnSync } = await import('node:child_process'), { fileURLToPath } = await import('node:url'); const g = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_uchenik.mjs', import.meta.url))], { stdio: 'inherit' }); ok(g.status === 0, `test_svob_uchenik.mjs красный (код ${g.status})`); const gv = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_vypusknik.mjs', import.meta.url))], { stdio: 'inherit' }); ok(gv.status === 0, `test_svob_vypusknik.mjs красный (код ${gv.status})`); const gs = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_sektora.mjs', import.meta.url))], { stdio: 'inherit' }); ok(gs.status === 0, `test_svob_sektora.mjs красный (код ${gs.status})`); const g2 = spawnSync(process.execPath, [fileURLToPath(new URL('./test_svob_vdvoem.mjs', import.meta.url))], { stdio: 'inherit' }); ok(g2.status === 0, `test_svob_vdvoem.mjs красный (код ${g2.status})`); } /* и сторож полей «Вдвоём» */
console.log(oshibok ? `svob_teleg: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_teleg: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
