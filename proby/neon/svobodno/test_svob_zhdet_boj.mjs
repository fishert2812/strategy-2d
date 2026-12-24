// test_svob_zhdet_boj: начатый бой похода не пропадает, и меню «вся сеть» честно говорит, какой бой откроет. Три находки критиков 24.12, все пути касанием.
// 1) Бросил переигровку: на кнопке «Продолжить» номер переигровки, а не следующего боя похода, и открывает она переигровку.
// 2) Начатый бой похода, потом урок из «Как играть» или переигровка: победа, «Домой», «Продолжить» — тот же бой похода, те же планеты, то же время.
// 3) Первый вход в другую игру при медленной связи: до её первого кадра на экране сеть, прежний дом с голубой «Играть» не мелькает.
// 4) После урока итог зовёт «К урокам» (открывается список уроков), а не в «Бой N»; так же у новичка с начатым боем 2.
// 5) Новичок начал бой 2, переиграл бой 1 и нажал «Бой 2» на итоге: открывается начатый бой 2, а не новый.
// 6) Ждёт брошенная переигровка, касание красной звезды своего боя: открывается свой бой похода, переигровка брошена.
// Самопроверка: каждая из поломок, возвращённая в файл игры, обязана дать красное.
// Запуск: node test_svob_zhdet_boj.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import { vkl } from './test_pom_galki.mjs';
if (!vkl('sv_menyu')) { console.log('svob_zhdet_boj: ок (галочка sv_menyu снята, меню «вся сеть» нет)'); process.exit(0); }
const t00 = Date.now(), U = process.argv[2], pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const BL = 5, UR = 4, VZYATO = 24, SLED = 26; // четыре сектора (в счёт идёт и страж) и четыре боя пятого: следующий по походу — бой 26
const OTL = "otlozhitSohr(); /* урок из «Как играть» начатый бой похода не стирает */", OTLP = "otlozhitSohr(); /* начатый бой похода ждёт, пока идёт переигровка: иначе её запись затирала его */";
const UROK = "partiya.urok = 1;", OTLB = "if (!sv) return novaya();";
const LOMKI = { zvezda: ['menyu_v_igre.js', 'else if (svoj && o.svoj)', 'else if (false)'], kUrokam: ['main.js', UROK, ''], bojN: ['main.js', OTLB, 'return novaya();'], nomer: ['menyu_v_igre.js', 'g.zhdet && !g.sluchajnoe && g.nomer || 0', '0'], urok: ['main.js', OTL, ''], pereigrat: ['main.js', OTLP, ''], igra: ['menyu_v_igre.js', '(window.rz || bylRezhim && !window.__rezhim ||', '(window.__rezhim ||'] };

async function otkryt(slom, medlenno, bl = BL, ur = UR) {
  const c = await b.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  if (slom) { const [f, iz, na] = LOMKI[slom]; await c.route(q => q.pathname.endsWith('/svobodno/' + f), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(iz)) throw Error(`в ${f} нет строки «${iz}» — самопроверку надо обновить`); await r.fulfill({ response: o, body: t.split(iz).join(na) }); }); }
  if (medlenno) await c.route(q => /\/svobodno\/rezhimy\//.test(q.pathname), async r => { await new Promise(k => setTimeout(k, medlenno)); await r.continue().catch(() => {}); });
  await c.addInitScript(([bl, ur]) => { if (localStorage.getItem('uzhe')) return; const zv = {}; for (let i = 1; i <= bl; i++) for (let j = 1; j <= (i < bl ? 5 : ur); j++) zv[i + '.' + j] = 2; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: bl, uroven: ur, boss: 0 }, sv_neon_zv_urovni: zv }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); }, [bl, ur]);
  const p = await c.newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(String(e).slice(0, 160))); await p.goto(U + '?test=1&posylka=net');
  p.zhdat = (f, a, ms = 20000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  // кнопка под пальцем: видна, стоит на месте и ничем не закрыта
  p.kas = async (q, ms = 15000, derzhat = 0) => { let r = null; for (const t0 = Date.now(); Date.now() - t0 < ms; await p.waitForTimeout(120)) { const n = await p.evaluate(q => { for (const e of document.querySelectorAll(q)) { const g = e.getBoundingClientRect(), x = g.x + g.width / 2, y = g.y + g.height / 2, t = document.elementFromPoint(x, y); if (g.height > 0 && t && (t === e || e.contains(t))) return [x, y]; } return null; }, q); if (n && r && Math.hypot(n[0] - r[0], n[1] - r[1]) < 0.5) { if (derzhat) { await p.mouse.move(...n); await p.mouse.down(); await p.waitForTimeout(derzhat); await p.mouse.up(); } else await p.touchscreen.tap(...n); return true; } r = n; } return false; };
  p.menyu = () => p.zhdat(() => { const m = document.querySelector('.mn'), q = window.__menyu; return !!m && !!q && q.sost().vidno && getComputedStyle(m).display !== 'none' && +getComputedStyle(m).opacity > 0.99 && !m.classList.contains('zanyat'); });
  p.boj = async bylo => await p.zhdat(b => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > (b || 0) + 0.3 && !window.__menyu.sost().vidno && getComputedStyle(document.querySelector('.mn')).display === 'none' && !document.querySelector('#menu.on, #konec.on, .dv:not([hidden])'); }, bylo);
  p.kn = () => p.evaluate(() => document.querySelector('.mn .igrat').innerText.replace(/\s+/g, ' ').trim());
  // бой: поле (места и виды планет) и время
  p.kakoj = () => p.evaluate(() => { const S = window.__neon.S; return { t: S.t, pole: S.doma.map(d => [d.tip, d.x.toFixed(2), d.y.toFixed(2)].join()).join(' ') }; });
  p.zhest = (iz, k) => p.evaluate(([iz, k]) => { const N = window.__neon, S = N.S; if (S.itog) return null; if (k) for (const d of S.doma) if (d.vlad === 2) d.n = 0; else if (d.vlad === 1) d.n = 40; const h = S.doma.find(q => q.tip === 'hq' && q.vlad === 2), a = S.doma.find(q => q.vlad === 1), c = iz ? h : S.doma.filter(q => q.vlad === 0).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y))[0]; return a && c ? [N.vPx(a.x, a.y), N.vPx(c.x, c.y)] : null; }, [iz, k]);
  p.vystrel = async (vYadro, pobeda) => { const g = await p.zhest(vYadro, pobeda); if (!g) return false; const [a, q] = g; await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, { steps: 4 }); await p.mouse.move(...q, { steps: 4 }); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(500); return true; };
  p.pobeda = async () => { for (let i = 0; i < 20 && await p.vystrel(true, true); i++); return p.evaluate(() => window.__neon.S.itog); };
  p.brosit = async () => { await p.waitForTimeout(1300); await p.kas('#pz'); await p.waitForTimeout(500); const d = await p.evaluate(() => (document.querySelector('[data-m=dom]') || { dataset: {} }).dataset.derzhi); await p.kas('[data-m=dom]', 10000, d ? 1500 : 0); return p.menyu(); };
  // взятый узел: камера встала, касание, «Переиграть»; ответ — номер боя
  p.uzel = async (vz = VZYATO) => { await p.zhdat(() => { const M = window.__menyu.M; return Math.hypot(M.cam.x - M.cel.x, M.cam.y - M.cel.y) < 1e-3 && Math.abs(M.cam.s - M.cel.s) < 1e-3; }); await p.waitForTimeout(300);
    const u = await p.evaluate(n => { const M = window.__menyu.M, W = innerWidth, H = innerHeight; return M.boi.slice(0, n).map((q, i) => ({ n: i + 1, x: ((q.x - M.cam.x) / M.cam.s + 0.5) * W, y: ((q.y - M.cam.y) / (M.cam.s * H / W) + 0.5) * H })).filter(q => q.x > 30 && q.x < W - 30 && q.y > 110 && q.y < H - 230).pop(); }, vz);
    if (!u) return 0; await p.touchscreen.tap(u.x, u.y); const da = await p.zhdat(() => /Переиграть/.test(document.querySelector('.mn .igrat').innerText), null, 5000); if (!da) return 0; await p.waitForTimeout(700); const n = +((await p.kn()).match(/\d+/) || [0])[0]; for (let i = 0; i < 3; i++) { await p.kas('.mn .igrat'); if (await p.zhdat(() => document.querySelector('.mn').classList.contains('zanyat') || !window.__menyu.sost().vidno, null, 4000)) break; } /* на занятой машине касание может прийти, пока сеть ещё едет */ return n; };
  return p;
}
const zakryt = p => p.context().close();

async function broshennaya(slom) { // 1
  const p = await otkryt(slom), r = {}; await p.menyu(); r.do_ = await p.kn(); r.n = await p.uzel(); r.boj = await p.boj(); await p.vystrel(false); await p.waitForTimeout(1500); const a = await p.kakoj(); r.doma = await p.brosit(); await p.waitForTimeout(800); r.kn = await p.kn();
  r.nomer = +((r.kn.match(/\d+/) || [0])[0]); r.ok = r.boj && r.doma && r.n > 0 && r.n !== SLED && /Продолжить/.test(r.kn) && r.nomer === r.n;
  await p.kas('.mn .igrat'); r.snova = await p.boj(a.t - 0.5); const z = await p.kakoj(); r.tot = r.snova && z.pole === a.pole && z.t >= a.t - 0.5; r.osh = p.osh.join(' | '); await zakryt(p); return r;
}
async function nachatyj(chem, slom, ms = 5000) { // 2: chem — 'urok' или 'pereigrat', ms — сколько идёт бой до паузы
  const p = await otkryt(slom), r = {}; await p.menyu(); await p.kas('.mn .igrat'); r.boj = await p.boj(); await p.vystrel(false); await p.waitForTimeout(ms); const a = await p.kakoj(); r.doma = await p.brosit(); await p.waitForTimeout(800);
  if (chem === 'urok') { await p.kas('.mn .shest'); await p.kas('.dv:not([hidden]) [data-k=kak]'); await p.waitForTimeout(500); r.vhod = await p.kas('.dv:not([hidden]) [data-k=urok]'); } else r.vhod = await p.uzel() > 0;
  await p.zhdat(pole => { const S = window.__neon.S; return !!S && !S.itog && S.t > 0.3 && !window.__menyu.sost().vidno && !document.querySelector('#menu.on, .dv:not([hidden])') && S.doma.map(d => [d.tip, d.x.toFixed(2), d.y.toFixed(2)].join()).join(' ') !== pole; }, a.pole); const d = await p.kakoj(); r.drugoj = d.pole !== a.pole; r.itog = await p.pobeda();
  await p.waitForTimeout(2600); await p.kas('.dv.it:not([hidden]) [data-k=domoj], .dv.it:not([hidden]) [data-k=projdennye]', 20000); r.menyu = await p.menyu(); await p.waitForTimeout(800); r.kn = await p.kn();
  await p.kas('.mn .igrat'); r.snova = await p.boj(); const z = await p.kakoj(); r.z = [+a.t.toFixed(1), +z.t.toFixed(1)]; r.tot = r.snova && z.pole === a.pole && z.t >= a.t - 0.5; r.osh = p.osh.join(' | '); await zakryt(p); return r;
}
async function posleUroka(slom, bl, ur) { // 4: начатый бой, урок, победа; главная кнопка итога и куда она ведёт
  const p = await otkryt(slom, 0, bl, ur), r = {}; await p.menyu(); await p.kas('.mn .igrat'); r.boj = await p.boj(); await p.vystrel(false); await p.waitForTimeout(2500); const a = await p.kakoj(); r.doma = await p.brosit(); await p.waitForTimeout(800);
  await p.kas('.mn .shest'); await p.kas('.dv:not([hidden]) [data-k=kak]'); await p.waitForTimeout(500); r.vhod = await p.kas('.dv:not([hidden]) [data-k=urok]');
  await p.zhdat(pole => { const S = window.__neon.S; return !!S && !S.itog && S.t > 0.3 && !document.querySelector('#menu.on, .dv:not([hidden])') && S.doma.map(d => [d.tip, d.x.toFixed(2), d.y.toFixed(2)].join()).join(' ') !== pole; }, a.pole); r.itog = await p.pobeda(); await p.zhdat(() => !!document.querySelector('.dv.it:not([hidden]) .gl'), null, 20000); await p.waitForTimeout(2600);
  r.knopki = await p.evaluate(() => [...document.querySelectorAll('.dv.it:not([hidden]) button')].filter(e => e.getClientRects().length).map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  r.glav = await p.evaluate(() => (document.querySelector('.dv.it:not([hidden]) .gl') || { dataset: {} }).dataset.k || ''); await p.kas('.dv.it:not([hidden]) .gl', 20000);
  r.uroki = await p.zhdat(() => [...document.querySelectorAll('.dv:not([hidden]):not(.it) [data-k=urok]')].some(e => e.getClientRects().length), null, 8000);
  if (r.uroki) { for (let i = 0; i < 2; i++) { await p.waitForTimeout(600); await p.kas('.dv:not([hidden]) [data-k=nazad]', 4000); } r.menyu = await p.menyu(); await p.waitForTimeout(800); r.kn = await p.kn(); await p.kas('.mn .igrat'); r.snova = await p.boj(); const z = await p.kakoj(); r.tot = r.snova && z.pole === a.pole && z.t >= a.t - 0.5; }
  r.ok = r.itog === 1 && r.glav === 'uroki' && !r.knopki.some(t => /^Бой \d/.test(t)) && r.uroki; r.osh = p.osh.join(' | '); await zakryt(p); return r;
}
async function bojNSItoga(slom) { // 5: новичок (взят бой 1) начал бой 2, переиграл бой 1, «Бой 2» на итоге
  const p = await otkryt(slom, 0, 1, 1), r = {}; await p.menyu(); await p.kas('.mn .igrat'); r.boj = await p.boj(); await p.vystrel(false); await p.waitForTimeout(2500); const a = await p.kakoj(); r.doma = await p.brosit(); await p.waitForTimeout(800);
  r.vhod = await p.uzel(1) === 1; await p.zhdat(pole => { const S = window.__neon.S; return !!S && !S.itog && S.t > 0.3 && !document.querySelector('#menu.on, .dv:not([hidden])') && S.doma.map(d => [d.tip, d.x.toFixed(2), d.y.toFixed(2)].join()).join(' ') !== pole; }, a.pole); r.itog = await p.pobeda();
  await p.zhdat(() => !!document.querySelector('.dv.it:not([hidden]) .gl'), null, 20000); await p.waitForTimeout(2600); r.glav = await p.evaluate(() => (document.querySelector('.dv.it:not([hidden]) .gl') || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim()); await p.kas('.dv.it:not([hidden]) .gl', 20000);
  r.snova = await p.zhdat(pole => { const S = window.__neon.S; return !!S && !S.itog && S.t > 0.3 && !document.querySelector('#menu.on, #konec.on, .dv:not([hidden])') && getComputedStyle(document.querySelector('.mn')).display === 'none' && S.doma.map(d => [d.tip, d.x.toFixed(2), d.y.toFixed(2)].join()).join(' ') === pole; }, a.pole, 30000);
  const z = await p.kakoj(); r.z = [+a.t.toFixed(1), +z.t.toFixed(1)]; r.tot = r.snova && z.t >= a.t - 0.5; r.osh = p.osh.join(' | '); await zakryt(p); return r;
}
async function krasnaya(slom) { // 6
  const p = await otkryt(slom), r = {}; await p.menyu(); r.n = await p.uzel(); r.boj = await p.boj(); await p.vystrel(false); await p.waitForTimeout(1500); const a = await p.kakoj(); r.doma = await p.brosit(); await p.waitForTimeout(800); r.kn = await p.kn();
  const gde = () => p.evaluate(i => { const M = window.__menyu.M, W = innerWidth, H = innerHeight, q = M.boi[i]; return [((q.x - M.cam.x) / M.cam.s + 0.5) * W, ((q.y - M.cam.y) / (M.cam.s * H / W) + 0.5) * H]; }, SLED - 1), stoit = () => p.zhdat(() => { const M = window.__menyu.M; return Math.hypot(M.cam.x - M.cel.x, M.cam.y - M.cel.y) < 1e-3 && Math.abs(M.cam.s - M.cel.s) < 1e-3; });
  for (let i = 0; i < 3 && !r.ushel; i++) { await stoit(); await p.waitForTimeout(400); const [x, y] = await gde(); if (!(x > 10 && x < 420 && y > 60 && y < 900)) { r.mimo = [Math.round(x), Math.round(y)]; break; } await p.touchscreen.tap(x, y); r.kasanij = i + 1; r.ushel = await p.zhdat(() => document.querySelector('.mn').classList.contains('zanyat') || !window.__menyu.sost().vidno, null, 2500); } /* первое касание может только вернуть камеру домой, второе начинает */
  r.vBoyu = r.ushel && await p.zhdat(() => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > 0.3 && !window.__menyu.sost().vidno && getComputedStyle(document.querySelector('.mn')).display === 'none' && !document.querySelector('#menu.on, #konec.on, .dv:not([hidden])'); }, null, 30000);
  if (r.vBoyu) { const z = await p.kakoj(); r.svoj = z.pole !== a.pole; r.pere = await p.evaluate(() => !!(window.__neon.partiya && window.__neon.partiya.pere)); await p.brosit(); await p.waitForTimeout(800); r.kn2 = await p.kn(); }
  r.ok = r.boj && r.doma && r.n > 0 && !!r.vBoyu && r.svoj && !r.pere && new RegExp('Продолжить бой ' + SLED + '\\b').test(r.kn2 || ''); r.osh = p.osh.join(' | '); await zakryt(p); return r;
}
async function vhodVIgru(slom) { // 3
  const p = await otkryt(slom, 1500), r = {}; await p.menyu(); await p.kas('.mn .taby [data-t=igry]'); await p.zhdat(() => document.querySelectorAll('.mn .igry .kart').length === 4); await p.waitForTimeout(900);
  await p.evaluate(() => { const L = window.__kadry = [], t0 = performance.now(); const f = () => { const m = document.querySelector('.mn'), s = getComputedStyle(m), set = s.display !== 'none' && +s.opacity > 0.5, dom = [...document.querySelectorAll('#menu.on .gl, .dv.gv:not([hidden]) .gl')].some(e => { const g = e.getBoundingClientRect(), t = document.elementFromPoint(g.x + g.width / 2, g.y + g.height / 2); return g.height > 0 && t && (t === e || e.contains(t)); }), igra = !!(window.rz && window.rz.S); L.push(set ? 'сеть' : igra ? 'игра' : dom ? 'прежний дом' : 'пусто'); if (performance.now() - t0 < 20000 && L.filter(x => x === 'игра').length < 6) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.kas('.mn .igry .kart'); r.igra = await p.zhdat(() => !!(window.rz && window.rz.S)); await p.zhdat(() => window.__kadry.at(-1) === 'игра', null, 5000); const L = await p.evaluate(() => window.__kadry); r.kadrov = {}; for (const k of L) r.kadrov[k] = (r.kadrov[k] || 0) + 1; r.osh = p.osh.join(' | '); r.ok = r.igra && !r.kadrov['прежний дом'] && r.kadrov['сеть'] > 3 && r.kadrov['игра'] > 0; await zakryt(p); return r;
}

let proverok = 0, provalov = 0; const nado = (da, t) => { proverok++; if (!da) provalov++; console.log((da ? '  ok  ' : '  ПРОВАЛ  ') + t); }, upal = e => ({ upal: String(e.message || e).slice(0, 200) });
const po2 = async z => { const o = []; for (let i = 0; i < z.length; i += 2) o.push(...await Promise.all(z.slice(i, i + 2).map(f => f().catch(upal)))); return o; };
const [br, ur, pe, ig] = await po2([() => broshennaya(), () => nachatyj('urok'), () => nachatyj('pereigrat', null, 600), () => vhodVIgru()]);
nado(br.ok, `брошена переигровка боя ${br.n}: на кнопке «${br.kn}» (до неё было «${br.do_}») ${br.upal || ''}`); nado(br.tot && !br.osh, `кнопка открыла ту же переигровку с того же места ${br.osh || br.upal || ''}`);
for (const [im, r] of [['урок из «Как играть»', ur], ['переигровка (бой моложе 5 с)', pe]]) { nado(r.boj && r.doma && r.vhod && r.drugoj && r.itog === 1, `начатый бой похода, потом ${im}: сыграно и взято ${r.upal || ''}`); nado(r.menyu && r.tot && !r.osh, `потом «${r.kn}»: тот же бой похода, было ${r.z && r.z[0]} с, стало ${r.z && r.z[1]} с ${r.osh || ''}`); }
const [pu, pn, bn] = await po2([() => posleUroka(), () => posleUroka(null, 1, 1), () => bojNSItoga()]);
for (const [im, r] of [['игрок на бое 25', pu], ['новичок на бое 2', pn]]) { nado(r.ok && !r.osh, `после урока, ${im}: кнопки итога «${(r.knopki || []).join('», «')}», главная открыла список уроков ${r.osh || r.upal || ''}`); nado(r.menyu && r.tot, `оттуда домой и «${r.kn}»: тот же начатый бой ${r.upal || ''}`); }
nado(bn.boj && bn.vhod && bn.itog === 1 && bn.tot && !bn.osh, `новичок начал бой 2, переиграл бой 1, «${bn.glav}» на итоге: тот же бой 2, было ${bn.z && bn.z[0]} с, стало ${bn.z && bn.z[1]} с ${bn.osh || bn.upal || ''}`);
const kz = await krasnaya().catch(upal); nado(kz.ok && !kz.osh, `ждёт переигровка («${kz.kn}»), касание красной звезды (${kz.kasanij}): открыт свой бой, потом «${kz.kn2}» ${kz.mimo ? 'звезда вне экрана ' + kz.mimo : ''} ${kz.osh || kz.upal || ''}`);
nado(ig.ok && !ig.osh, `первый вход в другую игру, файлы идут 1,5 с: кадры ${JSON.stringify(ig.kadrov)} ${ig.osh || ig.upal || ''}`);
if (!process.env.BEZ_SAMO) { const [l1, l2, l3, l4] = await po2([() => broshennaya('nomer'), () => nachatyj('urok', 'urok'), () => nachatyj('pereigrat', 'pereigrat'), () => vhodVIgru('igra')]);
  nado(l1.boj && l1.doma && !l1.ok, `самопроверка: меню не знает номера ждущего боя — «${l1.kn}», красное ${l1.upal || ''}`); nado(l2.itog === 1 && !l2.tot, `самопроверка: урок стирает начатый бой — красное ${l2.upal || ''}`); nado(l3.itog === 1 && !l3.tot, `самопроверка: переигровка стирает начатый бой — красное ${l3.upal || ''}`); nado(l4.igra && !l4.ok, `самопроверка: меню уходит до первого кадра игры — кадры ${JSON.stringify(l4.kadrov)}, красное ${l4.upal || ''}`); 
  const [l5, l6] = await po2([() => posleUroka('kUrokam'), () => bojNSItoga('bojN')]); nado(l5.itog === 1 && !l5.ok, `самопроверка: итог не знает, что это урок — главная «${l5.glav}», красное ${l5.upal || ''}`); nado(l6.itog === 1 && !l6.tot, `самопроверка: «Бой N» начинает бой заново — красное ${l6.upal || ''}`);
  const l7 = await krasnaya('zvezda').catch(upal); nado(l7.boj && l7.doma && !l7.ok, `самопроверка: красная звезда открывает ждущую переигровку — красное ${l7.upal || ''}`); }
const zhdali = process.env.BEZ_SAMO ? 13 : 20; if (proverok !== zhdali) provalov++;
console.log(`ПАСПОРТ: заказано 8 путей касанием и 7 поломок, экран 430×932, проверок ${zhdali}; вышло ${proverok}; ${Math.round((Date.now() - t00) / 1000)} с`); console.log(provalov ? `svob_zhdet_boj: ПРОВАЛОВ ${provalov}` : 'svob_zhdet_boj: ок');
await b.close(); process.exit(provalov ? 1 : 0);
