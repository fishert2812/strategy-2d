// Н7 (шаг 6 промта): вдвоём. otpravit шлёт другу точку КАЖДОЙ планеты (onlajn.js:242–244: t = [x, y, cel, rb] на ход планеты), друг точку не пересчитывает (onlajn.js:88 → poslat).
// Проверка: гость считает svTochka на повёрнутом поле (x→−x, y→−y, ветер −S.veter, зеркала повёрнуты, onlajn.js:72–74), поворачивает точку назад.
// Совпадёт ли она с точкой хозяина для той же планеты и того же пальца? Запуск: node n7_onlajn.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, kuda } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, n = 0, sovp = 0, sovpDom = 0, maxD = 0, primer = null;
const povernut = S => { const V = structuredClone({ ...S, r: undefined }); V.r = S.r; V.doma = S.doma.map(d => ({ ...d, x: -d.x, y: -d.y })); V.veter = -(S.veter || 1); V.zerkala = S.zerkala ? S.zerkala.map(z => ({ ...z, s: -z.s, y0: -z.y1, y1: -z.y0 })) : S.zerkala; V.portaly = (S.portaly || []).map(q => ({ ...q, x: -q.x, y: -q.y })); V.kamni = (S.kamni || []).map(k => ({ ...k, cx: -k.cx, cy: -k.cy, f: k.R ? k.f + Math.PI : k.f })); return V; };
for (const p of pis) for (const zakon of ['veter', null]) { const P = cfg(p, zakon); for (const { S, t } of polozheniya(p, P)) { polozh++; const V = povernut(S); const H = stend(S, P).api, G = stend(V, P).api; const moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1);
  for (const A of moi) for (const B of moi) if (A !== B) for (const X of celi) { const ist = new Set([A.id, B.id]);
    const tkH = { x: X.x, y: X.y, cel: -1, dom: null, rb: 0.05 }, tkG = { x: -X.x, y: -X.y, cel: -1, dom: null, rb: 0.05 };
    const h = H.svTochka(ist, B.id, tkH), g = G.svTochka(ist, B.id, tkG), gx = -g.x, gy = -g.y, dd = Math.hypot(gx - h.x, gy - h.y); n++; if (dd < 1e-6) sovp++; maxD = Math.max(maxD, dd);
    const dh = kuda(S, P, B, h).dom, dg = kuda(S, P, B, { ...h, x: gx, y: gy }).dom; if (dh === dg) sovpDom++; else if (!primer) primer = { pis: p._f, ur: p.ur, t, zakon, A: A.id, B: B.id, X: X.id, h: [h.x, h.y], g: [gx, gy], dh, dg }; } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», ветер и без ветра, точка другой планеты у хозяина и у гостя. Вышло — писем ${pis.length}, положений ${polozh}, точек ${n}.`);
console.log(`Точка гостя (повёрнутая назад) = точка хозяина (до 1e-6): ${sovp} из ${n}; наибольшее расхождение ${maxD.toExponential(2)} клетки; та же планета прихода: ${sovpDom} из ${n}.`); console.log('Пример расхождения:', JSON.stringify(primer)); if (!n) process.exit(1);
