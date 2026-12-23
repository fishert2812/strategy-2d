// test_svob_oboznacheniya: «Обозначения» (галочка sv_znaki, znaki.js, znaki_nabor.js, АРИЗ design/neon_svobodno/ariz_oboznacheniya_2312.md; Роман 23.12: «обозначения сделать !!»). Без браузера.
//  1. у каждого вида планет, портала, зеркала, брони и коридора есть рисунок, и все рисунки разные;  2. знак стоит спокойно: сто кадров — одно место и один размер, у всех видов одинаково;
//  3. знак не заходит на число;  4. щит садится мимо соседей, у зеркала в тесноте знака нет, коридор — только у открытой чужой планеты.  Самопроверка: опущенный знак обязан залезть на число.
import fs from 'node:fs';
import { sozdat } from './znaki.js';
import { KONTUR } from './znaki_nabor.js';
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), N0 = D.opyty.find(o => o.k === 'sv_znaki').pravka.svob.vid.znaki.nabor;
let ploho = 0; const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  НЕТ: ') + t); if (!ok) ploho++; };
globalThis.Path2D = class {}; class Color { lerp() {} set(c) { this.c = c; } }
const holst = (w, h, ris) => { ris(new Proxy({}, { get: () => () => {}, set: () => true }), w); return { w }; };
const list = () => ({ material: { map: null, color: new Color(), opacity: 1 }, visible: true, rotation: { z: 0 }, position: { set(x, y) { this.x = x; this.y = y; } }, scale: { set(x, y) { this.x = x; this.y = y; }, setScalar(k) { this.x = this.y = k; } } });
const stend = N => { const S = { t: 1, doma: [], portaly: [], kamni: [], zerkala: [] }, P = { svob: { vid: { znaki: { ...D.svob.vid.znaki, nabor: N } } } }; return { S, Z: sozdat({ THREE: { Color }, holst }, { P: () => P, S: () => S, BELYJ: 0 }) }; };
const VIDY = ['hq', 'korzina', 'korobok', 'katushka'], imena = [...VIDY.map(t => N0[t]), N0.portal, N0.zerkalo.imya, N0.bronya.imya];
nado(imena.every(i => KONTUR[i] && KONTUR[i].length) && new Set(imena).size === imena.length && KONTUR[N0.koridor.imya], `1. рисунков ${imena.length}, все есть и все разные: ${imena.join(', ')}`);
const { S, Z } = stend(N0), mesta = {}; for (const tip of VIDY) { const v = { znak: list() }, m = new Set(); for (let i = 0; i < 100; i++) { S.t += 0.016; Z.znak(v, { id: 1, tip, vlad: 1, n: 5 + i / 30, x: 0, y: 0 }, 1, 0.016); m.add([v.znak.position.x, v.znak.position.y, v.znak.scale.x, v.znak.material.opacity].join()); } mesta[tip] = [...m]; }
nado(VIDY.every(t => mesta[t].length === 1) && new Set(VIDY.slice(1).map(t => mesta[t][0])).size === 1, `2. за 100 кадров положений: ${VIDY.map(t => mesta[t].length).join(', ')}; у Фермы, Турбо и Пушки одно место`);
// число: середина на 0,3 радиуса ниже центра, верх цифры примерно на 6 px выше середины; радиус планеты 33–36 px, Ядра 45 px (кадры 390 × 844)
const zazor = (N, tip, rpx) => { const q = stend(N), v = { znak: list() }; q.Z.znak(v, { id: 1, tip, vlad: 1, n: 5, x: 0, y: 0 }, 1, 0.016); return (v.znak.position.y - v.znak.scale.y * 0.39 + 0.3) * rpx - 6; };
const zz = VIDY.map(t => zazor(N0, t, t === 'hq' ? 45 : 33)); nado(zz.every(z => z >= 0), `3. зазор до числа, px: ${zz.map(z => z.toFixed(1)).join(', ')}`);
nado(zazor({ ...N0, vverh: 0 }, 'korzina', 33) < 0, 'самопроверка: опущенный знак залезает на число');
{ const q = stend(N0), L = [], sp = () => { const m = list(); L.push(m); return m; }, kad = (bron, kor) => { q.Z.pole(q.S, sp, 5, bron, () => 1.6, kor, () => false); return L.filter(m => m.visible); };
  const ya = { id: 0, tip: 'hq', vlad: 1, x: 0, y: 0 }, uB = N0.bronya.ugly[0], sosed = { id: 1, tip: 'korzina', vlad: 2, x: 1.6 * Math.sin(uB), y: 1.6 * Math.cos(uB), kor: { x0: 0, y0: 0, tx: 1, ty: 0 } }; q.S.doma = [ya, sosed];
  const a = kad(() => 1, () => false), d = a.length ? Math.hypot(a[1].position.x - sosed.x, a[1].position.y - sosed.y) : 0; nado(a.length === 3 && d > N0.bronya.prostor && a.every(m => m.material.opacity === N0.bronya.a), `4. щит Ядра полный: три знака горят, средний в ${d.toFixed(1)} клетки от соседа`);
  { const b = kad(() => 0.5, () => false).map(m => m.material.opacity), c = kad(() => 0, () => false).map(m => m.material.opacity), A = N0.bronya.a, n = N0.bronya.a_net; nado(b.join() === [A, A, n].join() && c.join() === [n, n, n].join(), `4. щит тает: при половине горят два знака из трёх, без щита три пустых места — ${b} / ${c}`); }
  nado(kad(() => -1, x => x.vlad === 2).length === 1 && kad(() => -1, () => false).length === 0, '4. коридор: знак у открытой чужой планеты, закрылся — знака нет');
  q.S.doma = [{ id: 0, tip: 'korzina', vlad: 0, x: 4.5, y: 0 }]; q.S.zerkala = [{ s: 1, y0: -1, y1: 1 }, { s: -1, y0: -1, y1: 1 }]; nado(kad(() => false, () => false).length === 1, '4. зеркало за планетой без знака, свободное со знаком'); }
console.log(`${ploho ? 'КРАСНО' : 'ЗЕЛЕНО'} svob_oboznacheniya: видов ${VIDY.length}, рисунков ${imena.length}, провалов ${ploho}`); process.exit(ploho ? 1 : 0);
