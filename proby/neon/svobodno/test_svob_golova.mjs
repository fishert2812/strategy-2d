// Голова залпа (svob.vid.golova, golova.js, АРИЗ design/neon_svobodno/ariz_skreshchennye_zalpy_2312.md). Без браузера: куклы вместо предметов сцены.
// 1) первая искра залпа ярче и крупнее последней, каждая искра видна; 2) голова долетела — головой становится следующая; 3) встречные залпы на разных полосах, у стрелка и цели сдвига нет;
// 4) партию вид не трогает; 5) отростки планет гаснут при залпах и возвращаются; 6) main.js и set.js берут модуль. Самопроверка: ровный залп и залп без полосы обязаны дать красное.
import fs from 'node:fs';
import * as GOL from './golova.js';
const chit = f => fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'), K0 = JSON.parse(chit('neon.json')).svob.vid.golova, MAIN = chit('main.js');
let ploho = 0; const nado = (ok, chto) => { if (!ok) { ploho++; console.log('  НЕТ: ' + chto); } };
const A = { x: 0, y: 0, R: 0.8 }, B = { x: 0, y: 8, R: 0.8 };
function odna(K, w, ug, iz, c) { const m = { rotation: { z: ug }, scale: { x: 1, y: 1 }, position: { x: w.x, y: w.y } }, mc = { s: 1, lerp() { return this; }, multiplyScalar(q) { this.s *= q; return this; } }; GOL.vid(K, w, m, mc, null, iz, c); return { svet: mc.s, r: m.scale.x, dx: m.position.x - w.x }; }
const zalp = (K, z, n, y = 4, vverh = true) => Array.from({ length: n }, (_, i) => odna(K, { z, x: 0, y: vverh ? y - i * 0.1 : y + i * 0.1 }, vverh ? Math.PI / 2 : -Math.PI / 2, vverh ? A : B, vverh ? B : A));
const kontrast = K => { GOL.novyjKadr(); const v = zalp(K, 1, 12); return v[0].svet / v[11].svet * v[0].r / v[11].r; };
const polosy = K => { GOL.novyjKadr(); return Math.abs(zalp(K, 1, 1)[0].dx - zalp(K, 2, 1, 4, false)[0].dx); };
nado(K0, 'в neon.json нет svob.vid.golova');
nado(kontrast(K0) >= 3, `голова едва отличается от хвоста: ${kontrast(K0).toFixed(1)}`);
GOL.novyjKadr(); const v = zalp(K0, 7, 40); nado(Math.min(...v.map(q => q.svet)) >= 0.25 && Math.min(...v.map(q => q.r)) >= 0.6, 'хвост погас: искры залпа не счесть');
nado(v.every((q, i) => !i || q.svet <= v[i - 1].svet), 'свет к хвосту не убывает');
GOL.novyjKadr(); nado(zalp(K0, 7, 3)[0].svet === v[0].svet, 'в новом кадре первая из оставшихся искр не стала головой');
nado(polosy(K0) >= 0.4 && polosy(K0) <= 0.7, `встречные полосы: ${polosy(K0).toFixed(2)} клетки, нужно 0,4–0,7`);
GOL.novyjKadr(); nado(Math.abs(zalp(K0, 1, 1, 0.8)[0].dx) < 1e-9 && Math.abs(zalp(K0, 2, 1, 7.2)[0].dx) < 1e-9, 'у края стрелка или цели залп сдвинут: удар виден не там');
{ const w = Object.freeze({ z: 3, x: 0, y: 4 }); GOL.novyjKadr(); let ok = true; try { odna(K0, w, Math.PI / 2, A, B); } catch { ok = false; } nado(ok, 'вид меняет искру партии'); }
GOL.novyjKadr(); { const q = odna(K0, { x: 0, y: 4 }, 0, null, B); nado(q.svet === 1 && q.dx === 0, 'искра без номера залпа (не выстрел) изменилась'); }
{ let q; for (let i = 0; i < 90; i++) q = GOL.otrostki(K0, { voiny: [1] }, 1 / 60); nado(q < 0.05, 'отростки не гаснут при залпе'); for (let i = 0; i < 90; i++) q = GOL.otrostki(K0, { voiny: [] }, 1 / 60); nado(q > 0.95, 'отростки не вернулись после залпа'); }
nado(/GOL\.novyjKadr\(\)/.test(MAIN) && /GOL\.vid\(golK, w, m/.test(MAIN) && /GOL\.otrostki\(golK, S/.test(MAIN) && /\* tiho, vz/.test(chit('set.js')), 'main.js или set.js не берёт golova.js');
nado(/turbo = P\.delom && w\.iz === 'korobok' && P\.doma\.korobok\.skorost !== 1,/.test(MAIN), 'искра Турбо с обычной скоростью рисуется длинной: залп читается лазером');
nado(kontrast({ ...K0, svet: [1, 1], razmer: [1, 1] }) < 3, 'самопроверка: ровный залп прошёл'); nado(polosy({ ...K0, pravo: 0 }) < 0.4, 'самопроверка: залп без полосы прошёл');
console.log(`${ploho ? 'КРАСНО' : 'ЗЕЛЕНО'} svob_golova: голова сильнее хвоста в ${kontrast(K0).toFixed(1)} раза, между встречными ${polosy(K0).toFixed(2)} клетки, самопроверка 2 из 2`);
process.exit(ploho ? 1 : 0);
