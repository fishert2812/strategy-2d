// Сторож карты-галактики (galaktika.js, galaktika.json) без браузера: места систем, состояние похода, цвета звёзд.
// Самопроверка: на нарочно сломанной галактике (пять одинаковых рукавов друг на друге) проверка мест обязана дать красное.
// Запуск: node proby/neon/galaktika/test_galaktika.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const G = JSON.parse(fs.readFileSync(path.join(here, 'galaktika.json'), 'utf8'));
const GK = await import('./galaktika.js');
const osh = []; const prov = (ok, tx) => { if (!ok) osh.push(tx); };

function mestaOk(G, AR = GK.rukava(G)) { // все 20 мест внутри галактики, не слипаются (с учётом наклона экрана), сектора идут по кругу
  const M = GK.mesta(G, AR), all = [...M.sis, ...M.str], ky = G.vid.naklon || 1, e = [];
  if (M.sis.length !== 15 || M.str.length !== 5) e.push(`мест ${M.sis.length}+${M.str.length}, нужно 15+5`);
  let min = 1e9, para = '';
  for (let i = 0; i < all.length; i++) { const a = all[i]; if (Math.hypot(a.x, a.y) > 1.02) e.push(`${a.k} за краем галактики`);
    for (let j = i + 1; j < all.length; j++) { const b = all[j], d = Math.hypot(a.x - b.x, (a.y - b.y) * ky); if (d < min) { min = d; para = a.k + '–' + b.k; } } }
  if (min < 0.085) e.push(`места слиплись: ${para} на ${min.toFixed(3)}`);
  const konc = AR.map(ar => Math.atan2(ar.pts[ar.pts.length - 1].y, ar.pts[ar.pts.length - 1].x));
  for (let i = 0; i < 5; i++) { let d = Math.abs(konc[(i + 1) % 5] - konc[i]) % (2 * Math.PI); d = Math.min(d, 2 * Math.PI - d); if (d < 1.0) e.push(`концы рукавов ${i + 1} и ${(i + 1) % 5 + 1} рядом`); }
  return { e, min, para };
}
const m = mestaOk(G); m.e.forEach(x => osh.push(x));

// состояние похода
const zv = { '7.1': 3, '7.2': 2, '6.1': 1, '6.2': 3, '6.3': 3, '6.4': 3, '6.5': 2 };
let S = GK.sost({ blok: 7, uroven: 2, proigr: 0, boss: 0 }, zv);
prov(S.tek === '7.3', `текущий уровень ${S.tek}, ждали 7.3`); prov(S.sis(6) === 'gorit' && S.sis(7) === 'tek' && S.sis(8) === 'zakr', 'системы 6/7/8 не горит/тек/закр');
prov(S.ur(7, 1) === 'gorit' && S.ur(7, 2) === 'tek' && S.ur(7, 3) === 'zakr', 'уровни блока 7 не по порядку'); prov(S.strazhi === 2, `стражей пройдено ${S.strazhi}, ждали 2`);
prov(Math.abs(S.srednee(6) - 2.4) < 1e-9, `среднее системы 6 = ${S.srednee(6)}, ждали 2,4`); prov(S.zvUr(7, 0) === 3 && S.zvUr(7, 3) === 0, 'звёзды уровней 7.1/7.4');
S = GK.sost({ blok: 7, uroven: 0, boss: 2, faza: 1 }, {});
prov(S.tek === 'с2' && S.straz(2) === 'tek' && S.straz(1) === 'gorit' && S.strazhi === 1 && S.faza === 1, 'страж 2: текущий, второе поле');
prov(S.sis(6) === 'gorit' && S.sis(7) === 'zakr', 'при страже 2 система 7 ещё закрыта');
S = GK.sost({ blok: 16, uroven: 0, boss: 0 }, {}); prov(S.tek === null && S.strazhi === 5 && S.sis(15) === 'gorit', 'поход пройден');
prov(GK.izKlyucha('с3').boss === 3 && GK.izKlyucha('12.4').uroven === 3, 'ключи звёзд');

// звёзды: настоящие образцы, все цвета разные, голубые горячие голубее красных
const cv = G.sistemy.map(s => s.c); prov(new Set(cv).size === 15, 'у систем повторяются цвета');
const tep = c => { const n = parseInt(c.slice(1), 16); return (n & 255) - (n >> 16); }; // синий минус красный
const gor = G.sistemy.filter(s => /^[OB]/.test(s.klass)), hol = G.sistemy.filter(s => /^[MC]/.test(s.klass));
prov(gor.length >= 3 && hol.length >= 3, 'мало горячих или холодных звёзд'); prov(Math.min(...gor.map(s => tep(s.c))) > Math.max(...hol.map(s => tep(s.c))), 'горячие O/B не голубее холодных M/C');
prov(G.sistemy.every(s => s.imya && s.klass && s.tip), 'у звезды нет имени, класса или типа'); prov(G.rukava.every(r => r.obrazec), 'у рукава нет образца-галактики');

// уровни систем (Роман 11.12: «внутри от 5 до 8 звезд»): число из galaktika.json → urovnej, место кривой slotIz, лишние уровни — своё поле и имя
const BL = await import('./blok.js'), UR = await import('./urovni.js');
const U = UR.razvernut(JSON.parse(fs.readFileSync(path.join(here, 'urovni_k.json'), 'utf8'))); U.urovnej = G.urovnej; U.dop_imena = G.dop_imena; BL.zadatUrovni(G.urovnej);
function mestaKrivoj(slotIz) { const e = []; // первый — место 0, последний — 4 (финал с целью, он один), по порядку, без пропуска мест, средние ровно (разница повторов не больше 1)
  for (let n = 5; n <= 8; n++) { const s = [...Array(n).keys()].map(i => slotIz(i, n)), c = [0, 0, 0, 0, 0]; s.forEach(j => c[j]++);
    if (s[0] !== 0 || s[n - 1] !== 4) e.push(`n=${n}: первый ${s[0]}, последний ${s[n - 1]}`); if (s.some((j, i) => i && (j < s[i - 1] || j > s[i - 1] + 1))) e.push(`n=${n}: места не по порядку ${s}`);
    if (c[0] !== 1 || c[4] !== 1 || Math.max(...c.slice(1, 4)) - Math.min(...c.slice(1, 4)) > 1) e.push(`n=${n}: места неровно ${s}`); }
  return e; }
mestaKrivoj(BL.slotIz).forEach(x => osh.push(x));
prov(G.urovnej.length === 15 && G.urovnej.every(n => n >= 5 && n <= 8), 'в каждой системе от 5 до 8 уровней'); prov(G.urovnej.some(n => n > 5), 'нет систем больше 5 уровней');
const imenaVse = new Map(), dop = [], zapret = new Set([...U.bloki.map(b => b.imya), ...U.strazhi.map(s => s.imya), ...G.sistemy.map(s => s.imya)]);
for (let b = 1; b <= 15; b++) { const n = BL.urovnej(b); prov(n === G.urovnej[b - 1], `blok.js не взял число уровней блока ${b}`);
  for (let i = 0; i < n; i++) { const blk = { blok: b, uroven: i, boss: 0 }, u = UR.uroven(U, blk), k = UR.klyuch(blk); if (!u) { osh.push(`уровень ${k} без поля`); continue; }
    if (imenaVse.has(u.imya)) osh.push(`имя «${u.imya}» у ${k} и ${imenaVse.get(u.imya)}`); imenaVse.set(u.imya, k); 
    if (i && BL.slotIz(i, n) === BL.slotIz(i - 1, n)) { dop.push(k); const o = UR.uroven(U, { ...blk, uroven: i - 1 }), sl = w => w.trim().split(/\s+/).length;
      prov(!zapret.has(u.imya) && u.lishnij && G.dop_imena[k] === u.imya && sl(u.imya) >= 2 && sl(u.imya) <= 3, `у лишнего уровня ${k} нет своего имени в 2–3 слова`);
      prov(JSON.stringify(u.doma) !== JSON.stringify(o.doma) && u.doma.length === o.doma.length, `лишний уровень ${k} играет то же поле, что ${UR.klyuch({ ...blk, uroven: i - 1 })}`);
      prov(BL.semya(blk) !== BL.semya({ ...blk, uroven: i - 1 }), `у ${k} то же семя`); }
    prov(UR.vSlot(U, blk).uroven === BL.slot(blk), `место кривой ${k}: urovni.js и blok.js расходятся`); } }
prov(Object.keys(G.dop_imena).sort().join() === dop.sort().join(), `dop_imena не совпадают с лишними уровнями: ${dop.join(' ')}`);
// поход по блоку 12 (8 уровней): дальше только после восьмого, за ним страж 4; один узел-переход на блок; старое сохранение 4.4 на месте
let st = { blok: 12, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, uzly = 0;
for (let i = 1; i <= 8; i++) { const r = BL.posle(st, true); st = r.sost; if (r.chto === 'uzel') uzly++; if (i < 8) prov(st.blok === 12 && st.uroven === i && r.chto !== 'blok', `блок 12 кончился после ${i}-го уровня`); else prov(r.chto === 'blok' && st.blok === 13 && st.boss === 4 && st.uroven === 0, `после 8-го уровня блока 12 не страж 4: ${JSON.stringify(st)}`); }
prov(uzly === 1, `переходов узла в блоке 12: ${uzly}`); prov(BL.tochki({ blok: 12, uroven: 3, boss: 0 }) === '●●●○○○○○', 'полоска уровней блока 12');
const star = { blok: 4, uroven: 3, proigr: 1, vBloke: 2, boss: 0 }; prov(UR.uroven(U, star) && GK.sost(star, {}, G.urovnej).tek === '4.4' && BL.posle(star, true).sost.blok === 4, 'старое сохранение 4.4 сломалось');
prov(BL.posle({ blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, true).sost.blok === 3, 'блок из 5 уровней не кончается после пятого');
prov(GK.sost({ blok: 13, uroven: 0, boss: 4 }, { '12.8': 2 }, G.urovnej).zvUr(12, 7) === 2 && UR.srednyaya({ '12.1': 3, '12.8': 3 }, 12, 8) === 0.8, 'звёзды и среднее восьми уровней');
// раскладка системы на iPhone 375×667: центры уровней не ближе zazor_px, не на звезде системы; имя текущего уровня не ложится на соседей
const W0 = 375, Ah = 667 - G.vid.otstup_verh - G.vid.otstup_niz, ox = W0 / 2 - 34, oy = (Ah / 2 - 30) * G.vid.orbita_y, Rc = G.vid.centr_px[1] * Math.min(1, Ah / 560 + 0.2);
function raskladka(V) { let min = 1e9, gde = '', podp = 1e9, pg = '', cen = 1e9, cg = '';
  for (let b = 1; b <= 15; b++) { const n = BL.urovnej(b); for (let t = 0; t < 2 * V.obhod_s; t += 2) { const zv = GK.orbityUrovnej(V, b, n, ox, oy, t).map(q => ({ x: W0 / 2 + q.x, y: 300 + q.y, r: V.uroven_px[1] }));
    for (let i = 0; i < n; i++) { const d0 = Math.hypot(zv[i].x - W0 / 2, zv[i].y - 300) - Rc - V.uroven_px[1]; if (d0 < cen) { cen = d0; cg = `${b}.${i + 1}`; }
      for (let j = i + 1; j < n; j++) { const d = Math.hypot(zv[i].x - zv[j].x, zv[i].y - zv[j].y); if (d < min) { min = d; gde = `${b}.${i + 1} и ${b}.${j + 1}`; } }
      const sh = q => 7.4 * q.length, L = GK.stroki(UR.uroven(U, { blok: b, uroven: i, boss: 0 }).imya, V.podpis_px, sh), p = GK.mestoPodpisi(zv, i, Math.max(...L.map(sh)), 15 * L.length, { x: W0 / 2, y: 300, r: Rc }, W0); if (p.zazor < podp) { podp = p.zazor; pg = `${b}.${i + 1} в ${t} с`; } } } }
  return { min, gde, podp, pg, cen, cg }; }
const rk = raskladka(G.vid); prov(rk.min >= G.vid.zazor_px, `уровни системы сошлись: ${rk.gde} на ${rk.min.toFixed(1)} точки`); prov(rk.cen >= 4, `уровень ${rk.cg} лёг на звезду системы (${rk.cen.toFixed(1)})`); prov(rk.podp >= 0, `имя уровня ${rk.pg} ложится на соседа (${rk.podp.toFixed(1)})`);
// самопроверка: сломанное место кривой (все лишние уровни в финал) и все уровни на одной орбите обязаны дать красное
const samoU = mestaKrivoj((i, n) => Math.min(i, 4)).length > 0 && raskladka({ ...G.vid, orbity: [0.6, 0.6], kolebanie: 0.6 }).min < G.vid.zazor_px;
console.log(`ПАСПОРТ УРОВНЕЙ: заказано 5–8 уровней в системе, ${G.urovnej.join(',')}; вышло всего ${BL.vsegoUrovnej()}, лишних с именами ${dop.length}; ближе всех ${rk.gde} = ${rk.min.toFixed(1)} точки (нужно ${G.vid.zazor_px}), от звезды системы ${rk.cen.toFixed(1)}, запас подписи ${rk.podp.toFixed(1)}; самопроверка (места в финал, одна орбита): ${samoU ? 'красное, как надо' : 'НЕ ПОЙМАЛА'}`);
if (!samoU) osh.push('самопроверка уровней не дала красное');
// трудность лишних уровней (slozhnost_urovnej.md): у каждого свой замер «д<ключ>» в merka.json → trudnost_ur в пределах подстройки, «Мерка» берёт именно его; у прежних — ключ места кривой
const MJ = JSON.parse(fs.readFileSync(path.join(here, 'merka.json'), 'utf8'));
function trudnostDop(M) { const e = [], tu = M.trudnost_ur || {};
  for (const k of dop) { const [b, i] = k.split('.').map(Number), v = tu['д' + k]; if (typeof v !== 'number' || v < -8 || v > M.bMaxUr) e.push(`у лишнего ${k} нет трудности «д${k}» в −8…${M.bMaxUr}: ${v}`); else if (UR.klyuchMerki(U, M, { blok: b, uroven: i - 1, boss: 0 }) !== 'д' + k) e.push(`«Мерка» на ${k} берёт не «д${k}»`); }
  for (const k of Object.keys(tu)) if (k[0] === 'д' && !dop.includes(k.slice(1))) e.push(`«${k}» — не лишний уровень`);
  for (let b = 1; b <= 15; b++) for (let i = 0; i < BL.urovnej(b); i++) { const blk = { blok: b, uroven: i, boss: 0 }; if (!UR.lishnij(U, blk) && UR.klyuchMerki(U, M, blk) !== UR.klyuch(UR.vSlot(U, blk))) e.push(`прежний ${UR.klyuch(blk)} сменил ключ «Мерки»`); }
  return e; }
trudnostDop(MJ).forEach(x => osh.push(x));
const samoT = trudnostDop({ ...MJ, trudnost_ur: Object.fromEntries(Object.entries(MJ.trudnost_ur).filter(([k]) => k[0] !== 'д').concat([['д1.2', 0]])) }).length >= dop.length + 1;
console.log(`ПАСПОРТ ТРУДНОСТИ: заказано ${dop.length} лишних с замером; вышло ${dop.filter(k => typeof MJ.trudnost_ur['д' + k] === 'number').length}; самопроверка (замеры стёрты, чужой «д1.2»): ${samoT ? 'красное, как надо' : 'НЕ ПОЙМАЛА'}`);
if (!samoT) osh.push('самопроверка трудности лишних не дала красное');

// самопроверка: пять одинаковых рукавов в одну сторону — места слипаются, сторож обязан покраснеть
const lom = JSON.parse(JSON.stringify(G)); lom.rukava = lom.rukava.map(() => ({ ...G.rukava[0] }));
const AR0 = GK.rukava(lom); AR0.forEach(ar => { const a = AR0[0]; ar.pts = a.pts; });
const samo = mestaOk(lom, AR0).e.length > 0;
console.log(`ПАСПОРТ: заказано 15 систем + 5 стражей на 5 рукавах, 15 разных звёзд; вышло ${GK.mesta(G, GK.rukava(G)).sis.length} + ${GK.mesta(G, GK.rukava(G)).str.length}, ближе всех ${m.para} = ${m.min.toFixed(3)}, цветов ${new Set(cv).size}; самопроверка (рукава друг на друге): ${samo ? 'красное, как надо' : 'НЕ ПОЙМАЛА'}`);
if (!samo) osh.push('самопроверка не дала красное');
if (osh.length) { console.log('ПРОВАЛ:\n- ' + osh.join('\n- ')); process.exit(1); }
console.log('ок: карта-галактика');
