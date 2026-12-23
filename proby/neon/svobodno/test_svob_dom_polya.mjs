// Места режимов на доме (dom_polya.js, АРИЗ design/neon_dom/ariz_rezhimy_kletki_2312.md). Без браузера, вместо картины сети — своя решётка нитей.
// 1) у каждого готового режима есть своё место, четыре рисунка разные; 2) в середине темно, партия читается; 3) к краю картинки пусто: ни квадрата, ни кольца; 4) пустота прозрачна, сеть под ней видна;
// 5) место отходит от дороги к бою, картина на месте. Самопроверка: без тишины пункт 2 обязан покраснеть.
import fs from 'node:fs';
import { risunok } from './dom_polya.js';
const chit = f => fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'), N = JSON.parse(chit('neon.json')).dom_set, Z = N.uzel, IGRY = JSON.parse(chit('rezhimy/spisok.json')).rezhimy.filter(r => r.gotov).map(r => r.k), n = 160;
let ploho = 0; const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  НЕТ: ') + t); if (!ok) ploho++; };
const nit = v => Math.max(0, 1 - Math.abs(((v % 1) + 1) % 1 - 0.5) * 7), T = (u, v) => 0.08 + 0.5 * Math.max(nit(u * 24 + v * 9), nit(v * 24 - u * 7)), ris = (k, d = {}) => risunok(Z.polya[k], { ...Z, ...d }, n, T);
const sred = (O, a, b) => { let s = 0, m = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = Math.hypot(i / n - 0.5, j / n - 0.5) * 2 * Z.vynos; if (r >= a && r < b) { s += O[(j * n + i) * 4 + 3]; m++; } } return s / m; };
nado(IGRY.length === 4 && IGRY.every(k => Z.polya[k]), `место есть у каждого готового режима: ${IGRY.join(', ')}`); const O = IGRY.map(k => ris(k)); let tochek = 0;
O.forEach((o, i) => { const c = sred(o, 0, 0.45), t = sred(o, 0.8, 1.3), kr = Math.max(sred(o, Z.vynos * 0.97, Z.vynos), sred(o, Z.vynos, 9)); tochek += n * n; nado(t > 25 && c < t * 0.7 && kr < 2, `«${IGRY[i]}»: ткань вокруг ${t.toFixed(0)}, в середине ${c.toFixed(0)}, у края картинки ${kr.toFixed(1)} из 255`); });
const razn = (a, b) => { let s = 0, z = 0; for (let q = 3; q < a.length; q += 4) { s += Math.abs(a[q] - b[q]); z += Math.max(a[q], b[q]); } return s / z; }, R = O.flatMap((a, i) => O.slice(i + 1).map(b => razn(a, b))); nado(Math.min(...R) > 0.4 && new Set(IGRY.map(k => JSON.stringify(Z.polya[k].cveta))).size === 4, `четыре рисунка разные: самые похожие расходятся на ${(Math.min(...R) * 100).toFixed(0)}%, цвет у каждого свой`);
const seti = chit('dom_seti.js'); nado(/st - ot\)/.test(seti) && /st \+ ot\)/.test(seti) && N.mesta.ot_stvola >= 90, `место отходит от дороги к бою на ${N.mesta.ot_stvola}`);
nado(/from '\.\/dom_polya\.js'/.test(chit('dom_sceny.js')) && fs.existsSync(new URL('./kartiny/dal.webp', import.meta.url)), 'сцены зовут ткань, картина на месте');
const s = ris('zagovor', { tiho: 0 }), c0 = sred(s, 0, 0.45) / sred(s, 0.8, 1.3); nado(c0 >= 0.7, `самопроверка: без тишины середина светлая (${c0.toFixed(2)} от края), сторож краснеет`);
console.log(`ПАСПОРТ: заказано мест 4, картинка ${n}×${n}; вышло мест ${O.length}, проверено точек ${tochek}`); console.log(ploho ? `svob_dom_polya: ПРОВАЛОВ ${ploho}` : 'svob_dom_polya: всё верно'); process.exit(ploho ? 1 : 0);
