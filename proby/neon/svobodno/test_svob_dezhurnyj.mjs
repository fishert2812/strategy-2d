// test_L171, «дежурный палец»: раньше Романа проходит каждую игру настоящими касаниями — с дома до итога и обратно. Документ: design/storozh_pravil/dezhurnyj_palec.md
// Игры берёт из rezhimy/spisok.json (gotov: true): новый режим проверяется сам, без правки теста. Дальше — обычный бой, случайная карта, карта пройденного похода.
// Законы одни для всех: 1. с дома до боя доводят касания; 2. поле живое: время или ход идёт; 3. потянул — ушло туда, куда тянул, или не ушло вовсе; длинный потяг без ответа не остаётся;
// 4. конец боя даёт итог, кнопка итога — новое живое поле, «Домой» — дом с кнопкой игры; 5. ошибок страницы нет.
// Самопроверка: четыре поломки обязаны дать красное — «Трудно повернуть башню» (Роман 23.12), «не выбирается уровень никакой» (Роман 22.12), случайная карта застыла после боя (23.12), после учебного поля не растёт следующее.
// Чего не ловит: рывки, мигание, звук, силу соперника, живой Safari.
// Запуск: PW=…/playwright/index.mjs node test_svob_dezhurnyj.mjs <адрес /neon/svobodno/> [игра]. Адрес может быть и сборкой «Пробы 3.0».
const t00 = Date.now(), URL0 = process.argv[2], ODNA = process.argv[3], pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const VSE = {}; for (let i = 1; i <= 15; i++) for (let u = 1; u <= 5; u++) VSE[i + '.' + u] = 3; for (let q = 1; q <= 5; q++) VSE['с' + q] = 3; VSE['7.3'] = 1;
const PROSHEL = { sv_neon_blok: { blok: 16, uroven: 0, boss: 0 }, sv_neon_zv_urovni: VSE, sv__gotovo: 1, sv_neon_rezhimy: { grozd: { sila: 0, partij: 3, uroki: 4, pobed: 1, luchshee: 60 } }, /* первые поля «Грозди» берутся одним залпом: три жеста мерить не на чем */ sv_neon_final: '2026-12-22', sv_neon_final_vid: 1, sv_neon_prolet: 1, sv_neon_zahodov: 90, sv_neon_partij: 90 }, SEREDINA = { ...PROSHEL, sv_neon_blok: { blok: 5, uroven: 1, boss: 0 }, sv_neon_zv_urovni: { '1.1': 3, '1.2': 3, '1.3': 3, '1.4': 3 } };
const LOMKI = { ruka: ['rezhimy/rezhim.js', '? { id: o.d.id, a: ug }', '? { id: o.d.id, a: ug + 1 }'] /* башня встаёт не туда, куда вёл палец */, zvezda: ['main.js', `, button[data-m="lyubaya"]'), knIgrTx`, `'), knIgrTx`], urok: ['rezhimy/rezhim.js', 'sudba.kto === 1 ? partiya()', 'sudba.kto === 1 ? 0'], karta: ['main.js', 'if (mkVne && partiya.urBlk)', 'if (mkVne)'] };

async function telefon(pamyat, lomka) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [];
  await c.addInitScript(z => { if (localStorage.getItem('__zas')) return; localStorage.setItem('__zas', '1'); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, pamyat);
  if (lomka) { const [f, ...z] = LOMKI[lomka]; await c.route('**/svobodno/' + f + '*', async r => { const o = await r.fetch(); let t = await o.text(); for (let i = 0; i < z.length; i += 2) { if (!t.includes(z[i])) throw Error(`в ${f} нет строки «${z[i]}» — самопроверку надо обновить`); t = t.replace(z[i], z[i + 1]); } await r.fulfill({ response: o, body: t }); }); }
  const p = await c.newPage(); p.on('pageerror', e => osh.push(e.message)); const cdp = await c.newCDPSession(p), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  const zhdi = (f, a, ms = 30000) => p.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const palec = async (a, z) => { await T('touchStart', a); for (let i = 1; i <= 6 && z; i++) { await T('touchMove', [a[0] + (z[0] - a[0]) * i / 6, a[1] + (z[1] - a[1]) * i / 6]); await p.waitForTimeout(16); } await p.waitForTimeout(60); await T('touchEnd'); };
  // кнопку жмём только ту, что ничем не закрыта, а на итоге — ещё и уже проявилась, — как человек (на доме планеты нарисованы под прозрачными кнопками)
  const zhat = async (s, ms = 12000) => { const h = await p.waitForFunction(s => { for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = r.width && document.elementFromPoint(x, y); let o = 1; if (e.closest('#menu.itog')) for (let q = e; q; q = q.parentElement) o *= +getComputedStyle(q).opacity; if (o > 0.3 && t && (t === e || e.contains(t))) { const m = window.__stoit = window.__stoit && window.__stoit.e === e && Math.hypot(window.__stoit.x - x, window.__stoit.y - y) < 0.5 ? window.__stoit : { e, x, y, n: 0 }; if (++m.n > 5) { window.__stoit = null; return [x, y]; } return null; } /* кнопка ещё едет — ждём, пока встанет: иначе палец мимо */ } return null; }, s, { timeout: ms, polling: 50 }).catch(() => null); if (!h) return false; await palec(await h.jsonValue()); return true; };
  return { c, p, osh, lomka, zhdi, palec, zhat, dom: () => zhdi(() => { const e = document.querySelector('#menu.on.dom [data-m="dalshe"], #menu.on.dom [data-m="lyubaya"], #menu.on.dom [data-m="zavtra"], #menu.on.dom [data-m="perez"]'); return e && e.getClientRects().length > 0; }, null, 30000) };
}

// Чтение поля. В режимах партия лежит в window.rz, в бою — в window.__neon. Дальше по тексту игры различает только этот кусок.
const CHTENIE = () => {
  const rez = () => window.rz && window.rz.S, S = () => rez() || window.__neon.S, hod = () => rez() && S().hod != null && S().chej != null, pl = () => rez() ? S().pl : S().doma;
  const ekr = d => { if (!rez()) return window.__sv.vEkran(d.x, d.y); const q = window.rz.V.naEkran(d.x, d.y), r = window.rz.V.el.getBoundingClientRect(); return [q.x + r.left, q.y + r.top]; };
  let zalpy = [], otkaz = false, vidS = null, vid = new Set(); const sled = () => { const s = S(); if (!s) return; if (rez() && window.rz.D.some(d => d && (d.rano > 0 || d.kach > 0))) otkaz = true; if (s !== vidS) { vidS = s; zalpy = []; vid = new Set(); if (rez() && s.sob) { const P = s.sob.push; Object.defineProperty(s.sob, 'push', { configurable: true, value(...e) { for (const q of e) if (q.tip === 'zalp' && q.vlad === 1) zalpy.push({ id: q.id, u: Math.atan2(q.uy, q.ux) }); return P.apply(this, e); } }); } }
    if (!rez()) for (const w of s.voiny) if (w.vlad === 1 && w.sv && !vid.has(w.id)) { vid.add(w.id); zalpy.push({ id: w.izId, u: Math.atan2(w.uy, w.ux) }); } };
  (function f() { try { sled(); } catch (_) {} requestAnimationFrame(f); })();
  window.__dz = { hod, puls: () => { const s = S(); return hod() ? s.hod : s.t; }, moj: () => !hod() || window.rz.rezh === 'igrok', itog: () => S().itog,
    // своя планета и цель: ближняя не своя; в игре по ходам тянем поперёк взгляда, чтобы выстрел «по взгляду» нельзя было спутать с потягом
    para: () => { const P = pl(), vse = P.filter(d => d.vlad === 1 && d.doma !== false && !d.letit && !d.plyt) /* в «Грозди» взятая планета ещё летит к своим — её не берут */, bez = vse.filter(d => d.tip !== 'hq'), D = hod() || bez.length ? bez : vse, chuzhie = P.filter(q => q.vlad !== 1), do_ = (p, q) => Math.hypot(p.x - q.x, p.y - q.y); if (!D.length) return null;
      let d = D[0], c = chuzhie[0], luch = 1e9; const meshaet = (p, q) => P.some(v => { if (v.vlad !== 1 || v === p) return false; const l = do_(p, q), s = ((v.x - p.x) * (q.x - p.x) + (v.y - p.y) * (q.y - p.y)) / l; return s > 0 && Math.abs((v.x - p.x) * (q.y - p.y) - (v.y - p.y) * (q.x - p.x)) / l < v.r + 0.3; });
      if (!hod()) for (const p of D) for (const q of chuzhie) { const l = do_(p, q) + (meshaet(p, q) ? 1000 : 0); if (l < luch) { luch = l; d = p; c = q; } } // самая близкая пара, между которой нет своей планеты: через свою палец не бросает, а собирает
      for (const q of D) q.n = Math.max(q.n, 20); if (hod() && window.rz.G.kuda && !window.rz.G.kuda(S(), d)) { const q = P.filter(q => q !== d).sort((x, y) => do_(d, x) - do_(d, y))[0]; d.a = Math.atan2(q.y - d.y, q.x - d.x); } /* смотрит в пустоту — выстрел получил бы отказ, и ошибочный выстрел вместо поворота остался бы незамечен */ const a = ekr(d); let u; if (hod()) { const g = [1.7, -1.7, 2.4, -2.4].map(s => d.a + s).find(v => { const e = [a[0] + Math.cos(v) * 90, a[1] - Math.sin(v) * 90]; return e[0] > 12 && e[0] < innerWidth - 12; }) ?? d.a + 1.7; u = -g; } else { const e = ekr(c); u = Math.atan2(e[1] - a[1], e[0] - a[0]); } zalpy = []; otkaz = false; return { id: d.id, a, u, vzglyad: d.a, hod: hod() ? S().hod : 0 }; },
    // прошлый залп ещё летит или взятая планета ещё едет: следующий жест делаем, когда улеглось, иначе цель станет своей под пальцем
    letyat: () => !hod() && !!rez() && (S().iskry || []).some(w => w.vlad === 1) || !hod() && pl().some(d => d.vlad === 1 && (d.doma === false || d.letit || d.plyt)),
    // что вышло из жеста: выстрел с направлением, поворот с направлением или ничего. Углы — как на экране
    ishod: o => { if (!hod()) { const z = zalpy.find(q => q.id === o.id); return z ? { chto: 'выстрел', u: -z.u } : null; } const d = pl()[o.id]; if (d.a !== o.vzglyad) return { chto: 'поворот', u: -d.a }; return S().hod !== o.hod ? { chto: 'выстрел', u: -d.a } : null; },
    otkaz: () => otkaz, // планета видимо отказала (качнула головой: не созрела)
    konec: () => { const s = S(); if (hod()) { /* конец один: погасло чужое Ядро. Ставим добивающий выстрел, касание делает палец */ for (const d of s.pl) if (d.vlad !== 1 && d.tip !== 'hq') d.vlad = 1; const q = s.pl.find(d => d.vlad === 2), G = window.rz.G, d = s.pl.find(d => d.vlad === 1 && d.tip !== 'hq' && G.videnie(s, d).includes(q)); d.a = Math.atan2(q.y - d.y, q.x - d.x); d.n = 50; q.n = 1; return ekr(d); } else { s.itog = 1; s.sob.push({ tip: 'konec', kto: 1 }); } /* то же событие, каким конец объявляет сама игра */ } };
};
const DO_ITOGA = '.rz-fin.on button, #konec.on button, #menu.on.itog button', raznica = (x, y) => Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y))) * 57.3;

async function zhivoe(g) { const s = await g.p.evaluate(() => window.__dz.puls()).catch(() => null); if (s == null) return false; return await g.p.evaluate(() => window.__dz.hod()) ? await g.zhdi(() => window.__dz.moj()) : await g.zhdi(s => window.__dz.puls() > s + 0.2, s); }
async function igra(im, pamyat, vhod, lomka) {
  const g = await telefon(pamyat, lomka), bedy = []; let zhestov = 0; const beda = t => bedy.push(t);
  try {
    if (!await vhod(g)) { beda('с дома до боя касаниями не дойти'); return { im, bedy, zhestov, osh: g.osh }; }
    await g.p.evaluate(CHTENIE);
    // случайная карта стоит до первого выстрела, поэтому живость поля смотрим после жестов
    // видимый отказ — честный ответ, но не вечный: длинный потяг повторяем, как человек, и за 12 с он обязан сработать
    for (const L of [24, 34, 90]) { const srok = Date.now() + 12000; let o, r, otkaz; zhestov++;
      do { if (!await g.zhdi(() => window.__dz.moj())) { beda('ход не вернулся к игроку'); break; } await g.zhdi(() => !window.__dz.letyat(), null, 5000); o = await g.p.evaluate(() => window.__dz.para()); if (!o) { beda('у игрока нет планеты'); break; }
        await g.palec(o.a, [o.a[0] + Math.cos(o.u) * L, o.a[1] + Math.sin(o.u) * L]); await g.zhdi(o => window.__dz.ishod(o) || window.__dz.otkaz(), o, L > 60 ? 15000 : 900); r = await g.p.evaluate(o => window.__dz.ishod(o), o); otkaz = await g.p.evaluate(() => window.__dz.otkaz()); if (L > 60 && !r && otkaz) await g.p.waitForTimeout(700);
      } while (L > 60 && !r && otkaz && Date.now() < srok);
      if (!o) break; if (L > 60 && !r) beda(`потяг ${L} точек ${otkaz ? '12 с получает отказ' : 'остался без ответа'}`); if (r && raznica(r.u, o.u) > 30) beda(`потянул на ${L} точек, а ${r.chto} ушёл в сторону на ${raznica(r.u, o.u).toFixed(0)}°`); }
    if (!await zhivoe(g)) beda('поле стоит');
    for (const kn of [DO_ITOGA, '.rz-fin.on [data-k="domoj"], #konec.on #vmenu, #konec.on .ity [data-k="domoj"], #menu.on.itog [data-m="dom"]']) { await g.zhdi(() => window.__dz.moj()); const dobit = await g.p.evaluate(() => window.__dz.konec()); if (dobit) await g.palec(dobit);
      // учебное поле — не победа: экрана конца у него нет, следующее поле обязано вырасти само, пока не начнётся настоящий бой
      let net = false; for (let u = 0; u < 9 && await g.p.evaluate(() => { const s = window.rz && window.rz.S; window.__pole = s; return !!s && s.urok != null; }); u++) {
        if (!await g.zhdi(s => window.rz && window.rz.S !== window.__pole || document.querySelector(s), DO_ITOGA, lomka ? 12000 : 30000) || await g.p.evaluate(s => !!document.querySelector(s), DO_ITOGA)) { net = true; break; }
        await g.p.waitForTimeout(900); await g.zhdi(() => window.__dz.moj()); const dob = await g.p.evaluate(() => window.__dz.konec()); if (dob) await g.palec(dob); }
      if (net) { beda('учебное поле взято, следующее не выросло'); break; }
      if (!await g.zhdi(s => document.querySelector(s), DO_ITOGA, lomka ? 20000 : 60000)) { beda('бой кончился, итога нет'); break; } await g.p.waitForTimeout(900); if (!await g.zhat(kn)) { beda('кнопка итога не нажимается'); break; }
      if (kn === DO_ITOGA) { /* новый бой; у пройденного похода кнопка ведёт на карту — тогда второй бой начинаем оттуда */ if (!await g.zhdi(s => !document.querySelector(s) && ((window.rz || !document.querySelector('#menu.on')) && !window.__dz.itog() || document.querySelector('#menu.on.dom button')), DO_ITOGA)) { beda('после кнопки итога нет ни боя, ни дома'); break; } if (await g.p.evaluate(() => !window.rz && !!document.querySelector('#menu.on.dom'))) { if (!await g.dom()) beda('после итога дом без кнопки игры'); break; } } else if (!await g.dom()) beda('«Домой» не привёл на дом с кнопкой игры'); }
  } catch (e) { beda('проход упал: ' + e.message.split('\n')[0].slice(0, 160)); }
  if (bedy.length && !lomka && process.env.KADRY) { await g.p.screenshot({ path: `${process.env.KADRY}/dezhurnyj_${im.replace(/ /g, '_')}.png` }).catch(() => {}); console.log('  след', im, await g.p.evaluate(() => { const r = window.rz, s = r && r.S; return JSON.stringify({ menu: document.querySelector('#menu').className, itog: window.__dz.itog(), t: window.__dz.puls(), otkaz: window.__dz.otkaz(), moi: s && s.pl && s.pl.filter(d => d.vlad === 1).map(d => [d.id, d.tip, +d.n.toFixed(1), d.spel, d.doma]) }); }).catch(e => e.message)); }
  if (g.osh.length) beda(`ошибок страницы ${g.osh.length}: ${g.osh[0].slice(0, 100)}`); await g.c.close(); return { im, bedy, zhestov };
}

const naDom = async g => { await g.p.goto(URL0 + '?posylka=test'); const d = await g.dom(); await g.p.waitForTimeout(700); return d; };
const vBoyu = g => g.zhdi(() => !document.querySelector('#menu.on') && window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.3);
const VHOD = {
  rezhim: k => async g => { if (!await naDom(g)) return false; const mesto = `#menu.on [data-m="neb_${k}"]`; /* игра стоит на доме или за кнопкой «Игры»; дом дорисовывается не сразу */ if (!await g.zhat(mesto + ', #igry', 30000)) return false;
    if (await g.zhdi(() => document.querySelector('.rz-vybor:not(.skryt)') || window.rz && window.rz.S) && await g.p.evaluate(() => !(window.rz && window.rz.S)) && !await g.zhat('.rz-vybor .r-' + k)) return false; return g.zhdi(() => window.rz && window.rz.S, null, 20000); },
  boj: async g => await naDom(g) && await g.zhat('#menu.on [data-m="dalshe"]') && vBoyu(g),
  karta: async g => { await g.p.goto(URL0 + '?karty=1&posylka=test'); return g.zhdi(() => window.__neon && window.__neon.S && document.querySelector('#peremeshat.on'), null, 30000); },
  // пройденный поход: с дома на карту, касание звезды 15.2, кнопка под картой обязана начать бой
  zvezda: async g => { await g.p.goto(URL0 + '?posylka=test&nebo=0'); if (!await g.zhdi(() => window.__neon && window.__neon.gk && window.__neon.gk.vid() === 'sis' && document.querySelector('#menu.on'), null, 30000)) return false; await g.p.waitForTimeout(700); for (let i = 0; i < 4; i++) { const q = await g.p.evaluate(() => window.__neon.gk.tochka('15.2')); if (q) await g.palec([q.x, q.y]); if (await g.zhdi(() => window.__neon.gk.vybor() === '15.2', null, 900)) break; } return await g.zhat('#menu.on [data-m="perez"]', g.lomka ? 4000 : 20000) && vBoyu(g); }
};

const REZH = (await (await fetch(new URL('rezhimy/spisok.json', URL0))).json()).rezhimy.filter(r => r.gotov).map(r => r.k);
const PLAN = [...REZH.map(k => [k, SEREDINA, VHOD.rezhim(k)]), ['обычный бой', SEREDINA, VHOD.boj], ['случайная карта', SEREDINA, VHOD.karta], ['пройденный поход', PROSHEL, VHOD.zvezda]].filter(q => !ODNA || q[0] === ODNA);
const LOM = ODNA ? [] : [['«Трудно повернуть башню», Роман 23.12', SEREDINA, VHOD.rezhim('zagovor'), 'ruka', /ушёл в сторону/], ['«не выбирается уровень никакой», Роман 22.12', PROSHEL, VHOD.zvezda, 'zvezda', /не дойти/], ['случайная карта застыла, 23.12', SEREDINA, VHOD.karta, 'karta', /reading 'boss'/], ['после учебного поля игра замерла', SEREDINA, VHOD.rezhim('zagovor'), 'urok', /следующее не выросло/]];
const vse = [...PLAN, ...LOM], itogi = []; let sl = 0; await Promise.all([0, 1, 2].map(async () => { while (sl < vse.length) { const i = sl++; itogi[i] = await igra(...vse[i]); } })); await b.close();
let plokho = 0; itogi.forEach((r, i) => { const lom = i >= PLAN.length, ok = lom ? r.bedy.some(q => vse[i][4].test(q)) /* красное именно по своей причине */ : !r.bedy.length && r.zhestov === 3; if (!ok) plokho++; console.log(`${ok ? '  ok  ' : '  ПРОВАЛ  '}${lom ? 'test_L171_samoproverka: ' : 'test_L171: '}${r.im} — ${r.bedy.join('; ') || (lom ? 'НЕ поймана' : `жестов ${r.zhestov}, итог дважды, дом`)}`); });
console.log(`ПАСПОРТ: заказано игр ${PLAN.length} (${PLAN.map(q => q[0]).join(', ')}) и поломок ${LOM.length}; вышло ${itogi.length}, провалов ${plokho}, время ${Math.round((Date.now() - t00) / 1000)} с`); process.exit(plokho || PLAN.length < (ODNA ? 1 : 5) ? 1 : 0);
