// svob_zapas, test_L173: выкладка и запас браузера. 23.12 на iPhone Романа новый sim.js встретился со старым strazhi.js — ошибка в каждом кадре боя.
// Сайт как у GitHub: файл живёт в запасе 10 минут. Старая и новая выкладки отличаются одной функцией: новый sim.js зовёт её из нового strazhi.js, как было с chasy.
// Запуск: PW=<playwright> node test_svob_zapas.mjs <пустая папка>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const T = process.argv[2], ZD = path.dirname(fileURLToPath(import.meta.url)), KOR = path.join(ZD, '../../..'), VID = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const sobrat = (imya, novaya, pechat, legche = true, isportit = null, nomer = 0) => { const d = path.join(T, imya), s = path.join(d, 'neon/svobodno'); fs.mkdirSync(path.join(d, 'zaplyv'), { recursive: true });
  fs.cpSync(ZD, s, { recursive: true, filter: f => !/test_|menu3|proba3/.test(path.relative(ZD, f)) }); fs.copyFileSync(path.join(KOR, 'proby/zaplyv/three.module.min.js'), path.join(d, 'zaplyv/three.module.min.js'));
  if (novaya) { fs.appendFileSync(path.join(s, 'strazhi.js'), '\nexport const novoeSlovo = () => 1;\n'); fs.appendFileSync(path.join(s, 'sim.js'), '\n(globalThis.__slovo = globalThis.__slovo || []).push(typeof STR.novoeSlovo);\n' + (novaya === 'zov' ? 'STR.novoeSlovo();\n' : '')); } /* 'zov' — новый файл при запуске зовёт то, чего в старом соседе нет: не SyntaxError, а TypeError */
  if (nomer) execFileSync('bash', [path.join(KOR, 'tools/web/svob_versiya.sh'), s], { stdio: 'pipe', env: { ...process.env, SVOB_N: String(nomer) } }); /* номер версии, как на сайте: neon.json, meta и versiya.txt */
  if (pechat) { execFileSync('python3', [path.join(KOR, 'tools/web/svob_zapas.py'), s, pechat], { stdio: 'pipe' }); if (legche) execFileSync('python3', [path.join(KOR, 'tools/web/svob_legche.py'), s, ...(legche === 'net' ? ['false'] : [])], { stdio: 'pipe' }); } /* сжатие, как на сайте; 'net' — esbuild не скачался */ if (isportit) isportit(s); return d; };
let papka = '', podmena = null, obrasheno = new Set(), poryadok = [];
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], p = u.endsWith('/') ? u + 'index.html' : u; obrasheno.add(q.url); poryadok.push(q.url);
  const f = path.join(podmena && podmena(q.url) || papka, p); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': VID[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); r.end(b); }); });
await new Promise(o => srv.listen(0, '127.0.0.1', o)); const U = `http://localhost:${srv.address().port}/neon/svobodno/?posylka=test`;
const pw = await import(process.env.PW), br = await (pw.chromium || pw.default.chromium).launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
const telefon = async () => { const c = await br.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
  await c.addInitScript(() => { for (const [k, v] of Object.entries({ sv_neon_blok: { blok: 3, uroven: 3, boss: 0 }, sv_neon_prolet: 1, sv_neon_zahodov: 90, sv_neon_partij: 90 })) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }); return c; };
// Один заход: дом, потом бой. Ждём, пока страница встанет (и сама откроется заново, если нашла смесь).
const zahod = async (c, { zhdat = 0, posle = 0 } = {}) => { const p = await c.newPage(), osh = []; let otkr = 0; p.on('pageerror', e => osh.push(e.message)); p.on('domcontentloaded', () => otkr++); obrasheno = new Set(); poryadok = []; await p.goto(U);
  const dom = () => p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 60000 }); await dom();
  if (zhdat) { const t = Date.now(); while (otkr < 2 && Date.now() - t < zhdat) await p.waitForTimeout(250); await dom(); }
  const sost = await p.evaluate(() => ({ slovo: window.__slovo || [], pechati: Object.keys(window.__sb || {}), fajly: performance.getEntriesByType('resource').map(r => r.name).filter(x => /\.(js|json|css)(\?|$)/.test(x) && !/three\.module/.test(x)) }));
  if (posle) await p.waitForTimeout(posle); sost.set = [...obrasheno].filter(x => /\.(js|json|css)(\?|$)/.test(x) && !/three\.module|\/sw\.js/.test(x)).length; /* сколько файлов игры спросили у сайта до боя */
  await p.evaluate(() => document.querySelector('#menu.on [data-m="dalshe"]').click()); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 1, null, { timeout: 40000 });
  sost.zapas = sost.fajly.filter(x => !obrasheno.has(x.replace(/^https?:\/\/[^/]+/, ''))).map(x => x.replace(/.*svobodno\//, '')); sost.osh = osh; sost.otkr = otkr; await p.close(); return sost; };
let plokho = 0; const ok = (u, t) => { console.log(`  ${u ? 'ок' : 'ПРОВАЛ'} ${t}`); if (!u) plokho++; }, smes = s => s.slovo.length === 0 || s.slovo.some(x => x !== 'function') || s.pechati.length !== 1;
const A = sobrat('a', false, 'aaaaaaa'), B = sobrat('b', true, 'bbbbbbb'), A0 = sobrat('a0', false, ''), B0 = sobrat('b0', true, '');
{ const c = await telefon(); papka = A; const s1 = await zahod(c); papka = B; const s2 = await zahod(c); await c.close();
  ok(s1.pechati.join() === 'aaaaaaa' && !s1.osh.length, `старая выкладка: печать ${s1.pechati}, ошибок ${s1.osh.length}`);
  ok(!smes(s2) && s2.pechati[0] === 'bbbbbbb' && !s2.osh.length && s2.fajly.length > 60, `сразу после выкладки: файлов игры ${s2.fajly.length}, печать ${s2.pechati}, новая функция видна ${s2.slovo.join('/')}, ошибок ${s2.osh.length}`);
  ok(!s2.zapas.length, `из старого запаса взято файлов: ${s2.zapas.length} ${s2.zapas.slice(0, 5).join(' ')}`); }
{ // Открыл ровно в минуту выкладки: склад сайта ещё отдаёт один старый файл по новому адресу. Страница обязана заметить и открыться заново.
  const c = await telefon(); papka = B; let raz = 0; podmena = u => /svobodno\/strazhi\.js\?b=/.test(u) && raz++ < 1 ? A : null; const s = await zahod(c, { zhdat: 30000 }); podmena = null; await c.close();
  ok(raz >= 2 && s.otkr >= 2 && !smes(s), `один старый файл в минуту выкладки: страница открылась ${s.otkr} раза, печать ${s.pechati}, новая функция видна ${s.slovo.join('/')}`); }
{ // Самопроверка: та же выкладка без печатей обязана дать смесь.
  const c = await telefon(); papka = A0; await zahod(c); papka = B0; const s = await zahod(c); await c.close();
  ok(s.slovo.includes('undefined') && s.zapas.length > 5, `самопроверка: без svob_zapas.py новая функция ${s.slovo.join('/')}, из старого запаса ${s.zapas.length} файлов`); }
{ // Б1 (проверка 25.12): второй запуск той же выкладки берёт игру из запаса телефона, а не качает заново. Номер ?v= — sha выкладки, а не часы.
  const c = await telefon(); papka = B; await zahod(c); const s = await zahod(c); await c.close();
  ok(s.set === 0 && !s.osh.length, `второй запуск той же выкладки: у сайта спрошено файлов игры ${s.set}, ошибок ${s.osh.length}`);
  const c0 = await telefon(); papka = B0; await zahod(c0); const s0 = await zahod(c0); await c0.close();
  ok(s0.set > 20, `самопроверка: с номером-часами второй запуск спрашивает ${s0.set} файлов`); }
{ // Б1: esbuild не скачался — выкладка не падает, игра идёт несжатой
  const N = sobrat('n', true, 'ccccccc', 'net'), c = await telefon(); papka = N; const s = await zahod(c); await c.close();
  ok(!smes(s) && !s.osh.length && fs.statSync(path.join(N, 'neon/svobodno/main.js')).size > 1.3 * fs.statSync(path.join(B, 'neon/svobodno/main.js')).size && fs.statSync(path.join(N, 'neon/svobodno/neon.json')).size === fs.statSync(path.join(B, 'neon/svobodno/neon.json')).size, `без esbuild: игра встала, печать ${s.pechati}, ошибок ${s.osh.length}, main.js несжат, neon.json сжат`); }
// Вернуть прежний вопрос о версии: вместо маленького versiya.txt — neon.json по адресу и с запасом chem (сжатый и несжатый main.js; сжатие рвёт строку в любом месте, поэтому пробелы — где угодно)
const vopros = chem => d => { const f = path.join(d, 'main.js'), t = fs.readFileSync(f, 'utf8'), n = t.replace(/fetch\(\s*(['"])versiya\.txt\?t=\1\s*\+\s*Date\s*\.now\(\s*\)\s*,\s*\{\s*cache:\s*(['"])no-store\2\s*\}\s*\)/, `fetch(${chem}).then(q=>q.json()).then(j=>({ok:true,text:async()=>String(j.versiya)}))`); if (n === t) throw Error('самопроверка: в main.js нет вопроса о версии'); fs.writeFileSync(f, n); };
{ // Б2: у меню и боя одна картина (31.12: menyu/set.webp была её двойником), она едет один раз, а номер версии спрашиваем маленьким файлом: neon.json второй раз не качаем
  const raz = () => { const i = f => poryadok.findIndex(x => x.includes(f)), nj = new Set(poryadok.filter(x => /svobodno\/neon\.json\?[vt]=/.test(x))); return { kart: poryadok.filter(x => x.includes('kartiny/dal.webp')).length, dvojnik: i('menyu/set.webp'), nj: nj.size }; };
  const c = await telefon(); papka = B; await zahod(c, { posle: 6000 }); const r = raz(); await c.close();
  ok(r.kart === 1 && r.dvojnik < 0 && r.nj === 1, `загрузка: общая картина меню и боя приехала ${r.kart} раз, двойник ${r.dvojnik < 0 ? 'не едет' : 'едет'}, адресов neon.json ${r.nj}`);
  const X = sobrat('x', true, 'ddddddd', true, vopros('"neon.json?t="+Date.now(),{cache:"no-store"}'));
  const cx = await telefon(); papka = X; await zahod(cx, { posle: 6000 }); const rx = raz(); await cx.close();
  ok(rx.nj === 2, `самопроверка: прежний вопрос о версии качает neon.json ещё раз, адресов ${rx.nj}`); }
{ // Приёмка 26.12, находка 1: в минуту выкладки склад отдал один старый файл, а новый сосед при запуске ЗОВЁТ то, чего в нём нет (TypeError, не SyntaxError).
  // Номер ?v= один на выкладку, простая перезагрузка брала тот же плохой файл из запаса телефона: три попытки и «Игра не запустилась на этом телефоне» на 10 минут.
  const staroe = d => { const f = path.join(d, 'index.html'), t = fs.readFileSync(f, 'utf8'), n = t.replace("const lechit = vid === 'set' ? zanovo : svezho;", 'const lechit = e instanceof SyntaxError ? svezho : zanovo;'); if (n === t) throw Error('самопроверка: в index.html нет повтора загрузки'); fs.writeFileSync(f, n); };
  const idi = async (d, skolko = 1, zhdat = 30000) => { const c = await telefon(); papka = d; let raz = 0, otkr = 0; podmena = u => /svobodno\/strazhi\.js\?b=/.test(u) && raz++ < skolko ? A : null; const p = await c.newPage(); p.on('domcontentloaded', () => otkr++); await p.goto(U);
    const vstala = await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: zhdat }).then(() => true, () => false); if (skolko > 1) await p.waitForTimeout(6000); /* круг перезагрузок, если он есть, за это время сделал бы ещё виток */ const q = await p.evaluate(() => ({ slova: (document.querySelector('#zagruzka.sboj p') || {}).textContent || '', pechati: Object.keys(window.__sb || {}), osh: (document.getElementById('oshibka') || {}).textContent || '' })); podmena = null; await c.close(); return { vstala, otkr, raz, ...q }; };
  const s = await idi(sobrat('c', 'zov', 'eeeeeee')); ok(s.vstala && s.otkr === 2 && s.pechati.join() === 'eeeeeee' && !s.slova, `старый сосед без новой функции в минуту выкладки: игра встала ${s.vstala}, страница открылась ${s.otkr} раза, печать ${s.pechati}, слова сбоя «${s.slova}»`);
  const v = await idi(path.join(T, 'c'), 1e9, 20000); ok(!v.vstala && v.otkr === 3 && /^Игра обновляется\. Коснись/.test(v.slova), `склад отдаёт старый файл всё время: вечного круга нет — страница открылась ${v.otkr} раза и ждёт касания; печати разные, телефон не винит: «${v.slova}»`);
  const x = await idi(sobrat('cx', 'zov', 'eeeeeee', true, staroe)); ok(!x.vstala && /novoeSlovo is not a function/.test(x.osh), `самопроверка: прежний повтор (свежее только при SyntaxError) игру не поднимает: встала ${x.vstala}, открывалась ${x.otkr} раза, «${x.slova}», ошибка ${x.osh.trim().split('\n')[0].slice(0, 60)}`); }
{ // Приёмка 26.12, находка 2: вкладка открыта, вышла новая выкладка, игрок вернулся во вкладку. Вопрос о номере версии не кладёт новый neon.json в запас воркера к старым файлам:
  // без сети игра открывается одной версии. Плашка «Вышла новая версия» при этом показывается.
  const zapas = p => p.evaluate(async () => { const x = await caches.open('oflajn-1'), r = await x.match(new URL('neon.json', location.href.split('?')[0]).href), m = await x.match(new URL('main.js', location.href.split('?')[0]).href); return { nj: r ? (await r.json()).versiya : 0, main: m ? ((await m.text()).match(/\[['"](\w{7})['"]\]\s*=\s*1/) || [])[1] : '' }; });
  const idi = async (d1, d2) => { const c = await telefon(), p = await c.newPage(); papka = d1; await p.goto(U); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 60000 }); let z0 = {}; for (let i = 0; i < 40 && !(z0.nj && z0.main); i++) { await p.waitForTimeout(500); z0 = await zapas(p); }
    for (let n = -1, tiho = 0; tiho < 3;) { n = poryadok.length; await p.waitForTimeout(1000); tiho = poryadok.length === n ? tiho + 1 : 0; } /* ждём, пока игра докачает в запас файлы «Игр» (rezhimy/vhod.js): выкладка в эти первые секунды — другой случай, его лечат печати */
    papka = d2; await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); const plashka = await p.waitForFunction(() => !!document.getElementById('novver'), null, { timeout: 8000 }).then(() => true, () => false); await p.waitForTimeout(1500); const z1 = await zapas(p); await c.close(); return { z0, z1, plashka }; };
  const V1 = sobrat('v1', true, 'fffffff', true, null, 901), V2 = sobrat('v2', true, 'ggggggg', true, null, 902), r = await idi(V1, V2);
  ok(r.z0.nj === 901 && r.z1.nj === 901 && r.z1.main === 'fffffff' && r.plashka, `вернулся во вкладку после выкладки: в запасе воркера neon.json версии ${r.z0.nj} → ${r.z1.nj} рядом с main.js ${r.z1.main}; плашка о новой версии ${r.plashka}`);
  const V1x = sobrat('v1x', true, 'fffffff', true, vopros('"neon.json?v="+VER,{cache:"no-cache"}'), 901), rx = await idi(V1x, V2);
  ok(rx.z0.nj === 901 && rx.z1.nj === 902 && rx.z1.main === 'fffffff', `самопроверка: прежний вопрос (neon.json с no-cache) кладёт в запас новый neon.json ${rx.z1.nj} к старому main.js ${rx.z1.main}`); }
await br.close(); srv.close(); console.log(plokho ? `svob_zapas: ПРОВАЛ, ${plokho}` : 'svob_zapas: ок'); process.exit(plokho ? 1 : 0);
