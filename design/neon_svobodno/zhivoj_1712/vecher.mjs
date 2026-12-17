// «Вечер заново»: те же поля, что у Романа с Давидом 16.12, играют роботы. Числа почерка считает та же chisla(), что и по письмам.
// node vecher.mjs <rezhim> [повторов на поле=4] [--zhivye файл]
//   z12 — сторона 1 робот-игрок Z12 (ROBOT=R — «как Роман»), сторона 2 рука Давида (KTO=roman — Романа);  z12robot — Z12 против прежнего соперника.
//   zhivye — сторона 1 рукой Романа, сторона 2 рукой Давида (zhivoj.js);  robot — сторона 2 прежний соперник (natyag + ум, средняя сила), сторона 1 рукой Романа.
import { shag } from '../../../proby/neon/svobodno/sim.js';
import * as ZH from '../../../proby/neon/svobodno/zhivoj.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import { ROB } from '../zamer/rob.mjs';
import { J, RAW, chislaVdvoem, pole, opisat, chisla } from './lib.mjs';
const SEM = '988310032,535824022,939944219,86918616,334105327,127777085,987273457,193599510,61425811,214452961,954153224,845032136,44673005,953487387,787384118,744058893,488930102,337610420,891963328,308888346,258825727,196549541,957413181,222657919,305873436'.split(',').map(Number);
const ar = process.argv.slice(2), rezhim = ar[0] || 'zhivye', povt = +(ar[1] && !ar[1].startsWith('--') ? ar[1] : 4), fi = ar.indexOf('--zhivye'), ZHV = fi > 0 ? JSON.parse((await import('node:fs')).readFileSync(ar[fi + 1], 'utf8')) : J('zhivye.json'), NJ = J('natyag.json');
export function partiya(semya, k, rezhim, Zh = ZHV, pravka = null) { const P = chislaVdvoem({ um: true }); if (process.env.TUNE) Object.assign(P.svob.zhivoj, JSON.parse(process.env.TUNE)); if (pravka) pravka(P); const S = pole(P, semya); for (let i = 0; i < k * 7; i++) S.r(); // повтор на том же поле: другой случай
  const Z = P.svob.zhivoj, z12 = rezhim.startsWith('z12') ? ROB[process.env.ROBOT || 'Z12'](semya % 9973 + k) : null, a = z12 ? null : ZH.nachalo(Z, Zh.roman, S, 1); let b = null, nt = null, tt = 1;
  if (rezhim === 'zhivye' || rezhim === 'z12') { const im = process.env.KTO || 'david'; b = ZH.nachalo(Z, process.env.IGRA ? ZH.pocherk(Z, Zh, im) : Zh[im], S, 2); b.fora = !!process.env.IGRA; } /* IGRA=1 — как в игре: шарж и фора */ else { nt = NT.nachalo(NJ, S, P, 0, true); nt.b = NT.bot(NJ, 0, true); nt.um = 0.5; }
  const videl = new WeakSet(), zh = { 1: [], 2: [] }, poteri = [], doma0 = S.doma.map(d => ({ ...d }));
  for (let i = 0; !S.itog && S.t < 240; i++) { shag(S, P, 1 / 30); const vl = S.doma.map(d => d.vlad);
    for (const e of S.sob) if (e.tip === 'zahvat' && e.byl) poteri.push({ t: S.t, dom: e.dom, kto: e.byl });
    S.sob.length = 0; if (a) ZH.shag(a, S, P, 1 / 30); else { tt -= 1 / 30; if (tt <= 0) tt = z12(S, P); } if (b) ZH.shag(b, S, P, 1 / 30); else NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0;
    for (const d of S.doma) for (const o of d.ochered) { if (videl.has(o) || o.tx == null) continue; videl.add(o); const g0 = zh[d.vlad], pr = g0[g0.length - 1], h = { iz: d.id, cel: o.cel >= 0 ? o.cel : o.v };
      if (pr && S.t - pr.t < 0.05) pr.hody.push(h); else g0.push({ t: S.t, kto: d.vlad, hody: [h], vl }); } }
  for (const kto of [1, 2]) for (const g of zh[kto]) { const celi = {}; for (const h of g.hody) celi[h.cel] = (celi[h.cel] || 0) + 1; g.cel = +Object.keys(celi).sort((x, y) => celi[y] - celi[x])[0]; opisat(g, doma0, g.vl); }
  return { itog: S.itog, dlit: S.t, zh, poteri }; }
if (process.argv[1].endsWith('vecher.mjs')) { const po = { 1: [], 2: [] }, pob = { 0: 0, 1: 0, 2: 0 }, dl = [];
  for (const s of SEM) for (let k = 0; k < povt; k++) { const r = partiya(s, k, rezhim); pob[r.itog]++; dl.push(r.dlit); for (const kto of [1, 2]) po[kto].push({ dlit: r.dlit, zhesty: r.zh[kto], poteri: r.poteri.filter(q => q.kto === kto) }); }
  dl.sort((x, y) => x - y); console.log(rezhim, 'партий', dl.length, 'побед', JSON.stringify(pob), 'медиана, с', dl[dl.length >> 1].toFixed(0));
  console.log(rezhim === 'zhivye' ? 'robot-roman' : 'roman-protiv-robota', JSON.stringify(chisla(po[1]))); console.log(rezhim === 'zhivye' ? 'robot-david' : 'prezhnij-robot', JSON.stringify(chisla(po[2]))); }
