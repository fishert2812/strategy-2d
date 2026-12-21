// Н6: ветки main.js → svTochka (строка 403) для другой планеты жеста: зеркало, портал, камень, «пустота» (залп первой сел в свою), своя цель.
// Для каждой ветки: куда пришла первая A (как poslat) и куда придёт другая B по точке svTochka. Совпало — П1 выполнен.
// Поля: письма уровней с предметами автора (2.3 камни по кругу, 2.4 портал и зеркало, 7.4 зеркало и ветер) и все письма для «пустоты» и своей цели.
// Запуск: node n6_vetki.mjs <папка писем> [уровни через запятую, например 2.3,2.4,7.4]
import { stend, cfg, polozheniya, pisma, kuda, SIM } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', tolko = process.argv[3] ? process.argv[3].split(',') : null, pis = pisma(papka).filter(p => !tolko || tolko.includes(p.ur)); const R = {}; let polozh = 0; const primery = {};
const zap = (k, ok, pr, mozhet) => { const q = R[k] ||= { n: 0, ok: 0, nM: 0, okM: 0 }; q.n++; if (ok) q.ok++; if (mozhet) { q.nM++; if (ok) q.okM++; else if (!primery[k]) primery[k] = pr; } };
const vetka = L => { const T = L.tochki; if (T.some(q => q.razryv)) return 'портал'; if (L.w && L.w.otsk) return 'зеркало'; if (L.konec === 'kamen') return 'камень'; return null; };
const sPredmetami = new Set(['2.3', '2.4', '7.4', 'с1', 'с2']);
for (const p of pis) for (const veter of [false, true]) { const shagS = sPredmetami.has(p.ur) ? 0.5 : 1.0; const zakon = veter ? 'veter' : (p.zakon === 'veter' ? null : p.zakon || null); const P = cfg(p, zakon), sh = P.pole.shir / 2, vys = P.pole.vys / 2;
  for (const { S, t } of polozheniya(p, P)) { polozh++; const T = stend(S, P), api = T.api; const moi = S.doma.filter(d => d.vlad === 1);
    const ukaz = []; // точки пальца: сетка поля шагом 0,5 и точки на боковых краях шагом 0,25
    for (let x = -sh; x <= sh + 1e-9; x += shagS) for (let y = -vys; y <= vys + 1e-9; y += shagS) ukaz.push([x, y]); if (sPredmetami.has(p.ur)) for (const s of [-1, 1]) for (let y = -vys; y <= vys; y += 0.25) ukaz.push([s * (sh - 0.05), y]);
    for (const A of moi) for (const B of moi) if (A !== B) { const ist = new Set([A.id, B.id]);
      for (const [x, y] of ukaz) { const tk = api.svPricel(ist, x, y); if (!tk) continue; tk.rb = 0.012; if (tk.dom && tk.dom === A) continue;
        const kA = kuda(S, P, A, api.svTochka(ist, A.id, tk)), tB = api.svTochka(ist, B.id, tk); if (tB === null) { zap('B не стреляет (К1)', true, null, false); continue; } /* zalp.js: путь A пришёл в саму B — она цель, раскола нет */ const kB = kuda(S, P, B, tB), Lraw = SIM.luch(S, P, A, tk.x, tk.y, tk.cel);
        const pr = { pis: p._f, ur: p.ur, t, veter: veter ? S.veter : 0, A: [A.id, A.x, A.y], B: [B.id, B.x, B.y], palec: [x, +y.toFixed(2)], kudaA: kA.dom, konecA: kA.konec, kudaB: kB.dom, konecB: kB.konec };
        const vv = veter ? ', ветер' : ''; const Y = kA.dom >= 0 ? S.doma[kA.dom] : null, mozhet = !!(Y && Y !== B && SIM.pricel(S, P, B, Y)); // B вообще может прийти в планету, куда пришла A (путь есть)
        if (tk.cel >= 0) { if (tk.dom === B) continue; zap('своя цель (pricel)' + vv, kB.dom === tk.cel, pr, !!SIM.pricel(S, P, B, tk.dom)); continue; }
        const v = vetka(Lraw); if (v) { zap(v + vv, kB.dom === kA.dom && kB.konec === kA.konec, pr, mozhet); continue; }
        if (Lraw.konec === 'mimo' && kA.dom >= 0 && S.doma[kA.dom].vlad === 1) { zap('пустота: A села в свою' + vv, kB.dom === kA.dom, pr, mozhet); continue; } } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», сетка пальца 0,5 клетки + боковые края на полях с предметами (2.3, 2.4, 7.4, с1, с2), 1,0 клетки на остальных, пары своих A,B, без ветра и с ветром. Вышло — писем ${pis.length}, положений ${polozh}, веток ${Object.keys(R).length}.`);
for (const k of Object.keys(R).sort()) { const q = R[k]; console.log(`${k.padEnd(30)} B пришла туда же, куда A: ${q.ok} из ${q.n} = ${(100 * q.ok / q.n).toFixed(1)} %; там, где A пришла в планету и у B к ней есть путь (sim.js → pricel не null): ${q.okM} из ${q.nM} = ${(100 * q.okM / Math.max(1, q.nM)).toFixed(1)} %`); }
for (const [k, v] of Object.entries(primery)) console.log('Пример «' + k + '» (путь у B был):', JSON.stringify(v));
