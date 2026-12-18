// Замер первых боёв 1.1–1.4 (18.12): копия pervye5_1712/nov11.mjs, поля берёт из файла кандидатов вместо urovni.json (proby не трогает).
// node zamer.mjs <bylo|stalo|файл.json> <бой 1..4> [партий=200] [роботы=blizh,slab,bezhq,uchitsya] [дрожь, клетки=0] [до_с=90]
// Кандидат на бой: запись уровня как в urovni.json; у 1.1 поле живёт в neon.json → uroki.uzly["1"] (поле урока, urokUzla), его кладём ключом "urok" (поля узла-урока поверх).
// trudnost — merka.json → trudnost_ur[«1.N»] (сила соперника уровня по «Мерке»). Повтор после поражения: PROIGR=1 TH=-0.3 (мера игрока после одного поражения, приближённо).
// Дрожь: нормальный разброс точки выстрела, σ клеток по каждой оси (рука новичка).
import { readFileSync } from 'node:fs';
import { shag, poslat } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import { J, NJ, RAW, MJ, MESTA, klyuch, sobrat } from '../polya/pole_ur.mjs';
const [REZH = 'bylo', BOI = '1', N0 = '200', ROB = 'blizh,slab,bezhq,uchitsya', DR = '0', DO0 = '90'] = process.argv.slice(2), M = +BOI - 1, N = +N0, DROZH = +DR, DO = +DO0;
const UJ = J('urovni.json'), U0 = JSON.parse(JSON.stringify(RAW.uroki.uzly['1']));
if (REZH !== 'bylo') { const K = JSON.parse(readFileSync(new URL(REZH === 'stalo' ? './kandidaty.json' : REZH, import.meta.url))), k = K['1.' + BOI]; if (K._uchenik) Object.assign(RAW.svob.bot.uchenik, K._uchenik);
  if (k) { const { urok, trudnost, ...lv } = k; UJ.bloki[0].urovni[M] = lv; if (trudnost != null) MJ.trudnost_ur['1.' + BOI] = trudnost; if (urok) RAW.uroki.uzly['1'] = { ...U0, ...urok }; } }
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : null;
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
for (const tip of ROB.split(',')) { const st = { pob: 0, por: 0, rano: 0, udar8: 0, udar: 0, tU: [], tK: [], bil: 0 };
  for (let seed = 1; seed <= N; seed++) { const { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr: +(process.env.PROIGR || 0) }, seed, { th: process.env.TH != null ? +process.env.TH : null }), r = rng(seed * 7 + 3), rd = rng(seed * 13 + 5); P.svob.tetiva.vkl = true; let t = 1 + r(), tU = null, ponyal = null; const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2);
    while (!S.itog && S.t < DO) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) { if ((e.tip === 'udar' || e.tip === 'zahvat') && e.dom === hq2.id && e.vlad === 1 && tU == null) tU = S.t; if (e.tip === 'udar' && e.vlad === 2 && S.doma[e.dom] && S.doma[e.dom].tip === 'hq' && ponyal == null) ponyal = S.t; } S.sob.length = 0; if (S.itog) break;
      const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); t -= 1 / 30; if (t <= 0) { t = 2.2 * (0.6 + 0.8 * r()); const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue; const iz = hq && hq.n >= 2 && r() < 0.3 ? hq : moi.sort((a, b) => b.n - a.n)[0];
        const tk = c => DROZH ? { x: c.x + gauss(rd) * DROZH, y: c.y + gauss(rd) * DROZH } : { x: c.x, y: c.y };
        if (tip === 'uchitsya' && ponyal != null && r() < 0.35) { const q = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (q) poslat(S, P, iz.id, -1, false, tk(q)); S.sob.length = 0; continue; }
        const bl = S.doma.filter(d => d.vlad !== 1 && (tip !== 'bezhq' && (tip !== 'uchitsya' || ponyal != null) || d.tip !== 'hq')).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y)), ch = tip === 'blizh' ? bl[0] : bl.slice(0, 3).sort((a, b) => a.n - b.n)[0]; if (ch) poslat(S, P, iz.id, -1, false, tk(ch)); S.sob.length = 0; } }
    if (S.itog === 1) st.pob++; if (S.itog === 2) { st.por++; if (S.t < 20) st.rano++; } if (tU != null) { st.udar++; st.tU.push(tU); if (tU < 8) st.udar8++; } if (S.itog) st.tK.push(S.t); if (S.bilYadro) st.bil++; }
  const p = x => (100 * x / N).toFixed(0) + ' %', f = x => x == null ? '—' : x.toFixed(1) + ' с';
  console.log([klyuch(MESTA[M]), REZH + (process.env.PROIGR ? ' повтор' : ''), tip + (DROZH ? ' σ' + DROZH : ''), 'партий ' + N, 'побед ' + p(st.pob), 'поражений ' + p(st.por), 'пораж. <20 с ' + p(st.rano), 'удар в Ядро был ' + p(st.udar), 'до 8-й с ' + p(st.udar8), 'первый удар, мед ' + f(med(st.tU)), 'конец, мед ' + f(med(st.tK))].join(' | '));
  console.error(JSON.stringify({ boi: klyuch(MESTA[M]), rezh: REZH, tip, drozh: DROZH, N, pob: st.pob / N, por: st.por / N, rano: st.rano / N, udar: st.udar / N, udar8: st.udar8 / N, tU: med(st.tU), tK: med(st.tK) })); }
