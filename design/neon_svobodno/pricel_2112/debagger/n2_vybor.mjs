// Н2/Н3 (П2, причина АРИЗ 4.2): одно и то же касание у своей планеты B при разном скрытом состоянии (нет выбора / выбрана A).
// Касание без сдвига (80 мс) и с дрожью пальца 0,03 клетки. Кольца вокруг B: доли радиуса круга radius(B) и запасы palec_zapas, palec_kas.
// Запуск: node n2_vybor.mjs <папка писем>
import { stend, cfg, polozheniya, pisma } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, kasanij = 0;
const KOLCA = [['внутри круга (0,5 r)', r => 0.5 * r], ['край круга (1,02 r)', r => 1.02 * r], ['зона запаса (r + 0,2)', r => r + 0.2], ['зона касания (r + 0,43)', r => r + 0.43]];
const tab = {}, raznyj = {}; const T0 = {};
function iskhod(T, A, B) { const p = T.zap.posly, v = [...T.api.vybran];
  if (p.length) { const ist = [...new Set(p.map(o => o.id))].join('+'), t = p[0].tochka, kuda = t && t.cel >= 0 ? 'своя ' + t.cel : 'точка'; return { ist: p.map(o => o.id), txt: `залп ${ist === String(A.id) ? 'из A' : ist === String(B.id) ? 'из B' : 'из ' + ist} → ${t && t.cel === B.id ? 'пополнение B' : kuda}` }; }
  if (v.length) return { ist: v, txt: v.length === 1 && v[0] === B.id ? 'выбрана B' : v[0] === A.id ? 'выбор A остался' : 'выбрано ' + v.join('+') };
  return { ist: [], txt: 'ничего' }; }
let primer = null;
for (const p of pis) { const P = cfg(p); for (const { S, t } of polozheniya(p, P)) { polozh++; const moi = S.doma.filter(d => d.vlad === 1);
  for (const A of moi) for (const B of moi) if (A !== B) { const T1 = stend(S, P), rB = T1.api.radius(B);
    for (const [kl, f] of KOLCA) for (let a = 0; a < 8; a++) { const u = a * Math.PI / 4, x = B.x + Math.cos(u) * f(rB), y = B.y + Math.sin(u) * f(rB); if (T1.api.domPod(x, y) !== B) continue;
      for (const drozh of [0, 0.03]) { const res = {};
        for (const sost of ['нет выбора', 'выбрана A']) { const T = stend(S, P); if (sost === 'выбрана A') { T.tap(A.x, A.y); if (!(T.api.vybran.size === 1 && T.api.vybran.has(A.id))) { res[sost] = null; continue; } T.sbros(); }
          T.down(x, y); T.zhdat(0.04); if (drozh) T.move(x + drozh, y); T.zhdat(0.04); T.up(x + drozh, y); kasanij++; res[sost] = iskhod(T, A, B); }
        if (!res['нет выбора'] || !res['выбрана A']) continue; const kk = `${kl}${drozh ? ', дрожь 0,03' : ''}`;
        for (const sost of ['нет выбора', 'выбрана A']) { const k = kk + ' | ' + sost; (tab[k] ||= {}); tab[k][res[sost].txt] = (tab[k][res[sost].txt] || 0) + 1; }
        const z = raznyj[kk] ||= { n: 0, razn: 0 }; z.n++; const i0 = res['нет выбора'].ist.join('+'), i1 = res['выбрана A'].ist.join('+'); if (i0 !== i1 && !(res['выбрана A'].txt === 'выбрана B' && res['нет выбора'].txt === 'выбрана B')) { z.razn++; if (!primer && kl.startsWith('зона запаса') && !drozh) primer = { pis: p._f, ur: p.ur, t, A: [A.id, A.x, A.y], B: [B.id, B.x, B.y, +rB.toFixed(3)], kas: [+x.toFixed(3), +y.toFixed(3)], bez: res['нет выбора'].txt, s: res['выбрана A'].txt }; } } } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», касания у своей планеты B, 4 кольца × 8 сторон × 2 (без дрожи / дрожь) × 2 состояния. Вышло — писем ${pis.length}, положений ${polozh}, касаний ${kasanij}.`);
for (const k of Object.keys(tab).sort()) console.log(k.padEnd(58), JSON.stringify(tab[k]));
console.log('Разный источник хода при одном касании (нарушение П2):'); for (const [k, z] of Object.entries(raznyj)) console.log(`  ${k.padEnd(40)} ${z.razn} из ${z.n} = ${(100 * z.razn / z.n).toFixed(1)} %`);
console.log('Пример:', JSON.stringify(primer)); if (!kasanij) process.exit(1);
