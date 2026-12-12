// Короткий замер главы 03: роботы-пальцы против компьютера и друг против друга. Игру не меняет.
import { readFileSync } from 'node:fs';
const R = '/home/user/strategy-2d/proby/neon/';
const { novayaPartiya, shag, poslat, rng } = await import(R + 'sim.js');
const { vybrat, primenit } = await import(R + 'opyty.js');
const RAW = JSON.parse(readFileSync(R + 'neon.json'));
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function sobrat(popkorn) { const vkl = vybrat(RAW.opyty, {}, null); if (popkorn) vkl.popkorn = true; const P = primenit(structuredClone(RAW), vkl); if (P.rezh) P.rezh.vkl = false; delete P.cel; delete P.sop; return P; }
// палец стороны k: раз в T с (±40 %) один посыл с одной планеты; разумный выбор (как roboty.mjs)
function palec(k, T, seed) { const r = rng(seed), pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya);
  return (S, P) => { const moi = S.doma.filter(d => d.vlad === k && d.n >= 2), pauza = T * (0.6 + r() * 0.8); if (!moi.length) return pauza;
    const chuzh = S.doma.filter(d => d.vlad !== k), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 3 - k), nadoHq = hq ? (hq.n + 3) * (P.doma.hq.bronya || 1) : 1e9; let iz, v;
    if (hq && moi.reduce((a, d) => a + pol(d, P), 0) >= nadoHq * 1.15) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = hq; }
    else { let luch = null; for (const c of chuzh) for (const d of moi) { const put = mezhdu(d, c) / P.voin.skorost, nado = (c.n + (c.vlad ? P.doma[c.tip].rost * put : 0)) * (P.doma[c.tip].bronya || 1) + 1; if (pol(d, P) < nado) continue; const ves = (P.doma[c.tip].cena || 1) / (nado + put * 2); if (!luch || ves > luch.ves) luch = { iz: d, v: c, ves }; }
      if (luch) { iz = luch.iz; v = luch.v; } else { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; if (iz.n < 0.9 * P.doma[iz.tip].potolok) return pauza * 0.5; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; } }
    if (iz && v) poslat(S, P, iz.id, v.id); return pauza; }; }
function partiya(popkorn, T1, T2, seed) { // T2 = 0 — компьютер botHod ур. 5 (2 с ± 20 %, без ошибок)
  const P = sobrat(popkorn), S = novayaPartiya(P, seed, 5), a = palec(1, T1, seed * 3 + 1), b = T2 ? palec(2, T2, seed * 5 + 2) : null;
  let ta = 0.4, tb = 0.4, vyh = 0, ubito = 0, ssh = 0, perv = { zahvat: -1, sshibka: -1 };
  while (!S.itog && S.t < 300) { if (b) S.botT = 1e9; shag(S, P, 1 / 30);
    for (const e of S.sob) { if (e.tip === 'vyhod') vyh++; if (e.tip === 'sshibka') { ssh++; ubito += e.a + e.b - e.proshlo; if (perv.sshibka < 0) perv.sshibka = S.t; } if (e.tip === 'zahvat' && perv.zahvat < 0) perv.zahvat = S.t; }
    S.sob.length = 0; ta -= 1 / 30; if (ta <= 0) ta = a(S, P); if (b) { tb -= 1 / 30; if (tb <= 0) tb = b(S, P); } }
  return { win: S.itog === 1, nich: !S.itog, t: S.t, ssh, dolya: vyh ? ubito / vyh : 0, z0: perv.zahvat, s0: perv.sshibka };
}
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : NaN; };
const N = +(process.argv[2] || 300);
const stroki = [['обычное', false], ['Попкорн', true]];
const pary = [[0.5, 0], [1.2, 0], [2.5, 0], [5, 0], [0.3, 1.5], [0.5, 2.5], [1, 1]];
for (const [im, pk] of stroki) for (const [T1, T2] of pary) { const rs = []; for (let i = 0; i < N; i++) rs.push(partiya(pk, T1, T2, 1000 + i * 7));
  const w = rs.filter(r => r.win).length / N * 100, ni = rs.filter(r => r.nich).length / N * 100;
  console.log(`${im}\t${T1} с против ${T2 ? T2 + ' с' : 'компьютера'}\tпобед ${w.toFixed(1)} %\tне кончились ${ni.toFixed(1)} %\tдлина ${med(rs.map(r => r.t)).toFixed(1)} с\tсшибок ${(rs.reduce((s, r) => s + r.ssh, 0) / N).toFixed(1)}\tгибнет ${(rs.reduce((s, r) => s + r.dolya, 0) / N * 100).toFixed(1)} %\t1-й захват ${med(rs.map(r => r.z0)).toFixed(1)} с\t1-я сшибка ${med(rs.filter(r => r.s0 >= 0).map(r => r.s0)).toFixed(1)} с`); }
