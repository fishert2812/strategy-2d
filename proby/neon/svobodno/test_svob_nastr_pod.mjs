// test_svob_nastr_pod: пока открываются и пока открыты «Настройки», меню «вся сеть» под ними касаний не берёт.
// Поломка (координатор, 25.12): шестерёнка и через 0,12 с «Играть» — настройки открывались, а под ними начинался бой и шёл без паузы.
// Проверяем три задержки между касаниями; после «Назад» из настроек «Играть» снова открывает бой.
// Самопроверка: замок из menyu_v_igre.js убран — бой под настройками обязан начаться (красное).
// Запуск: node test_svob_nastr_pod.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import { vkl } from './test_pom_galki.mjs';
if (!vkl('sv_menyu')) { console.log('svob_nastr_pod: ок (галочка sv_menyu снята, меню «вся сеть» нет)'); process.exit(0); }
const U = process.argv[2], pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const LOM = ["M.koren.style.pointerEvents = 'none'; /* настройки открываются", "/* настройки открываются"], BL = 5, UR = 3;
async function proba(pauza, slom, medlenno) {
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  if (slom) await c.route(q => q.pathname.endsWith('/menyu_v_igre.js'), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM[0])) throw Error('в menyu_v_igre.js нет строки замка — самопроверку надо обновить'); await r.fulfill({ response: o, body: t.replace(LOM[0], LOM[1]) }); });
  if (medlenno) await c.route(q => /ekran_nastrojki\.(js|css|json)|nastrojki_igry\.js/.test(q.pathname), async r => { await new Promise(f => setTimeout(f, medlenno)); await r.continue(); }); // файлы настроек в пути: окно между касанием и открытием шире
  await c.addInitScript(([bl, ur]) => { if (localStorage.getItem('uzhe')) return; const zv = {}; for (let i = 1; i <= bl; i++) for (let j = 1; j <= (i < bl ? 5 : ur); j++) zv[i + '.' + j] = 2; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: bl, uroven: ur, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); }, [BL, UR]);
  const p = await c.newPage(), osh = [], r = { pauza, medlenno: medlenno || 0 }; p.on('pageerror', e => osh.push(String(e).slice(0, 160))); await p.goto(U + '?posylka=net&test=1');
  await p.waitForFunction(() => { const m = document.querySelector('.mn'); return m && !m.classList.contains('zanyat') && !document.querySelector('#zagruzka') && getComputedStyle(m).display !== 'none' && window.__menyu && window.__menyu.sost().vidno; }, null, { timeout: 60000 }); await p.waitForTimeout(900);
  const k = await p.evaluate(() => { const c = e => { const g = e.getBoundingClientRect(); return [g.x + g.width / 2, g.y + g.height / 2]; }; return { sh: c(document.querySelector('.mn .shest')), ig: c(document.querySelector('.mn .igrat')) }; });
  const boj = () => p.evaluate(() => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > 0.2 && getComputedStyle(document.querySelector('.mn')).display === 'none'; });
  const nastr = () => p.evaluate(() => { const e = document.querySelector('.dv.ns'); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; });
  await p.touchscreen.tap(k.sh[0], k.sh[1]); await p.waitForTimeout(pauza); await p.touchscreen.tap(k.ig[0], k.ig[1]); if (slom) await p.waitForFunction(() => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > 0.2 && getComputedStyle(document.querySelector('.mn')).display === 'none'; }, null, { timeout: 20000 }).catch(() => {}); /* занятая машина: бой под настройками ждём, а не смотрим один раз */ else await p.waitForTimeout(3500 + (medlenno || 0));
  r.nastr = await nastr(); r.bojPod = await boj();
  if (!slom && r.nastr && !r.bojPod) { // «Назад» из настроек возвращает сеть, и «Играть» снова живая
    await p.evaluate(() => document.querySelector('.dv.ns [data-k="nazad"]').click()); await p.waitForFunction(() => { const e = document.querySelector('.dv.ns'); return !e || e.hidden || getComputedStyle(e).display === 'none'; }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(700);
    await p.touchscreen.tap(k.ig[0], k.ig[1]); r.bojPosle = await p.waitForFunction(() => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > 0.2 && getComputedStyle(document.querySelector('.mn')).display === 'none'; }, null, { timeout: 30000 }).then(() => true, () => false); }
  r.osh = osh.join(' | '); await c.close(); return r;
}
async function yazyk(slom) { // игра перезагружена из настроек (смена языка): показа запуска нет
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  if (slom) await c.route(q => q.pathname.endsWith('/main.js'), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM3[0])) throw Error('в main.js нет строки про перезагрузку из настроек — самопроверку надо обновить'); await r.fulfill({ response: o, body: t.replace(LOM3[0], LOM3[1]) }); });
  await c.addInitScript(([bl, ur]) => { if (!localStorage.getItem('uzhe')) { const zv = {}; for (let i = 1; i <= bl; i++) for (let j = 1; j <= (i < bl ? 5 : ur); j++) zv[i + '.' + j] = 2; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: bl, uroven: ur, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); }
    try { sessionStorage.setItem('neon_v_nastr2', '1'); } catch (_) {} window.__pokaz = 0; const f = () => { const m = document.querySelector('.mn'); if (m && m.classList.contains('tmaK') && getComputedStyle(m).display !== 'none') window.__pokaz++; requestAnimationFrame(f); }; requestAnimationFrame(f); }, [BL, UR]);
  const p = await c.newPage(), r = {}; await p.goto(U + '?posylka=net'); // без test=1: обычный запуск показ начинает
  r.menyu = await p.waitForFunction(() => { const m = document.querySelector('.mn'); return m && !document.querySelector('#zagruzka') && getComputedStyle(m).display !== 'none'; }, null, { timeout: 60000 }).then(() => true, () => false); await p.waitForTimeout(1500);
  r.nastr = await p.waitForFunction(() => { const e = document.querySelector('.dv.ns'); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; }, null, { timeout: 8000 }).then(() => true, () => false); // игрок возвращается в настройки
  r.metka = await p.evaluate(() => sessionStorage.getItem('neon_v_nastr2')); r.pokaz = await p.evaluate(() => window.__pokaz);
  if (!slom && r.nastr) { // настоящая смена языка: касание другого языка перезагружает игру, настройки открыты снова, показа нет; следующая перезагрузка показ даёт
    r.knopkaEn = await p.evaluate(() => { window.__staraya = 1; const q = document.querySelector('.dv.ns [data-k="yazyk"][data-n="en"]:not([disabled])'); if (q) q.click(); return !!q; });
    r.zanovo = await p.waitForFunction(() => !window.__staraya, null, { timeout: 15000 }).then(() => true, () => false);
    r.nastr2 = r.zanovo && await p.waitForFunction(() => { const e = document.querySelector('.dv.ns'); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; }, null, { timeout: 30000 }).then(() => true, () => false); r.metka2 = await p.evaluate(() => sessionStorage.getItem('neon_v_nastr2')); }
  await c.close(); return r;
}
// свой сервер-посредник перед сервером игры: по флагу рвёт neon.json (запросы страницы и sw.js одинаково), остальное отдаёт как есть
let rvat = false; const http = await import('node:http'), uu = new URL(U);
const posr = http.createServer((q, r) => { if (rvat && /\/neon\.json/.test(q.url)) { r.destroy(); return; } const z = http.request({ host: uu.hostname, port: uu.port, path: q.url, method: q.method, headers: { ...q.headers, host: uu.host } }, o => { r.writeHead(o.statusCode, o.headers); o.pipe(r); }); z.on('error', () => r.destroy()); q.pipe(z); });
await new Promise(f => posr.listen(0, '127.0.0.1', f)); const U2 = `http://127.0.0.1:${posr.address().port}${uu.pathname}`;
async function plohayaSet(slom) { // «проверить обновление» при плохой связи: сервер neon.json не отдаёт, у sw.js есть своя копия
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
  if (slom) await c.route(q => q.pathname.endsWith('/main.js'), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM4[0])) throw Error('в main.js нет строки вопроса о версии — самопроверку надо обновить'); await r.fulfill({ response: o, body: t.replace(LOM4[0], LOM4[1]) }); }); // вопрос без no-store: его берёт на себя sw.js и отвечает своей копией
  await c.addInitScript(([bl, ur]) => { if (localStorage.getItem('uzhe')) return; const zv = {}; for (let i = 1; i <= bl; i++) for (let j = 1; j <= (i < bl ? 5 : ur); j++) zv[i + '.' + j] = 2; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: bl, uroven: ur, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); }, [BL, UR]);
  rvat = false; const p = await c.newPage(), r = {}; await p.goto(U2 + '?posylka=net&test=1');
  r.sw = await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 }).then(() => true, () => false); await p.reload(); // второй заход: страницу ведёт sw.js, копия neon.json у него есть
  await p.waitForFunction(() => { const m = document.querySelector('.mn'); return m && !m.classList.contains('zanyat') && !document.querySelector('#zagruzka') && getComputedStyle(m).display !== 'none' && window.__menyu && window.__menyu.sost().vidno; }, null, { timeout: 60000 }); await p.waitForTimeout(900);
  rvat = true; // связь плохая: сервер рвёт neon.json; у sw.js есть своя копия, ею он и отвечал «у тебя последняя»
  const g = await p.evaluate(() => { const q = document.querySelector('.mn .shest').getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }); await p.touchscreen.tap(g[0], g[1]);
  await p.waitForFunction(() => document.querySelector('.dv.ns:not([hidden]) [data-k="versiya"]'), null, { timeout: 15000 }); await p.evaluate(() => document.querySelector('.dv.ns [data-k="versiya"]').click());
  r.slovo = await p.waitForFunction(() => { const e = document.querySelector('.dv.ns [data-k="versiya"] small'); return e && !/провер/.test(e.textContent) ? e.textContent : null; }, null, { timeout: 15000 }).then(h => h.jsonValue(), () => '');
  await c.close(); return r;
}
const LOM4 = ["novee: async () => { const r = await fetch('neon.json?t=' + Date.now(), { cache: 'no-store' });", "novee: async () => { const r = await fetch('neon.json?t=' + Date.now(), {});"];
const LOM3 = ["zapusk: () => !snovaNastr && ", "zapusk: () => "];
let plohih = 0; const stroka = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plohih++; };
for (const [pz, md] of [[120, 0], [40, 0], [300, 1500]]) { const r = await proba(pz, false, md); stroka(r.nastr && !r.bojPod && r.bojPosle && !r.osh, `шестерёнка и через ${pz} мс «Играть»${md ? `, файлы настроек идут ${md} мс` : ''}: настройки ${r.nastr ? 'открыты' : 'НЕ открыты'}, бой под ними ${r.bojPod ? 'НАЧАЛСЯ' : 'не начался'}, после «Назад» «Играть» ${r.bojPosle ? 'открыла бой' : 'бой НЕ открыла'}${r.osh ? ', ошибки: ' + r.osh : ''}`); }
{ const r = await yazyk(false); stroka(r.menyu && r.pokaz === 0 && r.nastr && r.metka == null && r.zanovo && r.nastr2 && r.metka2 == null, `перезагрузка из настроек: меню ${r.menyu ? 'встало' : 'НЕ встало'}, кадров показа запуска ${r.pokaz}, настройки ${r.nastr ? 'открыты снова' : 'НЕ открыты'}, метка ${r.metka == null ? 'снята' : 'ОСТАЛАСЬ'}; касание другого языка: игра ${r.zanovo ? 'открылась заново' : 'НЕ перезагрузилась'}, настройки ${r.nastr2 ? 'открыты' : 'НЕ открыты'}, метка ${r.metka2 == null ? 'снята' : 'ОСТАЛАСЬ'}`); }
{ const r = await plohayaSet(false); stroka(r.sw && r.slovo === 'нет интернета', `«проверить обновление» при плохой связи (у sw.js своя копия): ${r.sw ? '' : 'sw.js НЕ встал, '}ответ «${r.slovo}»`); }
if (!process.env.BEZ_SAMO) { const r = await plohayaSet(true); stroka(r.slovo === 'у тебя последняя', `самопроверка: вопрос о версии идёт через копию sw.js, ответ «${r.slovo}»${r.slovo === 'у тебя последняя' ? ', красное есть' : ' — сторож слепой'}`); }
if (!process.env.BEZ_SAMO) { const r = await yazyk(true); stroka(r.pokaz > 0, `самопроверка: без строки показ запуска после смены языка ${r.pokaz > 0 ? 'снова идёт, красное есть' : 'НЕ идёт — сторож слепой'}`); }
if (!process.env.BEZ_SAMO) { const r = await proba(300, true, 5000); /* файлы настроек идут дольше нырка в бой: иначе на занятой машине окно настроек успевало раньше боя и самопроверка шаталась */ stroka(r.bojPod, `самопроверка: без замка бой под настройками ${r.bojPod ? 'начался, красное есть' : 'НЕ начался — сторож слепой'}`); }
posr.close(); await b.close(); console.log(plohih ? `svob_nastr_pod: ПРОВАЛ (${plohih})` : 'svob_nastr_pod: ок'); process.exit(plohih ? 1 : 0);
