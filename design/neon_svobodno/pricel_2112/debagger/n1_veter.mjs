// Н1 (П1, причина АРИЗ 4.1): жест A → B → центр цели X настоящим кодом main.js. Куда придут искры каждой планеты жеста.
// Запуск: node n1_veter.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, kuda, zhest, SIM } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); const R = {}; let polozh = 0, zhestov = 0; const primer = {};
const r = k => (R[k] ||= { par: 0, razosh: 0, vidit: 0, razoshVidit: 0, lishnie: 0, vidy: {} });
const VARIANTY = [['без ветра, все письма', p => true, false], ['ветер, письма боёв с ветром', p => p.zakon === 'veter', true], ['ветер на всех полях (проба)', p => true, true]];
const bezV = p => p.zakon === 'veter' ? null : (p.zakon || null);
for (const p of pis) for (const [kl, nado, veter] of VARIANTY) { if (!nado(p)) continue; const P = cfg(p, veter ? 'veter' : bezV(p)), P0 = cfg(p, bezV(p)); const pol0 = polozheniya(p, P0);
  for (const { S, t } of polozheniya(p, P)) { polozh++; const S0 = pol0.find(q => q.t === t).S; const moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1);
    for (const A of moi) for (const Bp of moi) if (A !== Bp) for (const X of celi) {
      const kA = kuda(S, P, A, { x: X.x, y: X.y, cel: -1 }); if (kA.dom !== X.id) continue; // берём пары, где первая попадает в X (как АРИЗ 3/4.1)
      const T = stend(S, P); const ist = zhest(T, [[A.x, A.y], [Bp.x, Bp.y], [X.x, X.y]]); zhestov++;
      const q = r(kl);
      if (!(ist.length === 2 && ist[0] === A.id && ist[1] === Bp.id)) { q.lishnie++; continue; }
      const pos = T.zap.posly; const tA = pos.find(o => o.id === A.id), tB = pos.find(o => o.id === Bp.id); if (!tA || !tB) { (q.vidy['нет залпа'] = (q.vidy['нет залпа'] || 0) + 1); continue; }
      const dA = kuda(S, P, A, tA.tochka).dom, kB = kuda(S, P, Bp, tB.tochka), vidit = SIM.luch(S0, P0, Bp, X.x, X.y, -1).dom === X.id;
      q.par++; if (vidit) q.vidit++; if (kB.dom !== dA) { q.razosh++; if (vidit) q.razoshVidit++; const v = kB.dom === -1 ? 'B мимо всех' : S.doma[kB.dom].vlad === 1 ? 'B в свою' : 'B в другую чужую'; q.vidy[v] = (q.vidy[v] || 0) + 1;
        if (veter && vidit && !primer[kl]) primer[kl] = { pis: p._f, ur: p.ur, t, A: [A.id, A.x, A.y], B: [Bp.id, Bp.x, Bp.y], X: [X.id, X.x, X.y], dA, dB: kB.dom, tochkaB: tB.tochka, veter: S.veter }; } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», жест A→B→центр цели, настоящий код main.js:583–628, 403. Вышло — писем ${pis.length}, положений ${polozh}, жестов ${zhestov}.`);
for (const [k, q] of Object.entries(R)) console.log(`${k.padEnd(9)} пар (жест ровно A,B; A попала в X) ${q.par}; разошлись ${q.razosh} = ${(100 * q.razosh / Math.max(1, q.par)).toFixed(1)} %; из них B прямо видит X: ${q.razoshVidit} из ${q.vidit} = ${(100 * q.razoshVidit / Math.max(1, q.vidit)).toFixed(1)} %; жест набрал лишние планеты ${q.lishnie}; вид: ${JSON.stringify(q.vidy)}`);
console.log('Пример (ветер):', JSON.stringify(primer['ветер, письма боёв с ветром']));
if (!zhestov) { console.log('ПРОВАЛ: ноль жестов'); process.exit(1); }
