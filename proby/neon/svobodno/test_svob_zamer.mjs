// test_svob_zamer: игра сама считает плавность на каждом своём экране и кладёт счёт в письма журнала (design/neon_nagrev/ariz_zamer_iphone_2312.md;
// Роман 21.12: «Почему так грееется ?»; в отчётах о версии 3.0 стояло «на живом iPhone не мерили»).
// Часть А, без браузера (часы и канал подставные): 1) каждый экран получает свою строку, первые vhod_s секунд — строку «экран>»;
// 2) нарочно вставленный рывок 120 мс виден на своём экране (корзина, самый долгий, список рывков) и не виден на чужом;
// 3) скрытая страница — разрыв (rz), а кадр дольше razryv_ms на виду — зависание: свой счёт zv и строка в рывках, в кадры и в среднюю не идёт; 4) zabrat начинает новую порцию (k + 1), vzglyad — нет;
// 5) порция не длиннее znakov при любом числе экранов; экранов не больше ekranov; 6) память не растёт: миллион кадров — куча та же;
// 7) занятость главного потока меряется в каждом kazhdyj-м кадре; 8) разбор: порция из партии и та же из «выхода» считаются один раз, назван самый медленный экран,
// кадры «30 в секунду» судятся внутри одной загрузки (один экран — «тормозит экран», все — «телефон ограничил», сначала 60, потом 30 — «включилось на минуте N»);
// 9) крючки в main.js, posylka.js и galaktika.js на месте; цена tik в микросекундах; 10) перезагрузка в том же заходе: метка загрузки z, порция не выброшена;
// 11) таблица на каждую пробу и версию, ключ --proba; 12) исключение в ekran() не выходит из tik, замер выключается, zabrat и vzglyad не бросают;
// 13) «начало против 15-й минуты» — только один главный экран в одной загрузке; 14) журнал без замера — одна строка; 15) ris(): счёт перерисовок 6-м числом строки, разбор метит «меньше половины».
// Часть Б, в браузере (адрес — первый параметр): дом, бой, рывок 120 мс в бою, сворачивание, письмо партии и запись «выход» несут поле zamer; робот без ?zamer=1 не считает.
// Самопроверка: выключенный замер (zamer.vkl = false) обязан дать красное по нормам 1 и «письмо несёт замер».
// Запуск: node proby/neon/svobodno/test_svob_zamer.mjs <адрес /neon/svobodno/>; PW — путь к playwright. Без адреса — только часть А.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import v8 from 'node:v8'; import vm from 'node:vm';
import { kodMain } from './kod_main.mjs';
import { sozdatZamer, korzina } from './zamer_ekranov.js';
import { prochitat, bezPovtorov, svodka, pechat, poProbam, otchet } from '../zamer_razbor.mjs';
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url))), K = D.zamer, plokho = [], pasport = {};
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }, samo = (krasno, t) => { console.log((krasno ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: ' + t); if (!krasno) plokho.push('самопроверка: ' + t); };

// ── Часть А: без браузера ──
// Подставной телефон: часы идут сами, канал отдаёт сообщение по команде, документ сворачивается.
function telefon(Kz = K, ekranF = null) { const T = { now: 1000, ekran: 'dom', ochered: [], zanyat: 3, dok: { hidden: false, sl: [], addEventListener(_, f) { this.sl.push(f); } } };
  T.kanal = { port1: {}, port2: { postMessage() { T.ochered.push(1); } } }; T.Z = sozdatZamer(Kz, ekranF || (() => T.ekran), { chasy: () => T.now + T.zanyat, kanal: T.kanal, dok: T.dok });
  T.kadr = (ms = 16.7) => { T.now += ms; T.Z.tik(T.now); while (T.ochered.length) { T.ochered.pop(); T.kanal.port1.onmessage(); } }; T.kadrov = (n, ms) => { for (let i = 0; i < n; i++) T.kadr(ms); };
  T.svernut = da => { T.dok.hidden = da; for (const f of T.dok.sl) f(); }; return T; }
{ const T = telefon(); T.Z.tik(T.now); T.kadrov(200); T.ekran = 'boj'; T.kadrov(300); T.ekran = 'itog'; T.kadrov(30); const z = T.Z.vzglyad(), vhod = Math.ceil(K.vhod_s * 1000 / 16.7);
  nado(z && ['dom', 'dom>', 'boj', 'boj>', 'itog>'].every(k => z.e[k]) && !z.e.itog, `1. у каждого экрана своя строка, первые ${K.vhod_s} с — строка «экран>»: ${Object.keys(z.e).join(', ')}`);
  nado(z.e['boj>'][0] === vhod && z.e.boj[0] === 300 - vhod && z.e.dom[0] + z.e['dom>'][0] === 200, `1. счёт кадров сходится: бой ${z.e.boj[0]} + вход ${z.e['boj>'][0]} = 300, дом ${z.e.dom[0] + z.e['dom>'][0]} = 200`);
  nado(z.e.boj[3][korzina(K.korziny, 16.7)] === z.e.boj[0] && Math.abs(z.e.boj[1] - z.e.boj[0] * 16.7) < 2, `1. кадры 16,7 мс лежат в корзине ≤${K.korziny[korzina(K.korziny, 16.7)]} мс, сумма мс ${z.e.boj[1]}`);
  // 2. Рывок 120 мс в бою
  T.ekran = 'boj'; T.kadrov(120); const do2 = T.Z.vzglyad(); T.kadr(120); T.kadrov(5); const z2 = T.Z.vzglyad(), posl = K.korziny.length, ry = z2.r.filter(r => r[2] === 120);
  nado((z2.e.boj[3][posl] || 0) === (do2.e.boj[3][posl] || 0) + 1 && z2.e.boj[2] === 120, `2. рывок 120 мс в бою: в корзине «>${K.korziny[posl - 1]}» боя стало ${z2.e.boj[3][posl]}, самый долгий ${z2.e.boj[2]} мс`);
  nado(ry.length === 1 && ry[0][1] === 'boj' && ry[0][3] > K.vhod_s * 1000, `2. рывок в списке со своим экраном и временем от смены экрана: ${JSON.stringify(ry[0])}`);
  nado(z2.e.dom[2] < 20 && !(z2.e.dom[3][posl]) && !z2.r.some(r => r[1].startsWith('dom')), '2. на чужом экране (дом) рывка нет');
  pasport.ryvok = JSON.stringify(ry[0]);
  // 3. Свернули и разрыв
  const k3 = z2.e.boj[0], ms3 = z2.e.boj[1]; T.svernut(true); T.now += 300; T.svernut(false); T.kadr(); const z3 = T.Z.vzglyad(); T.svernut(true); T.now += 5000; T.svernut(false); T.kadr(); const z3a = T.Z.vzglyad();
  nado(z3.rz === 1 && z3.e.boj[0] === k3 && z3a.rz === 2 && z3a.zv === 0 && z3a.e.boj[0] === k3 && z3a.e.boj[2] === 120, `3. страница скрыта на 0,3 с и на 5 с: это разрывы, не кадры и не зависания — кадров боя ${z3a.e.boj[0]} (было ${k3}), разрывов ${z3a.rz}, зависаний ${z3a.zv}`);
  T.kadr(5000); const z3b = T.Z.vzglyad(), zv3 = z3b.r.find(r => r[2] === 5000); // страница на виду, а кадра не было 5 с: игрок это видел
  nado(z3b.zv === 1 && z3b.rz === 2 && zv3 && zv3[1] === 'boj' && z3b.r[0] === zv3 && z3b.e.boj[2] === 5000, `3. зависание 5 с на виду не пропадает: счёт зависаний ${z3b.zv}, разрывов по-прежнему ${z3b.rz}, первая строка рывков ${JSON.stringify(z3b.r[0])}, самый долгий кадр боя ${z3b.e.boj[2]} мс`);
  nado(z3b.e.boj[0] === k3 && z3b.e.boj[1] === ms3 && z3b.m.reduce((a, x) => a + x[2], 0) === z3a.m.reduce((a, x) => a + x[2], 0), `3. в счёт кадров и в среднюю зависание не идёт: кадров боя ${z3b.e.boj[0]}, сумма ${z3b.e.boj[1]} мс (было ${ms3})`);
  // 4. zabrat и vzglyad
  const a = T.Z.vzglyad(), b = T.Z.zabrat(), c = T.Z.vzglyad(); T.kadrov(10); const d = T.Z.zabrat();
  nado(JSON.stringify(a) === JSON.stringify(b) && b.k === 1 && c === null && d.k === 2 && d.e.boj[0] === 10 && !d.r.length && d.rz === 0 && d.zv === 0 && b.zv === 1, `4. vzglyad счёт не сбрасывает, zabrat начинает новую порцию: k ${b.k} → ${d.k}, в новой ${d.e.boj[0]} кадров`);
  // 7. Занятость главного потока: каждый kazhdyj-й кадр, подставной поток занят 3 мс
  const n7 = Object.values(b.e).reduce((s, x) => s + x[4].reduce((p, q) => p + q, 0), 0), k7 = Object.values(b.e).reduce((s, x) => s + x[0], 0), i7 = korzina(K.korziny_rab, 3);
  nado(K.kazhdyj % 2 === 1, `7. kazhdyj нечётное (${K.kazhdyj}): на экране 120 Гц чётное число мерило бы одну фазу из двух`);
  nado(Math.abs(n7 - k7 / K.kazhdyj) <= 2 && Object.values(b.e).every(x => x[4].every((q, i) => i === i7 || !q)), `7. занятость главного потока меряется в каждом ${K.kazhdyj}-м кадре: ${n7} замеров на ${k7} кадров, все в корзине ≤${K.korziny_rab[i7]} мс`); }
{ // 5. Предел знаков и экранов; минуты
  const T = telefon(); T.ekran = 'ekran_dlinnyj_0'; T.Z.tik(T.now); for (let m = 0; m < 30; m++) for (let e = 0; e < 40; e++) { T.ekran = 'ekran_dlinnyj_' + e; T.kadrov(100, 16.7); T.kadr(60 + e + m); } const z = T.Z.vzglyad(), dl = JSON.stringify(z).length, imen = new Set(Object.keys(z.e).map(k => k.replace('>', '')));
  nado(dl <= K.znakov && z.net > 0 && z.m.length === K.minut && z.r.length <= K.ryvkov, `5. 40 экранов, 30 минут, 1200 рывков: порция ${dl} знаков при пределе ${K.znakov}, минут ${z.m.length}, рывков ${z.r.length}, строк не влезло ${z.net}`);
  const Kb = { ...K, znakov: 1e6 }, T2 = telefon(Kb); T2.ekran = 'e0'; T2.Z.tik(T2.now); for (let e = 0; e < 40; e++) { T2.ekran = 'e' + e; T2.kadrov(200); } const z2 = T2.Z.vzglyad(), im2 = new Set(Object.keys(z2.e).map(k => k.replace('>', '')));
  nado(im2.size === K.ekranov + 1 && im2.has('prochee') && imen.size <= K.ekranov + 1, `5. экранов в счёте не больше ${K.ekranov}, лишние — в «prochee» (${im2.size - 1} + prochee)`);
  nado(z.m.every(x => x.length === 5 && x[2] > 0 && x[3] > 10 && x[3] < 40) && z.m.at(-1)[0] === z.m[0][0] + K.minut - 1, `5. минуты захода: [минута, экран, кадров, средняя мс, долгих] — последняя ${JSON.stringify(z.m.at(-1))}`);
  pasport.znakov = dl;
  // предел держится при любом znakov, место под net есть всегда; не влезают минуты — уходят ранние, поздние остаются
  const Km = { ...K }, T3 = telefon(Km); T3.ekran = 'ekran_dlinnyj_0'; T3.Z.tik(T3.now); for (let m = 0; m < 30; m++) for (let e = 0; e < 40; e++) { T3.ekran = 'ekran_dlinnyj_' + e; T3.kadrov(100, 16.7); T3.kadr(60 + e + m); }
  const poln = T3.Z.vzglyad(), bolshe = [], rezan = []; for (let zn = 110; zn <= 3300; zn += 7) { Km.znakov = zn; const x = T3.Z.vzglyad(), n = JSON.stringify(x).length; if (n > zn) bolshe.push(`${zn}: ${n}`); if (x.m.length && x.m.length < K.minut) rezan.push(x); }
  nado(K.znakov === 3000 && !bolshe.length, `5. предел ${K.znakov} знаков; при любом пределе от 110 до 3300 порция его не превышает${bolshe.length ? ' — ПРЕВЫСИЛА при ' + bolshe.slice(0, 3).join('; ') : ''}`);
  nado(rezan.length > 3 && rezan.every(x => x.m.at(-1)[0] === poln.m.at(-1)[0] && x.m[0][0] === poln.m.at(-1)[0] - x.m.length + 1 && !x.r.length), `5. минуты не влезли (${rezan.length} пределов): остались последние минуты захода, ушли ранние — например ${JSON.stringify(rezan[0] && rezan[0].m.map(x => x[0]))} из ${JSON.stringify(poln.m.map(x => x[0]))}`); }
{ // 6. Память не растёт; цена tik
  v8.setFlagsFromString('--expose-gc'); const gc = vm.runInNewContext('gc'), T = telefon(), ek = ['dom', 'boj', 'itog', 'pauza']; let now = 1000; T.Z.tik(now);
  const gon = n => { for (let i = 0; i < n; i++) { now += 16.7; if (i % 997 === 0) { T.ekran = ek[(i / 997) % 4 | 0]; now += 70; } T.Z.tik(now); T.ochered.length = 0; } };
  gon(200000); gc(); const h0 = process.memoryUsage().heapUsed; gon(1000000); gc(); const rost = process.memoryUsage().heapUsed - h0;
  nado(rost < 100000, `6. память не растёт: миллион кадров (4,6 часа игры) — куча ${rost > 0 ? '+' : ''}${Math.round(rost / 1024)} КБ, порция ${JSON.stringify(T.Z.vzglyad()).length} знаков`);
  const N = 3e6, t0 = performance.now(); gon(N); const mks = (performance.now() - t0) / N * 1000; pasport.tik_node = mks.toFixed(3);
  nado(mks < 2, `цена tik без браузера: ${mks.toFixed(3)} мкс на кадр (кадр — 16 700 мкс)`);
  const V = sozdatZamer({ ...K, vkl: false }, () => 'boj'); V.tik(1); V.tik(18); V.ris('gal'); nado(V.zabrat() === null && V.vzglyad() === null && typeof V.ris === 'function' && sozdatZamer(false, () => '').vkl === false, 'выключенный замер — пустышка: tik и ris ничего не считают, zabrat и vzglyad отдают null'); }
{ // 8. Разбор: одна порция из партии и из «выхода» — один раз; медленный экран; пометка 30 к/с
  const T = telefon(); T.Z.tik(T.now); T.ekran = 'boj'; T.kadrov(2000, 16.7); T.ekran = 'karta_gal'; T.kadrov(1500, 33.3); T.kadr(140); T.ekran = 'dom'; T.kadrov(1000, 18);
  const p1 = T.Z.zabrat(); T.kadrov(400, 16.7); const v1 = T.Z.vzglyad(); T.kadrov(200, 16.7); const p2 = T.Z.zabrat(); // «выход» записан посреди второй порции
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zamer-')), d = path.join(tmp, 'abc'); fs.mkdirSync(d); fs.mkdirSync(path.join(tmp, 'drugoj'));
  fs.writeFileSync(path.join(d, '1766000000001.json'), JSON.stringify({ zahod: 4, zamer: p1 })); fs.writeFileSync(path.join(d, '1766000000002_vyhod.json'), JSON.stringify({ n: 4, zamer: v1 })); fs.writeFileSync(path.join(d, '1766000000003.json'), JSON.stringify({ zahod: 4, zamer: p2 })); fs.writeFileSync(path.join(d, '1766000000004.json'), JSON.stringify({ zahod: 4 }));
  fs.writeFileSync(path.join(tmp, 'drugoj', '1766000000005.json'), JSON.stringify({ zahod: 1, zamer: p1 }));
  const vse = prochitat(tmp, 'abc'), odin = bezPovtorov(vse), S = svodka(odin, K), vsego = S.ekrany.reduce((a, e) => a + e.kadrov, 0), tx = pechat(S), kg = S.ekrany.find(e => e.ekran === 'karta_gal');
  nado(vse.length === 3 && odin.length === 2 && vsego === 2000 + 1501 + 1000 + 600, `8. разбор: писем с замером ${vse.length}, порций после сверки номеров ${odin.length}, кадров ${vsego} — «выход» посреди порции дважды не посчитан`);
  nado(S.medl && S.medl.ekran === 'karta_gal' && Math.abs(S.medl.k_s - 30) < 1 && kg.derzhit30 && !S.ekrany.find(e => e.ekran === 'boj').derzhit30 && /самый медленный экран: karta_gal /.test(tx), `8. самый медленный экран назван (${S.medl && S.medl.ekran}, ${S.medl && S.medl.k_s} к/с)`);
  nado(S.vyvody.length === 1 && /^тормозит экран karta_gal: держит 30 при 60 на других \(boj, dom\)$/.test(S.vyvody[0].vyvod) && !/энергосбережени|телефон ограничил/.test(tx), `8. один экран на 30 при других на 60 — это тормоз экрана, а не энергосбережение: «${S.vyvody[0] && S.vyvody[0].vyvod}»`);
  nado(S.ryvki[0].ms === 140 && S.ryvki[0].ekran === 'karta_gal' && prochitat(tmp, null, 1766000000003).length === 2 && prochitat(tmp).length === 4, `8. худший рывок назван (${S.ryvki[0].ms} мс, ${S.ryvki[0].ekran}); --igrok и --s отбирают письма`);
  pasport.razbor = tx.split('\n').at(-1); fs.rmSync(tmp, { recursive: true });
  // кадры «30 в секунду» внутри одной загрузки: все экраны / сначала 60, потом 30
  const odna = f => { const T = telefon(); T.ekran = 'boj'; T.Z.tik(T.now); f(T); return svodka([{ id: 'a', zahod: 1, proba: 'p', v: 1, t: 0, z: T.Z.zabrat() }], K); };
  const vse30 = odna(T => { T.kadrov(3000, 33.3); T.ekran = 'dom'; T.kadrov(2000, 33.3); }), potom = odna(T => { T.kadrov(7200, 16.7); T.kadrov(3600, 33.3); }), odinE = odna(T => { T.kadrov(3000, 33.3); });
  nado(vse30.vyvody.length === 1 && /^телефон ограничил до 30: энергосбережение или нагрев/.test(vse30.vyvody[0].vyvod), `8. все экраны загрузки держат 30: «${vse30.vyvody[0] && vse30.vyvody[0].vyvod}»`);
  nado(potom.vyvody.length === 1 && /^ограничение включилось на минуте 2: экран boj /.test(potom.vyvody[0].vyvod), `8. две минуты на 60, потом все на 30: «${potom.vyvody[0] && potom.vyvody[0].vyvod}»`);
  const drugoj = odna(T => { T.kadrov(7200, 16.7); T.ekran = 'karta_gal'; T.kadrov(3600, 33.3); }); // две минуты боя на 60, потом две минуты карты на 30: экран другой — это не «ограничение включилось»
  nado(drugoj.vyvody.length === 1 && /^тормозит экран karta_gal: держит 30 при 60 на других \(boj\)$/.test(drugoj.vyvody[0].vyvod), `8. сначала бой на 60, потом карта на 30 — тормозит карта, а не «включилось ограничение»: «${drugoj.vyvody[0] && drugoj.vyvody[0].vyvod}»`);
  nado(odinE.vyvody.length === 1 && /не отличить/.test(odinE.vyvody[0].vyvod), `8. мерен один экран, держит 30 — разбор не гадает: «${odinE.vyvody[0] && odinE.vyvody[0].vyvod}»`); }
{ // 9. Крючки
  const kod = kodMain(), ps = fs.readFileSync(new URL('./posylka.js', import.meta.url), 'utf8'), ih = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  nado(/function kadr\(now\) \{ ZM\.tik\(now\); if \(window\.__rezhim\)/.test(kod), '9. main.js: ZM.tik(now) — первая строка кадра, до ранних выходов (режим, потолок кадров)');
  nado(/sozdatZamer\(\(PS\.mozhno \|\| Q\.get\('zamer'\) === '1'\) && D\.zamer, zmEkran\)/.test(kod) && !/zmEkran = [^\n]*querySelector/.test(kod), '9. main.js: замер выключен целиком, если журнал слать нельзя и нет ?zamer=1; имя экрана — без querySelector');
  nado(/ZM\(\)\.zabrat\(\); if \(z\) p\.zamer = z/.test(ps) && /ZM\(\)\.vzglyad\(\); if \(z\) m\.zamer = z/.test(ps), '9. posylka.js: письмо партии забирает порцию, запись «выход» — смотрит без сброса');
  nado(/m = vyhodPismo\([^\n]*?window\.__proba\) m\.proba = String\(window\.__proba\.imya \|\| ''\)\.slice\(0, 12\)/.test(ps), '9. posylka.js: запись «выход» несёт метку пробы, как письмо партии');
  nado((fs.readFileSync(new URL('./galaktika.js', import.meta.url), 'utf8').match(/nRis\+\+; if \(window\.__zamer\) window\.__zamer\.ris\('gal'\);/g) || []).length === 1, '9. galaktika.js: карта зовёт ris() один раз за свою перерисовку, рядом со счётчиком nRis');
  nado(/const S = '[^']* zamer_ekranov\.js /.test(ih), '9. index.html: zamer_ekranov.js в списке заранее скачанных файлов'); }
{ // 10–11, 14. Перезагрузка в том же заходе; пробы и версии; журнал без замера
  const A = telefon(), B = telefon(), gon = (T, n) => { T.ekran = 'boj'; T.Z.tik(T.now); T.kadrov(n); return T.Z.zabrat(); }, a1 = gon(A, 700), a2 = gon(A, 300), b1 = gon(B, 500); // B — та же игра после перезагрузки страницы: k снова 1
  nado(/^[0-9a-z]{4}$/.test(a1.z) && a1.z === a2.z && a1.z !== b1.z && a1.k === 1 && a2.k === 2 && b1.k === 1, `10. метка загрузки страницы: 4 знака, одна на загрузку («${a1.z}», «${a2.z}»), другая после перезагрузки («${b1.z}»); k после перезагрузки снова ${b1.k}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zamer-')), d = path.join(tmp, 'abc'); fs.mkdirSync(d); const pis = (t, o) => fs.writeFileSync(path.join(d, `176600000000${t}.json`), JSON.stringify(o));
  pis(1, { v: 345, proba: 'svobodno', zahod: 4, zamer: a1 }); pis(2, { v: 345, proba: 'svobodno', zahod: 4, zamer: b1 }); const S = svodka(bezPovtorov(prochitat(tmp)), K), kad = S.ekrany.reduce((x, e) => x + e.kadrov, 0);
  nado(S.porcij === 2 && S.zagruzok === 2 && kad === 1200, `10. перезагрузка в том же заходе: обе порции с k = 1 целы — порций ${S.porcij}, загрузок ${S.zagruzok}, кадров ${kad} из 1200`);
  // та же загрузка и тот же k пришли из основной игры и из другой версии пробы: у них общий id игрока и счёт заходов
  pis(3, { v: 345, zahod: 4, zamer: a1 }); pis(4, { v: 346, proba: 'svobodno_pro', zahod: 4, zamer: a1 }); fs.writeFileSync(path.join(d, '1766000000005_vyhod.json'), JSON.stringify({ v: 346, proba: 'svobodno_pro', n: 4, zamer: a2 }));
  const gr = poProbam(bezPovtorov(prochitat(tmp))), tx = otchet(tmp, K), odna = otchet(tmp, K, { proba: 'svobodno_pro' }), kadGr = gr.map(([k, p]) => `${k.proba} v${k.v}: ${p.reduce((x, q) => x + Object.values(q.z.e).reduce((y, s) => y + s[0], 0), 0)}`);
  nado(gr.length === 3 && kadGr.join('; ') === 'svobodno_pro v346: 1000; svobodno v345: 1200; без метки v345: 700', `11. своя таблица на каждую пробу и версию: ${kadGr.join('; ')}`);
  nado((tx.match(/^Замер экранов \[проба /gm) || []).length === 3 && (odna.match(/^Замер экранов \[проба /gm) || []).length === 1 && /^Замер экранов \[проба svobodno_pro, версия 346\]: порций 2,/.test(odna), '11. отчёт печатает три таблицы; ключ --proba оставляет одну');
  for (const f of fs.readdirSync(d)) fs.rmSync(path.join(d, f)); pis(1, { v: 344, proba: 'svobodno', zahod: 1 }); pis(2, { v: 344, proba: 'svobodno', zahod: 1, plavn: {} }); fs.writeFileSync(path.join(d, '1766000000003_vyhod.json'), JSON.stringify({ v: 344, n: 1 }));
  const pusto = otchet(tmp, K); nado(pusto === 'Замера нет: писем 3, с полем zamer 0', `14. журнал без поля zamer — одна строка: «${pusto}»`); fs.rmSync(tmp, { recursive: true }); }
{ // 12. Замер не роняет игру
  let bros = false, upalo = ''; const T = telefon(K, () => { if (bros) throw new Error('имя экрана сломалось'); return 'boj'; }); T.Z.tik(T.now); T.kadrov(100); bros = true;
  try { T.kadrov(5); } catch (e) { upalo = String(e.message); } const z1 = T.Z.vzglyad(); bros = false; try { T.kadrov(50); } catch (e) { upalo = String(e.message); } const z2 = T.Z.vzglyad();
  nado(!upalo && z1 && z1.osh === 1 && z1.e['boj>'][0] + (z1.e.boj ? z1.e.boj[0] : 0) === 100 && JSON.stringify(z2) === JSON.stringify(z1), `12. исключение в ekran() из tik не выходит${upalo ? ' — ВЫШЛО: ' + upalo : ''}: замер выключился до конца загрузки (osh ${z1 && z1.osh}), счёт до поломки цел и дальше не растёт`);
  const Kx = { ...K, get znakov() { throw new Error('сбор сломался'); } }, T2 = telefon(Kx); T2.Z.tik(T2.now); T2.kadrov(50); let a = 'не звали', b = a; try { a = T2.Z.zabrat(); b = T2.Z.vzglyad(); } catch (e) { upalo = String(e.message); }
  nado(!upalo && a === null && b === null, `12. сбой при сборе порции: zabrat и vzglyad отдают null, а не бросают${upalo ? ' — БРОСИЛИ: ' + upalo : ''} (письмо партии и «выход» уйдут без поля zamer)`); }
{ // 13. «Начало против 15-й минуты»: только один главный экран в одной загрузке
  const zahod = f => { const T = telefon(), P = []; T.ekran = 'boj'; T.Z.tik(T.now); T.min = (n, ms) => { for (let i = 0; i < n; i++) { T.kadrov(Math.round(60000 / ms), ms); if (i % 4 === 3) P.push(T.Z.zabrat()); } }; f(T); P.push(T.Z.zabrat()); return P.filter(Boolean).map(z => ({ id: 'a', zahod: 1, proba: 'p', v: 1, t: 0, z })); };
  const raznye = svodka(zahod(T => { T.min(5, 16.7); T.ekran = 'dom'; T.min(15, 33.3); }), K), tx1 = pechat(raznye); // бой на 60, потом дом на 30: экран другой, это не падение скорости
  nado(!raznye.pary.length && !raznye.pozdno && /сравнить нечего/.test(tx1) && !/разница/.test(tx1), `13. в начале бой, после 15-й минуты дом: пар ${raznye.pary.length}, разницу разбор не печатает`);
  const tot = svodka(zahod(T => { T.min(3, 16.7); T.ekran = 'dom'; T.min(11, 16.7); T.ekran = 'boj'; T.min(3, 20); }), K), p = tot.pary[0];
  nado(tot.pary.length === 1 && p.ekran === 'boj' && Math.abs(p.n.k_s - 59.9) < 0.3 && Math.abs(p.p.k_s - 50) < 0.5 && /разница -(9|10)(\.\d)? к\/с/.test(pechat(tot)), `13. бой в начале и бой после 15-й минуты в одной загрузке: ${p && p.n.k_s} → ${p && p.p.k_s} к/с, дом в сравнение не попал`);
  const dve = svodka([...zahod(T => { T.min(4, 16.7); }), ...zahod(T => { T.ekran = 'dom'; T.min(14, 16.7); T.ekran = 'boj'; T.min(4, 33.3); })], K);
  nado(dve.zagruzok === 2 && !dve.pary.length, `13. бой в начале одной загрузки и бой после 15-й минуты другой (тот же игрок и заход) не сравниваются: пар ${dve.pary.length}`); }
{ // 15. Перерисовки: в покое меню рисует реже, чем браузер даёт кадры
  const T = telefon(); T.ekran = 'dom_dal'; T.Z.tik(T.now); for (let i = 0; i < 1200; i++) { T.kadr(); if (i % 6 === 0) T.Z.ris('gal'); } T.ekran = 'karta_gal'; for (let i = 0; i < 1200; i++) { T.kadr(); T.Z.ris('gal'); } T.ekran = 'boj'; T.kadrov(600);
  const z = T.Z.zabrat(), S = svodka([{ id: 'a', zahod: 1, proba: 'p', v: 1, t: 0, z }], K), dd = S.ekrany.find(e => e.ekran === 'dom_dal'), kg = S.ekrany.find(e => e.ekran === 'karta_gal'), tx = pechat(S), posle = T.Z.vzglyad();
  nado(z.e.dom_dal.length === 6 && Math.abs(z.e.dom_dal[5] - z.e.dom_dal[0] / 6) <= 1 && z.e.karta_gal[5] === z.e.karta_gal[0] && z.e.boj.length === 5 && posle === null, `15. ris() кладёт счёт перерисовок 6-м числом своего экрана: dom_dal ${z.e.dom_dal[5]} на ${z.e.dom_dal[0]} кадров, karta_gal ${z.e.karta_gal[5]} на ${z.e.karta_gal[0]}; бой не звал — числа нет`);
  nado(dd && dd.ris_malo === true && Math.abs(dd.ris_s - 10) < 0.3 && kg.ris_malo === false && /dom_dal: рисует 10(\.\d)? в секунду при 59\.9 кадрах браузера — МЕНЬШЕ ПОЛОВИНЫ/.test(tx) && /karta_gal: рисует 59\.9 в секунду при 59\.9 кадрах браузера$/m.test(tx) && !/boj: рисует/.test(tx), `15. разбор: «${(tx.match(/dom_dal: рисует[^\n]*/) || [''])[0]}»; экран, где рисуют каждый кадр, не помечен`); }

// ── Часть Б: в браузере ──
const URL0 = process.argv[2];
if (URL0) {
  const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  const yashchik = () => { try { localStorage.setItem('neon_hod1', '1'); } catch (_) {} window.WebSocket = class { constructor() { this.readyState = 0; } send() {} close() {} }; }; // ящик подставной: в сеть тест не ходит
  async function okno(q, vkl = true) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await ctx.newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(String(e))); await ctx.addInitScript(yashchik);
    if (!vkl) await p.route(/svobodno\/neon\.json/, async r => { const o = await r.fetch(), j = await o.json(); j.zamer.vkl = false; await r.fulfill({ response: o, body: JSON.stringify(j) }); });
    await p.goto(URL0 + q); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__zamer && window.__posylka, null, { timeout: 20000 }); return p; }
  const vz = p => p.evaluate(() => window.__zamer.vzglyad()), posl = K.korziny.length, KN = '#menu.on [data-m="dalshe"], #konec.on #esche';
  const ryvok = (p, ms = 120) => p.evaluate(ms => new Promise(ok => requestAnimationFrame(() => { const t = performance.now(); while (performance.now() - t < ms); requestAnimationFrame(() => requestAnimationFrame(ok)); })), ms); // главный поток занят 120 мс внутри кадра
  async function igrok(vkl) { // живой заход: дом → бой → рывок → свернул
    const p = await okno('?posylka=test&seed=5', vkl), r = { osh: p.osh }; await p.waitForTimeout(2600); r.dom = await vz(p); r.ekranDom = await p.evaluate(() => window.__zamer.ekran && window.__zamer.ekran());
    await p.click('#menu.on [data-m="dalshe"]'); await p.waitForFunction(() => !document.getElementById('menu').classList.contains('on') && !window.__neon.S.itog, null, { timeout: 20000 }); await p.waitForFunction(() => window.__zamer.ekran() === 'boj', null, { timeout: 20000 }); await p.waitForTimeout(2400);
    r.do = await vz(p); await ryvok(p); r.posle = await vz(p); await ryvok(p, 1150); r.zavis = await vz(p); r.ris = await p.evaluate(() => typeof window.__zamer.ris);
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); r.vyhod = await p.evaluate(() => window.__posylka.vyhody().at(-1));
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(700); r.vernulsya = await vz(p); r.ekranPosle = await p.evaluate(() => window.__zamer.ekran());
    r.cena = await p.evaluate(async Kz => { const { sozdatZamer } = await import('./zamer_ekranov.js'), Z = sozdatZamer(Kz, window.__zamer.ekran, { kanal: null, dok: {} }), N = 400000; let now = 1000; Z.tik(now); const t0 = performance.now(); for (let i = 0; i < N; i++) { now += 16.7; Z.tik(now); } return (performance.now() - t0) / N * 1000; }, K);
    await p.context().close(); return r; }
  async function robot(vkl) { // робот играет партию: письмо партии несёт порцию
    const p = await okno('?bot=1&seed=5&skorost=8&posylka=test', vkl); await p.waitForFunction(k => window.__neon.S.itog && document.querySelector(k) && window.__posylka.zapas().length, KN, { timeout: 60000 });
    const r = await p.evaluate(() => ({ pismo: window.__posylka.zapas().at(-1)[1], dalshe: window.__zamer.vzglyad() })); r.osh = p.osh; await p.context().close(); return r; }
  const boj = z => z && z.e && z.e.boj || [0, 0, 0, [], []], dolgih = z => boj(z)[3][posl] || 0;
  { const r = await igrok(true), d = r.dom;
    nado(d && d.e.dom && d.e['dom>'] && r.ekranDom === 'dom', `Б1. главный экран: строки «dom» (${d && d.e.dom && d.e.dom[0]} кадров) и «dom>» (${d && d.e['dom>'] && d.e['dom>'][0]})`);
    nado(boj(r.do)[0] > 20 && r.do.e['boj>'], `Б1. бой получил свои строки: «boj» ${boj(r.do)[0]} кадров, «boj>» ${r.do.e['boj>'] && r.do.e['boj>'][0]}; экраны: ${Object.keys(r.do.e).join(', ')}`);
    nado(dolgih(r.posle) === dolgih(r.do) + 1 && boj(r.posle)[2] >= 110 && r.posle.r.some(x => x[1] === 'boj' && x[2] >= 110) && (r.posle.e.dom[3][posl] || 0) === (r.do.e.dom[3][posl] || 0), `Б2. рывок 120 мс в бою виден на экране боя: корзина «>${K.korziny[posl - 1]}» ${dolgih(r.do)} → ${dolgih(r.posle)}, самый долгий ${boj(r.posle)[2]} мс, в рывках ${JSON.stringify(r.posle.r.find(x => x[1] === 'boj' && x[2] >= 110))}`);
    nado(r.zavis && r.zavis.zv === (r.posle.zv || 0) + 1 && r.zavis.rz === r.posle.rz && r.zavis.r[0][1] === 'boj' && r.zavis.r[0][2] >= 1000 && boj(r.zavis)[0] - boj(r.posle)[0] < 30, `Б2. зависание 1,15 с на виду — не разрыв: зависаний ${r.posle.zv} → ${r.zavis && r.zavis.zv}, разрывов ${r.zavis && r.zavis.rz}, первая строка рывков ${JSON.stringify(r.zavis && r.zavis.r[0])}`);
    nado(r.vyhod && r.vyhod.proba === 'svobodno' && /^[0-9a-z]{4}$/.test(r.vyhod.zamer && r.vyhod.zamer.z || ''), `Б3. запись «выход» несёт метку пробы («${r.vyhod && r.vyhod.proba}») и метку загрузки («${r.vyhod && r.vyhod.zamer && r.vyhod.zamer.z}»)`); pasport.z1 = r.vyhod && r.vyhod.zamer && r.vyhod.zamer.z; pasport.ris = Object.entries(r.zavis.e).filter(x => x[1].length > 5).map(x => `${x[0]} ${x[1][5]}/${x[1][0]}`).join(', ');
    nado(r.vyhod && r.vyhod.zamer && r.vyhod.zamer.k === r.posle.k && r.vyhod.zamer.e.boj && JSON.stringify(r.vyhod.zamer).length <= K.znakov, `Б3. запись «выход» несёт замер: порция ${r.vyhod && r.vyhod.zamer && r.vyhod.zamer.k}, ${r.vyhod && r.vyhod.zamer ? JSON.stringify(r.vyhod.zamer).length : 0} знаков`);
    nado(r.vernulsya && r.vernulsya.rz === r.posle.rz + 1 && r.vernulsya.zv === r.zavis.zv && r.vernulsya.k === r.posle.k, `Б4. свернули и вернулись: разрывов ${r.posle.rz} → ${r.vernulsya && r.vernulsya.rz}, порция та же (экран после возврата: ${r.ekranPosle})`);
    const rab = Object.values(r.posle.e).reduce((s, x) => s + x[4].reduce((a, c) => a + c, 0), 0); nado(rab > 5, `Б5. занятость главного потока измерена ${rab} раз`);
    nado(r.cena < 5, `цена tik в браузере (с настоящим именем экрана): ${r.cena.toFixed(3)} мкс на кадр — ${(r.cena / 16700 * 100).toFixed(4)} % кадра`); pasport.tik_brauzer = r.cena.toFixed(3);
    nado(!r.osh.length, 'ошибок скрипта нет' + (r.osh.length ? ': ' + r.osh[0] : '')); }
  { const r = await robot(true), z = r.pismo.zamer;
    nado(z && z.k === 1 && z.e.boj && z.m.length && JSON.stringify(z).length <= K.znakov, `Б6. письмо партии несёт замер: порция ${z && z.k}, экраны ${z ? Object.keys(z.e).join(', ') : '—'}, ${z ? JSON.stringify(z).length : 0} знаков`);
    nado(!r.dalshe || r.dalshe.k === 2, `Б6. после письма идёт новая порция (k ${r.dalshe ? r.dalshe.k : 'ещё пусто'})`); nado(z && /^[0-9a-z]{4}$/.test(z.z) && z.z !== pasport.z1 && r.pismo.proba === 'svobodno', `Б6. у другой загрузки страницы своя метка: «${z && z.z}» против «${pasport.z1}»`); nado(!r.osh.length, 'ошибок скрипта нет' + (r.osh.length ? ': ' + r.osh[0] : '')); pasport.pismo = JSON.stringify(z); }
  { const p = await okno('?bot=1&seed=5&skorost=8'), vkl = await p.evaluate(() => { window.__zamer.ris('gal'); return window.__zamer.vkl === false && typeof window.__zamer.ris === 'function' ? false : 'нет пустышки ris'; }); await p.context().close(); const p2 = await okno('?bot=1&seed=5&skorost=8&zamer=1'), vkl2 = await p2.evaluate(() => window.__zamer.vkl); await p2.context().close();
    nado(vkl === false && vkl2 === true, 'Б7. робот проверки не считает (замер — пустышка); ?zamer=1 включает'); }
  { const r = await igrok(false), q = await robot(false); // самопроверка: замер выключен
    samo(!r.dom && !r.posle && !(r.vyhod && r.vyhod.zamer), 'zamer.vkl = false — строк экранов нет, рывок не виден, «выход» без замера: нормы Б1–Б3 красные');
    samo(!q.pismo.zamer, 'zamer.vkl = false — письмо партии без замера: норма Б6 красная'); }
  await b.close();
} else console.log('  адрес не дан — часть Б (браузер) пропущена');
console.log(`ПАСПОРТ test_svob_zamer: заказано — счёт кадров по экранам в письмах журнала, не больше ${K.znakov} знаков, цена кадра в микросекундах; получено — порция ${pasport.znakov} знаков на 40 экранах, tik ${pasport.tik_node} мкс без браузера${pasport.tik_brauzer ? `, ${pasport.tik_brauzer} мкс в браузере` : ''}; рывок ${pasport.ryvok}; разбор: ${pasport.razbor}`);
if (pasport.pismo) console.log('  поле zamer из письма партии робота: ' + pasport.pismo);
if (pasport.ris !== undefined) console.log('  перерисовки карты в живом заходе (экран перерисовок/кадров): ' + (pasport.ris || 'карта ris() не звала'));
console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
