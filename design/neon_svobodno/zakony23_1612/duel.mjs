// «Дуэль законов» в браузере (B): 6 партий подряд, строка «законы сторон» из журнала (sv_neon_otlov), tolko, вид законов. node duel.mjs > vyhod
import { zapusk } from './obsh.mjs';
const Z = await zapusk({ sv_duelz: 'vkl' }), { ev, zhdi, zhdatT, kadr, esche } = Z, R = [];
await ev(() => { const R = window.__R = { kip: 0, kipVid: { 1: 0, 2: 0 }, zp: { 1: 0, 2: 0 } }; (function krug() { const N = window.__neon, S = N && N.S; if (S && S.sob && !S.sob.__h) { const s = S.sob; s.__h = true; s.push = function (...a) { for (const e of a) if (e.tip === 'kipit') R.kip++; return Array.prototype.push.apply(this, a); }; }
  if (S && !S.itog) for (const d of S.doma) { if (d.vlad && N.kipenie && N.kipenie(d) > 0) R.kipVid[d.vlad]++; if (d.vlad && d.zp > 0) R.zp[d.vlad]++; } requestAnimationFrame(krug); })(); });
let kadrSdelan = false;
for (let i = 0; i < 6; i++) { console.log('start', i + 1, Date.now() % 1e6);
  if (i) { await ev(() => window.__neon.konec(2)); await esche(); }
  await ev(() => { Object.assign(window.__R, { kip: 0, kipVid: { 1: 0, 2: 0 }, zp: { 1: 0, 2: 0 } }); });
  await zhdatT(1); const q = await ev(() => { const N = window.__neon, P = N.P; const m = window.__otlov.spisok().filter(r => r[1] === 'законы сторон').map(r => r[2]); return { stroka: m[m.length - 1] || null, strok_v_zhurnale: m.length, kom: P.kom ? P.kom.tolko : null, kipyatok: P.kipyatok ? P.kipyatok.tolko : null, promah: P.svob.promah && P.svob.promah.vkl ? P.svob.promah.tolko : null, zakon_stola: N.zakon ? N.zakon.k || N.zakon : null, zakonVid: N.zakonVid ? N.zakonVid().k : '?', dz: P.svob.duel_zakonov.vkl }; });
  // дать законам проявиться: 20 с партии, компьютер и игрок как есть (игрок не жмёт)
  await zhdatT(15); q.za20s = await ev(() => JSON.parse(JSON.stringify(window.__R))); R.push(q); console.log('partiya', i + 1, JSON.stringify(q));
  if (!kadrSdelan && q.kipyatok && q.promah) { // кадр: у кипятковой стороны планета наполнена (кипит), у промаховой — заряд на планете (поставлен руками, вид заряда)
    const pk = await ev(([k, p]) => { const S = window.__neon.S, P = window.__neon.P; const a = S.doma.filter(d => d.vlad === k && d.tip !== 'hq')[0] || S.doma.find(d => d.vlad === k), b = S.doma.filter(d => d.vlad === p && d.tip !== 'hq')[0] || S.doma.find(d => d.vlad === p); window.__derzh = () => { a.n = Math.min(P.doma[a.tip].potolok, P.kipyatok.potolok) - 0.3; a.kipT = S.t; b.zp = 12; }; (function f() { if (window.__derzh) { window.__derzh(); requestAnimationFrame(f); } })(); return { kip: [a.id, a.vlad], zp: [b.id, b.vlad] }; }, [q.kipyatok, q.promah]);
    await zhdi(1500); console.log('kadr_duel', JSON.stringify(pk), await kadr('duel_raznye')); await ev(() => { window.__derzh = null; }); kadrSdelan = true; }
}
console.log('oshibki', JSON.stringify(Z.osh)); console.log('konsol', JSON.stringify(Z.konsol.filter(s => !/GPU stall|GL Driver/.test(s))));
await Z.zakryt();
