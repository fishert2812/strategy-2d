// Н10: таблица переходов — касание (центр чужой, центр ничьей, пустое место) × состояние (нет выбора / выбрана A / жест идёт: второй палец).
// Запуск: node n10_tablica.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, zhest } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, kas = 0; const tab = {};
const opis = (T, A) => { const p = T.zap.posly; if (p.length) return 'залп из ' + (p[0].id === A.id ? 'A' : 'другой своей') + (p[0].tochka.cel >= 0 ? ' в свою' : ' в точку касания'); if (T.api.vybran.size) return 'выбор ' + [...T.api.vybran].join('+'); return T.zap.ot.some(o => o[1] === 'otkaz') ? 'отказ (качание «нет»)' : 'ничего'; };
const put = (k, v) => { (tab[k] ||= {})[v] = (tab[k][v] || 0) + 1; };
for (const p of pis) { const P = cfg(p); for (const { S } of polozheniya(p, P, 1)) { polozh++; const moi = S.doma.filter(d => d.vlad === 1), A = moi[0]; const api0 = stend(S, P).api;
  const celi = [['центр чужой', S.doma.find(d => d.vlad === 2)], ['центр ничьей', S.doma.find(d => d.vlad === 0)]]; let pusto = null; for (let y = -6; y <= 6 && !pusto; y += 0.5) for (let x = -3.5; x <= 3.5 && !pusto; x += 0.5) if (!api0.domPod(x, y) && S.doma.every(d => Math.hypot(d.x - x, d.y - y) > 1.6)) pusto = { x, y }; celi.push(['пустое место', pusto]);
  for (const [kl, c] of celi) { if (!c) continue;
    { const T = stend(S, P); T.down(c.x, c.y); T.zhdat(0.08); T.up(c.x, c.y); kas++; put(kl + ' | нет выбора', opis(T, A)); }
    { const T = stend(S, P); T.tap(A.x, A.y); T.sbros(); T.down(c.x, c.y); T.zhdat(0.08); T.up(c.x, c.y); kas++; put(kl + ' | выбрана A', opis(T, A)); }
    { const E = S.doma.find(d => d.vlad !== 1 && d !== c) || c; const T0 = stend(S, P); zhest(T0, [[A.x, A.y], [E.x, E.y]]); const etalon = JSON.stringify(T0.zap.posly);
      const T = stend(S, P); T.down(A.x, A.y); const n = 8; for (let j = 1; j <= n; j++) { T.move(A.x + (E.x - A.x) * j / n, A.y + (E.y - A.y) * j / n); T.zhdat(0.016); } T.zhdat(0.3 - 0.016 * 0); T.down(c.x, c.y, false); T.zhdat(0.08); T.ruchki.pointerup({ clientX: c.x, clientY: c.y, pointerId: 999, isPrimary: false, type: 'pointerup' }); T.up(E.x, E.y); kas++;
      put(kl + ' | жест идёт (второй палец)', JSON.stringify(T.zap.posly.map(o => o.id)) === JSON.stringify(JSON.parse(etalon).map(o => o.id)) ? 'второй палец не меняет жест' : 'второй палец изменил жест'); } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», 3 вида касания × 3 состояния. Вышло — писем ${pis.length}, положений ${polozh}, касаний ${kas}.`);
for (const k of Object.keys(tab).sort()) console.log(k.padEnd(48), JSON.stringify(tab[k])); if (!kas) process.exit(1);
