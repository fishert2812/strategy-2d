// Замер боёв 1.1–2.5 на своих местах (18.12, методика design/neon_svobodno/ariz_urovni_metodika_1812.md): игра читает urovni.json и neon.json как есть (положить кандидатов: polozhit.py).
// node zamer.mjs [бои=1.1,…,2.5] [партий=80]. Два робота: «новичок» (касание раз в 1,9 с ± 40 %, 80 % залпов из Ядра, цель — ближняя не своя планета, дрожь 0,25 — как novichok_1712)
// и «выпускник» (vypusknik.mjs → igra). Печатает: победы, поражения раньше 20 с, медиана конца, обход компьютера в моё Ядро, события момента у игрока (доля партий).
import { shag, poslat } from '../../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../../proby/neon/svobodno/merka.js';
import { J, NJ, MJ, MESTA, sobrat } from '../../polya/pole_ur.mjs';
import { igra } from '../../pervye_boi_1812/vypusknik.mjs';
const UJ = J('urovni.json'), [B0 = '1.1,1.2,1.3,1.4,1.5,2.1,2.2,2.3,2.4,2.5', N0 = '80'] = process.argv.slice(2), N = +N0, PR = +(process.env.PROIGR || 0);
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN;
const MOM = ['proshil', 'skachok', 'ryad', 'poroh', 'otskok', 'portal', 'obhod', 'kleshchi', 'zahvat'];
function novichok(M, seed) { const { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr: PR }, seed), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; let t = 1 + r(); const ev = {}; let ob2 = 0;
  while (!S.itog && S.t < 120) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30);
    for (const e of S.sob) { if (e.vlad === 1 && MOM.includes(e.tip)) ev[e.tip] = 1; if (e.tip === 'obhod' && e.vlad === 2 && e.hq) ob2 = 1; } S.sob.length = 0; if (S.itog) break;
    t -= 1 / 30; if (t > 0) continue; t = 1.9 * (0.6 + 0.8 * r()); const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!hq) continue;
    const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue; const iz = hq.n >= 2 && r() < 0.8 ? hq : moi.sort((a, b) => b.n - a.n)[0];
    const ch = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0]; if (!ch) continue;
    poslat(S, P, iz.id, -1, false, { x: ch.x + (r() - 0.5) * 0.5, y: ch.y + (r() - 0.5) * 0.5 }); MK.kas(MJ, S); }
  return { itog: S.itog || 0, t: S.t, ev, ob2 }; }
for (const k of B0.split(',')) { const [b, u] = k.split('.').map(Number), M = (b - 1) * 5 + u - 1, imya = UJ.bloki[b - 1].urovni[u - 1].imya;
  const z = []; for (let s = 1; s <= N; s++) z.push(novichok(M, s)); const v = []; for (let s = 1; s <= N; s++) v.push(igra(M, s, 120, PR, { razb: 0.15 }));
  const p = x => String(Math.round(100 * x / N)).padStart(3) + ' %', ev = MOM.map(m => [m, z.filter(q => q.ev[m]).length]).filter(q => q[1]).map(([m, n]) => m + ' ' + Math.round(100 * n / N)).join(', ');
  console.log(`${k} ${imya.padEnd(14)} новичок ${p(z.filter(q => q.itog === 1).length)} (<20 с ${p(z.filter(q => q.itog === 2 && q.t < 20).length)}, конец ${med(z.map(q => q.t)).toFixed(0)} с, обход в моё Ядро ${p(z.filter(q => q.ob2).length)}) | выпускник ${p(v.filter(q => q.itog === 1).length)} (конец ${med(v.map(q => q.t)).toFixed(0)} с) | момент у новичка: ${ev}`); }
