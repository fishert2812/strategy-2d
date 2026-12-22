// Замер правки второй: сила компьютера с правилом «один жест — одна точка» (svob.komp_palec) и без него. Настоящие партии «робот — компьютер».
// АРИЗ: ariz_bez_avtonavodki.md. Партию уровня похода собирает design/neon_svobodno/polya/pole_ur.mjs → sobrat (рычаги «Мерки» при мере 0, ходы natyag.shag),
// робот — выпускник из design/plan_igry_1812/karty_2212/zamer/robot.mjs (один жест раз в PAUZA с, RUK планет за жест, дрожь 0,15). Робот целит сам по планете: он мерка, а не рука игрока.
// node zamer_komp.mjs <места через запятую или veter|tiho> [семена от=1] [семена до=40]. Окружение: KOMP=0|1 — правило компьютера (1); UM — доля ходов ума (0); RUKI — рук у компьютера (0 — как D.bot.istochnikov);
// RUKA=1 — «Рука соперника» (дрожь и удержание); ROBOT=silnyj — робот с двумя планетами за жест раз в 1,8 с. Одна строка JSON на партию: место, семя, итог, конец, жесты компьютера (zh — все, zhN — с нескольких планет, zal — залпы таких жестов в чужую цель, pop — из них придут в цель).
import { shag, poslat, zalp, bronya, vidno, pricel } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import { J, NJ, MESTA, klyuch, sobrat } from '../polya/pole_ur.mjs';
const UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, E = process.env;
const NABOR = { veter: '7.1,7.2,7.3,7.4,7.5,8.1,8.2,8.3,8.4,8.5,9.1,9.2,9.3,9.4,9.5,с3', tiho: '4.1,4.2,4.3,4.4,4.5,5.1,5.2,5.3,5.4,5.5,6.1,6.2,6.3,6.4,6.5,с2' };
const [MS0 = 'veter', OT = '1', DO_ = '40'] = process.argv.slice(2), MS = NABOR[MS0] || MS0, KOMP = E.KOMP !== '0', UM = +(E.UM || 0), RUKI = +(E.RUKI || 0), ROB = E.ROBOT === 'silnyj' ? { pauza: 1.8, ruk: 2 } : { pauza: 2.2, ruk: 1 }, razb = 0.15, DLIT = 120;
function igra(M, seed) { const { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr: 0 }, seed, { th: null }), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; P.svob.komp_palec = KOMP; if (E.RUKA === '1') { P.svob.bot.ruka.vkl = true; S.botRuka = true; }
  if (UM) nt.um = UM; if (RUKI) nt.ruki = RUKI; let t = 1 + r(), zh = 0, zhN = 0, zal = 0, pop = 0, vyst = {}; const veter = !!P.veter;
  while (!S.itog && S.t < DLIT) { shag(S, P, 1 / 30); const t0 = S.t; NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0;
    { const st = S.doma.filter(d => d.vlad === 2 && d.vystT === t0 && vyst[d.id] !== t0), k = st.length; for (const d of st) vyst[d.id] = t0; if (k) { zh++; if (k > 1) { zhN++; for (const d of st) { const o = d.ochered[d.ochered.length - 1]; if (o && o.cel >= 0 && S.doma[o.cel].vlad !== 2) { zal++; if (o.v === o.cel) pop++; } } } } } // жест компьютера: залпы, ушедшие в этот шаг; zhN — с нескольких планет; zal и pop — залпы таких жестов в чужую цель и сколько из них придут в неё по пути искр (sim.js → luch)
    if (S.itog) break; t -= 1 / 30; if (t > 0) continue; t = ROB.pauza * (0.6 + 0.8 * r());
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq2) continue;
    for (const iz of S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? 10 : 4)).sort((a, b) => b.n - a.n).slice(0, ROB.ruk)) { const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
      if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
      else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
      const tk = c && pricel(S, P, iz, c) || c; if (c) poslat(S, P, iz.id, -1, false, { x: tk.x + razb * (r() + r() + r() - 1.5), y: tk.y + razb * (r() + r() + r() - 1.5) }); } S.sob.length = 0; }
  const sil = v => S.doma.reduce((s, d) => s + (d.vlad === v ? d.n : 0), 0) + S.voiny.filter(w => w.vlad === v).length;
  return { itog: S.itog || 0, t: +S.t.toFixed(1), dol: +(sil(1) / (sil(1) + sil(2) || 1)).toFixed(3), zh, zhN, zal, pop, veter }; }
const idx = Object.fromEntries(MESTA.map((m, i) => [klyuch(m), i]));
for (const m of MS.split(',')) { const M = idx[m]; if (M == null) { console.error(m, 'нет места'); continue; } for (let s = +OT; s <= +DO_; s++) console.log(JSON.stringify({ m, s, ...igra(M, s) })); }
