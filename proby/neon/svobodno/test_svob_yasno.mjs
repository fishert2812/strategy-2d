// test_svob_yasno: «Ясное поле» (галочка sv_yasno, design/neon_svobodno/ariz_yasno_2312.md; Роман 23.12: «Ясность давай везде»).
//  1. поля случайные и авторские: не больше одного предмета — одна пара порталов, одинаковая для обоих, или зеркало; часть полей без них;  2. искра снимает единицу у планеты и у Ядра, ноль — уже взято; прогноз ума говорит то же;
//  3. число прицела = сколько снял залп, и в Ядро тоже;  4. галочка снята — на нуле планета ещё не взята.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, pricel, svAvtor, zalpS } from './sim.js';
import { prognoz } from './um.js';
import { vybrat, primenit } from './opyty.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const nabor = r => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, null)); if (P.rezh) P.rezh.vkl = false; return P; };
const P = nabor({ sv_yasno: 'vkl' }), P0 = nabor({});
{ const Q = structuredClone(P); delete Q.svUr; const chet = { pusto: 0, portal: 0, zerkalo: 0 }; let huzhe = 0;
  const lishnee = q => q.portaly.length > 2 || q.portaly.length && q.zerkala.length || q.portaly.length && (Math.hypot(q.portaly[0].x + q.portaly[1].x, q.portaly[0].y + q.portaly[1].y) > 1e-6 || q.portaly[0].para !== 1 || q.portaly[1].para !== 0);
  for (let s = 1; s <= 200; s++) { const a = novayaPartiya(Q, s); if (lishnee(a)) huzhe++; chet[a.portaly.length ? 'portal' : a.zerkala.length ? 'zerkalo' : 'pusto']++; }
  const sv = { portaly: [{ a: [2, 3], b: [2, -3] }], zerkala: [{ s: 1, y0: 0, y1: 2 }] };
  nado(!huzhe && !lishnee(svAvtor(sv, P)) && lishnee(svAvtor(sv, P0)) && chet.pusto > 60 && chet.portal > 10 && chet.zerkalo > 10, `1. 200 полей: пустых ${chet.pusto}, с парой порталов ${chet.portal}, с зеркалом ${chet.zerkalo}, перегруженных ${huzhe}`); }
const POLE = { doma: [[3, 0.5, 'korzina', 9, 0, 0], [-3, 1.5, 'korzina', 9, 0, 0]] };
// планета 2 (моя) бьёт в цель v, где ровно столько искр, сколько прилетит (ili — поправка)
const udar = (Q, v, popr) => { const D = structuredClone(Q); for (const t in D.doma) D.doma[t].rost = 0; delete D.rozhd; delete D.chervo; const S = novayaPartiya({ ...D, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.botT = 1e9; S.t = 6; S.doma.forEach((d, i) => { d.vlad = i === 2 || i === 0 ? 1 : 2; d.n = i === 2 ? 40 : 30; });
  const k = zalpS(S, D, S.doma[2]), c = S.doma[v]; c.n = k + popr; const um = prognoz(D, c, [...Array(k)].map((_, i) => ({ t: 0.5 + i * 0.02, vlad: 1, k: 1 })), 3, 0, S).vlad; poslat(S, D, 2, v, false, { ...pricel(S, D, S.doma[2], c), rb: 0.01 }); const t = S.t; for (let i = 0; i < 400 && (i < 5 || S.voiny.length || S.doma[2].ochered.length); i++) { shag(S, D, 1 / 60); S.t = t; } return { k, n: +c.n.toFixed(2), vlad: c.vlad, um, itog: S.itog }; };
for (const v of [1, 3]) { const im = v === 1 ? 'Ядро' : 'планета', a = udar(P, v, 5), b = udar(P, v, 0), c = udar(P, v, 1);
  nado(a.k > 5 && a.n === 5 && a.vlad === 2 && c.vlad === 2 && c.n === 1, `3. ${im}: число прицела ${a.k}, осталось ${a.n} из ${a.k + 5}; на единицу меньше нужного — стоит с ${c.n}`);
  nado((v === 1 ? b.itog === 1 : b.vlad === 1 && b.n >= 1) && b.um === 1 && a.um === 2, `2. ${im}: снял всё до нуля — взято (${b.itog ? 'победа' : 'у меня ' + b.n}), ум ждал того же`); }
{ const q = udar(P0, 3, 0); console.log((q.vlad === 2 ? '  ok  ' : '  ПРОВАЛ  ') + `4. без галочки на нуле планета ещё чужая: ${q.n}`); if (q.vlad !== 2) plokho.push('4'); }
console.log(`ПАСПОРТ svob_yasno: заказано — не больше одного предмета, ноль берёт; вышло — расхождений ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_yasno — ' + plokho.join('; ')); process.exit(1); } console.log('svob_yasno: ок');
