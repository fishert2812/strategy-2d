// test_svob_chas_progress: починки часового круга 26.12, прогресс и готовность к показу (АРИЗ design/vypusk_2612/ariz_chasovoj_krug.md), в настоящем браузере, касаниями.
// К1 — служебные ключи адреса: на сайте убраны до загрузки игры, на стенде, в пробе PR и с лабораторией целы; каждый ключ, который читает код, стоит в одном из двух списков index.html.
// К4 — плашка «Вышел Неон N» под пальцем на главном. З3 — другая вкладка сдвинула место похода: кнопка зовёт в новый бой. З4 — бой с прежнего места после этого не поднимается.
// З1 — сброс «в будущем» (часы телефона ушли назад): «Вернуть прогресс» на месте. З2 — возврат при большем счёте сводит звёзды, а не выбрасывает копию. К3 — авторы значков в настройках.
// Самопроверка: тот же путь на игре с прежними строками (подмена ответа сервера) — каждая проверка обязана дать красное.
// Запуск: PW=<playwright> node test_svob_chas_progress.mjs <адрес /neon/svobodno/>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const URL0 = process.argv[2], t00 = Date.now(), TUT = path.dirname(fileURLToPath(import.meta.url));
const spat = ms => new Promise(r => setTimeout(r, ms)), LEG = new Set(); let plokho = 0, vsego = 0;
const ok = (t, v, q = '') => { vsego++; if (!v) plokho++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v ? '' : ' — ' + JSON.stringify(q).slice(0, 500)}${process.env.SEK ? ' [' + Math.round((Date.now() - t00) / 1000) + ' с]' : ''}`); };

// ——— К1, списки: каждый ключ адреса, который читает код игры, назван служебным или ключом игрока
const INDEX = fs.readFileSync(path.join(TUT, 'index.html'), 'utf8'), spisok = im => ((new RegExp(im + " = '([a-z0-9_ ]+)'\\.split").exec(INDEX) || [])[1] || '').split(' ').filter(Boolean), SLUZH = spisok('SLUZH'), IGROKU = spisok('IGROKU');
const SVOI_STRANICY = /^(proba3|menu3|lor)\/|^menyu\/(index\.html|proba\.js)$|^rezhimy\/index\.html$|_proba\.html$|^privacy\.html$/; // отдельные страницы: игра их ключей не читает
function klyuchi(tekst) { const im = [...tekst.matchAll(/(\w+)\s*=\s*new URLSearchParams\(location\.search\)/g)].map(m => m[1]), kto = ['Q', '\\.Q', 'searchParams', 'URLSearchParams\\([^()]*\\)', ...im.map(i => '\\b' + i)].join('|');
  return [...tekst.matchAll(new RegExp(`(?:${kto})\\.(?:get|has)\\(\\s*['"](\\w+)['"]`, 'g'))].map(m => m[1]); }
function vseKlyuchi() { const r = {}, hod = d => { for (const f of fs.readdirSync(path.join(TUT, d), { withFileTypes: true })) { const p = path.join(d, f.name); if (SVOI_STRANICY.test(p + (f.isDirectory() ? '/' : ''))) continue; if (f.isDirectory()) hod(p); else if (/\.(js|html)$/.test(f.name) && !/^test_/.test(f.name)) for (const k of klyuchi(fs.readFileSync(path.join(TUT, p), 'utf8'))) (r[k] ||= []).push(p); } }; hod(''); return r; }
const nichji = K => Object.keys(K).filter(k => !SLUZH.includes(k) && !IGROKU.includes(k));
{ const K = vseKlyuchi();
  ok(`К1: код читает ${Object.keys(K).length} ключей адреса, каждый есть в списке служебных или в списке игрока`, Object.keys(K).length > 40 && !nichji(K).length, nichji(K).map(k => k + ' ← ' + K[k][0]));
  ok('К1: ключи игрока (друг, вызов, перенос, метка ролика) не названы служебными; робот, страж и галочки — названы', ['drug', 'drug_id', 'pobej', 'imya', 'ot', 'posylka'].every(k => IGROKU.includes(k) && !SLUZH.includes(k)) && ['bot', 'strazh', 'opyty', 'skorost', 'test', 'seed'].every(k => SLUZH.includes(k)));
  ok('самопроверка: новый ключ в коде без строки в списке — красное', nichji({ ...K, ...Object.fromEntries(klyuchi("const z = Q.get('novyj_klyuch'), q = new URLSearchParams(location.search); q.has('eshche')").map(k => [k, ['x']])) }).join() === 'novyj_klyuch,eshche'); }

const pw = await import(process.env.PW).then(m => m.default || m), br = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--host-resolver-rules=MAP neon.test 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
const POBED8 = { neon_zahodov: 30, neon_partij: 30, neon_prolet: 1, neon_blok: { blok: 2, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 1, '1.2': 1, '1.3': 1, '1.4': 1, '1.5': 1, '2.1': 1, '2.2': 1, '2.3': 1 } };
// Прежние строки на местах починок: первый набор и второй (там, где первая поломка не даёт дойти до второй)
const LOM1 = [['index.html', 'window.__adres.svoj = svoj; if (svoj) return;', 'window.__adres.svoj = svoj; return;'], ['index.html', ' #novver { z-index: 72; }', ' #novver { z-index: 50; }'],
  ['main.js', "if (!kl.endsWith('neon_blok') || vdvoem", "if (kl !== 'neon_blok' || vdvoem"], ['nastrojki_igry.js', '!kop || !kop.t ? 0 : seychas < kop.t ? DNEJ : seychas - kop.t', '!kop || !kop.t || seychas < kop.t ? 0 : seychas - kop.t'],
  ['main.js', "avtory: D.tekst.znachki && D.tekst.znachki.avtory || ''", "avtory: ''"], ['main.js', "for (const k of PER.nachatye(localStorage, hran('neon_blok'))) localStorage.removeItem(k);", '']];
const LOM3 = [['main.js', "&& !PER.neTam(partiya, hran('neon_blok'))) return;", ') return;'], ['main.js', "idet() && PER.neTam(partiya, hran('neon_blok'))) { localStorage", 'false) { localStorage']];
const LOM2 = [['nastrojki_igry.js', 'if (o.slit && !o.slit(k.k)) { window.__vernuli = false; return; }', '']];
async function telefon(lom = [], pam = POBED8) { const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }); c.osh = [];
  await c.route(u => u.hostname !== '127.0.0.1' && u.hostname !== 'neon.test', r => r.abort()); await c.route(/versiya\.txt/, r => r.fulfill({ contentType: 'text/plain', body: '999' }));
  await c.route(/\/pr\/7\//, r => r.continue({ url: r.request().url().replace('/pr/7/', '/') })); // проба PR: адрес с /pr/7/, файлы те же
  for (const f of [...new Set(lom.map(q => q[0]))]) await c.route(new RegExp('svobodno/' + (f === 'index.html' ? '(\\?[^/]*)?$' : f.replace(/[.]/g, '\\.') + '(\\?|$)')), async r => { try { const x = await r.fetch({ url: r.request().url().replace('//neon.test', '//127.0.0.1') }); let t = await x.text(); for (const [ff, a, b] of lom) if (ff === f && t.includes(a)) { LEG.add(a); t = t.split(a).join(b); } await r.fulfill({ response: x, body: t }); } catch (_) { r.abort().catch(() => {}); } });
  // сброс «через две минуты»: часы телефона ушли назад. До сброса было 5 боёв по три звезды; сейчас 8 по одной
  await c.addInitScript(z => { try { if (location.protocol === 'about:' || localStorage.getItem('sv__gotovo')) return; for (const k in z) localStorage.setItem('sv_' + k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); localStorage.setItem('sv__gotovo', '1'); if (!z.neon_lab) localStorage.setItem('sv_neon_sbros_kopiya', JSON.stringify({ t: Date.now() + 120000, bylo: 5, k: { neon_zv_urovni: JSON.stringify({ '1.1': 3, '1.2': 3, '1.3': 3, '1.4': 3, '1.5': 3 }), neon_blok: JSON.stringify({ blok: 2, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }) } })); } catch (_) {} }, pam);
  c.on('page', p => p.on('pageerror', e => c.osh.push(e.message.slice(0, 160)))); return c; }
const okno = async c => { const p = await c.newPage(); p.cdp = await c.newCDPSession(p); return p; };
const zhdi = (p, f, a = null, ms = 30000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
const kas = async (p, x, y) => { await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await spat(60); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const gde = (p, s) => p.evaluate(s => { for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, pod: !!h && (h === e || e.contains(h)) }; } return null; }, s);
const tk = async (p, s, ms = 12000) => { const t0 = Date.now(); for (;;) { const g = await gde(p, s).catch(() => null); if (g && g.pod) { await kas(p, g.x, g.y); return true; } if (Date.now() - t0 > ms) return false; await spat(100); } };
const doma = p => zhdi(p, () => { const m = document.querySelector('.mn'); return !!m && m.classList.contains('gotovo') && !m.classList.contains('zanyat') && !m.classList.contains('fon') && +getComputedStyle(m).opacity > .95 && !document.getElementById('zagruzka') && document.getElementById('menu').className.includes('dom'); }, null, 60000);
const knopka = p => p.evaluate(() => (document.querySelector('.mn .igrat') || {}).innerText || '').then(s => s.replace(/\s+/g, ' ').trim());
const zvezdy = p => p.evaluate(() => JSON.parse(localStorage.getItem('neon_zv_urovni') || '{}'));

// ——— К1 в браузере: что осталось от адреса до загрузки игры
async function adres(lom, osnova, pam) { const c = await telefon(lom, pam), p = await okno(c); try { await p.goto(osnova + '?posylka=net&bot=1&skorost=60&strazh=obratno&opyty=x&ot=rolik1&drug_id=a1&utm_source=tt', { waitUntil: 'commit' }); await zhdi(p, () => !!window.__adres, null, 15000);
  return await p.evaluate(() => ({ ubrano: (window.__adres.ubrano || []).join(), adres: location.search })); } finally { await c.close(); } }
const SAJT = URL0.replace('127.0.0.1', 'neon.test'), PR = SAJT.replace('/neon/svobodno/', '/pr/7/neon/svobodno/');

// ——— путь игрока
// другая вкладка доиграла тот же бой и стёрла его запись: a — здесь дома, б — здесь стоит на паузе и потом «Домой». Кнопка зовёт в бой 10, и начинается он с нуля
const VZYALA = pauza => async lom => { const c = await telefon(lom), p = await okno(c); try { await p.goto(URL0 + '?posylka=net', { waitUntil: 'commit' }); if (!await doma(p)) return { net: 'меню не встало' }; await spat(400);
  const domoj = async () => { await p.evaluate(() => { const e = document.querySelector('.pzy [data-m="dom"]'); if (e) e.click(); }); await doma(p); await spat(500); };
  await tk(p, '.mn .igrat'); await zhdi(p, () => window.__neon && window.__neon.S.t > 6 && !document.getElementById('menu').classList.contains('on'), null, 45000); await kas(p, 195, 420); await spat(400); await tk(p, '#pz'); await spat(900); if (!pauza) await domoj();
  const v = await c.newPage(); await v.goto(new URL('privacy.html', URL0).href); await v.evaluate(async () => { localStorage.removeItem('sv_neon_sohr'); /* игра стирает запись раньше, чем двигает место */ await new Promise(o => setTimeout(o, 300)); localStorage.setItem('sv_neon_blok', JSON.stringify({ blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 })); const z = JSON.parse(localStorage.getItem('sv_neon_zv_urovni')); z['2.4'] = 2; localStorage.setItem('sv_neon_zv_urovni', JSON.stringify(z)); }); await v.close(); await spat(1500);
  if (pauza) await domoj(); const kn = await knopka(p); return { kn, t: await p.evaluate(() => window.__neon.S.t), osh: c.osh }; } finally { await c.close(); } };
async function prohod(lom, korotko = false) { const c = await telefon(lom), p = await okno(c), r = {}; try { await p.goto(URL0 + '?posylka=net', { waitUntil: 'commit' }); if (!await doma(p)) return { net: 'меню не встало' };
  // начатый бой похода: бой 9, ушёл домой с паузы
  if (!korotko) { await spat(400); await tk(p, '.mn .igrat'); await zhdi(p, () => window.__neon && window.__neon.S.t > 6 && !document.getElementById('menu').classList.contains('on'), null, 45000); await kas(p, 195, 420); await spat(400);
  await tk(p, '#pz'); await spat(900); await p.evaluate(() => { const e = document.querySelector('.pzy [data-m="dom"]'); if (e) e.click(); }); await doma(p); await spat(500); r.nachat = await knopka(p);
  r.plashka = await zhdi(p, () => { const k = document.querySelector('#novver button'); if (!k) return false; const q = k.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return h === k; }, null, 9000); // К4
  // другая вкладка того же телефона взяла бой 9: место похода ушло дальше
  const v = await c.newPage(); await v.goto(new URL('privacy.html', URL0).href); await v.evaluate(() => { const z = JSON.parse(localStorage.getItem('sv_neon_zv_urovni')); z['2.4'] = 2; localStorage.setItem('sv_neon_zv_urovni', JSON.stringify(z)); localStorage.setItem('sv_neon_blok', JSON.stringify({ blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 })); }); await v.close();
  await zhdi(p, () => /10/.test((document.querySelector('.mn .igrat') || {}).innerText || ''), null, 4000); await spat(600); r.posleVkladki = await knopka(p); // З3
  await p.reload({ waitUntil: 'commit' }); await doma(p); await spat(500); r.zanovo = await knopka(p); r.sohr = await p.evaluate(() => !!localStorage.getItem('neon_sohr')); // З4
  if (/Продолжить/.test(r.zanovo)) { await tk(p, '.mn .igrat'); await zhdi(p, () => window.__neon.S.t > 0 && !document.getElementById('menu').classList.contains('on'), null, 30000); r.pole = await p.evaluate(() => +window.__neon.S.t.toFixed(1)); await tk(p, '#pz'); await spat(900); await p.evaluate(() => { const e = document.querySelector('.pzy [data-m="dom"]'); if (e) e.click(); }); await doma(p); await spat(400); } }
  // настройки: «Вернуть прогресс» при сбросе «в будущем», авторы значков; возврат сводит звёзды
  await tk(p, '.mn .shest'); await zhdi(p, () => (e => !!e && !e.hidden)(document.querySelector('.dv.ns')), null, 10000); await spat(900);
  r.vernut = await p.evaluate(() => (document.querySelector('.ns .sb') || {}).innerText || '').then(s => s.replace(/\s+/g, ' ')); r.avtory = await p.evaluate(() => (document.querySelector('.ns .avt') || {}).innerText || '');
  if (await p.evaluate(() => !!document.querySelector('.ns [data-k="vernut"]'))) { await tk(p, '.ns [data-k="vernut"]'); await spat(1500); await doma(p); await spat(400); r.zv = await zvezdy(p); r.posleVozvrata = await knopka(p); r.kopiya = await p.evaluate(() => !!localStorage.getItem('neon_sbros_kopiya')); }
  r.osh = c.osh; return r; } finally { await c.close(); } }

const [a1, a2, a3, a4, a5] = await Promise.all([adres([], SAJT), adres([], URL0), adres([], PR), adres([], SAJT, { ...POBED8, neon_lab: '1' }), adres(LOM1, SAJT)]);
ok('К1: на сайте служебные ключи убраны из адреса до загрузки игры, ключи игрока и метки целы', a1.ubrano === 'bot,opyty,skorost,strazh' && a1.adres === '?posylka=net&ot=rolik1&drug_id=a1&utm_source=tt', a1);
ok('К1: на стенде 127.0.0.1 адрес не тронут', a2.ubrano === '' && /bot=1/.test(a2.adres) && /strazh=obratno/.test(a2.adres), a2);
ok('К1: в пробе PR (/pr/N/) адрес не тронут', a3.ubrano === '' && /bot=1/.test(a3.adres), a3);
ok('К1: на телефоне с лабораторией адрес не тронут', a4.ubrano === '' && /opyty=x/.test(a4.adres), a4);
ok('самопроверка: без чистки ключи на сайте остаются — красное', a5.ubrano === '' && /bot=1/.test(a5.adres), a5);

const [r, s, s2] = await Promise.all([prohod([]), prohod(LOM1), prohod(LOM2, true)]);
ok('игра как есть: начатый бой ждёт под «Продолжить», ошибок страницы нет', /Продолжить/.test(r.nachat || '') && !(r.osh || []).length, r);
ok('К4: плашка «Вышел Неон 999 — Обновить» на главном под пальцем', r.plashka === true, r);
ok('З3: другая вкладка взяла бой 9 — здесь кнопка сразу зовёт в бой 10', /Играть/.test(r.posleVkladki) && /бой 10/.test(r.posleVkladki), r.posleVkladki);
ok('З4: после перезагрузки бой с прежнего места не поднят: «Играть бой 10», начатого боя в памяти нет', /Играть/.test(r.zanovo) && /бой 10/.test(r.zanovo) && r.sohr === false, r);
ok('З1: сброс «в будущем» (часы ушли назад) — «Вернуть прогресс» на месте, срок полный', /Вернуть прогресс/.test(r.vernut) && /7/.test(r.vernut), r.vernut);
ok('К3: в настройках названы авторы значков', /game-icons\.net/.test(r.avtory) && /CC BY/.test(r.avtory), r.avtory);
ok('З2: «Вернуть» при большем счёте сводит: прежние три звезды и новые бои вместе, копии больше нет', !!r.zv && r.zv['1.1'] === 3 && r.zv['1.5'] === 3 && r.zv['2.3'] === 1 && r.zv['2.4'] === 2 && r.kopiya === false && /бой 10/.test(r.posleVozvrata), r);
const zv10 = q => /Играть/.test(q.kn || '') && /бой 10/.test(q.kn) && q.t < 0.5 && !(q.osh || []).length, [d, z] = await Promise.all([VZYALA(false)([]), VZYALA(true)([])]), [dl, zl] = await Promise.all([VZYALA(false)(LOM3), VZYALA(true)(LOM3)]);
ok('З3: другая вкладка доиграла бой и стёрла запись, здесь дома — «Играть бой 10» с начала', zv10(d), d); ok('З3: то же, а здесь бой стоял на паузе, потом «Домой»', zv10(z), z);
ok('самопроверка: без сверки места кнопка зовёт в прежний бой — красное, оба пути', !zv10(dl) && !zv10(zl) && /Продолжить/.test(dl.kn || '') && /Продолжить/.test(zl.kn || ''), [dl, zl]);
ok('самопроверка: все прежние строки нашлись в файлах игры', [...LOM1, ...LOM2, ...LOM3].every(q => LEG.has(q[1])), [...LOM1, ...LOM2, ...LOM3].filter(q => !LEG.has(q[1])).map(q => q[1]));
ok('самопроверка: плашка под меню — красное', s.plashka === false, s);
ok('самопроверка: слушатель без приставки молчит, под новым номером ждёт прежний бой — красное', !/Играть/.test(s.posleVkladki || ''), s.posleVkladki);
ok('самопроверка: прежний срок — «Вернуть прогресс» пропал — красное', !/Вернуть/.test(s.vernut || ''), s.vernut);
ok('самопроверка: без строки авторов — красное', !/game-icons/.test(s.avtory || ''), s.avtory);
ok('самопроверка: без сверки места бой с прежнего места поднят под «Продолжить бой 10» — красное', /Продолжить/.test(s.zanovo || '') && s.sohr === true, s);
ok('самопроверка: без сведения прежние звёзды пропали — красное', !!s2.zv && s2.zv['1.1'] !== 3, s2.zv);
console.log(`ПАСПОРТ: прогресс и готовность к показу, проверок ${vsego}, плохо ${plokho}, ${Math.round((Date.now() - t00) / 1000)} с`);
await br.close(); console.log(plokho ? 'ПРОВАЛ test_svob_chas_progress' : 'svob_chas_progress: ок'); process.exit(plokho ? 1 : 0);
