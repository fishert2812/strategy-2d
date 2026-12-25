// test_svob_menyu_v_igre: меню «вся сеть» в самой игре (menyu_v_igre.js, папка menyu/, галочка sv_menyu). Все пути настоящим касанием:
// «Играть» → бой → победа → «Домой» → меню с n + 1; взятый узел → «Переиграть» → бой; «Игры» → игра → назад; настройки → назад; новичок после первого боя видит меню.
// Самопроверка каждой проверки: та же мерка на сборке со сломанной строкой переходника обязана дать красное.
// АРИЗ: design/menyu_2412/ariz_menyu_vsya_set.md. Запуск: node test_svob_menyu_v_igre.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import { vkl } from './test_pom_galki.mjs';
if (!vkl('sv_menyu')) { console.log('ПАСПОРТ: галочка sv_menyu снята, меню «вся сеть» в этой сборке нет — проверять нечего'); console.log('svob_menyu_v_igre: ок (пропуск)'); process.exit(0); }
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', t00 = Date.now();
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), R = [];
const ok = (da, s) => { R.push(!!da); console.log((da ? '  ок: ' : '  ПРОВАЛ: ') + s); };
// Поломки: одна строка переходника заменена. Каждая обязана окрасить свою проверку.
const LOMKI = {
  igrat: ['else G.igrat(true); tik(); }', 'else void 0; tik(); }'],
  vozvrat: ['vBoyu = null; pokazat(); vidno = true; M.vernulsya(', 'vBoyu = null; vidno = true; return; M.vernulsya('], /* поломка считает меню показанным, не показав: следующий tik его уже не поднимет, и красное не зависит от скорости машины */
  pereigrat: ['o.boj(i + 1);', 'I.boj(i + 1);'],
  igry: ['Promise.resolve(G.igra(k))', 'Promise.resolve(void k)'],
  nastrojki: ["G.delo('nastrojki'); const zhdu", 'const zhdu'],
  novichok: ['s.vzyato >= K.s_boya', 's.vzyato >= 99'],
  dalshe: ['dalshe: sled && n > v.n', 'dalshe: false'] };
const VZYATO = 5; // игрок середины первого сектора: блок 2, уровень 0 — пять взятых боёв
async function otkryt({ lomka = '', novichok = false } = {}) {
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  if (lomka) { const [bylo, stalo] = LOMKI[lomka]; await c.route(/\/menyu_v_igre\.js/, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(bylo)) throw Error('строки для поломки нет в переходнике: ' + bylo); await r.fulfill({ response: o, body: t.replace(bylo, stalo) }); }); }
  await c.addInitScript(([nov, n]) => { if (localStorage.getItem('uzhe')) return; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, ...(nov ? {} : { sv_neon_blok: { blok: 2, uroven: 0, boss: 0 }, sv_neon_zv_urovni: Object.fromEntries(Array.from({ length: n }, (_, i) => ['1.' + (i + 1), 1])) }) }; for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, [novichok, VZYATO]);
  const p = await c.newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(String(e).slice(0, 160))); await p.goto(U + '?test=1&posylka=net');
  p.zhdat = (f, a, ms = 15000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  // меню видит игрок: корень на экране, не гаснет, не занят нырком, под пальцем в середине его холст или кнопка
  p.menyu = (ms = 15000) => p.zhdat(() => { const m = document.querySelector('.mn'), q = window.__menyu; if (!m || !q || !q.sost().vidno) return false; const s = getComputedStyle(m); if (s.display === 'none' || +s.opacity < 0.99 || m.classList.contains('zanyat')) return false; const t = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!t && m.contains(t); }, null, ms);
  p.n = () => p.evaluate(() => window.__menyu.sost().n);
  p.boj = (ms = 15000) => p.zhdat(() => { const m = document.querySelector('.mn'); return (!m || getComputedStyle(m).display === 'none') && !document.querySelector('#menu.on, #konec.on, .dv:not([hidden])') && !!window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.3; }, null, ms);
  p.kas = async q => { const r = await p.locator(q).first().boundingBox({ timeout: 8000 }).catch(() => null); if (r) await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); return r; };
  // победа: мои планеты полны, чужие пусты, жест от моей в чужое Ядро, пока бой не кончится — как в test_svob_nachalo
  p.pobeda = async () => { for (let i = 0; i < 16; i++) { const g = await p.evaluate(() => { const N = window.__neon, S = N.S; if (S.itog) return null; for (const d of S.doma) if (d.vlad === 2) d.n = 0; else if (d.vlad === 1) d.n = 40; const h = S.doma.find(q => q.tip === 'hq' && q.vlad === 2), a = S.doma.find(q => q.vlad === 1); return h && a ? [N.vPx(a.x, a.y), N.vPx(h.x, h.y)] : null; }); if (!g) break; const [a, q] = g; await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, { steps: 4 }); await p.mouse.move(...q, { steps: 4 }); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(500); } return p.evaluate(() => window.__neon.S.itog); };
  p.domoj = async () => { const q = '.dv.it:not([hidden]) [data-k=domoj]'; await p.zhdat(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.height > 0 && !!t && (t === e || e.contains(t)); }, q, 20000); await p.waitForTimeout(500); return p.kas(q); };
  return p; }
const zakryt = p => p.context().close();

// 1) «Играть» открывает бой; победа и «Домой» возвращают меню с n + 1
const igratIVozvrat = async lomka => { const p = await otkryt({ lomka }), r = {}; r.vstrecha = await p.menyu() && await p.n() === VZYATO; const kn = await p.evaluate(() => document.querySelector('.mn .gl.igrat').innerText.replace(/\s+/g, ' '));
  await p.kas('.mn .gl.igrat'); r.igrat = await p.boj(lomka === 'igrat' ? 7000 : 15000) /* короткий срок только там, где боя и не должно быть */; r.kn = kn;
  if (r.igrat) { r.itog = await p.pobeda(); await p.domoj(); r.vozvrat = await p.menyu(lomka ? 7000 : 15000) && await p.n() === VZYATO + 1; r.n = await p.n().catch(() => -1); }
  r.osh = p.osh.join(' | '); await zakryt(p); return r; };
// 2) взятый узел и «Переиграть» открывают бой без ошибок страницы
const pereigrat = async lomka => { const p = await otkryt({ lomka }), r = {}; await p.menyu(); await p.zhdat(() => { const M = window.__menyu.M; return Math.hypot(M.cam.x - M.cel.x, M.cam.y - M.cel.y) < 1e-3 && Math.abs(M.cam.s - M.cel.s) < 1e-3; }); await p.waitForTimeout(300); /* камера встала: место узла на экране больше не едет */
  const uzly = await p.evaluate(n => { const M = window.__menyu.M, W = innerWidth, H = innerHeight; return M.boi.slice(0, n).map((q, i) => ({ i, x: ((q.x - M.cam.x) / M.cam.s + 0.5) * W, y: ((q.y - M.cam.y) / (M.cam.s * H / W) + 0.5) * H })).filter(q => q.x > 30 && q.x < W - 30 && q.y > 110 && q.y < H - 230); }, VZYATO);
  r.uzlov = uzly.length; if (!uzly.length) { await zakryt(p); return r; } const u = uzly[uzly.length - 1]; await p.touchscreen.tap(u.x, u.y);
  r.vybran = await p.zhdat(() => /Переиграть/.test(document.querySelector('.mn .gl.igrat').innerText), null, 5000); r.nomer = u.i + 1; await p.waitForTimeout(700); await p.kas('.mn .gl.igrat');
  r.boj = await p.boj(lomka ? 7000 : 15000); r.osh = p.osh.join(' | '); r.chisto = !p.osh.length; await zakryt(p); return r; };
// 3) «Игры» открывают игру и возвращают
const igry = async lomka => { const p = await otkryt({ lomka }), r = {}; await p.menyu(); await p.kas('.mn .taby [data-t=igry]'); r.okon = await p.zhdat(() => document.querySelectorAll('.mn .igry .kart').length === 4 && document.querySelector('.mn').dataset.tab === 'igry'); await p.waitForTimeout(900);
  await p.kas('.mn .igry .kart'); r.igra = await p.zhdat(() => !!(window.rz && window.rz.S) && getComputedStyle(document.querySelector('.mn')).display === 'none', null, lomka ? 7000 : 20000);
  if (r.igra) { await p.waitForTimeout(800); await p.evaluate(() => window.rz.zakryt()); await p.waitForTimeout(600); const nz = await p.evaluate(() => { const e = document.querySelector('.ig:not([hidden]) .nz'); return !!e; }); if (nz) await p.kas('.ig:not([hidden]) .nz'); r.nazad = await p.menyu(); }
  r.osh = p.osh.join(' | '); await zakryt(p); return r; };
// 4) настройки открываются и возвращают
const nastrojki = async lomka => { const p = await otkryt({ lomka }), r = {}; await p.menyu(); await p.waitForTimeout(600); const k = await p.kas('.mn .shest'); r.knopka = !!k && k.width >= 44 && k.height >= 44;
  r.otkryty = await p.zhdat(() => !!document.querySelector('.dv:not([hidden]) [data-k=sbros]') && (m => m.classList.contains('fon') && getComputedStyle(m).pointerEvents === 'none' && +getComputedStyle(m.querySelector('.niz')).opacity < 0.05)(document.querySelector('.mn')), null, lomka ? 6000 : 15000); /* настройки поверх сети: меню остаётся тихим фоном без кнопок и касаний */
  if (r.otkryty) { await p.waitForTimeout(500); await p.kas('.dv:not([hidden]) [data-k=nazad]'); r.nazad = await p.menyu(); }
  r.osh = p.osh.join(' | '); await zakryt(p); return r; };
// 5) новичок: первый бой, победа, «Домой» — и его встречает меню с одним взятым боем
const novichok = async lomka => { const p = await otkryt({ lomka, novichok: true }), r = {}; await p.zhdat(() => !!window.__neon && !!window.__neon.S && !document.querySelector('#zagruzka'), null, 30000); await p.waitForTimeout(1500);
  if (!(await p.evaluate(() => { const S = window.__neon.S; return !document.querySelector('#menu.on, .dv:not([hidden])') && !S.itog; }))) { /* игра открыла новичку не бой, а экран с «Играть»: меню или прежний главный */ if (await p.menyu(4000)) await p.kas('.mn .gl.igrat'); else await p.kas('.dv.gv:not([hidden]) [data-k=glav]'); }
  r.boj = await p.boj(20000); r.itog = await p.pobeda(); await p.domoj(); r.menyu = await p.menyu(lomka ? 7000 : 15000); r.n = r.menyu ? await p.n() : -1; r.osh = p.osh.join(' | '); await zakryt(p); return r; };

// 7) с итога в следующий бой: меню показывает вылет из взятой звезды в сеть и само ныряет в следующую; бой идёт уже следующий
const dalshe = async lomka => { const p = await otkryt({ lomka }), r = {}; await p.menyu(); await p.kas('.mn .gl.igrat'); r.boj = await p.boj(); r.itog = await p.pobeda(); const q = '.dv.it:not([hidden]) .gl';
  await p.zhdat(s => { const e = document.querySelector(s); if (!e) return false; const g = e.getBoundingClientRect(), t = document.elementFromPoint(g.x + g.width / 2, g.y + g.height / 2); return g.height > 0 && !!t && (t === e || e.contains(t)); }, q, 20000); await p.waitForTimeout(500);
  await p.evaluate(() => { window.__videli = 0; let bylo = 0; const h = setInterval(() => { const m = document.querySelector('.mn'), w = window.__menyu, t = performance.now(), vid = !!(m && w && w.sost().vidno && getComputedStyle(m).display !== 'none' && +getComputedStyle(m).opacity > 0.9); if (vid && bylo) window.__videli += (t - bylo) / 50; /* время по часам, а не число опросов: на занятой машине опрос приходит реже 50 мс, и счёт занижал время сети (CI: 0,45 с при пороге 0,5) */ bylo = vid ? t : 0; }, 50); setTimeout(() => clearInterval(h), 30000); /* на занятой машине путь с итога в бой дольше 9 с: счёт идёт, пока тест ждёт бой */ });
  await p.kas(q); r.sled = await p.boj(lomka ? 7000 : 15000); r.set = await p.evaluate(() => window.__videli); r.n = await p.n(); r.osh = p.osh.join(' | '); await zakryt(p); return r; };
// 6) сбой загрузки переходника: игра пробует меню снова сама; старый экран не залипает до закрытия вкладки (критика 24.12, находка 1)
// obryvov — сколько первых запросов menyu_v_igre.js оборвать; lomka 'zalip' возвращает прежнее правило «один сбой — и до конца вкладки прежний главный»
const sboj = async (obryvov, lomka) => { const p = await otkryt(), c = p.context(), r = {}; let n = 0; await p.zhdat(() => !!window.__menyu, null, 20000);
  p.on('framenavigated', f => { if (f === p.mainFrame()) n++; }); await c.route(/\/menyu_v_igre\.js/, q => n >= 1 && n <= obryvov ? q.abort() : q.continue()); // n — который запуск игры идёт после обрыва связи: страница просит переходник дважды за запуск (заранее и по делу), рвём оба
  if (lomka) await c.route(/\/main\.js/, async q => { const o = await q.fetch(), t = await o.text(), bylo = 'mnSboev >= D.svob.menyu.popytok'; if (!t.includes(bylo)) throw Error('строки для поломки нет в main.js: ' + bylo); await q.fulfill({ response: o, body: t.replace(bylo, 'mnSboev >= 1') }); });
  const staryj = () => p.zhdat(() => { const e = document.querySelector('.dv.gv:not([hidden]) [data-k="glav"]'); return !!e && e.getClientRects().length > 0 && !document.querySelector('#zagruzka'); }, null, 25000);
  await p.reload(); // связь оборвалась на этом запуске
  if (obryvov < 3) { r.menyu = await p.menyu(lomka ? 12000 : 30000); r.metka = await p.evaluate(() => sessionStorage.getItem('neon_menyu_slom')); }
  else { r.staryj = await staryj(); await p.waitForTimeout(2500); r.zapuskov = n; r.stoit = await staryj(); r.metka = await p.evaluate(() => sessionStorage.getItem('neon_menyu_slom')); await p.reload(); r.menyu = await p.menyu(30000); }
  r.osh = p.osh.join(' | '); await zakryt(p); return r; };

const upal = im => e => { ok(false, `${im}: сценарий упал: ${String(e.message || e).slice(0, 200)}`); return null; };
const posled = async zadachi => { const o = []; for (let i = 0; i < zadachi.length; i += 3) o.push(...await Promise.all(zadachi.slice(i, i + 3).map(f => f()))); return o; }; // по три окна разом: больше — занятая машина путает ожидания
const [a, pr, ig, ns, nv, la, lv, lp, li, ln, lnv, s1, s3, sl, dl, ldl] = await posled([
  () => igratIVozvrat().catch(upal('играть')), () => pereigrat().catch(upal('переиграть')), () => igry().catch(upal('игры')), () => nastrojki().catch(upal('настройки')), () => novichok().catch(upal('новичок')),
  () => igratIVozvrat('igrat').catch(upal('поломка играть')), () => igratIVozvrat('vozvrat').catch(upal('поломка возврата')), () => pereigrat('pereigrat').catch(upal('поломка переиграть')), () => igry('igry').catch(upal('поломка игр')), () => nastrojki('nastrojki').catch(upal('поломка настроек')), () => novichok('novichok').catch(upal('поломка новичка')),
  () => sboj(1).catch(upal('сбой загрузки')), () => sboj(3).catch(upal('три сбоя подряд')), () => sboj(1, 'zalip').catch(upal('поломка сбоя')),
  () => dalshe().catch(upal('дальше через сеть')), () => dalshe('dalshe').catch(upal('поломка дальше'))]);
if (a) { ok(a.vstrecha, `игрока с ${VZYATO} взятыми боями на входе встречает меню, на кнопке «${a.kn}»`); ok(a.igrat, '«Играть» касанием: меню ушло, бой идёт'); ok(a.itog === 1 && a.vozvrat, `победа и «Домой»: меню вернулось, взято ${a.n} (ждали ${VZYATO + 1})`); ok(!a.osh, 'ошибок страницы нет ' + a.osh); }
if (pr) { ok(pr.uzlov > 0 && pr.vybran, `касание взятого узла (бой ${pr.nomer}): на кнопке «Переиграть» (узлов на экране ${pr.uzlov})`); ok(pr.boj && pr.chisto, '«Переиграть» открывает бой без ошибок страницы ' + (pr.osh || '')); }
if (ig) { ok(ig.okon, '«Игры»: четыре окна'); ok(ig.igra, 'касание окна: игра началась, меню ушло'); ok(ig.nazad && !ig.osh, 'из игры назад: меню снова на экране ' + (ig.osh || '')); }
if (ns) { ok(ns.knopka, 'кнопка настроек не меньше 44 пунктов'); ok(ns.otkryty, 'настройки открылись, сеть осталась фоном без кнопок'); ok(ns.nazad && !ns.osh, 'назад: меню снова на экране ' + (ns.osh || '')); }
if (nv) { ok(nv.boj && nv.itog === 1, 'новичок сыграл и взял первый бой'); ok(nv.menyu && nv.n === 1, `после первого боя «Домой» ведёт в меню, взято ${nv.n}`); ok(!nv.osh, 'у новичка ошибок страницы нет ' + nv.osh); }
if (la) ok(la.vstrecha && !la.igrat, 'самопроверка: «Играть» не зовёт бой — красное');
if (lv) ok(lv.igrat && lv.itog === 1 && !lv.vozvrat, 'самопроверка: меню не показано после боя — красное');
if (lp) ok(lp.vybran && !(lp.boj && lp.chisto), `самопроверка: «Переиграть» с ошибкой в строке — красное (${lp.osh || 'бой не открылся'})`);
if (li) ok(li.okon && !li.igra, 'самопроверка: окно игры ничего не зовёт — красное');
if (ln) ok(ln.knopka && !ln.otkryty, 'самопроверка: кнопка настроек пустая — красное');
if (lnv) ok(!lnv.menyu && lnv.n !== 1, 'самопроверка: меню ждёт 99 боёв — новичок его не видит, красное'); // прежнего главного под меню нет, так что со сломанной строкой новичок и до боя не доходит
if (s1) ok(s1.menyu && s1.metka == null, `переходник не дошёл один раз: игра открылась заново сама, меню на экране, метки сбоя нет (${s1.metka})`);
if (s3) { ok(s3.staryj && s3.stoit && s3.zapuskov === 4, `три сбоя подряд: игра не крутится в перезапусках, четвёртый запуск открыл прежний главный и стоит (запусков ${s3.zapuskov})`); ok(s3.metka == null && s3.menyu, 'связь вернулась: следующий запуск снова с меню, старый экран не залип'); }
if (sl) ok(!sl.menyu, 'самопроверка: прежнее правило «один сбой — прежний главный» — меню нет, красное');
if (dl) { ok(dl.boj && dl.itog === 1 && dl.sled && dl.n === VZYATO + 1, `с итога «Бой ${VZYATO + 2}»: идёт следующий бой, взято ${dl.n}`); ok(dl.set >= 10, `между боями игрок видел сеть, а не пустоту: ${(dl.set * 0.05).toFixed(1)} с`); ok(!dl.osh, 'ошибок страницы нет ' + dl.osh); }
if (ldl) ok(ldl.itog === 1 && !ldl.sled, 'самопроверка: переходник не просит нырок — следующий бой сам не начался, красное');
await b.close(); const plohih = R.filter(x => !x).length, ZHDALI = 29;
console.log(`ПАСПОРТ: заказано 6 путей касанием, 2 сбоя загрузки и 8 поломок, экран 430×932; вышло проверок ${R.length}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(plohih || R.length !== ZHDALI ? `svob_menyu_v_igre: ПРОВАЛОВ ${plohih} из ${R.length}, ждали ${ZHDALI} проверок` : 'svob_menyu_v_igre: ок'); process.exit(plohih || R.length !== ZHDALI ? 1 : 0);
