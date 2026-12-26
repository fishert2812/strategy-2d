// Роботы «пальцем»: как живой человек — один посыл за ход (одна своя планета → одна цель), со своим темпом и долей глупых ходов.
// Прежние роботы прогона (progon_urovni.mjs → ROBOTY) за один ход шлют сразу с 8 планет — так палец не умеет, поэтому слабого человека они завышали.
// palec(T, naiv, sluch, r): ход раз в T с (±40 %); naiv — доля ходов «с самой большой своей на ближнюю чужую, не считая»; sluch — доля ходов наугад;
// остальные — разумные: лучшая цель, которую берёт одна планета; если половин со всех планет хватает на Ядро соперника — тянет к Ядру планету за планетой.
import { poslat, rng } from './sim.js';
import * as UM from './um.js';
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya);
export function palec(T, naiv, sluch, seed = 1, spit = 0) { const r = rng(seed);
  return (S, P) => { const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2), pauza = T * (0.6 + r() * 0.8); if (!moi.length || S.t < spit) return pauza;
    const chuzh = S.doma.filter(d => d.vlad !== 1), q = r(); let iz, v;
    if (q < sluch) { iz = moi[Math.floor(r() * moi.length)]; const vse = S.doma.filter(d => d !== iz); v = vse[Math.floor(r() * vse.length)]; }
    else if (q < sluch + naiv) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; }
    else { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), nadoHq = hq ? (hq.n + 3) * (P.doma.hq.bronya || 1) : 1e9;
      if (hq && moi.reduce((a, d) => a + pol(d, P), 0) >= nadoHq * 1.15) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = hq; }
      else { let luch = null; for (const c of chuzh) for (const d of moi) { const put = mezhdu(d, c) / P.voin.skorost, nado = (c.n + (c.vlad ? P.doma[c.tip].rost * put : 0)) * (P.doma[c.tip].bronya || 1) + 1; if (pol(d, P) < nado) continue; const ves = (P.doma[c.tip].cena || 1) / (nado + put * 2); if (!luch || ves > luch.ves) luch = { iz: d, v: c, ves }; }
        if (luch) { iz = luch.iz; v = luch.v; } else { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; if (iz.n < 0.9 * P.doma[iz.tip].potolok) return pauza * 0.5; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; } } } // не на что — ждёт, пока вырастет; выросло до потолка — шлёт на ближнюю, как человек
    if (iz && v) poslat(S, P, iz.id, v.id); return pauza; }; }
// «Как Роман» (логи 12–13.12: 37 касаний и 59 посылов в минуту, 28 % ходов — перелив на свою планету): касание раз в T с, до ruk планет за жест;
// с долей umno смотрит, что летит (тот же прогноз, что у ума соперника: защита, перехват, удар в пустую), иначе ходит «пальцем».
export function roman(T, ruk, umno, seed = 1, UJ = null) { const r = rng(seed + 5), p = palec(T, 0.03, 0.02, seed);
  return (S, P) => { if (r() < umno) { const h = UM.hod(S, P.um ? P : { ...P, um: UJ }, 1, ruk); if (h && UM.sdelat(S, P, h)) { S.sob.pop(); return T * (0.6 + r() * 0.8); } } return p(S, P); }; }
// Имя → как сделать робота для партии с семенем seed.
export const LYUDI = {
  'Соня (ход раз в 7 с, половина ходов не считая)': s => palec(7, 0.5, 0.2, s),
  'новичок пальцем (5 с)': s => palec(5, 0.3, 0.12, s),
  'средний пальцем (2,5 с)': s => palec(2.5, 0.08, 0.04, s),
  'быстрый пальцем (1,2 с)': s => palec(1.2, 0.03, 0.02, s),
  'думает долго, ходит точно (9 с)': s => palec(9, 0, 0, s),
  'хитрец: 25 с ждёт, потом быстрый': s => palec(1.2, 0.03, 0.02, s, 25),
  'не играет': s => () => 5,
};
