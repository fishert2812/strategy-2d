// Н3 (П2/П3): одно касание без сдвига рядом со своей планетой B, выбора нет. Что делает код и куда летит залп.
// Кольца: 1,02 r; r+0,1; r+0,3 (зона palec_zapas); r+0,38; r+0,45 (зона palec_kas за palec_zapas). 8 сторон.
// Запуск: node n3_kasanie_kraya.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, kuda } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, kas = 0; const tab = {}, kudaT = {}; let primer = null, primer2 = null;
const KOLCA = [['1,02 r', r => 1.02 * r], ['r + 0,1', r => r + 0.1], ['r + 0,3', r => r + 0.3], ['r + 0,38', r => r + 0.38], ['r + 0,45', r => r + 0.45]];
for (const p of pis) { const P = cfg(p); for (const { S, t } of polozheniya(p, P, 1)) { polozh++;
  for (const B of S.doma.filter(d => d.vlad === 1)) { const T1 = stend(S, P), rB = T1.api.radius(B);
    for (const [kl, f] of KOLCA) for (let a = 0; a < 8; a++) { const u = a * Math.PI / 4, x = B.x + Math.cos(u) * f(rB), y = B.y + Math.sin(u) * f(rB); if (T1.api.domPod(x, y) !== B) continue;
      const T = stend(S, P); T.down(x, y); const naKasanii = T.zap.ot.map(o => o[1] || o[0]).join(","); T.zap.ot.length = 0; T.zhdat(0.08); T.up(x, y); kas++; if (!primer2) primer2 = naKasanii; const po = T.zap.posly, otv = T.zap.ot.length > 0; let txt;
      if (po.length) { const tq = po[0].tochka, k = kuda(S, P, S.doma[po[0].id], tq); txt = po[0].id === B.id ? (tq.cel >= 0 ? 'залп B в свою ' + (tq.cel === B.id ? 'B' : 'соседку') : 'залп B в точку у края') : 'залп из ' + po[0].id;
        if (tq.cel < 0) { const kv = k.dom < 0 ? 'мимо всех' : S.doma[k.dom].vlad === 1 ? 'в свою' : S.doma[k.dom].vlad === 2 ? 'в чужую' : 'в ничью'; kudaT[kv] = (kudaT[kv] || 0) + 1; if (!primer && kl === 'r + 0,45') primer = { pis: p._f, ur: p.ur, t, B: [B.id, B.x, B.y, +rB.toFixed(3), Math.floor(B.n)], kas: [+x.toFixed(3), +y.toFixed(3)], kuda: k.dom, konec: k.konec }; } }
      else txt = T.api.vybran.has(B.id) ? 'выбрана B' : otv ? "ничего, отклик при отрыве" : "ничего, при отрыве без отклика (при касании — тон «взял» " + naKasanii + ")";
      (tab[kl] ||= {})[txt] = (tab[kl][txt] || 0) + 1; } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», одно касание 80 мс без сдвига у своей планеты, 5 колец × 8 сторон, выбора нет. Вышло — писем ${pis.length}, положений ${polozh}, касаний ${kas}.`);
for (const [kl] of KOLCA) { const q = tab[kl] || {}, n = Object.values(q).reduce((a, b) => a + b, 0); console.log(kl.padEnd(9), 'из', n, JSON.stringify(q)); }
console.log('Куда пришёл залп «в точку у края»:', JSON.stringify(kudaT)); console.log('Пример:', JSON.stringify(primer)); if (!kas) process.exit(1);
