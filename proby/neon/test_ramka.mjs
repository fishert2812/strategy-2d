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
  { const p = await igra({ neon_blok: { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 1 } }, okno), z = await zamer(p), o = oshibki(z);
    nado(!o.length && z.stroka.t === 'Страж Окраины', 'у стража строка «Страж Окраины», рамка та же: ' + JSON.stringify([z.stroka && z.stroka.t, o])); await p.zakryt(); }
  { const p = await igra({ neon_blok: { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 } }, okno), z = await zamer(p), o = oshibki(z);
    nado(!o.length && z.stroka.t === 'Блок 7 · уровень 3 из 5', 'блок 7: «Блок 7 · уровень 3 из 5», рамка та же: ' + JSON.stringify([z.stroka && z.stroka.t, o])); await p.zakryt(); }
}
console.log('Самопроверка: галочка ramka выключена — «Вдвоём» снова наверху, замер обязан краснеть');
{ const p = await igra({ neon_opyty: { ramka: 'vykl' } }, { width: 390, height: 844 }), o = oshibki(await zamer(p));
  nado(o.some(t => /drug не в нижнем доке/.test(t)) && o.some(t => /нет строки блока/.test(t)), 'без рамки замер ловит «Вдвоём» наверху и нет строки блока: ' + o.slice(0, 4).join('; ')); await p.zakryt(); }
await b.close();
console.log(`ПАСПОРТ test_ramka: заказано 2 размера × (новичок, шторка «Вдвоём», страж, блок 7) и самопроверка; вышло замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length || !zamerov ? 1 : 0);
