// test_onlajn_dvoe_odno_pole: игра с другом. Два окна одного браузера (хозяин 390×844 как iPhone, друг 412×915 как Android)
// связаны вкладочной связью (?svyaz=vkladki — та же логика, что и через почтовый ящик, только без сети). Проверяем:
// друг входит по ссылке с кодом; оба тянут пальцем и посыл каждого доходит до общей партии; у друга его рой внизу;
// по тактам поле у обоих одно и то же; партия доходит до конца, у одного «ПОБЕДА!», у другого «Ядро погасло!»; реванш.
// Самопроверка: портим поле у друга — сверка обязана увидеть расхождение, а снимок хозяина — его исправить.
// Запуск: node proby/neon/test_onlajn.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const SET = process.env.SVYAZ === 'set'; // SVYAZ=set — через настоящий почтовый ящик в интернете (PROXY — адрес прокси, если сеть только через него)
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + (SET ? '?v=set' : '?svyaz=vkladki');
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', ...(process.env.PROXY ? ['--ignore-certificate-errors'] : [])], ...(process.env.PROXY ? { proxy: { server: process.env.PROXY, bypass: '127.0.0.1,localhost' } } : {}) });
const ctx = await b.newContext({ ignoreHTTPSErrors: !!process.env.PROXY }), oshibki = [];
let A = await ctx.newPage(), B = await ctx.newPage();
await A.setViewportSize({ width: 390, height: 844 }); await B.setViewportSize({ width: 412, height: 915 });
for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => oshibki.push(n + ': ' + e.message));
if (process.env.TORMOZ) for (const p of [A, B]) await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.TORMOZ }); // медленный телефон: TORMOZ=6
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const sost = (p, f) => p.evaluate(f);

await A.goto(URL0 + '&profil=a'); await A.waitForFunction(() => window.__onlajn, null, { timeout: 20000 });
await A.waitForSelector('button[data-m="drug"]', { timeout: 10000 }); { const cM = await b.newContext(), M = await cM.newPage(); await M.setViewportSize({ width: 390, height: 664 }); await M.goto(URL0); await M.waitForSelector('#menu button[data-m="drug"]', { timeout: 10000 }); await M.waitForTimeout(300); const r = await M.evaluate(() => ['drug', 'nastr', 'dalshe'].map(k => { const b = document.querySelector(`#menu button[data-m="${k}"]`); if (!b) return { k, net: 1 }; const q = b.getBoundingClientRect(); return { k, top: Math.round(q.top), bottom: Math.round(q.bottom), h: Math.round(q.height), vh: innerHeight }; })); const sd = await M.evaluate(() => [...document.querySelectorAll('#menu p.tih:not(.nver), #menu .kn2 small')].map(p => { const c = getComputedStyle(p), lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.3; return { t: p.textContent.trim().slice(0, 44), n: Math.round(p.getBoundingClientRect().height / lh) }; })); await M.click('#menu button[data-m="dalshe"]'); await M.waitForTimeout(6500); await M.click('#pz'); await M.waitForTimeout(400); const sp = await M.evaluate(() => [...document.querySelectorAll('#menu p.tih:not(.nver)')].map(p => { const c = getComputedStyle(p), lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.3; return { t: p.textContent.trim().slice(0, 44), n: Math.round(p.getBoundingClientRect().height / lh) }; })); const pzk = await M.evaluate(() => { const sh = document.querySelector('#menu.pz2 .shtorka'); if (!sh) return null; const q = sh.getBoundingClientRect(), kn = [...sh.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(); return { k: b.dataset.m, h: Math.round(r.height), vid: r.top >= q.top && r.bottom <= innerHeight }; }); return { niz: Math.round(innerHeight - q.bottom), kn, blur: getComputedStyle(document.getElementById('pole')).filter }; }); await M.click('#menu button[data-m="dalshe"]'); await M.waitForTimeout(500); await M.evaluate(() => { const S = window.__neon.S; S.itog = 1; S.sob.push({ tip: 'konec', kto: 1 }); }); await M.waitForTimeout(3500); const pob = await M.evaluate(() => { const h = document.querySelector('#menu.itog .pob2 h1'), d = document.querySelector('#menu.itog #doroga'), g = document.querySelector('#menu.itog .pob2 .gl'); if (!h || !d || !g) return null; const r = g.getBoundingClientRect(); return { h: h.textContent, zv: document.querySelectorAll('#menu .zv3 i').length, da: document.querySelectorAll('#menu .zv3 i.da').length, nalez: Math.round(d.getBoundingClientRect().bottom - h.getBoundingClientRect().top), gl: Math.round(r.height), vid: r.bottom <= innerHeight, nov: !!d.querySelector('g.nov') }; }); await cM.close(); const cS = await b.newContext(), U = await cS.newPage(); await U.setViewportSize({ width: 390, height: 844 }); await U.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 12, podryad: 0, shchit: false, rekord: 12 })); localStorage.setItem('neon_trofei', '[1,2,3,4,5,6,7,8,9,10,11]'); localStorage.setItem('neon_vetki', '{"2":"s"}'); } }); await U.goto(URL0); await U.waitForSelector('#menu button[data-m="dalshe"]', { timeout: 10000 }); await U.waitForTimeout(300); await U.click('#menu button[data-m="drug"]'); await U.waitForTimeout(400); const vd = await U.evaluate(() => { const sh = document.querySelector('#menu.list.drug .shtorka'), vid = k => { const b = sh && sh.querySelector(`[data-m="${k}"]`); if (!b) return 0; const r = b.getBoundingClientRect(); return r.height >= 44 && r.bottom <= innerHeight && r.top >= sh.getBoundingClientRect().top ? 1 : 0; }; return sh ? { karta: !!document.querySelector('#menu #doroga'), pozvat: vid('d_pozvat'), vvod: vid('d_vvod'), niz: Math.round(innerHeight - sh.getBoundingClientRect().bottom) } : null; }); await U.mouse.click(195, 120); await U.waitForTimeout(400); await U.click('#menu button[data-m="nastr"]'); await U.waitForTimeout(400); const ns = await U.evaluate(() => { const sh = document.querySelector('#menu.list .shtorka'); if (!sh) return null; const r = [...sh.querySelectorAll('.ryadn')].map(b => ({ k: b.dataset.m, h: Math.round(b.getBoundingClientRect().height), vid: b.getBoundingClientRect().bottom <= innerHeight })); return { tumb: sh.querySelectorAll('.tumb').length, r }; }); await U.click('#menu .ryadn[data-m="drozh"]'); await U.waitForTimeout(300); const ns2 = await U.evaluate(() => ({ aria: (document.querySelector('#menu .ryadn[data-m="drozh"]') || {}).ariaChecked, hran: localStorage.getItem('neon_bez_drozhi') })); await U.mouse.click(195, 120); await U.waitForTimeout(400); await U.click('#menu button[data-m="dalshe"]'); await U.waitForTimeout(600); const sp0 = await U.evaluate(() => { const e = document.querySelector('#sop.on.v2'); if (!e) return null; const em = e.querySelector('em'), r = e.getBoundingClientRect(); return { cel: em && em.textContent, strok: e.innerText.split('\n').filter(x => x.trim()).length, lishnee: /Победишь|разбит|Колет|из 30/.test(e.innerText), shrift: em ? parseFloat(getComputedStyle(em).fontSize) : 0, kol: (k => k ? (q => q.top > 0 && q.bottom < innerHeight && q.width >= 60)(k.getBoundingClientRect()) : false)(e.querySelector('.yakol')) }; }); await cS.close();
  nado(pzk && pzk.niz === 0 && ['dalshe', 'novaya', 'dom', 'zvukp', 'bag'].every(k => pzk.kn.some(b => b.k === k && b.h >= 44 && b.vid)) && /blur/.test(pzk.blur), 'пауза большой карты шторкой снизу (эскиз 5): поле размыто, Продолжить, Заново, Карта, звук, ошибка — видны и не меньше 44 точек: ' + JSON.stringify(pzk)); nado(vd && vd.karta && vd.pozvat && vd.vvod && vd.niz === 0, '«Вдвоём» шторкой снизу поверх карты (эскиз 8): «Позвать друга» и «Ввести код» видны: ' + JSON.stringify(vd)); nado(ns && ns.tumb === 2 && ['zvuk', 'drozh', 'kak', 'bag', 'sbros'].every(k => ns.r.some(q => q.k === k && q.h >= 44 && q.vid)) && ns2.aria === 'false' && ns2.hran === 'true', 'настройки шторкой (эскиз 9): звук и дрожь переключателями, строки не меньше 44 точек, дрожь выключается и запоминается: ' + JSON.stringify({ ns, ns2 })); nado(sp0 && ['Успей', 'Продержись', 'В бой', 'Босс'].includes(sp0.cel) && (sp0.cel === 'Успей') !== sp0.kol && sp0.shrift >= 40 && sp0.strok <= 7 && !sp0.lishnee, 'перед боем на большой карте цель крупно («Успей», «Продержись», «В бой» или «Босс»), не больше 7 строк, без «Победишь…» и имени соперника; у босса кольцо на его ★ Ядре: ' + JSON.stringify(sp0)); nado(pob && /^Узел \d+ зажжён$/.test(pob.h) && pob.zv === 3 && pob.da >= 1 && pob.nalez <= 0 && pob.gl >= 44 && pob.vid && pob.nov, 'победа на большой карте (эскиз 6): «Узел N зажжён», три звезды, узел загорается на карте над итогом, «Дальше ›» видна: ' + JSON.stringify(pob)); nado(sd.length >= 2 && sp.length >= 2 && [...sd, ...sp].every(q => q.n <= 1), 'строки главного экрана и паузы в одну строку на 390: ' + [...sd, ...sp].map(q => `«${q.t}» ${q.n}`).join(', ')); nado(r.every(q => !q.net && q.top >= 0 && q.bottom <= q.vh && q.h >= 44), 'дом в один экран на iPhone 390×664: «Играть», «👥 Вдвоём» и ⚙ видны без прокрутки и не меньше 44 точек: ' + r.map(q => q.net ? q.k + ' нет' : `${q.k} ${q.top}–${q.bottom}`).join(', ')); }
{ const cK = await b.newContext(), K = await cK.newPage(); await K.setViewportSize({ width: 390, height: 844 }); await K.addInitScript(() => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 10, podryad: 0, shchit: false, rekord: 10 })); localStorage.setItem('neon_trofei', '[1,2,3,4,5,6,7,8,9]'); localStorage.setItem('neon_naekran', '1'); }); await K.goto(URL0); await K.waitForSelector('#menu #doroga [data-n="26"]', { timeout: 10000 }); await K.waitForTimeout(400); await K.evaluate(() => { document.querySelector('#doroga').scrollTop = 0; }); await K.waitForTimeout(300);
  const g = await (await K.$('#doroga [data-n="26"]')).boundingBox(); await K.mouse.click(g.x + g.width / 2, g.y + g.height / 2); await K.waitForTimeout(700);
  const kn = await K.evaluate(() => [...document.querySelectorAll('#menu .shtorka button')].map(b => ({ k: b.dataset.m, t: b.textContent, h: Math.round(b.getBoundingClientRect().height) })));
  await K.click('.shtorka [data-m="kuzlu"]').catch(() => {}); await K.waitForTimeout(1500);
  const tut = await K.evaluate(() => { const d = document.querySelector('#doroga'), g = d && d.querySelector('g.tut'); if (!g) return null; const r = g.getBoundingClientRect(), q = d.getBoundingClientRect(); return { v: r.top >= q.top && r.bottom <= q.bottom, sht: !!document.querySelector('#menu .shtorka') }; });
  nado(kn.length === 1 && kn[0].k === 'kuzlu' && kn[0].t === 'К узлу 10' && kn[0].h >= 44 && tut && tut.v && !tut.sht, 'test_k_uzlu: спящий узел — главная кнопка «К узлу 10», карта доезжает до твоего боя (эскиз 4): ' + JSON.stringify({ kn, tut })); await cK.close(); }
await A.click('button[data-m="drug"]'); nado(await sost(A, () => { const t = document.querySelector('#menu').textContent; return t.includes('Вдвоём') && t.includes('Друг откроет ссылку — начнётся партия') && t.includes('Добавить в друзья по ссылке') && !t.includes('С ДРУГОМ'); }), 'окно «Вдвоём» с текстами копирайтера (04.12)');
await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => /Ждём друга/.test(document.querySelector('#menu').textContent), null, { timeout: 10000 });
const kod = await sost(A, () => window.__onlajn.sost().kod);
nado(/^\d{5}$/.test(kod) && await sost(A, () => document.querySelector('#menu').textContent.includes('?drug=')), `хозяин показал код ${kod} и ссылку`);
await B.goto(URL0 + '&profil=b&drug=' + kod);
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15, null, { timeout: 20000 })));
nado(await sost(B, () => !location.search.includes('drug=')), 'у друга код убран из адреса: обновление страницы не войдёт в ту же игру второй раз');
const vniz = await sost(B, () => { const V = window.__onlajn.sost().V, K = window.__onlajn.sost().K; return V.doma.find(d => d.tip === 'hq' && d.vlad === 1).y < 0 && K.doma.find(d => d.tip === 'hq' && d.vlad === 2).y > 0; });
nado(vniz, 'у друга его Ядро внизу и голубое (поле повёрнуто), хотя в общей партии он сверху');

// друзья (Неон 40): сыграли вдвоём — оба в списках друг у друга и видят друг друга «в сети»
const ids = await Promise.all([A, B].map(p => sost(p, () => window.__onlajn.DR.ya().id)));
await Promise.all([[A, ids[1]], [B, ids[0]]].map(([p, id]) => p.waitForFunction(id => window.__onlajn.DR.spisok().some(d => d.id === id && d.v), id, { timeout: 15000 }).catch(() => {})));
const vz = await Promise.all([[A, ids[1]], [B, ids[0]]].map(([p, id]) => p.evaluate(id => window.__onlajn.DR.spisok().find(d => d.id === id) || null, id)));
nado(ids[0] !== ids[1] && vz.every(d => d && d.v), `сыграли вдвоём — друг у друга в друзьях и «в сети»: ${JSON.stringify(vz.map(d => d && d.imya + (d.v ? ' в сети' : ' не в сети')))}`);

// настоящий палец: от своего Гнезда к ближней ничьей планете
const palec = async p => { const r = await sost(p, () => { const s = window.__onlajn.sost(), S = s.rol === 'g' ? s.V : s.K, my = S.doma.find(d => d.vlad === 1 && d.tip === 'hq'), c = S.doma.filter(d => d.vlad === 0).sort((a, q) => Math.hypot(a.x - my.x, a.y - my.y) - Math.hypot(q.x - my.x, q.y - my.y))[0]; return { a: window.__neon.vPx(my.x, my.y), b: window.__neon.vPx(c.x, c.y), cel: c.id }; });
  await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 8 }); await p.mouse.up(); return r.cel; };
const celA = await palec(A), celB = await palec(B);
await A.waitForFunction(() => { const p = window.__onlajn.sost().prinyato; return p[1] > 0 && p[2] > 0; }, null, { timeout: 20000 }).then(() => nado(true, `посылы пальцем обоих дошли до общей партии (хозяин → ${celA}, друг → ${celB})`), async () => nado(false, 'посыл пальцем не дошёл: принято в общей партии ' + JSON.stringify(await sost(A, () => window.__onlajn.sost().prinyato)))); // ход принят точно известным полем хозяина — даже если искры потом сгорели в бою

// прямая связь (Неон 39): после знакомства через ящик письма партии идут напрямую; оборвалась — партия идёт через ящик, потом хозяин зовёт снова
const puti = () => Promise.all([A, B].map(p => sost(p, () => window.__onlajn.sost().put)));
await A.waitForFunction(() => window.__onlajn.sost().put === 'pryamo', null, { timeout: 20000 }).catch(() => {}); await B.waitForFunction(() => window.__onlajn.sost().put === 'pryamo', null, { timeout: 5000 }).catch(() => {});
const n0 = await sost(A, () => ({ ...window.__onlajn.sost().putN })); await A.waitForTimeout(3000); const n1 = await sost(A, () => ({ ...window.__onlajn.sost().putN }));
nado((await puti()).every(x => x === 'pryamo') && n1.pryamo - n0.pryamo > 0 && n1.yashik === n0.yashik, `связь напрямую у обоих: за 3 с напрямую ${n1.pryamo - n0.pryamo} писем, через ящик ${n1.yashik - n0.yashik}`);
const { tc: tcO, ya: ya0 } = await sost(B, () => { const s = window.__onlajn.sost(); s.pr.zakryt(); return { tc: s.tc, ya: s.putN.yashik }; }); await A.waitForFunction(() => window.__onlajn.sost().put === 'yashik', null, { timeout: 5000 }).catch(() => {});
await B.waitForFunction(t => window.__onlajn.sost().tc > t + 45, tcO, { timeout: 15000 }).then(async () => { const ya1 = await sost(B, () => window.__onlajn.sost().putN.yashik); nado(ya1 - ya0 > 0, `прямая оборвалась — партия идёт дальше через ящик (${ya1 - ya0} писем)`); }, () => nado(false, 'прямая оборвалась — партия встала'));
await A.waitForFunction(() => window.__onlajn.sost().put === 'pryamo', null, { timeout: 25000 }).then(() => nado(true, 'хозяин снова позвал напрямую — связь опять прямая'), () => nado(false, 'прямая связь не вернулась'));

// дальше играют простые боты тем же путём, что и палец
const bot = (p, sil, kazhdye) => p.evaluate(([sil, kazhdye]) => setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
  const cely = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2));
  for (const { c } of cely.slice(0, 2)) { let k = 0; for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)).slice(0, sil)) if (d.n >= 4) k += window.__onlajn.ON.poslat(S, null, d.id, c.id); if (k) break; } }, kazhdye), [sil, kazhdye]); // бот живёт в странице: темп ходов не зависит от того, как быстро отвечает браузер
const sverka = async () => { const [a, g] = await Promise.all([A, B].map(p => sost(p, () => window.__onlajn.sost().sled))); let vse = 0, raz = 0; for (const k in a) if (g[k]) { vse++; if (a[k] !== g[k]) raz++; } return { vse, raz, kh: Math.max(...Object.keys(g).map(Number)) }; };

// самопроверка: портим поле у друга, сверка должна это увидеть, снимок хозяина — исправить
await A.waitForTimeout(1500); const s0 = await sverka();
const tPorchi = await sost(B, () => { const s = window.__onlajn.sost(); for (const d of s.K.doma) if (d.vlad === 0) d.n += 9; return s.tc; }); // s.K — точно известное поле, s.tc — его такт
await Promise.all([A, B].map(p => p.waitForFunction(t => window.__onlajn.sost().tc >= t + 10, tPorchi, { timeout: 20000 }))); const s1 = await sverka();
nado(s0.raz === 0 && s1.raz > 0, `самопроверка: до порчи расхождений ${s0.raz} из ${s0.vse}, после порчи у друга ${s1.raz} — сверка видит поломку`);
const posleT = (Math.floor(tPorchi / 60) + 1) * 60; // ближайший снимок хозяина после порчи
await B.waitForFunction(t => window.__onlajn.sost().tc > t, posleT, { timeout: 30000 });

// вылет и возврат (Роман 04.12 13:14: «когда вылетает друг ставит паузу и он может войти обратно»): игра закрылась посреди партии —
// у оставшегося сразу пауза, такты стоят; вылетевший открывает игру снова (без кода в адресе) и оказывается в той же партии
const vozvrat = async (kto, nazv) => { const ost = kto === 'B' ? A : B, ush = kto === 'B' ? B : A, { rol: rol0, moj: m0, kod: kod0 } = await sost(ush, () => window.__onlajn.sost());
  await ush.close({ runBeforeUnload: true }); await ost.waitForFunction(() => /вылетел/.test(document.getElementById('onl').textContent), null, { timeout: 8000 }).then(() => nado(true, `${nazv} вылетел — у оставшегося сразу «пауза»`), () => nado(false, `${nazv} вылетел, а паузы нет`));
  const t1 = await sost(ost, () => window.__onlajn.sost().tik); await ost.waitForTimeout(1500); const t2 = await sost(ost, () => window.__onlajn.sost().tik);
  nado(t2 - t1 <= 3, `в паузе партия стоит: такт ${t1} → ${t2}`);
  const nov = await ctx.newPage(); await nov.setViewportSize(kto === 'B' ? { width: 412, height: 915 } : { width: 390, height: 844 }); nov.on('pageerror', e => oshibki.push(nazv + ' после возврата: ' + e.message)); await nov.addInitScript(z => { const g = Storage.prototype.getItem; let svoe = true; Storage.prototype.getItem = function (k) { if (k === 'neon_drug' && svoe && this === localStorage) return JSON.stringify(z); return g.call(this, k); }; const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'neon_drug') svoe = false; return s.call(this, k, v); }; }, { rol: rol0, kod: kod0, b: 0, moj: m0, t: Date.now() }); // память своего телефона: оба окна здесь делят одно хранилище
  await nov.goto(URL0 + (kto === 'B' ? '&profil=b' : '&profil=a'));
  await nov.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && !window.__onlajn.sost().vozvrat, null, { timeout: 20000 }).catch(() => {});
  const s2 = await sost(nov, () => { const s = window.__onlajn.sost(); return { rol: s.rol, moj: s.moj, igra: s.igra, tik: s.tik }; });
  nado(s2.igra && s2.rol === rol0 && s2.moj === m0 && s2.tik >= t2, `${nazv} открыл игру снова и вернулся в ту же партию (роль ${s2.rol}, такт ${s2.tik}, у оставшегося ${t2})`);
  if (kto === 'B') B = nov; else A = nov;
  await ost.waitForFunction(t => window.__onlajn.sost().tc > t + 60, t2, { timeout: 20000 }).then(() => nado(true, `после возврата партия идёт у обоих`), () => nado(false, 'после возврата партия не пошла'));
  const sv = await sverka(); nado(sv.raz === 0 || sv.vse - sv.raz > 30, `после возврата поле у обоих одно: совпало ${sv.vse - sv.raz} из ${sv.vse} тактов`); };
await vozvrat('B', 'друг'); await vozvrat('A', 'хозяин');

// «🐞 Сообщить об ошибке» (Роман 04.12 16:11: «отладный механизм… для отлова багов когда мы с давидом играем»): у друга ошибка скрипта —
// хозяин жмёт кнопку в паузе и получает один отчёт: свои события и события друга на общем времени, ошибку друга, связь и снимок экрана
await palec(B); await palec(A); await A.waitForTimeout(1500);
await sost(B, () => setTimeout(() => { throw new Error('проба отлова'); }));
await sost(A, () => document.getElementById('pz').click()); await A.click('[data-m="d_bag"]');
await A.waitForFunction(() => window.__neon.otchet, null, { timeout: 10000 }).catch(() => {});
const ot = await sost(A, () => window.__neon.otchet || ''), str = ot.split('\n');
nado(/^Отчёт об ошибке · Неон \d+/.test(ot) && /Вдвоём: я хозяин, код \d{5}, связь/.test(ot), 'отчёт: шапка с версией и связью');
nado(/Журнал друга есть/.test(ot) && str.some(l => / Я мой ход \d+→\d+ т\d+/.test(l)) && str.some(l => / Д мой ход /.test(l)) && str.some(l => / Я ход друга /.test(l)), 'в отчёте ходы обоих телефонов на общем времени');
nado(str.some(l => / Д ОШИБКА .*проба отлова/.test(l)), 'ошибка скрипта у друга попала в отчёт хозяина' + (ot ? '' : ': отчёта нет'));
const vrema = str.filter(l => /^\d\d:\d\d:\d\d\.\d{3} [ЯД] /.test(l)).map(l => l.slice(0, 12)); nado(vrema.length > 20 && vrema.every((t, i) => !i || vrema[i - 1] <= t), `события идут по общему времени: ${vrema.length} строк`);
await A.waitForTimeout(3000); await sost(A, () => { const o = document.getElementById('otlovtekst'); if (o) o.remove(); const b = document.querySelector('[data-m="d_dalshe"]'); if (b) b.click(); }); // без «Поделиться» отчёт открылся текстом на экране — закрываем console.log('---- отчёт (начало) ----\n' + str.filter(l => / Д /.test(l)).slice(-6).join('\n') + '\n----');
oshibki.splice(0, oshibki.length, ...oshibki.filter(e => !/проба отлова/.test(e)));

const t0 = Date.now(); let konec = null;
await bot(A, 4, 500); await bot(B, 2, 1500); // хозяин ходит чаще и сильнее — партия кончается, а не встаёт в ничью
while (Date.now() - t0 < 300000) { await A.waitForTimeout(1000);
  const [a, g] = await Promise.all([A, B].map(p => sost(p, () => ({ on: document.querySelector('#konec').classList.contains('on'), t: document.querySelector('#ktitul').textContent, tik: window.__onlajn.sost().tik }))));
  if (a.on && g.on) { konec = [a, g]; break; } }
const s2 = await sverka(), [sledA, sledB] = await Promise.all([A, B].map(p => sost(p, () => window.__onlajn.sost().sled)));
let posle = 0, raz2 = 0; for (const k in sledA) if (+k > posleT && sledB[k]) { posle++; if (sledA[k] !== sledB[k]) raz2++; } // на самом такте снимка отпечаток друга снят до снимка
nado(posle > 60 && raz2 === 0, `после снимка хозяина поле у обоих снова одно и то же: ${posle - raz2} из ${posle} тактов совпали`);
nado(!!konec, konec ? `партия дошла до конца за ${Math.round((Date.now() - t0) / 1000)} с: хозяин «${konec[0].t}», друг «${konec[1].t}», такт ${konec[0].tik} / ${konec[1].tik}` : 'партия не кончилась за 300 с');
if (konec) {
  nado(new Set([konec[0].t, konec[1].t]).size === 2 && [konec[0].t, konec[1].t].includes('ПОБЕДА!'), 'у одного победа, у другого поражение');
  const [ka, kg] = await Promise.all([A, B].map(p => sost(p, () => { const s = window.__onlajn.sost(); return s.sled[s.tik]; }))); // поле в такт конца: потом победитель перекрашивает планеты у себя на экране
  nado(ka && ka === kg, `поле в такт конца одинаковое: ${ka}`);
  await A.screenshot({ path: 'out/onlajn_hozyain_konec.png' }).catch(() => {}); await B.screenshot({ path: 'out/onlajn_drug_konec.png' }).catch(() => {});
  await sost(B, () => document.getElementById('esche').click()); await A.waitForFunction(() => /реванш/.test(document.getElementById('ktext').textContent), null, { timeout: 5000 }).then(() => nado(true, 'хозяин видит «Друг хочет реванш!»'), () => nado(false, 'хозяин не узнал про реванш'));
  await sost(A, () => document.getElementById('esche').click());
  await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn.sost().igra && window.__onlajn.sost().tik > 5 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: 8000 }))).then(() => nado(true, 'реванш: новая партия у обоих'), () => nado(false, 'реванш не начался'));
  const sch = await sost(A, () => document.getElementById('ktext').textContent); nado(/Счёт: ты \d — друг \d/.test(sch), 'на экране конца счёт с другом');
}
// «Позвать» из списка друзей: оба вышли в меню; хозяин открывает «Вдвоём», видит друга в сети и зовёт — у друга приглашение, «Играть» — партия
for (const p of [A, B]) await sost(p, () => { const m = window.__onlajn.ON; document.getElementById('pz').click(); const b = document.querySelector('[data-m="d_sdatsya"]'); if (b) b.click(); });
await A.waitForTimeout(800); await sost(A, () => window.__onlajn.ON.menu());
const idB = await sost(B, () => window.__onlajn.DR.ya().id);
await A.waitForFunction(id => !!document.querySelector(`#drsp [data-m="dr_zov"][data-id="${id}"]`), idB, { timeout: 10000 }).then(async () => { nado(true, 'в «Вдвоём» друг с зелёной точкой и кнопкой «Позвать»'); await A.screenshot({ path: 'out/onlajn_druzya.png' }).catch(() => {}); }, () => nado(false, 'в «Вдвоём» нет друга в сети'));
await A.click(`#drsp [data-m="dr_zov"][data-id="${idB}"]`).catch(() => {});
await B.waitForFunction(() => /зовёт играть/.test((document.getElementById('zov') || {}).textContent || ''), null, { timeout: 10000 }).then(() => nado(true, 'у друга всплыло «… зовёт играть!»'), () => nado(false, 'приглашение не дошло'));
await B.click('#zov [data-z="da"]').catch(() => {});
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn.sost().igra && window.__onlajn.sost().tik > 5, null, { timeout: 20000 }))).then(() => nado(true, '«Играть» — партия у обоих без ссылки'), () => nado(false, 'по приглашению партия не началась'));
const idA = await sost(A, () => window.__onlajn.DR.ya().id); await B.close({ runBeforeUnload: true });
await A.waitForFunction(id => !window.__onlajn.DR.vSeti(id), idB, { timeout: 10000 }).then(() => nado(true, 'друг закрыл игру — у хозяина он «не в сети»'), () => nado(false, 'закрыл игру, а всё ещё «в сети»'));

nado(!oshibki.length, 'ошибок скрипта нет' + (oshibki.length ? ': ' + oshibki.join('; ') : ''));
console.log(`паспорт: заказано — партия двух окон по ссылке до конца; на деле — код ${kod}, тактов ${s2.kh}, сверено тактов ${s2.vse}, конец ${konec ? 'есть' : 'нет'}`);
await b.close();
if (plokho.length) { console.log('test_onlajn_dvoe_odno_pole: ПРОВАЛ — ' + plokho.join('; ')); process.exit(1); }
console.log('test_onlajn_dvoe_odno_pole: ok');
