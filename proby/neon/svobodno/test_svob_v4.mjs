// test_svob_v4: починки первого круга проверки версии 4.0 (АРИЗ design/versiya_4/ariz_krug1.md). Без браузера.
// 1) «Продержись»: один выстрел и руки убраны — бой почти всегда проигран; 2) соперник не замирает, пока игрок стреляет (бой 9); 3) поля после 80 боёв едут ссылкой переноса и сводятся по лучшему;
// 4) клетки таких полей встают в сеть; 5) правки, которые видно только в коде: запас без сети, срок отложенного боя, ткань боя. Самопроверка: без правил 1 и 2 нормы красные.
import { readFileSync } from 'node:fs';
import { sobrat, razobrat, svesti, zapisat, KLYUCHI } from './perenos.js';
import { sverit } from './dom_boi.js';
import * as SIM from './sim.js';
import * as ZH from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
import { polozhit17 } from './test_pom_c_17.mjs';
import { ROB } from '../../../design/neon_svobodno/zamer/rob.mjs';
polozhit17({ UJ: ZH.UJ, D: ZH.D0, MJ: ZH.MJ, DJ: ZH.DIRIZHER }); ZH.NASTR.galki.sv_pravila17 = 'vkl'; // поля и числа похода, как в игре
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const db = o => ({ pravka: { svob: { bot: { dobit: o } } } }), mesto = (blok, uroven) => ({ blok, uroven, proigr: 0, vBloke: uroven, boss: 0 }), boj = (m, s, o, tel = {}) => ZH.partiya(m, s, { ...ZH.telefon(s), ...tel }, { predel_s: 300, ...o }).r;
{ // 1
  const pocherk = { n: 90, temp: 4, ruki: 1.3, zashchita: 0.5, pereliv: 0.25, udar: 0.3, raschet: 0.8, zevki: 1.5 }, polya = [[5, 4], [8, 4], [11, 4], [14, 4]];
  const igra = o => polya.flatMap(([b, u]) => [[-1.5, null], [0, pocherk], [1, null], [1.5, pocherk]].flatMap(([th, p]) => [1, 2].map(s => boj(mesto(b, u), s, { robot: 'Raz', dt: 1 / 60, ...o }, { merka: { th, n: 90, temp: 3 }, pocherk: p })))), pob = a => a.filter(r => r.itog === 1).length, est = igra(), net = igra(db({ derzhis_s: 0, derzhis_chasy_s: 0 }));
  nado(est.every(r => !r.zerk), '«Продержись»: копия руки игрока в этих боях выключена'); nado(pob(est) === 0 && est.every(r => r.itog), `«Продержись»: один выстрел и руки убраны — побед ${pob(est)} из ${est.length}, бой всегда кончается`); nado(pob(net) > 3, `самопроверка: без правила побед ${pob(net)} из ${net.length}`); }
{ // 2: робот берёт планету у своего Ядра и дальше бьёт с неё мимо целей
  ROB.Mimo = () => { let c = null; return (S, P) => { const h = S.doma.find(d => d.vlad === 1 && d.tip === 'hq'); c = c || S.doma.filter(d => !d.vlad).sort((a, b) => a.y - b.y)[0]; const iz = c.vlad === 1 ? c : h; if (iz && iz.n >= 2) SIM.poslat(S, P, iz.id, -1, false, c.vlad === 1 ? { x: c.x + 0.01, y: c.y + 3, cel: -1, rb: 0.15 } : { x: c.x, y: c.y, cel: -1, rb: 0.15 }); return 3; }; };
  const stoyal = r => { let z = 0, m = 0, p = null; for (const q of r.sily) { const k = [q[2], q[4]].join(); z = k === p ? z + 1 : 0; p = k; m = Math.max(m, z); } return m; }, igra = (o, b = 2, u = 3) => Array.from({ length: b === 2 ? 10 : 3 }, (_, s) => stoyal(boj(mesto(b, u), s, { robot: 'Mimo', ...o }, { merka: { th: -1.5, n: 30, temp: 4 } }))), est = igra(), net = igra(db({ stoit_s: 0 })), b11 = igra({}, 3, 0); nado(Math.max(...b11) <= 60, `бой 11 (урок-слово на поле): стоит не дольше ${Math.max(...b11)} с`);
  nado(Math.max(...est) <= 60, `бой 9: соперник стоит без дела не дольше ${Math.max(...est)} с, можно 60`); nado(Math.max(...net) > 60, `самопроверка: без правила стоит до ${Math.max(...net)} с`); }
const pam = o => { const m = new Map(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)])); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; }, chit = (l, k) => JSON.parse(l.getItem(k));
{ // 3
  const vse = Object.fromEntries(KLYUCHI.map(k => [k, 3])), blok = { blok: 16, uroven: 0 }, A = { L: { 9: 41.3, 3427: 77 }, g: { 9: 38 }, b: 2, s: 12, p: 1, t: [1.2], i: [9] }, t = sobrat(pam({ neon_zv_urovni: vse, neon_blok: blok, neon_dalshe: A })), nov = pam({}); zapisat(nov, razobrat(t));
  const B = chit(nov, 'neon_dalshe'); nado(B && B.L[9] === 41.3 && B.L[3427] === 77 && B.g[9] === 38 && B.b === 2, 'перенос: поля после 80 боёв, их время и цели приехали на новый телефон');
  const o = svesti(pam({ neon_zv_urovni: vse, neon_dalshe: { L: { 9: 30, 21: 30 }, g: { 21: 20 }, s: 7, t: [2] } }), razobrat(t)).neon_dalshe; nado(o.L[9] === 30 && o.L[21] === 30 && o.L[3427] === 77 && !o.g[9] && o.g[21] === 20 && o.s === 7 && o.t[0] === 2, 'перенос на телефон, где уже играли: остаётся лучшее время, взятая цель не возвращается, ждущее поле и темп свои');
  const nach = svesti(pam({ neon_zv_urovni: vse, neon_dalshe: { L: {}, g: {}, s: 5 } }), razobrat(t)).neon_dalshe; nado(nach && nach.L[9] === 41.3 && nach.s === 5, 'перенос на телефон, где поле после похода только начато: поля приехали, начатое ждёт');
  const mnogo = { L: Object.fromEntries(Array.from({ length: 400 }, (_, i) => [i * 9, 30 + i / 10])), g: {} }, d = sobrat(pam({ neon_zv_urovni: vse, neon_blok: blok, neon_dalshe: mnogo })); nado(Object.keys(razobrat(d)?.neon_dalshe?.L || {}).length === 400, `400 полей помещаются в ссылку (${d.length} знаков)`);
  const bez = sobrat(pam({ neon_zv_urovni: vse, neon_blok: blok, neon_dalshe: { L: {}, s: 12 } })); nado(!('neon_dalshe' in razobrat(bez)), 'полей нет — ссылка прежняя, её прочтёт и старая версия'); }
{ // 4
  const P = { neon_dalshe: { L: { 9: 41.3 }, g: {} }, neon_set_boi: { L: [], g: 1 } }, hran = (k, v) => v === undefined ? P[k] : (P[k] = v), L = sverit(hran, { '1.1': 1, 'к9': 1 }, KLYUCHI); nado(L.length === 2 && L[1].k === 'к9' && L[1].t === 41.3 && L[1].mir === 4, 'сеть: поле, приехавшее ссылкой, получило свою клетку'); nado(sverit(hran, { '1.1': 1, 'к9': 1 }, KLYUCHI).length === 2, 'сеть: второй раз клетка не ставится'); }
{ // 5
  const f = n => readFileSync(new URL(n, import.meta.url), 'utf8'), M = f('./main.js'), ob = M.slice(M.indexOf('async function obnovit()')); nado(ob.indexOf("fetch('versiya.txt") > 0 && ob.indexOf("fetch('versiya.txt") < ob.indexOf('caches.delete'), '«Обновить»: сначала спрашиваем сеть, потом стираем запас'); nado(ob.indexOf("'neon.json']) if") > 0 && ob.indexOf("'neon.json']) if") < ob.indexOf('caches.delete') && /await c\.obnovit\(\) !== false/.test(f('./onlajn.js')), '«Обновить»: запас стирается после загрузки нового, «Вдвоём» ждёт ответа');
  nado(/const otl = [^;]+;[^;]+srok_ch/.test(M), '«Продолжить» не показывает бой старше срока'); nado(/tkT = null; kop\.uniforms\.k\.value = cel\.texture;[^]{0,200}sotkat\(\); \};/.test(f('./rezhimy/vid.js').split('V.pole =')[1]), 'ткань прошлого боя отпущена до новой: видеопамять не растёт'); }
if (plokho.length) { console.log(`КРАСНОЕ: ${plokho.length}`); process.exit(1); } console.log('ЗЕЛЁНОЕ: починки первого круга 4.0 на месте');
