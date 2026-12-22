// Сторож «дверь стража 3 открывается и сильной руке» (22.12; АРИЗ design/neon_svobodno/ariz_strazh3_2212.md).
// Роман 22.12: «побеждаю компьютер легко я !» — а на страже 3 шесть попыток без победы. Дверь боя — обмен; общий порог закона 65 % сил.
// Журнал его телефона: к 20-й секунде у него 38–45 % сил, у стража 55–62 % — ниже порога. Обмен доставался только тому, кто играл хуже.
// Проверяет без браузера (≈20 с): 1) у стража 3 свой порог обмена, у боёв блока 8 — общий; 2) игрок с долей сил Романа (40 %) получает обмен на 30-й секунде,
// и полное Ядро стража становится его; 3) робот-выпускник получает обмен в свою пользу не реже чем в 30 % партий и берёт стража в 55–85 %;
// 4) трудность стража 3 в «Мерке» больше не «очень легко». Самопроверки: с общим порогом 65 % те же партии обязаны остаться без двери.
// node proby/neon/svobodno/test_svob_strazh3.mjs
import { J, MJ, RAW, MESTA, sobrat } from '../../../design/neon_svobodno/polya/pole_ur.mjs';
import { shag, poslat, zalp, bronya, vidno, pricel, sila } from './sim.js';
import * as NT from './natyag.js'; import * as MK from './merka.js';
const NJ = J('natyag.json'), UJ = J('urovni.json'), UK = J('urovni_k.json'), M3 = MESTA.find(m => m.boss === 3), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
let oshibok = 0, shagov = 0; const pasp = [], ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } }, pc = x => Math.round(100 * x) + ' %';
const partiya = (faza, seed, dolya) => { const q = sobrat(UJ, { ...M3, proigr: 0, faza }, seed, { th: null }); if (dolya) q.P.obmen = { ...q.P.obmen, dolya }; q.P.svob.tetiva.vkl = true; return q; };
// 1. Свой порог — число поля, не кода: страж 3 в обоих файлах уровней; закон и блок 8 прежние.
const OB = RAW.obmen.dolya, S3 = UJ.strazhi[2], por = S3.obmen && S3.obmen.dolya;
ok(por > 0.5 && por < OB, `urovni.json → страж 3: свой порог обмена ${por}, нужен между 0,5 и общим ${OB}`);
ok(JSON.stringify(UK.strazhi[2].obmen) === JSON.stringify(S3.obmen), 'urovni_k.json: у стража 3 порог обмена не тот, что в urovni.json (поле клали не polozhit.py)');
for (const faza of [0, 1]) ok(partiya(faza, 1).P.obmen.dolya === por, `партия стража 3, поле ${faza + 1}: порог обмена ${partiya(faza, 1).P.obmen.dolya}, заказан ${por}`);
{ const m81 = MESTA.find(m => m.blok === 8 && m.uroven === 1 && !m.boss), P = sobrat(UJ, { ...m81, proigr: 0 }, 1, { th: null }).P; ok(P.obmen && P.obmen.dolya === OB && RAW.obmen.dolya === 0.65, `бой 8.2 и закон «Великий обмен»: порог ${P.obmen && P.obmen.dolya}, обязан остаться общим 0,65`); }
pasp.push(`порог обмена стража 3: заказан свой, ниже общего ${OB} — вышло ${por} на обоих полях; бой 8.2 — ${OB}`);
// 2. Игрок с долей сил Романа. Соперник не ходит; каждую секунду числа планет игрока подгоняются так, чтобы его доля была 40 % (журнал 22.12: 38–45 % на 20–26-й секунде).
function roman(dolya, dol = 0.4) { const { S, P } = partiya(0, 1, dolya); S.botT = 1e9; let skoro = null, t1 = 0; const hq1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); let do2 = 0, posle1 = 0;
  while (S.t < 34 && !S.itog) { if (S.t >= t1 && !S.obmenByl && S.obOtschet == null) { t1 = S.t + 1; const a = sila(S, 1), b = sila(S, 2), k = dol * b / ((1 - dol) * a); for (const d of S.doma) if (d.vlad === 1) d.n *= k; }
    if (S.obOtschet != null) do2 = hq2.n; const byl = S.obmenByl; shag(S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'obmen_skoro') skoro = S.t; S.sob.length = 0; if (!byl && S.obmenByl) posle1 = hq1.n; }
  return { skoro, byl: !!S.obmenByl, do2, posle1 }; }
{ const r = roman(null), st = roman(OB);
  ok(r.byl && r.skoro > 24 && r.skoro < 27, `игрок с 40 % сил: отсчёт обмена ${r.skoro == null ? 'не начался' : 'на ' + r.skoro.toFixed(1) + ' с'}, заказан на 25-й секунде (20 с «не раньше» + 5 с «держать»)`);
  ok(r.byl && Math.abs(r.posle1 - r.do2) < 1.5 && r.do2 > 30, `обмен отдаёт игроку Ядро стража: у стража было ${r.do2.toFixed(0)}, у игрока стало ${r.posle1.toFixed(0)}`);
  ok(!st.byl && st.skoro == null, 'самопроверка: с общим порогом 65 % игрок с 40 % сил обязан остаться без обмена (так было в шести партиях Романа)');
  ok(!roman(null, 0.5).byl, 'самопроверка: при равных силах (50 %) обмена быть не должно — дверь открывает перевес, а не часы');
  pasp.push(`игрок с 40 % сил: заказан обмен на 30-й секунде и Ядро стража ему — вышло: отсчёт на ${r.skoro && r.skoro.toFixed(1)} с, Ядро ${r.do2.toFixed(0)} → игроку ${r.posle1.toFixed(0)}; с порогом 0,65 обмена нет`); }
// 3. Робот-выпускник (ход — design/plan_igry_1812/karty_2212/zamer/robot.mjs): раз в 2,2 с одна планета, дрожь 0,15.
function robot(seed, dolya) { const { S, P, nt } = partiya(0, seed, dolya), r = rng(seed * 7 + 3); let t = 1 + r(), skoro = null;
  while (!S.itog && S.t < 120) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'obmen_skoro') skoro = sila(S, 1) / (sila(S, 1) + sila(S, 2)); S.sob.length = 0; if (S.itog) break; t -= 1 / 30; if (t > 0) continue; t = 2.2 * (0.6 + 0.8 * r());
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), iz = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? 10 : 4)).sort((a, b) => b.n - a.n)[0]; if (!iz || !hq2) continue;
    const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
    if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
    else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
    const tk = c && pricel(S, P, iz, c) || c; if (c) poslat(S, P, iz.id, -1, false, { x: tk.x + 0.15 * (r() + r() + r() - 1.5), y: tk.y + 0.15 * (r() + r() + r() - 1.5) }); S.sob.length = 0; }
  return { pobeda: S.itog === 1, dver: !!S.obmenByl && skoro != null && skoro < 0.5 }; }
{ const N = 60, seriya = dolya => { let p = 0, d = 0; for (let s = 1; s <= N; s++) { const q = robot(s, dolya); p += q.pobeda; d += q.dver; } return { p: p / N, d: d / N }; }, st = seriya(null), by = seriya(OB);
  ok(st.d >= 0.3, `робот-выпускник: обмен в его пользу в ${pc(st.d)} партий из ${N}, нужно не меньше 30 %`);
  ok(st.p >= 0.55 && st.p <= 0.85, `робот-выпускник берёт стража 3 в ${pc(st.p)} партий, цель стража 55–85 % (ни стены, ни пустой победы)`);
  ok(by.d < 0.15 && by.d < st.d, `самопроверка: с общим порогом 65 % обмен в пользу робота обязан быть редким (меньше 15 %), вышло ${pc(by.d)}`);
  pasp.push(`робот-выпускник, ${N} партий: заказано обмен в его пользу ≥ 30 % и побед 55–85 % — вышло ${pc(st.d)} и ${pc(st.p)} (с порогом 0,65: ${pc(by.d)} и ${pc(by.p)})`); }
// 4. Трудность стража 3 в «Мерке»: прежнее −4,5 («очень легко») снято с игры с автоприцелом и ставило натяг 3,2–5,1 бою, который живой игрок не взял с шести попыток.
{ const tr = MJ.trudnost_ur['с3'], x = MK.natyag(MJ, 0, 'boss', MK.trudnost(MJ, 18, 'b', 'с3'), 0, 9);
  ok(tr >= -1 && tr <= 3 && x < 1, `merka.json → trudnost_ur с3 = ${tr}: нужна в −1…3 (натяг новичку-нулю меньше 1), натяг вышел ${x.toFixed(2)}`);
  pasp.push(`трудность стража 3: заказано не «очень легко» — вышло ${tr}, натяг при мере 0 ${x.toFixed(2)} (было −4,5 и 3,1)`); }
console.log('ПАСПОРТ: ' + pasp.join('; '));
console.log(oshibok ? `test_svob_strazh3: ПРОВАЛ, ошибок ${oshibok} из ${shagov}` : `test_svob_strazh3: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
