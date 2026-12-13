// test_ramka: рамка главного экрана (tehdok.md 4.1, задания К8а и К8б, галочка ramka).
// К8а: кнопки — только ⚙, «Вдвоём», «Играть», «Вся сеть» (и «К моей точке»); все ≥ 44 pt, не налезают, внутри экрана; шторка «Вдвоём».
// Самопроверка: галочка ramka выключена («Вдвоём» снова наверху) — тот же замер обязан дать провал.
// Запуск: node proby/neon/test_ramka.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function igra(zapis, okno) { const c = await b.newContext({ viewport: okno, hasTouch: true, isMobile: true, locale: 'ru-RU' }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zapis);
  await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); await p.waitForTimeout(700); p.zakryt = () => c.close(); return p; }
const R = (await (await fetch(URL0 + 'neon.json')).json()).sozv.ramka;
// замер рамки: видимые кнопки (button и [data-m]), их размеры и места, наложения, строка блока, счёт
const zamer = p => p.evaluate(() => { const vid = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 && s.pointerEvents !== 'none'; }, pr = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const kn = [...document.querySelectorAll('button, [data-m]')].filter(vid).map(e => ({ m: e.dataset.m || e.id, t: e.textContent.trim(), ...pr(e) })), sb = document.querySelector('#menu .strokaBl'), sc = document.querySelector('#menu .schet');
  return { kn, stroka: sb && vid(sb) ? { t: sb.querySelector('b').textContent, kruzhkov: sb.querySelectorAll('.ur5 i').length, ...pr(sb.querySelector('span')) } : null, schet: sc ? { t: sc.textContent.trim(), ...pr(sc) } : null, w: innerWidth, h: innerHeight, pz: (e => !!e && getComputedStyle(e).display !== 'none')(document.querySelector('#pz')), znachki: [...document.querySelectorAll('#menu .dokk var.ik')].map(e => e.style.getPropertyValue('--ik')) }; });
const peresek = (a, c) => a.x < c.x + c.w - 0.5 && c.x < a.x + a.w - 0.5 && a.y < c.y + c.h - 0.5 && c.y < a.y + a.h - 0.5;
function oshibki(z) { const o = [], nuzh = ['nastr', 'drug', 'dalshe', 'obzor'], est = z.kn.map(k => k.m);
  const lishn = est.filter(m => !nuzh.includes(m) && m !== 'kmoej'), net = nuzh.filter(m => !est.includes(m)); if (lishn.length) o.push('лишние кнопки: ' + lishn.join(', ')); if (net.length) o.push('нет кнопок: ' + net.join(', '));
  for (const k of z.kn) { if (k.w < 44 - 0.5 || k.h < 44 - 0.5) o.push(`кнопка ${k.m} меньше 44 pt: ${k.w.toFixed(0)}×${k.h.toFixed(0)}`); if (k.x < 0 || k.y < 0 || k.x + k.w > z.w || k.y + k.h > z.h) o.push(`кнопка ${k.m} выходит за экран`); }
  const vse = [...z.kn, ...(z.stroka ? [{ m: 'строка блока', ...z.stroka }] : []), ...(z.schet ? [{ m: 'счёт', ...z.schet }] : [])]; for (let i = 0; i < vse.length; i++) for (let j = i + 1; j < vse.length; j++) if (peresek(vse[i], vse[j])) o.push(`${vse[i].m} налезает на ${vse[j].m}`);
  const g = m => z.kn.find(k => k.m === m), niz = m => g(m) && g(m).y > z.h - 110, verh = m => g(m) && g(m).y + g(m).h < 110;
  if (!verh('nastr')) o.push('⚙ не в верхней полосе'); for (const m of ['drug', 'dalshe', 'obzor']) if (!niz(m)) o.push(`кнопка ${m} не в нижнем доке`);
  if (g('drug') && g('dalshe') && g('obzor') && !(g('drug').x < g('dalshe').x && g('dalshe').x < g('obzor').x)) o.push('порядок дока не «Вдвоём» — «Играть» — «Вся сеть»');
  if (!z.stroka) o.push('нет строки блока .strokaBl'); if (z.schet && /\//.test(z.schet.t)) o.push('в счёте осталось «/240»: ' + z.schet.t); if (z.pz) o.push('кнопка паузы #pz видна вне партии'); return o; }

for (const okno of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) { const im = okno.width + '×' + okno.height;
  console.log('К8а П1–П2: новичок, ' + im);
  { const p = await igra({}, okno), z = await zamer(p), o = oshibki(z), ig = z.kn.find(k => k.m === 'dalshe') || {}, dr = z.kn.find(k => k.m === 'drug') || {};
    nado(!o.length, `кнопки рамки: ⚙, «Вдвоём», «Играть», «Вся сеть»; все ≥ 44 pt, не налезают, внутри экрана${o.length ? ': ' + o.join('; ') : ''} (кнопок ${z.kn.length})`);
    nado(z.stroka && z.stroka.t === 'Блок 1 · уровень 1 из 5' && z.stroka.kruzhkov === 5, 'строка блока «Блок 1 · уровень 1 из 5» и 5 кружков: ' + JSON.stringify(z.stroka && { t: z.stroka.t, k: z.stroka.kruzhkov }));
    nado(Math.abs(ig.w - R.igrat[0]) < 1 && Math.abs(ig.h - R.igrat[1]) < 1 && ig.t === 'Играть' && /Вдвоём/.test(dr.t), `«Играть» ${R.igrat[0]}×${R.igrat[1]} по числам sozv.ramka: ${ig.w}×${ig.h}; подпись «Вдвоём»: ${dr.t}`);
    nado(z.schet && /^★ \d+$/.test(z.schet.t) && z.znachki.length === 2 && z.znachki.some(q => /linked-rings\.svg/.test(q)) && z.znachki.some(q => /galaxy\.svg/.test(q)), 'счёт «★ N» без «/240»; значки дока — файлы linked-rings и galaxy: ' + JSON.stringify([z.schet && z.schet.t, z.znachki]));
    console.log('К8а П3: шторка «Вдвоём», ' + im);
    await p.tap('#menu [data-m="drug"]'); await p.waitForTimeout(R.shtorka_ms + 250);
    const sh = await p.evaluate(() => { const s = document.querySelector('#menu .shtorka'), r = s && s.getBoundingClientRect(); return s ? { t: [...s.querySelectorAll('button')].map(e => e.textContent.trim()), niz: Math.round(innerHeight - r.bottom), verh: r.top, rad: getComputedStyle(s).borderTopLeftRadius, zag: getComputedStyle(s.querySelector('h1')).fontSize } : null; });
    nado(sh && sh.t.includes('Позвать друга') && sh.t.includes('Ввести код') && sh.niz <= 0 && sh.verh > 100 && sh.rad === R.radius + 'px' && sh.zag === R.zag + 'px', 'шторка снизу: «Позвать друга», «Ввести код», углы и заголовок по числам: ' + JSON.stringify(sh));
    await p.touchscreen.tap(okno.width / 2, 60); await p.waitForTimeout(400);
    nado(await p.evaluate(() => !document.querySelector('#menu .shtorka') && !!document.querySelector('#menu.on.dom')), 'касание вне шторки закрывает её');
    nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join('; ')); await p.zakryt(); }
  console.log('К8а: страж и блок 7, ' + im);
  { const p = await igra({ neon_blok: { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 1 } }, okno), z = await zamer(p), o = oshibki(z).filter(t => !/нет строки блока/.test(t)), st = await p.evaluate(() => (document.querySelector('#menu .strokaBl b') || {}).textContent); /* под галактикой строка стража скрыта: стража показывает сама галактика */
    nado(!o.length && st === 'Страж Окраины', 'у стража место названо «Страж Окраины», рамка та же: ' + JSON.stringify([st, o])); await p.zakryt(); }
  { const p = await igra({ neon_blok: { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 } }, okno), z = await zamer(p), o = oshibki(z);
    nado(!o.length && z.stroka.t === 'Блок 7 · уровень 3 из 5', 'блок 7: «Блок 7 · уровень 3 из 5», рамка та же: ' + JSON.stringify([z.stroka && z.stroka.t, o])); await p.zakryt(); }
}
// К8б: уборка неба — на главном нет «ТЫ», «Зажигай…», «/240», имени сектора сверху, подписей блоков; текстов вне холста ≤ 6
const nebo = p => p.evaluate(() => { const vid = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight; }, nos = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const e = n.parentElement; if (n.textContent.trim() && e && !e.closest('script, style, canvas') && vid(e) && (r => { const v = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!v && (e.contains(v) || v.contains(e)); })(e.getBoundingClientRect())) nos.add(e); } /* считаем только то, что сверху: цифры поля под меню не видны */
  return { teksty: [...nos].map(e => e.textContent.trim()), lor: !!document.querySelector('#menu .lor'), sektek: !!document.querySelector('#menu .sektek') }; });
const neboOsh = n => { const o = [], vse = n.teksty.join(' | '); if (n.ty) o.push('на холсте «ТЫ»'); if (n.podpisi) o.push('на холсте подписи блоков'); if (n.lor || /Зажигай/.test(vse)) o.push('строка «Зажигай…»'); if (n.sektek) o.push('имя сектора сверху'); if (/\/\s*\d{3}/.test(vse)) o.push('«/240»'); if (n.teksty.length > 6) o.push(`текстов вне холста ${n.teksty.length} > 6: ${vse}`); return o; };
for (const okno of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) for (const [im, zap] of [['новичок', {}], ['блок 7', { neon_blok: { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '7.1': 3, '7.2': 2 } }]]) {
  console.log(`К8б П1–П2: ${im}, ${okno.width}×${okno.height}`); const p = await igra(zap, okno), n = await nebo(p), o = neboOsh(n);
  nado(!o.length, `небо чистое: нет «ТЫ», «Зажигай», «/240», имени сектора, подписей блоков; текстов вне холста ${n.teksty.length} ≤ 6 (${n.teksty.join(' | ')})${o.length ? ': ' + o.join('; ') : ''}`);
  if (zap.neon_blok && okno.width === 390) { console.log('К8б: шторка закрывается смахиванием вниз (шторка настроек)');
    await p.click('#menu [data-m="nastr"]'); await p.waitForTimeout(R.shtorka_ms + 250);
    const sh = await p.evaluate(() => { const s = document.querySelector('#menu .shtorka'); return s ? { y: s.getBoundingClientRect().top } : null; });
    nado(!!sh, 'шторка настроек открыта: ' + JSON.stringify(sh));
    const cdp = await p.context().newCDPSession(p), palec = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }] }), y0 = sh ? sh.y + 30 : 500;
    await palec('touchStart', y0); await palec('touchMove', y0 + 30); await palec('touchEnd'); await p.waitForTimeout(350); const malo = await p.evaluate(() => !!document.querySelector('#menu .shtorka'));
    await palec('touchStart', y0); for (let i = 1; i <= 6; i++) { await palec('touchMove', y0 + i * 20); await p.waitForTimeout(30); } await palec('touchEnd'); await p.waitForTimeout(400); const mnogo = await p.evaluate(() => !document.querySelector('#menu .shtorka') && !!document.querySelector('#menu.on.dom'));
    nado(malo && mnogo, `шторка: сдвиг 30 pt — остаётся (${malo}), смахивание вниз на 120 pt (порог ${R.smah[0]}) — закрыта (${mnogo})`); }
  nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join('; ')); await p.zakryt(); }
{ const p = await igra({ neon_opyty: { ramka: 'vykl', kamera: 'vykl' }, neon_blok: { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 } }, { width: 390, height: 844 }), o = neboOsh(await nebo(p));
  nado(o.some(t => /имя сектора/.test(t)) && o.some(t => /240/.test(t)), 'самопроверка К8б: без рамки имя сектора и «/240» на месте — замер краснеет: ' + o.join('; ')); await p.zakryt(); }
console.log('Самопроверка: галочка ramka выключена — «Вдвоём» снова наверху, замер обязан краснеть');
{ const p = await igra({ neon_opyty: { ramka: 'vykl' } }, { width: 390, height: 844 }), o = oshibki(await zamer(p));
  nado(o.some(t => /drug не в нижнем доке/.test(t)) && o.some(t => /нет строки блока/.test(t)), 'без рамки замер ловит «Вдвоём» наверху и нет строки блока: ' + o.slice(0, 4).join('; ')); await p.zakryt(); }
console.log('Доводка рамки: главная кнопка одного вида во всех шторках, кружки строки блока, подсказка новичку');
{ const vid = sel => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e); return { fon: c.backgroundImage, cvet: c.color, rad: parseFloat(c.borderRadius) >= 26, ten: /0px 0px 24px/.test(c.boxShadow), anim: c.animationName }; };
  const n = await igra({}, { width: 390, height: 844 }), ig = await n.evaluate(vid, '#menu.dom > .gl[data-m="dalshe"]'), nv = await n.evaluate(() => ({ nov: !!document.querySelector('#menu .strokaBl.nov1'), tut: Math.round(document.querySelector('#menu .strokaBl .ur5 i.tut').getBoundingClientRect().width), ost: Math.round(document.querySelector('#menu .strokaBl .ur5 i:not(.tut)').getBoundingClientRect().width) }));
  nado(nv.nov && ig.anim === 'rnov', `новичок: от «Играть» расходится кольцо (анимация ${ig.anim})`); nado(nv.tut >= 12 && nv.ost >= 10 && nv.tut > nv.ost, `кружки строки блока: текущий ${nv.tut} pt, остальные ${nv.ost} pt (нужно ≥ 12 и ≥ 10)`);
  await n.click('#menu [data-m="drug"]'); await n.waitForTimeout(500); const dr = await n.evaluate(vid, '#menu .shtorka .gl'); await n.zakryt();
  const p = await igra({ neon_blok: { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 } }, { width: 390, height: 844 }), ig7 = await p.evaluate(vid, '#menu.dom > .gl[data-m="dalshe"]'), nov7 = await p.evaluate(() => !!document.querySelector('#menu .strokaBl.nov1'));
  nado(dr && /gradient/.test(dr.fon) && ig7 && /gradient/.test(ig7.fon) && ig7.rad && dr.rad && dr.ten, 'главная кнопка шторки «Вдвоём» той же формы, что «Играть» (заливку и цвет слов «Играть» красит звезда галактики): заливка, круглые края, свечение без «губы»: ' + JSON.stringify(dr));
  nado(!nov7 && ig7.anim === 'rdyh3' /* круг 3: дышит ореол, сама кнопка не масштабируется */, `блок 7: подсказки новичку нет, «Играть» дышит (${ig7.anim})`); await p.zakryt();
  const s = await igra({ neon_opyty: { ramka: 'vykl' } }, { width: 390, height: 844 }); await s.click('#menu [data-m="drug"]').catch(() => {}); await s.waitForTimeout(500); const st = await s.evaluate(vid, '#menu .gl'); await s.zakryt();
  nado(st && !st.ten, 'самопроверка: без рамки у главной кнопки прежняя «губа» — замер это видит'); }

// Меню, круг 3 (М1, М2): один замер обходит экраны и сравнивает главную и вторичную кнопку — высота, радиус, фон обязаны совпасть везде.
console.log('Меню, круг 3: единый вид кнопок, шторка ⚙ на 375×548');
{ const B7 = { neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 } }, kn = () => { const m = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width && r.height ? `${e.offsetHeight}/${c.borderTopLeftRadius}/${c.backgroundImage.slice(0, 60)}/${e.offsetWidth}` : null; /* размеры раскладки, а не кадра: кнопка итога появляется с масштабом */ }, K = document.getElementById('konec'), kon = K && K.classList.contains('on'), q = sel => [...document.querySelectorAll(sel)].map(m).filter(Boolean);
    if (document.getElementById('otlovtekst')) return { gl: q('#otlovtekst .gl'), vt: q('#otlovtekst .vtor') }; /* окно «Сообщить об ошибке» (Неон 154): кнопки те же, что в шторках */
    return kon ? { gl: q('#esche'), vt: q('#konec :is(#vmenu,#povtor,#propusk)') } : { gl: q('#menu.on :is(.shtorka,.pob2) .gl'), vt: q('#menu.on :is(.shtorka,.pob2) .vtor:not(.ugol):not(.dokk):not(.kmoej):not(.naekran .vtor)') }; };
  const vse = {}, snyat = async (p, imya) => { vse[imya] = await p.evaluate(kn); }, igr = async p => { await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.S.t > 0.3, null, { timeout: 20000 }); };
  let p = await igra(B7, { width: 390, height: 844 }); await p.click('#menu [data-m="drug"]'); await p.waitForTimeout(600); await snyat(p, 'вдвоём'); await p.click('#menu .shtorka .gl'); await p.waitForTimeout(700); await snyat(p, 'позвать друга'); await p.zakryt();
  p = await igra(B7, { width: 390, height: 844 }); await p.click('#menu [data-m="nastr"]'); await p.waitForTimeout(500); await p.click('#menu [data-m="kak"]'); await p.waitForTimeout(500); await snyat(p, 'как играть'); const kakSh = await p.evaluate(() => !!document.querySelector('#menu.list .shtorka ol.kak3, #menu.list .shtorka .kak1 .zn')); await p.zakryt();
  p = await igra(B7, { width: 390, height: 844 }); await p.click('#menu [data-m="nastr"]'); await p.waitForTimeout(500); await p.click('#menu [data-m="kopiya"]'); await p.waitForTimeout(600); await snyat(p, 'перенос'); await p.zakryt();
  p = await igra(B7, { width: 390, height: 844 }); await igr(p); await p.waitForTimeout(500); await p.click('#pz'); await p.waitForTimeout(600); await snyat(p, 'пауза'); const pzBag = await p.evaluate(() => !!document.querySelector('#menu.on .shtorka [data-m="bag"]')); await p.zakryt();
  p = await igra(B7, { width: 390, height: 844 }); await igr(p); await p.evaluate(() => window.__neon.konec(1, 3)); await p.waitForTimeout(6000); await snyat(p, 'победа'); await p.zakryt();
  p = await igra(B7, { width: 390, height: 844 }); await igr(p); await p.waitForTimeout(1200); await p.evaluate(() => window.__neon.konec(2, 0)); await p.waitForSelector('#esche', { state: 'visible', timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200); await snyat(p, 'поражение'); const err3 = p.err.slice(); await p.zakryt();
  p = await igra(B7, { width: 390, height: 844 }); await p.click('#menu [data-m="nastr"]'); await p.waitForTimeout(500); await p.click('#menu [data-m="bag"]'); await p.waitForSelector('#otlovtekst', { timeout: 20000 }); await p.waitForTimeout(400); await snyat(p, 'ошибка'); err3.push(...p.err); await p.zakryt();
  const bez = t => t.replace(/\/\d+$/, '').split('/').slice(0, 2).join('/') /* заливку на победе красит звезда галактики: сверяем высоту и радиус */, gl = Object.entries(vse).flatMap(([k, v]) => v.gl.map(t => [k, t])), vt = Object.entries(vse).flatMap(([k, v]) => v.vt.map(t => [k, t])), raz = a => [...new Set(a.map(q => bez(q[1])))];
  nado(Object.entries(vse).every(([k, v]) => v.gl.length >= 1 || k === 'как играть' /* Неон блок 5, выбор Романа 13.12 «1)а»: одно правило на экран, касание листает — кнопки нет */) && raz(gl).length === 1 && /^56\//.test(raz(gl)[0]), `главная кнопка одна на всех экранах (высота/радиус), 56 точек: ${raz(gl).join(' | ')}; экраны: ${Object.entries(vse).map(([k, v]) => k + ' ' + v.gl.length).join(', ')}`);
  nado(vt.length >= 6 && raz(vt).length === 1 && /^48\//.test(raz(vt)[0]), `вторичная кнопка одна на всех экранах, 48 точек (${vt.length} кнопок): ${raz(vt).join(' | ')}${raz(vt).length > 1 ? '; ' + vt.map(q => q[0] + ' ' + q[1]).join(', ') : ''}`);
  nado([...gl, ...vt].every(q => +q[1].split('/').pop() === 270), `ширина кнопок шторок и итогов одна, 270: ${[...new Set([...gl, ...vt].map(q => q[1].split('/').pop()))].join(', ')}`);
  nado(kakSh && !pzBag && !err3.length, `«Как играть» с главного экрана — шторкой со значками (${kakSh}); в паузе нет «Сообщить об ошибке» (${!pzBag}); ошибок скрипта нет`);
  p = await igra(B7, { width: 375, height: 548 }); await p.click('#menu [data-m="nastr"]'); await p.waitForTimeout(600);
  const ns = await p.evaluate(() => { const s = document.querySelector('#menu .shtorka'), r = s.getBoundingClientRect(); s.scrollTop = 9999; const posl = s.lastElementChild.getBoundingClientRect(); return { top: Math.round(r.top), niz: Math.round(r.bottom), vh: innerHeight, sh: s.scrollHeight, ch: s.clientHeight, st: Math.round(s.scrollTop), posl: Math.round(posl.bottom) }; }); await p.zakryt();
  nado(ns.top >= 44 && ns.niz <= ns.vh && (ns.sh <= ns.ch || ns.st > 0 && ns.posl <= ns.vh), `шторка ⚙ на 375×548 целиком в экране и прокручивается до конца: ${JSON.stringify(ns)}`);
  // Самопроверка: без правил круга 3 (рамка выключена) кнопки шторки «Вдвоём» разные — замер обязан это видеть.
  p = await igra({ ...B7, neon_opyty: { ramka: 'vykl' } }, { width: 390, height: 844 }); await p.click('#menu [data-m="drug"]').catch(() => {}); await p.waitForTimeout(600); const bylo = await p.evaluate(() => [...document.querySelectorAll('#menu.on .gl, #menu.on .vtor')].map(e => Math.round(e.getBoundingClientRect().height)).filter(Boolean)); await p.zakryt();
  nado(!bylo.every(h => h === 56 || h === 48), `самопроверка: без рамки высоты кнопок другие (${[...new Set(bylo)].join(', ')}) — замер это видит`); }

// Неон 154 (тестер Неона 152): окно «Сообщить об ошибке» в стиле шторок игры, и одна строка места на всех экранах.
// Место: та же строка «Блок N · уровень U из 5» (ключ ramka.blok) с кружками, тем же шрифтом и прямо над главной кнопкой — дом, пауза, победа, поражение, карточка уровня.
// Самопроверка: окно со старым видом (шрифт, кнопки) и пауза без рамки (место в строке времени) обязаны дать красное.
console.log('Неон 154: окно ошибки в стиле шторок, одна строка места на 390×844 и 375×667');
{ const B = { neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 2 } };
  const sht = sel => { const e = document.querySelector(sel); if (!e) return null; const h = e.querySelector('h1'), c = getComputedStyle(e), ch = getComputedStyle(h), r = e.getBoundingClientRect(), kn = [...e.querySelectorAll('button')].map(k => { const q = k.getBoundingClientRect(); return { w: q.width, h: q.height, x: q.left, y: q.top, niz: q.bottom }; });
    return { fon: c.backgroundColor, rad: c.borderTopLeftRadius, shrift: ch.fontFamily.split(',')[0], razm: ch.fontSize, ruchka: !!e.querySelector('.ruchka'), niz: Math.round(innerHeight - r.bottom), kn, w: innerWidth, h: innerHeight }; };
  const stilOsh = (a, n) => { const o = []; if (!a) return ['окна нет']; for (const k of ['fon', 'rad', 'shrift', 'razm']) if (a[k] !== n[k]) o.push(`${k}: ${a[k]} ≠ ${n[k]}`); if (!a.ruchka) o.push('нет ручки шторки'); if (a.niz > 0) o.push('шторка не у нижнего края');
    for (const k of a.kn) { if (k.w < 44 || k.h < 44) o.push(`кнопка ${Math.round(k.w)}×${Math.round(k.h)} меньше 44 pt`); if (k.x < 0 || k.y < 0 || k.x + k.w > a.w || k.niz > a.h) o.push('кнопка за краем экрана'); } return o; };
  const mesto = () => { const vid = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }, ok = document.querySelector('#konec.on') || document.querySelector('#menu.on :is(.shtorka, .pob2)') || document.querySelector('#menu.on'), sb = ok ? [...ok.querySelectorAll('.strokaBl')].filter(vid) : [], gl = ok ? [...ok.querySelectorAll('.gl, #esche')].filter(vid) : []; /* верхнее окно: шторка, итог или главный экран */
    if (!sb.length || !gl.length) return { net: true, n: sb.length, tih: (document.querySelector('#menu.on .shtorka .tih') || {}).textContent || '' }; const s = sb[0].getBoundingClientRect(), g = gl[0].getBoundingClientRect(), b = sb[0].querySelector('b');
    return { n: sb.length, t: b.textContent, shrift: getComputedStyle(b).font, kruzhkov: sb[0].querySelectorAll('.ur5 i').length, zazor: Math.round(g.top - s.bottom), centr: Math.round(Math.abs((s.left + s.right) / 2 - (g.left + g.right) / 2)) }; };
  const mestoOsh = (m, nado) => m.net ? [`нет строки места (строк ${m.n}; рядом «${m.tih}»)`] : [m.t !== nado && `строка «${m.t}», нужна «${nado}»`, m.n !== 1 && `строк места ${m.n}`, m.kruzhkov !== 5 && `кружков ${m.kruzhkov}`, !(m.zazor >= 0 && m.zazor <= 40) && `зазор до главной кнопки ${m.zazor} (нужно 0…40)`, m.centr > 2 && `не по центру над кнопкой: ${m.centr}`].filter(Boolean);
  for (const okno of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) { const im = okno.width + '×' + okno.height, M = {};
    let p = await igra(B, okno); await p.click('#menu [data-m="nastr"]'); await p.waitForTimeout(600); const nastr = await p.evaluate(sht, '#menu .shtorka');
    await p.click('#menu [data-m="bag"]'); await p.waitForSelector('#otlovtekst', { timeout: 20000 }); await p.waitForTimeout(500); const ot = await p.evaluate(sht, '#otlovtekst .shtorka'), o = stilOsh(ot, nastr);
    nado(!o.length, `${im}: окно «Сообщить об ошибке» — шторка как «Настройки»: подложка ${ot && ot.fon}, углы ${ot && ot.rad}, заголовок ${ot && ot.shrift} ${ot && ot.razm}, кнопки ${ot && ot.kn.map(k => Math.round(k.w) + '×' + Math.round(k.h)).join(', ')} в экране${o.length ? ': ' + o.join('; ') : ''}`);
    await p.touchscreen.tap(okno.width / 2, 30); await p.waitForTimeout(300); const zakr = await p.evaluate(() => !document.getElementById('otlovtekst'));
    await p.evaluate(() => { const e = document.querySelector('#otlovtekst') || window.__otlov.okno(true, '', null); e.querySelector('h1').style.cssText = 'font-family:Inter;font-size:24px'; e.querySelector('button').style.cssText = 'height:40px;border-radius:14px'; }); const plohoe = stilOsh(await p.evaluate(sht, '#otlovtekst .shtorka'), nastr);
    nado(zakr && plohoe.length >= 2, `${im}: касание мимо шторки закрывает окно (${zakr}); самопроверка: старый шрифт и кнопка 40 pt дают красное (${plohoe.join('; ')})`); await p.zakryt();
    const N = 'Блок 2 · уровень 2 из 5'; p = await igra(B, okno); M['дом'] = [await p.evaluate(mesto), N];
    await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.5, null, { timeout: 20000 }); await p.click('#pz'); await p.waitForTimeout(600); M['пауза'] = [await p.evaluate(mesto), N];
    await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(400); await p.evaluate(() => window.__neon.konec(2, 0)); await p.waitForSelector('#esche', { state: 'visible', timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200); M['поражение'] = [await p.evaluate(mesto), N]; await p.zakryt();
    p = await igra(B, okno); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3, null, { timeout: 20000 }); await p.evaluate(() => window.__neon.konec(1, 3)); await p.waitForTimeout(6000); M['победа'] = [await p.evaluate(mesto), 'Блок 2 · уровень 3 из 5']; await p.zakryt();
    const errM = [];
    const osh = Object.entries(M).map(([k, [m, n]]) => [k, mestoOsh(m, n)]).filter(q => q[1].length), shr = [...new Set(Object.values(M).map(q => q[0].shrift).filter(Boolean))];
    nado(!osh.length && shr.length === 1 && !errM.length, `${im}: одна строка места над главной кнопкой на 4 экранах, один шрифт (${shr.join(' | ')}): ${Object.entries(M).map(([k, [m]]) => `${k} «${m.t || '—'}» зазор ${m.zazor}`).join(', ')}${osh.length ? '; ' + osh.map(q => q[0] + ': ' + q[1].join(', ')).join('; ') : ''}`); }
  const p = await igra({ ...B, neon_opyty: { ramka: 'vykl' } }, { width: 390, height: 844 }); await p.click('#menu [data-m="dalshe"]').catch(() => {}); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.5, null, { timeout: 20000 }).catch(() => {}); await p.click('#pz').catch(() => {}); await p.waitForTimeout(600); const bez = mestoOsh(await p.evaluate(mesto), 'Блок 2 · уровень 2 из 5'); await p.zakryt();
  nado(bez.length > 0, 'самопроверка: пауза без рамки (место в строке времени) — замер краснеет: ' + bez.join('; ')); }

await b.close();
console.log(`ПАСПОРТ test_ramka: заказано 2 размера × (новичок, шторка «Вдвоём», страж, блок 7; небо новичка и блока 7), шторка звезды, смахивание, доводка рамки, меню круга 3 (единый вид кнопок на 8 экранах с окном ошибки, шторка ⚙ на 375×548), Неон 154: окно ошибки и строка места на 5 экранах × 2 размера, и 6 самопроверок; вышло замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length || !zamerov ? 1 : 0);
