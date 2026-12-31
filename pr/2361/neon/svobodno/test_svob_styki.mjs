// test_svob_styki: отростки планет сшиты на изгибах (17.12, лёгкая игра). Без сглаживания видеочипом щель или нахлёст
// двух соседних отрезков отростка даёт на стыке тёмную точку; сшитый стык — следующий отрезок начинается с тех же двух точек,
// где кончился прошлый. Проверка без браузера: сетка сети собирается на поддельном THREE, у каждого отростка соседние отрезки
// делят точки стыка. Самопроверка: с выключенной сшивкой (usiki.styk false) сторож обязан покраснеть.
// node proby/neon/svobodno/test_svob_styki.mjs — секунды.
import { readFileSync } from 'node:fs';
import { sozdatSet } from './set.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8'));
class Attr { constructor(a, n) { this.array = a; this.n = n; } } let setka = null;
const THREE = { BufferGeometry: class { constructor() { this.attributes = {}; } setAttribute(k, a) { this.attributes[k] = a; } setIndex() {} setDrawRange() {} }, BufferAttribute: Attr, MeshBasicMaterial: class { constructor(o) { Object.assign(this, o); } }, Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; setka = this; } }, AdditiveBlending: 2 };
function sobrat(styk) { // три планеты, сеть без дорог (свободный выстрел): в сетке остаются отростки
  const P = JSON.parse(JSON.stringify(D)); P.set.usiki = { ...P.set.usiki, ...(P.neyron && P.neyron.usiki), styk }; if (P.neyron) P.neyron.usiki = { styk }; P.svob = { ...P.svob, vid: { ...(P.svob && P.svob.vid), dorogi: 0 } }; P.set.fon = { ...P.set.fon, n: 0 };
  const set = sozdatSet(THREE, { add() {} }, null, P.set), S = { t: 5, doma: [{ id: 0, x: 0, y: -5, vlad: 1, n: 10 }, { id: 1, x: 0, y: 5, vlad: 2, n: 10 }, { id: 2, x: 2, y: 0, vlad: 0, n: 5 }], voiny: [] };
  for (let i = 0; i < 3; i++) set.obnovit(S, P, 1 + i * 0.3, 0.3, [0x888888, 0x19e3ff, 0xff3d7f]);
  const pos = setka.geometry.attributes.position.array, U = P.set.usiki, kv = []; for (let q = 0; q * 12 < pos.length; q++) { const p = q * 12; if (!pos[p] && !pos[p + 6] && !pos[p + 1] && !pos[p + 7]) break; kv.push([pos[p], pos[p + 1], pos[p + 3], pos[p + 4], pos[p + 6], pos[p + 7], pos[p + 9], pos[p + 10]]); }
  let sosedej = 0, sshito = 0; const ug = k => Math.atan2(k[5] + k[7] - k[1] - k[3], k[4] + k[6] - k[0] - k[2]), povorot = (a, b) => Math.abs(Math.atan2(Math.sin(ug(a) - ug(b)), Math.cos(ug(a) - ug(b)))), ryadom = (a, b) => Math.hypot(a[4] + a[6] - b[0] - b[2], a[5] + a[7] - b[1] - b[3]) / 2 < 1e-4 && povorot(a, b) < 0.3; // середина конца прошлого = середина начала этого и поворот мал: отрезки идут подряд (веточка от ствола отходит круче — это развилка, не стык)
  for (let i = 1; i < kv.length; i++) { const a = kv[i - 1], b = kv[i]; let pr = a; if (!ryadom(a, b)) { pr = null; for (let j = i - 2; j >= Math.max(0, i - 4); j--) if (ryadom(kv[j], b)) { pr = kv[j]; break; } } /* между отрезками ствола лежат две веточки */ if (!pr) continue;
    sosedej++; if (Math.abs(pr[4] - b[0]) + Math.abs(pr[5] - b[1]) + Math.abs(pr[6] - b[2]) + Math.abs(pr[7] - b[3]) < 1e-6) sshito++; }
  const otr = S.doma.length * U.n; return { kvadratov: kv.length, sosedej, sshito, nado: otr * (U.segmentov - 1) + otr * (U.vetka ? (U.vetki || [0.5]).length : 0) }; } // стыков: у ствола отростка segmentov − 1, у каждой веточки один
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const A = sobrat(true), B = sobrat(false);
console.log(`ПАСПОРТ: заказано 3 планеты с отростками; на деле отрезков в сетке ${A.kvadratov}, стыков по числам ${A.nado}, сшито ${A.sshito}; без сшивки соседних пар ${B.sosedej}, сшито ${B.sshito}`);
nado(A.kvadratov >= 30 && A.sosedej >= 20, `отростки собрались: отрезков ${A.kvadratov}, соседних пар ${A.sosedej}`);
nado(A.sshito === A.nado, `все стыки сшиты: ${A.sshito} из ${A.nado} (стволы и веточки) — ни щели, ни нахлёста`);
nado(D.risovanie.sglazhivanie === false, 'сглаживание видеочипом выключено числом (risovanie.sglazhivanie): стыки чистые и без него');
{ const ok = B.sosedej >= 20 && B.sshito < B.nado * 0.5; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: без сшивки сшито ${B.sshito} из ${B.sosedej} — сторож краснеет`); if (!ok) plokho.push('самопроверка'); }
console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
