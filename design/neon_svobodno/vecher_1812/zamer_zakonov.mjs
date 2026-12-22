// Замер законов для «колоды законов вечера» (дуэль двух живых: закон один на обе стороны) роботами дуэли (../duel).
// node zamer_zakonov.mjs <net|poroh|kleshchi|ryad|shram|volosok|final|promah|mest|podpitka> [N=40] → строка JSON.
// N посевов × пара стратегий (STRATS) × обе стороны местами. Закон включается как галочка: P.svob.<ключ>.vkl = true.
// «Сработал» — событие закона в S.sob (или поле состояния, где события нет) хотя бы раз за дуэль. znak — доля дуэлей, где было событие знака колоды вечера.
import { play, cfg, STRAT } from '../duel/strat.mjs';
const SIM = await import(new URL('../../../proby/neon/svobodno/sim.js', import.meta.url).pathname);
const [z = 'net', N = 40] = process.argv.slice(2);
const S8 = (process.env.STRATS || 'adapt igla veer counter chit').split(' ');
const SOB = { poroh: 'poroh', kleshchi: 'kleshchi', ryad: 'ryad', shram: 'shram', volosok: 'volosok' };
const EV = { final: 'otdacha', promah: 'zaryad' }[z]; // событие знака в колоде вечера (neon.json → svob.vecher.koloda.ev), если оно уже, чем «сработал» замера: знак и след на поле зажигает только оно
const o = { z, n: 0, w1: 0, w2: 0, dr: 0, T: [], srab: 0, sobN: 0, zn: 0 };
let proshlyjProigral = 2; // «Месть»: камень ставит проигравший прошлую дуэль (по месту); первая — сторона 2
for (let i = 0; i < +N; i++) for (const sw of [0, 1]) {
  const a = S8[i % S8.length], b = S8[Math.floor(i / S8.length) % S8.length];
  const P = cfg(Q => { if (z === 'podpitka') { Q.svob.tetiva.vkl = true; Q.svob.tetiva.podpitka = true; } else if (z !== 'net') Q.svob[z].vkl = true; });
  let srab = 0, zn = 0; const vyst = new Map(); const mestKto = proshlyjProigral;
  P.__nabl = S => {
    for (const e of S.sob) {
      if (SOB[z] && e.tip === SOB[z]) srab++;
      if (EV && e.tip === EV) zn++;
      if (z === 'final' && (e.tip === 'otdacha' || e.tip === 'vyhod' && S.doma[e.dom] && S.doma[e.dom].tip === 'hq' && SIM.vesFinala(S, P, S.doma[e.dom]) > 1)) srab++;
      if (z === 'promah' && e.tip === 'vyhod' && S.doma[e.dom] && S.doma[e.dom].zp > 0) srab++;
    }
    if (z === 'podpitka') for (const d of S.doma) { const p = vyst.get(d.id); if (p != null && d.vystT != null && d.vystT < p - 1e-9) srab++; vyst.set(d.id, d.vystT); } // события нет: vystT уменьшился — глоток снял перезарядку
    if (z === 'mest') { // робот-проигравший ставит камень как компьютер в main.js (komp_s, komp_doli, komp_vbok), за себя
      const M = P.svob.mest; if (!S.mest) S.mest = { kto: mestKto };
      if (!S.mest.gotovo && !S.itog && S.t >= M.komp_s && S.t <= M.s) { const kto = mestKto, a = S.doma.find(q => q.vlad === 3 - kto && q.tip === 'hq'), hq = S.doma.find(q => q.vlad === kto && q.tip === 'hq');
        const celi = S.doma.filter(q => q.vlad === kto).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y));
        if (a && hq) for (const bok of M.komp_vbok) for (const c of celi) { const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, nx = -(c.y - a.y) / L, ny = (c.x - a.x) / L;
          for (const f of M.komp_doli) { if (S.mest.gotovo) break; SIM.poslat(S, P, hq.id, -1, false, { x: a.x + (c.x - a.x) * f + nx * bok, y: a.y + (c.y - a.y) * f + ny * bok, cel: -9 }); } } if (S.mest.gotovo) srab++; } // событие «mest» пишется здесь же и стирается раньше, чем его увидит следующий __nabl — считаем по S.mest.gotovo
    }
  };
  const seed = 5000 + (+process.env.SEED0 || 0) + i;
  const r = sw ? play(seed, b, a, P) : play(seed, a, b, P);
  o.n++; if (r.itog === 1) o.w1++; else if (r.itog === 2) o.w2++; else o.dr++; o.T.push(r.itog ? +r.t.toFixed(1) : 999);
  if (srab) o.srab++; if (zn) o.zn++; o.sobN += srab; if (r.itog) proshlyjProigral = 3 - r.itog;
}
const T = [...o.T].sort((x, y) => x - y), med = T.length % 2 ? T[(T.length - 1) / 2] : (T[T.length / 2 - 1] + T[T.length / 2]) / 2;
const pr = x => +(100 * x / o.n).toFixed(1);
console.log(JSON.stringify({ z, n: o.n, pob1: pr(o.w1), pob2: pr(o.w2), nich: pr(o.dr), med, dol90: pr(o.T.filter(t => t > 90).length), srab: pr(o.srab), ...(EV ? { znak: pr(o.zn) } : {}), sobNaDuel: +(o.sobN / o.n).toFixed(1) }));
