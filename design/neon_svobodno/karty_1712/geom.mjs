// Шаг 1: геометрия полей-часов. node geom.mjs → таблица. Расчёт как bedy/zerkalno в proby/neon/svobodno/test_svob_polya.mjs (те же зазоры recepty_sv.json),
// но касание/перекрытие соседних камней ОДНОГО круга (стена кольца) и камней балки, что стоят на одной прямой через центр, — не беда, а замысел: пишется отдельно.
import { readFileSync } from 'node:fs';
import { CHASY, sobrat, SIM } from './obshchee.mjs';
const OB = JSON.parse(readFileSync(new URL('../polya/recepty_sv.json', import.meta.url))).obshchee, ZK = OB.zazor_kamen_planeta, OY = OB.ot_yadra;
const doK = (k, x, y) => k.R ? Math.abs(Math.hypot(x - k.cx, y - k.cy) - k.R) : Math.hypot(x - k.cx, y - k.cy);
function zerkalno(S) { const K = S.kamni, bl = (a, b) => Math.abs(a - b) < 1e-6, ug = (a, b) => bl(Math.cos(a), Math.cos(b)) && bl(Math.sin(a), Math.sin(b));
  return K.every(k => K.some(m => bl(m.cx, -k.cx) && bl(m.cy, -k.cy) && bl(m.r, k.r) && (!k.R ? !m.R : bl(m.R, k.R) && bl(m.w, k.w) && ug(m.f, k.f + Math.PI)))); }
console.log('поле | камней | планет | мин. зазор камень–планета (видимый край), клеток | мин. до Ядра | max |x|+r | max |y|+r | зеркально | беды | перекрытия своих (замысел)');
for (const { k } of CHASY.spisok) { const { S, P } = sobrat(k), K = S.kamni, V = P.pole.shir / 2; const bedy = [];
  let zMin = 9, yMin = 9, xMax = 0, yMax = 0, per = 0, perMax = 0;
  for (const kk of K) for (const d of S.doma) { const z = doK(kk, d.x, d.y) - SIM.rPop(P, d) - kk.r; if (d.tip === 'hq') yMin = Math.min(yMin, doK(kk, d.x, d.y)); else zMin = Math.min(zMin, z); if (z < ZK - 1e-6) bedy.push(`камень у ${d.tip} (${d.x};${d.y}) зазор ${z.toFixed(2)}`); }
  if (yMin < OY) bedy.push(`камень ближе ${OY} к Ядру`);
  for (let t = 0; t < 14; t += 0.05) { const xy = K.map(kk => SIM.kamenXY(kk, t)); xy.forEach((p, i) => { xMax = Math.max(xMax, Math.abs(p.x) + K[i].r); yMax = Math.max(yMax, Math.abs(p.y) + K[i].r); });
    for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j], L = Math.hypot(xy[i].x - xy[j].x, xy[i].y - xy[j].y), o = a.r + b.r - L; if (o <= 1e-9) continue;
      const odinKrug = a.R && b.R && a.cx === b.cx && a.cy === b.cy && a.R === b.R && a.w === b.w; const balka = Math.abs(a.cx) + Math.abs(b.cx) + Math.abs(a.cy) + Math.abs(b.cy) === 0; // все камни балки — вокруг (0,0)
      if (odinKrug || balka) { if (t === 0) per++; perMax = Math.max(perMax, o); } else bedy.push(`чужие камни сталкиваются t=${t.toFixed(2)}`); } }
  if (xMax > V) bedy.push(`за краем поля: ${xMax.toFixed(2)}`);
  console.log([k, K.length, S.doma.length, zMin.toFixed(2), yMin.toFixed(2), xMax.toFixed(2), yMax.toFixed(2), zerkalno(S) ? 'да' : 'НЕТ', bedy.length ? [...new Set(bedy)].slice(0, 3).join('; ') : 'нет', `${per} пар, перекрытие до ${perMax.toFixed(3)}`].join(' | ')); }
