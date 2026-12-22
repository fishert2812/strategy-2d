// Значок фермы (svob.vid.znaki.ferma, АРИЗ design/neon_svobodno/ariz_znachok_fermy_2312.md; znaki.js). Без браузера: холст записывает, что на нём рисуют.
// 1) искра зреет ровно F.faz ступенями и растёт; 2) рисунок не срезан краем холста; 3) у ничьей планеты искра спелая и стоит; 4) вспышка только на рождение, не на подмогу;
// 5) на крошечной планете дуг нет и значок не заходит на число. Самопроверка: без ключа — росток, опущенный значок обязан залезть на число.
import fs from 'node:fs';
import { sozdat } from './znaki.js';
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), Z0 = D.svob.vid.znaki;
let ploho = 0; const nado = (ok, chto) => { if (!ok) { ploho++; console.log('  НЕТ: ' + chto); } };
globalThis.Path2D = class { constructor(d) { this.d = d; } };
class Color { constructor() { this.b = 0; } lerp(_, k) { this.b += (1 - this.b) * k; } }
function holst(w, h, ris) { // записываем дуги и размах искры
  const z = { dugi: [], iskra: null, y: 0, k: 1 }, g = new Proxy({}, { get: (_, i) => ({
    arc: (x, y, r, a, b) => z.dugi.push([x, y, r, a, b]), translate: (x, y) => { if (y > 0) z.y = y; }, scale: k => { z.k = k; }, fill: () => { z.iskra = 20 * z.k; } }[i] || (() => {})), set: (_, i, v) => { z[i] = v; return true; } });
  ris(g, w); return { ...z, w };
}
function stend(Z, popkorn, U = 1) {
  const S = { t: 1 }, P = { svob: { vid: { znaki: Z } }, popkorn: popkorn ? { znak: 1 } : null }, zn = sozdat({ THREE: { Color }, holst }, { P: () => P, S: () => S, U: () => U, BELYJ: 0 });
  return (d, r, dt = 0.016) => { const v = { znak: { material: { map: null, color: new Color(), opacity: 1 }, position: { set(x, y) { this.x = x; this.y = y; } }, scale: { x: 1, y: 1, setScalar(k) { this.x = this.y = k; }, multiplyScalar(k) { this.x *= k; this.y *= k; } } } }; S.t += dt; zn.znak(v, d, r, dt); return v.znak; };
}
const F = Z0.ferma, ferma = (n, vlad = 1) => ({ id: 1, tip: 'korzina', vlad, n, x: 0, y: 0 });
nado(F, 'в neon.json нет svob.vid.znaki.ferma');
const m = stend(Z0, false), vidy = []; for (let i = 0; i < 100; i++) { const k = m(ferma(5 + i / 100), 1).material.map; if (!vidy.includes(k)) vidy.push(k); }
nado(vidy.length === F.faz, `ступеней роста ${vidy.length}, заказано ${F.faz}`);
nado(vidy.every((k, i) => !i || (k.iskra > vidy[i - 1].iskra && k.y < vidy[i - 1].y)), 'искра не растёт или не всходит');
const vnutri = k => k.y - k.iskra / 2 > 1 && k.y + k.iskra / 2 < k.w - 1 && k.dugi.every(([x, y, r]) => y + r < k.w - F.chasha.tolsh * k.w / 2 && x + r < k.w - F.chasha.tolsh * k.w / 2);
nado(vidy.every(vnutri), 'рисунок срезан краем холста'); nado(vidy.every(k => k.dugi.length === 2), 'дуг должно быть две');
const nich = stend(Z0, false); nado(nich(ferma(5.1, 0), 1).material.map.iskra === vidy.at(-1).iskra, 'у ничьей искра не спелая');
const b = stend(Z0, false); b(ferma(5.95), 1); nado(b(ferma(6.02), 1).material.color.b > 0.1, 'рождение искры не вспыхнуло');
const p = stend(Z0, false); p(ferma(5.5), 1); nado(p(ferma(6.5), 1).material.color.b < 0.01, 'подмога вспыхнула как рождение');
// число: середина на 0,3 радиуса ниже центра, буквы 16,5 px, верх цифры примерно на 6 px выше середины
const zazor = (Z, tip, rpx) => { const U = 20, r = rpx / U, k = stend(Z, true, U)({ ...ferma(1, 0), tip }, r); return (k.position.y - (tip === 'korzina' && Z.ferma ? k.material.map.iskra / k.material.map.w / 2 : 0.42) * k.scale.y + r * 0.3) * U - 6; };
const zz = []; for (const tip of ['korzina', 'korobok']) for (const rpx of [14, 16, 20, 26]) { const q = zazor(Z0, tip, rpx); zz.push(q); nado(q >= 0, `${tip}, радиус ${rpx} px: значок заходит на число на ${(-q).toFixed(1)} px`); }
nado(!stend(Z0, true, 20)(ferma(1, 0), 0.8).material.map.dugi.length, 'на крошечной планете остались дуги');
// самопроверка
const bezF = { ...Z0 }; delete bezF.ferma; nado(stend(bezF, false)(ferma(5.5), 1).material.map.iskra !== vidy.at(-1).iskra, 'самопроверка: без ключа нарисована не прежняя картинка');
const nizko = { ...Z0, tesno: [0.45, Z0.tesno[1]] }, zal = zazor(nizko, 'korzina', 14); nado(zal < 0, 'самопроверка: опущенный значок обязан залезть на число');
console.log(`${ploho ? 'КРАСНО' : 'ЗЕЛЕНО'} svob_znaki: ступеней ${vidy.length}/${F.faz}, искра ${vidy[0].iskra.toFixed(0)}→${vidy.at(-1).iskra.toFixed(0)} из 128, зазор до числа не меньше ${Math.min(...zz).toFixed(1)} px, самопроверка ${zal.toFixed(1)} px`);
process.exit(ploho ? 1 : 0);
