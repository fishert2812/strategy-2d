// Ткань поля (tkan_polya.js, pautina.tkan, АРИЗ design/neon_svobodno/ariz_tkan_polya_2312.md). Без браузера: картинка считается тем же кодом, что у игрока.
// 1) сеть видна у краёв; 2) у планет, на прямых между ними и под порталом темно: бой читается первым; 3) узел картины встаёт под планету; одно поле — одна ткань (вдвоём одинаково), другое поле — другая;
// 4) после победы под моим Ядром голубое, без победы нет; 5) игра зовёт ткань и умеет без неё, файлы на месте. Самопроверка: без тишины пункт 2 обязан покраснеть.
import fs from 'node:fs';
import { sotkat, vyrez, natyanut } from './tkan_polya.js';
const chit = f => fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'), D = JSON.parse(chit('neon.json')), T = D.pautina.tkan, U = JSON.parse(chit(T.uzly)).uzly, W = 300, H = 650;
let ploho = 0; const nado = (ok, chto) => { console.log((ok ? '  ok  ' : '  НЕТ: ') + chto); if (!ok) ploho++; };
const POLE = [[0.5, 0.55, 0.11], [0.18, 0.8, 0.09], [0.5, 0.95, 0.09], [0.8, 1.2, 0.09], [0.5, 1.65, 0.11]], POLE2 = POLE.map(([x, y, r]) => [1 - x, y + 0.05, r]), PORTAL = [0.1, 1.9, T.portal];
// Вместо картины — ровная ткань плотности 90 (как у жгута) и яркие узлы на местах из tkan_uzly.json
const kartina = vy => { const w = Math.round(W * (1 + 2 * vy.z)), h = Math.round(H + 2 * vy.z * W), O = new Uint8Array(w * h).fill(90); for (const [x, y] of U) { const X = Math.round(((x - vy.x) / vy.k + vy.z) * W), Y = Math.round(((y * 2 - vy.y) / vy.k + vy.z) * W); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (X + i >= 0 && X + i < w && Y + j >= 0 && Y + j < h) O[(Y + j) * w + X + i] = 255; } return { D: O, W: w, H: h }; };
const svet = (O, x, y) => { const q = (Math.round(y) * W + Math.round(x)) * 4; return O[q] + O[q + 1] + O[q + 2] - T.cveta[0].reduce((a, b) => a + b); };
const mery = O => { let kraj = 0, n = 0, boj = 0, m = 0; for (let y = 60; y < H; y += 2) for (let x = 0; x < W; x += 2) { const d = Math.min(...POLE.map(([a, b, r]) => Math.hypot(x - a * W, y - b * W) / (r * W))); if (d > T.tishina[1] + 0.2 && Math.hypot(x / W - PORTAL[0], y / W - PORTAL[1]) > PORTAL[2] * 2 && (x < W * 0.2 || x > W * 0.8 || y > H * 0.9 || y < H * 0.15)) { n++; if (svet(O, x, y) > 40) kraj++; } if (d < 1.2) { m++; boj = Math.max(boj, svet(O, x, y)); } }
  for (let i = 0; i + 1 < POLE.length; i++) for (let k = 0; k <= 20; k++) boj = Math.max(boj, svet(O, (POLE[i][0] + (POLE[i + 1][0] - POLE[i][0]) * k / 20) * W, (POLE[i][1] + (POLE[i + 1][1] - POLE[i][1]) * k / 20) * W)); return { kraj: kraj / n, boj, n, m }; };
const vy = vyrez(POLE, U, H / W, 7, T), tk = (doma, t = T, put = -1) => { const v = doma === POLE ? vy : vyrez(doma, U, H / W, 7, t); return sotkat({ K: kartina(v), vy: v, doma, W, H, put, tiho: [PORTAL] }, t); }, A = tk(POLE), a = mery(A);
nado(a.n > 500 && a.kraj > 0.1, `сеть видна у краёв: светлых точек ${(a.kraj * 100).toFixed(0)}% из ${a.n}`);
nado(a.m > 100 && a.boj <= 12 && svet(A, PORTAL[0] * W, PORTAL[1] * W) <= 12, `у планет и на прямых между ними и под порталом темно: ярче пустоты на ${a.boj} из 765`);
nado(Buffer.compare(Buffer.from(A), Buffer.from(tk(POLE))) === 0 && Buffer.compare(Buffer.from(A), Buffer.from(tk(POLE2))) !== 0, 'одно поле — одна ткань, другое поле — другая');
const N = natyanut(kartina(vy), vy, W, H, T), pod = POLE.map(([x, y]) => { let m = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) m = Math.max(m, N[(Math.round(y * W) + j) * W + Math.round(x * W) + i]); return m; }); nado(Math.min(...pod) > 0.8, `узел картины под каждой планетой: ${pod.map(v => v.toFixed(2)).join(' ')}`);
const goluboj = O => { let g = 0; for (let x = 100; x < 200; x += 3) for (let y = 560; y < 640; y += 3) { const q = (y * W + x) * 4; g += O[q + 1] - O[q]; } return g; }, gd = goluboj(A), gp = goluboj(tk(POLE, T, 4)); nado(gp > 3000 && gd < 0, `после победы под моим Ядром голубое (${gp}), без победы нет (${gd})`);
nado(fs.existsSync(new URL('./' + T.kartina, import.meta.url)), 'картина на месте: ' + T.kartina);
const fon = chit('fon.js'), main = chit('main.js'); nado(/P\.svob\.tkan \? radius : null/.test(main) && /tkan\.zovi/.test(fon) && D.opyty.some(o => o.k === 'tkan' && o.pravka.svob.tkan), 'игра зовёт ткань по галочке tkan');
nado(/w\.onerror = net/.test(chit('tkan_polya.js')) && /\(\) => \{ yarkost\(V\.pole_yarko \?\? 1\); narisovat\(/.test(fon), 'ткань не посчиталась — рисуется прежняя паутина');
const b = mery(tk(POLE, { ...T, tishina: [0, 0.01, 1] })); nado(b.boj > 12, `самопроверка: без тишины под боем светло (${b.boj}), сторож краснеет`);
console.log(`ПАСПОРТ: заказано поле из ${POLE.length} планет, картинка ${W}×${H}; проверено точек у краёв ${a.n}, у планет ${a.m}`); console.log(ploho ? `svob_tkan: ПРОВАЛОВ ${ploho}` : 'svob_tkan: всё верно'); process.exit(ploho ? 1 : 0);
