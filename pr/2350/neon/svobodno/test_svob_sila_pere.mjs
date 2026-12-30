// test_svob_sila_pere: сила соперника в партии вне похода — переигровка звезды и ссылка «Побей моё время»
// (Роман 22.12: «побеждаю компьютер легко я !»; АРИЗ design/neon_svobodno/ariz_sila_pereigrovki_2212.md). Настоящий браузер, 390×844.
// Было: такая партия шла без «Мерки», «Дирижёра» и «Зеркала», на старом «Натяжении» с самой мягкой силой. Проверяем на живой странице:
//  1) новый телефон, ссылка на 4.2: «Мерка» есть, трудность именно поля 4.2, лестница блока 4, «Дирижёр» ведёт партию; меры похода после партии нет,
//     мера гостя записана широким шагом, вторая партия по ссылке начинается с неё; ссылка на 6.4 берёт трудность 6.4;
//  2) телефон с походом, ссылка на 4.2: сила по мере похода и «Зеркалу»; после победы и после поражения мера похода, точность «Зеркала» и место в походе прежние;
//  3) поход: партия считает силу по прежней формуле и пишет меру и «Зеркало»; «Ещё раз» (переигровка звезды) в той же странице меру похода не меняет,
//     а следующая партия похода берёт меру похода, а не память переигровки;
//  4) урок (ссылка на 1.1) идёт как раньше, без «Мерки».
// Идём новыми экранами (sv_glavnyj): «Играть» на главном, «Ещё раз» и главная кнопка на итоге — настоящим касанием. Партия по ссылке кончается на прежнем экране (itog_igry.js → nashe).
// Числа формулы — тех полей, что стоят в сборке: с галочкой sv_pravila17 трудность берём из самой копии 17 декабря (svobodno_1712) и сверяем с ней формулу на всех боях похода.
// «Завтрашняя звезда» в сборке снята (sv_zavtra) и живёт только на прежнем доме: для её сцены галочки ставим сами.
// Самопроверки: main.js с прежним условием «!tren» — проверка «в партии по ссылке есть „Мерка“» обязана покраснеть; main.js, где партия вне похода
// пишет меру похода, — проверка «мера похода прежняя» обязана покраснеть.
// Запуск: node proby/neon/svobodno/test_svob_sila_pere.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверок.
import path from 'node:path'; import { execSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
import * as MK from './merka.js'; import * as BL from './blok.js'; import { vkl17, polozhit17, KOPIYA } from './test_pom_c_17.mjs';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const URL0 = process.argv[2]; if (!URL0) { console.log('нужен адрес'); process.exit(2); } const t00 = Date.now();
const J = f => JSON.parse(readFileSync(new URL(f, import.meta.url))), MJ = J('merka.json'), DJ = J('dirizher.json'), V = MJ.vne;
const V17 = vkl17(); if (V17) polozhit17({ MJ, DJ }); const E17 = V17 ? { MK: KOPIYA.MK, MJ: KOPIYA.MJ, DJ: KOPIYA.DJ } : { MK, MJ, DJ }; // чья формула — эталон: копия 17 декабря или нынешние числа
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
// Что обязана дать формула похода на уровне blok.uroven (uroven с нуля) при мере th: трудность поля, натяг, цель «Дирижёра».
const zhdem = (blok, uroven, th, proigr = 0, { MK, MJ, DJ } = E17) => { const kl = blok + '.' + (uroven + 1), bb = MK.trudnost(MJ, BL.stupen({ blok, uroven, boss: 0 }), uroven === 0 ? 'u' : uroven === 4 ? 'c' : 'p', kl); return { kl, b: bb, x: MK.natyag(MJ, th, uroven, bb, proigr, blok), cel: MK.vLestnice(DJ.lestnica, DJ.cel[uroven], blok) }; };
const rav = (a, c) => a != null && c != null && Math.abs(a - c) < 1e-9, f3 = x => x == null ? 'нет' : (+x).toFixed(3);
const POHOD = { neon_merka: { th: 1.03, n: 86, temp: 1.55 }, neon_zerkalo: { acc: 0.62 }, neon_pocherk: { n: 30, temp: 1.5, ruki: 1.8, zashchita: 0.5, pereliv: 0.4, udar: 0.2, raschet: 0.7, zevki: 0.3 }, neon_blok: { blok: 6, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 128, neon_zv_urovni: { '1.1': 3, '4.2': 2 } }, NOVYE = { sv_glavnyj: 'vkl' }, PREZHNIJ = { sv_glavnyj: 'vykl', sv_nachalo: 'vykl', sv_zavtra: 'vkl' };
const GLAV = '.dv.gv:not([hidden]) [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat', IT = k => `.dv.it.bere:not([hidden]) [data-k="${k}"]`;
const LOM = { tren: ['(!tren || mkVne) && !zhIm', '!tren && !zhIm'], schet: ['schetVne(pobeda); if', 'if'], zapis: ["if (!mkVne) { hran('neon_merka', mkSost);", "if (true) { hran('neon_merka', mkSost);"] }; // строки main.js, которые портит самопроверка
async function tel(zapis, lom, galki = NOVYE) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = []; let podmen = 0;
  await ctx.addInitScript(z => { try { if (!localStorage.getItem('sv_test_bylo')) { localStorage.setItem('sv_test_bylo', '1'); localStorage.setItem('sv__gotovo', '1'); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); } } catch (_) {} }, { ...zapis, neon_opyty: galki }); // память копии лежит под приставкой sv_ (proba.js)
  if (lom) await ctx.route('**/main.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM[lom][0])) throw new Error('в main.js нет строки «' + LOM[lom][0] + '» — самопроверку надо обновить'); podmen++; await r.fulfill({ response: o, body: t.replace(LOM[lom][0], LOM[lom][1]) }); });
  const p = await ctx.newPage(); p.on('pageerror', e => osh.push(e.message));
  const sn = () => p.evaluate(() => { const N = window.__neon, g = k => localStorage.getItem(k); return { mk: N.mk ? { x: N.mk.x, b: N.mk.b, u: N.mk.u, zerk: N.mk.zerk ? N.mk.zerk.acc : null } : null, th: N.mkSost ? N.mkSost.th : null, dz: N.nt && N.nt.dz ? { cel: N.nt.dz.cel, zk: !!N.nt.dz.zk } : null, ntmk: !!(N.nt && N.nt.mk), urok: !!N.P.urok, merka: g('neon_merka'), vne: g('neon_merka_vne'), zerk: g('neon_zerkalo'), blok: g('neon_blok'), natyag: g('neon_natyag') }; });
  const boj = () => p.waitForFunction(() => window.__neon && window.__neon.S && !window.__neon.S.itog && window.__neon.konec && !document.querySelector('#menu').classList.contains('on'), null, { timeout: 40000 });
  return { p, osh, sn, podmen: () => podmen, zakryt: () => ctx.close(),
    ssylka: async (blok, ur) => { await p.goto(URL0 + `?test=1&nebo=0&posylka=net&pobej=${blok}.${ur}.25.Друг`); await boj(); return sn(); }, // ссылка «Побей моё время»: блок.уровень с нуля.секунд.имя
    glavnyj: async () => { await p.goto(URL0 + '?test=1&posylka=net'); await p.waitForFunction(q => window.__neon && window.__neon.S && document.querySelector(q) && !document.querySelector('#zagruzka'), GLAV, { timeout: 40000 }); await p.waitForTimeout(900); },
    // палец на кнопке нового экрана; bere у итога — он уже берёт касание. Ждём, пока кнопка встанет на место, и настоящего боя
    kosnut: async q => { await p.waitForSelector(q, { timeout: 40000 }); await p.waitForTimeout(1500); await p.evaluate(() => { window.__staroeS = window.__neon.S; }); await p.locator(q).tap(); await p.waitForFunction(() => window.__neon.S && !window.__neon.S.itog && !document.querySelector('.dv:not([hidden])') && !document.querySelector('#menu').classList.contains('on'), null, { timeout: 40000 }); await boj(); return sn(); },
    dom: async () => { await p.goto(URL0 + '?test=1&nebo=0&posylka=net'); await p.waitForFunction(() => window.__neon && window.__neon.S && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 40000 }); },
    nazhat: async k => { await p.waitForFunction(m => { const e = document.querySelector(`[data-m="${m}"]`); return e && e.offsetParent; }, k, { timeout: 40000 }); await p.evaluate(m => { window.__staroeS = window.__neon.S; document.querySelector(`[data-m="${m}"]`).click(); }, k); await p.waitForFunction(() => window.__neon.S !== window.__staroeS || !document.querySelector('#menu').classList.contains('on') && !window.__neon.S.itog, null, { timeout: 40000 }); await boj(); return sn(); },
    konec: async kto => { await p.evaluate(k => window.__neon.konec(k), kto); await p.waitForFunction(() => window.__neon.S.itog && document.querySelector('#konec.on, #menu.on, .dv.it.bere:not([hidden])'), null, { timeout: 40000 }); await p.waitForTimeout(300); return sn(); } }; }
// Каждая проверка: [прошла, ключ, «заказано — вышло»]
async function novyj(lom) { const T = await tel(null, lom), Q = [], nd = (u, k, t) => Q.push([!!u, k, t]);
  const a = await T.ssylka(4, 1), z = zhdem(4, 1, V.th0);
  nd(a.mk, 'mk_est', `новый телефон, ссылка на 4.2 — заказано: «Мерка» в партии есть; вышло: ${a.mk ? 'есть, натяг ' + f3(a.mk.x) : 'нет (старое «Натяжение»)'}`);
  nd(a.mk && a.mk.u === 1 && rav(a.mk.b, z.b), 'pole', `трудность поля — заказано: уровень 1 (с нуля), трудность 4.2 = ${f3(z.b)}; вышло: уровень ${a.mk ? a.mk.u : 'нет'}, трудность ${f3(a.mk && a.mk.b)}`);
  nd(a.mk && rav(a.mk.x, z.x) && rav(a.th, V.th0), 'natyag', `натяг — заказано: по формуле похода от меры гостя ${V.th0}, блок 4: ${f3(z.x)}; вышло: мера ${f3(a.th)}, натяг ${f3(a.mk && a.mk.x)}`);
  nd(a.dz && a.ntmk && rav(a.dz.cel, z.cel), 'dirizher', `«Дирижёр» — заказано: ведёт партию, цель по лестнице блока 4 = ${f3(z.cel)}; вышло: ${a.dz ? 'ведёт, цель ' + f3(a.dz.cel) : 'нет'}`);
  if (lom) { await T.zakryt(); return { Q, podmen: T.podmen() }; }
  const k = await T.konec(1), g = k.vne ? JSON.parse(k.vne) : null;
  nd(k.merka === null && k.zerk === null && k.natyag === a.natyag && k.blok === a.blok, 'pohod_chist', `после победы по ссылке — заказано: меры похода, точности «Зеркала» нет, место в походе и «Натяжение» как были; вышло: мера похода ${k.merka}, «Зеркало» ${k.zerk}, место ${k.blok === a.blok ? 'как было' : k.blok}`);
  nd(g && g.n === 1 && g.th > V.th0, 'gost', `мера гостя — заказано: записана, партий 1, после победы выше ${V.th0}; вышло: ${k.vne}`);
  const a2 = await T.ssylka(4, 1), z2 = g ? zhdem(4, 1, g.th) : null;
  nd(g && a2.mk && rav(a2.th, g.th) && rav(a2.mk.x, z2.x) && a2.mk.x > a.mk.x, 'sled', `вторая партия по ссылке — заказано: мера ${f3(g && g.th)}, натяг ${f3(z2 && z2.x)} (выше первого ${f3(a.mk.x)}); вышло: мера ${f3(a2.th)}, натяг ${f3(a2.mk && a2.mk.x)}`);
  const a3 = await T.ssylka(6, 3), z3 = g ? zhdem(6, 3, g.th) : null;
  nd(g && a3.mk && a3.mk.u === 3 && rav(a3.mk.b, z3.b) && rav(a3.mk.x, z3.x) && !rav(z3.b, z.b) && rav(a3.dz && a3.dz.cel, z3.cel), 'drugoe_pole', `ссылка на 6.4 — заказано: трудность 6.4 = ${f3(z3 && z3.b)} (не ${f3(z.b)} поля 4.2), натяг ${f3(z3 && z3.x)}, цель ${f3(z3 && z3.cel)}; вышло: трудность ${f3(a3.mk && a3.mk.b)}, натяг ${f3(a3.mk && a3.mk.x)}, цель ${f3(a3.dz && a3.dz.cel)}`);
  const u = await T.ssylka(1, 0);
  nd(u.urok && !u.mk, 'urok', `ссылка на урок 1.1 — заказано: урок идёт как раньше, без «Мерки»; вышло: урок ${u.urok ? 'есть' : 'нет'}, «Мерка» ${u.mk ? 'есть' : 'нет'}`);
  nd(!T.osh.length, 'oshibki', `ошибок страницы — заказано 0; вышло ${T.osh.length}${T.osh.length ? ': ' + T.osh[0] : ''}`); await T.zakryt(); return { Q }; }
async function sPohodom(lom) { const T = await tel(POHOD, lom), Q = [], nd = (u, k, t) => Q.push([!!u, k, t]), th = POHOD.neon_merka.th;
  const a = await T.ssylka(4, 1), z = zhdem(4, 1, th);
  nd(a.mk && rav(a.th, th) && rav(a.mk.x, z.x) && rav(a.mk.b, z.b) && rav(a.dz && a.dz.cel, z.cel), 'pohod_sila', `телефон с походом (мера ${th}), ссылка на 4.2 — заказано: натяг ${f3(z.x)}, трудность ${f3(z.b)}, цель ${f3(z.cel)}; вышло: мера ${f3(a.th)}, натяг ${f3(a.mk && a.mk.x)}, трудность ${f3(a.mk && a.mk.b)}, цель ${f3(a.dz && a.dz.cel)}`);
  nd(a.mk && rav(a.mk.zerk, POHOD.neon_zerkalo.acc) && a.dz && a.dz.zk, 'zerkalo', `«Зеркало» — заказано: включено с точностью ${POHOD.neon_zerkalo.acc}; вышло: ${a.mk && a.mk.zerk != null ? 'включено, точность ' + a.mk.zerk : 'нет'}`);
  const k = await T.konec(1);
  nd(k.merka === a.merka && k.zerk === a.zerk && k.blok === a.blok && k.vne === null, 'ne_menyaet', `после победы по ссылке — заказано: мера похода ${a.merka}, «Зеркало» ${a.zerk}, место ${a.blok}, меры гостя нет; вышло: мера ${k.merka}, «Зеркало» ${k.zerk}, место ${k.blok}, мера гостя ${k.vne}`);
  if (lom) { await T.zakryt(); return { Q, podmen: T.podmen() }; }
  await T.ssylka(4, 1); const k2 = await T.konec(2);
  nd(k2.merka === a.merka && k2.zerk === a.zerk && k2.vne === null, 'ne_menyaet_por', `после поражения по ссылке — заказано: мера похода ${a.merka}, «Зеркало» ${a.zerk}; вышло: мера ${k2.merka}, «Зеркало» ${k2.zerk}`);
  // поход в той же памяти: партия прежняя и пишет меру; переигровка звезды её не трогает; следующая партия похода берёт меру похода
  await T.glavnyj(); const h = await T.kosnut(GLAV), zh = zhdem(6, 2, th);
  nd(h.mk && h.mk.u === 2 && rav(h.th, th) && rav(h.mk.x, zh.x) && rav(h.mk.b, zh.b) && rav(h.dz && h.dz.cel, zh.cel), 'pohod_prezhnij', `партия похода 6.3 — заказано (формула похода): натяг ${f3(zh.x)}, трудность ${f3(zh.b)}, цель ${f3(zh.cel)}; вышло: натяг ${f3(h.mk && h.mk.x)}, трудность ${f3(h.mk && h.mk.b)}, цель ${f3(h.dz && h.dz.cel)}`);
  const hk = await T.konec(1), m1 = hk.merka ? JSON.parse(hk.merka) : {}, zk1 = hk.zerk ? JSON.parse(hk.zerk) : {};
  nd(m1.n === 87 && m1.th !== th && rav(zk1.acc, POHOD.neon_zerkalo.acc + DJ.zerk.vverh) && JSON.parse(hk.blok).uroven === 3, 'pohod_pishet', `победа в походе — заказано: партий 87, мера сдвинулась, «Зеркало» ${(POHOD.neon_zerkalo.acc + DJ.zerk.vverh).toFixed(2)}, уровень дальше; вышло: мера ${hk.merka}, «Зеркало» ${hk.zerk}, место ${hk.blok}`);
  const r = await T.kosnut(IT('eshche')), zr = zhdem(6, 2, m1.th);
  nd(r.mk && r.mk.u === 2 && rav(r.th, m1.th) && rav(r.mk.x, zr.x) && rav(r.mk.b, zr.b), 'pere', `переигровка звезды 6.3 («Ещё раз») — заказано: «Мерка» есть, мера похода ${f3(m1.th)}, натяг ${f3(zr.x)}, трудность 6.3 = ${f3(zr.b)}; вышло: мера ${f3(r.th)}, натяг ${f3(r.mk && r.mk.x)}, трудность ${f3(r.mk && r.mk.b)}`);
  const rk = await T.konec(1);
  nd(rk.merka === hk.merka && rk.zerk === hk.zerk && rk.blok === hk.blok && rk.vne === null, 'pere_ne_menyaet', `после победы в переигровке — заказано: мера ${hk.merka}, «Зеркало» ${hk.zerk}, место ${hk.blok}; вышло: мера ${rk.merka}, «Зеркало» ${rk.zerk}, место ${rk.blok}`);
  /* итог переигровки: главная кнопка ведёт сразу в следующий бой похода */ const d = await T.kosnut(IT('glav')), zd = zhdem(6, 3, m1.th);
  nd(d.mk && d.mk.u === 3 && rav(d.th, m1.th) && rav(d.mk.x, zd.x), 'posle_pere', `следующая партия похода 6.4 после переигровки — заказано: мера похода ${f3(m1.th)}, натяг ${f3(zd.x)}; вышло: мера ${f3(d.th)}, натяг ${f3(d.mk && d.mk.x)}`);
  nd(!T.osh.length, 'oshibki', `ошибок страницы — заказано 0; вышло ${T.osh.length}${T.osh.length ? ': ' + T.osh[0] : ''}`); await T.zakryt(); return { Q }; }
// «Завтрашняя звезда» (Роман 23.12: «он не подстраивается под меня я просто победить не могу», АРИЗ ariz_schet_vne_2312.md): поражение и сдача в проигранном бою смягчают следующую попытку, победа стирает счёт
const ZVEZDA = { ...POHOD, neon_zavtra: { d: 1, s: {}, p: ['5.5', '8.1'], vz: [] } }, KZ = 'з5.5+8.1';
async function zvezda(lom) { const T = await tel(ZVEZDA, lom, PREZHNIJ), Q = [], nd = (u, k, t) => Q.push([!!u, k, t]), pam = i => DJ.chasy_vkl ? i : 0 /* память поражений у «Дирижёра» пришла с «Часами»; 17 декабря её нет, следующую попытку смягчает один натяг */, p = T.p, x = i => zhdem(8, 0, POHOD.neon_merka.th, i).x;
  const sost = () => p.evaluate(() => ({ x: window.__neon.mk && window.__neon.mk.x, pg: window.__neon.nt && window.__neon.nt.dz && window.__neon.nt.dz.pg, schet: JSON.parse(localStorage.getItem('neon_proigr_vne') || '{}'), zv: window.__neon.S.doma.length }));
  const knopka = async (k, do_) => { await p.evaluate(([k, d]) => { const S = window.__staroeS = window.__neon.S; if (d) { S.t = 6; S.doma[0].n = d === 'slab' ? 3 : 300; S.doma[1].n = d === 'slab' ? 300 : 3; } const m = document.querySelector('#menu'), e = document.createElement('button'); e.dataset.m = k; e.dataset.da = '1'; m.appendChild(e); e.click(); e.remove(); }, [k, do_]); await p.waitForFunction(() => window.__neon.S !== window.__staroeS && !window.__neon.S.itog, null, { timeout: 20000 }); return sost(); };
  const proval = async () => { await T.konec(2); await p.evaluate(() => { window.__staroeS = window.__neon.S; document.getElementById('esche').click(); }); await p.waitForFunction(() => window.__neon.S !== window.__staroeS && !window.__neon.S.itog, null, { timeout: 20000 }); return sost(); };
  await T.dom(); const a = await knopka('zavtra'), b1 = await proval();
  nd(rav(a.x, x(0)) && a.pg === 0, 'zv_nachalo', `звезда ${KZ}, первая попытка — заказано: натяг ${f3(x(0))}, поражений 0; вышло: ${f3(a.x)}, ${a.pg}`);
  nd(rav(b1.x, x(1)) && b1.pg === pam(1) && b1.schet[KZ] === 1 && b1.x < a.x, 'zv_proigr', `проиграл, «Ещё раз» — заказано: натяг ${f3(x(1))} (мягче), в счёте 1, «Дирижёр» помнит ${pam(1)}; вышло: ${f3(b1.x)}, ${b1.schet[KZ]}, ${b1.pg}`);
  if (lom) { await T.zakryt(); return { Q, podmen: T.podmen() }; }
  const c = await knopka('novaya', 'slab'), d = await knopka('novaya', 'silen');
  nd(rav(c.x, x(2)) && c.pg === pam(2) && c.schet[KZ] === 2, 'zv_sdacha', `сдался в проигранном бою — заказано: натяг ${f3(x(2))}, в счёте 2, «Дирижёр» помнит ${pam(2)}; вышло: ${f3(c.x)}, ${c.schet[KZ]}, ${c.pg}`);
  nd(d.pg === pam(2) && d.schet[KZ] === 2 && rav(d.x, x(2)), 'zv_perezapusk', `начал заново, когда вёл, — заказано: в счёте всё ещё 2, натяг тот же ${f3(x(2))}; вышло: ${d.schet[KZ]}, ${f3(d.x)}`);
  await T.konec(1); const e = await p.evaluate(() => JSON.parse(localStorage.getItem('neon_proigr_vne') || '{}'));
  nd(d.schet[KZ] === 2 && !(KZ in e), 'zv_pobeda', `победа — заказано: счёт звезды 2 стёрт; вышло: был ${d.schet[KZ]}, стал ${JSON.stringify(e)}`);
  nd(!T.osh.length, 'oshibki', `ошибок страницы — заказано 0; вышло ${T.osh.length}${T.osh.length ? ': ' + T.osh[0] : ''}`); await T.zakryt(); return { Q }; }
let n = 0, plohih = 0; const ok = (u, t) => { n++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!u) plohih++; }, pechat = r => { for (const [u, , t] of r.Q) ok(u, t); };
{ let s = null; for (const [k, w] of [['4.2', 0], ['4.2', 0], ['5.1', 0], ['4.2', 1]]) s = MK.posleSchet(s, k, w); let m = null; for (let i = 0; i < 40; i++) m = MK.posleSchet(m, 'з' + i, false);
  ok(MK.proigrVne(s, '4.2') === 0 && MK.proigrVne(s, '5.1') === 1 && Object.keys(m).length === MK.SCHET_BOEV && MK.proigrVne(m, 'з39') === 1 && MK.proigrVne(null, 'x') === 0, `счёт поражений — заказано: свой у каждого боя, победа стирает, помнит ${MK.SCHET_BOEV} боёв; вышло: ${JSON.stringify(s)}, боёв ${Object.keys(m).length}`); }
// 0. Числа и шаг меры гостя (без браузера)
{ const s0 = MK.vne(MJ, null, null), s1 = MK.vne(MJ, { th: 2, n: 9, temp: 2 }, { th: -1, n: 3, temp: 3 }), sh = MK.posleVne(MJ, { th: 0, n: 0, temp: 3 }, { th: 0.3, n: 1, temp: 3 }), sh2 = MK.posleVne(MJ, { th: 1, n: V.partij, temp: 3 }, { th: 1.3, n: V.partij + 1, temp: 3 }), sh3 = MK.posleVne(MJ, { th: 1, n: 0, temp: 3 }, { th: 0.2, n: 1, temp: 3 });
  ok(V && V.shag_k >= 1 && V.partij >= 0 && s0.klyuch === MK.KLYUCH_VNE && rav(s0.sost.th, V.th0) && s0.sost.n === 0 && s1.klyuch === null && s1.sost.th === 2, `чья мера — заказано: без меры похода мера гостя от ${V.th0} с записью в ${MK.KLYUCH_VNE}, с мерой похода — она, без записи; вышло: гость ${JSON.stringify(s0)}, поход ${JSON.stringify(s1)}`);
  ok(V.shag_k > 1 && rav(sh.th, 0.3 * V.shag_k) && sh.n === 1 && rav(sh2.th, 1.3) && rav(sh3.th, 0.2), `шаг меры гостя — заказано: первые ${V.partij} партий шаг вверх ×${V.shag_k} (0 → ${(0.3 * V.shag_k).toFixed(2)} вместо 0,3), дальше обычный (1 → 1,3), вниз всегда обычный (1 → 0,2); вышло: ${f3(sh.th)}, ${f3(sh2.th)} и ${f3(sh3.th)}`); }
if (V17) { const mesta = []; for (let b = 1; b <= 15; b++) for (let u = 0; u < 5; u++) mesta.push([b, u]); const NA = [0, 1.03, 2.4], odno = (a, c) => rav(a.b, c.b) && rav(a.x, c.x) && rav(a.cel, c.cel), raz = CH => mesta.filter(([b, u]) => !NA.every((th, i) => odno(zhdem(b, u, th, i), zhdem(b, u, th, i, CH)))).map(q => q[0] + '.' + (q[1] + 1)), net = raz({ MK, MJ, DJ }), st = raz({ MK, MJ: J('merka.json'), DJ });
  ok(!net.length && MJ.trudnost_ur['с1'] === KOPIYA.MJ.trudnost_ur['с1'], `сила соперника 17 декабря — заказано: трудность, натяг и цель всех ${mesta.length} боёв похода как в копии; вышло: разошлось ${net.length} ${net.join(' ')}`);
  ok(st.length > 5, `самопроверка — заказано: без чисел urovni_17.json сверка с копией красная; вышло: разошлось ${st.length} боёв, среди них 4.2 ${st.includes('4.2')}`); }
pechat(await novyj()); pechat(await sPohodom()); pechat(await zvezda());
if (!process.env.BEZ_SAMO) { // самопроверки: сломанный main.js обязан дать красное
  const s3 = await zvezda('schet'), q3 = s3.Q.find(q => q[1] === 'zv_proigr');
  ok(s3.podmen > 0 && q3 && !q3[0], `самопроверка — заказано: main.js без счёта поражений красит «проиграл — следующая попытка мягче»; вышло: подмен ${s3.podmen}, проверка ${q3 && !q3[0] ? 'красная' : 'зелёная'}`);
  const s1 = await novyj('tren'), q1 = s1.Q.find(q => q[1] === 'mk_est');
  ok(s1.podmen > 0 && q1 && !q1[0], `самопроверка — заказано: main.js с прежним условием «!tren» красит «в партии по ссылке есть „Мерка“»; вышло: подмен ${s1.podmen}, проверка ${q1 && !q1[0] ? 'красная' : 'зелёная'}`);
  const s2 = await sPohodom('zapis'), q2 = s2.Q.find(q => q[1] === 'ne_menyaet');
  ok(s2.podmen > 0 && q2 && !q2[0], `самопроверка — заказано: main.js, где партия по ссылке пишет меру похода, красит «мера похода прежняя»; вышло: подмен ${s2.podmen}, проверка ${q2 && !q2[0] ? 'красная' : 'зелёная'}`); }
await b.close();
console.log(`ПАСПОРТ: заказано — сила соперника по правилам похода в партии по ссылке и в переигровке звезды, мера похода после них прежняя, поход прежний; вышло — проверок ${n}, провалов ${plohih}, ${((Date.now() - t00) / 1000).toFixed(0)} с`);
console.log(plohih ? `svob_sila_pere: ПРОВАЛОВ ${plohih} из ${n}` : `svob_sila_pere: ок, проверок ${n}`); process.exit(plohih ? 1 : 0);
