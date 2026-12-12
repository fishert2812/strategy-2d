// Сторож карты-галактики в основном «Неоне» (галочка galaktika, Роман 12.12: «можно включить карту в основную игру после доводки»).
// Дано: игрок в середине похода. Делаю: открываю главный экран с выключателем сторожей (galaktika: vykl) и без него, жму кнопку глубины и «Играть».
// Вижу: без галочки галактики нет; с галочкой холст галактики стоит вместо карты из звёзд, три глубины идут по кругу, «Играть» запускает партию, ошибок нет.
// Самопроверка: та же сверка «галактика есть» на странице без галочки обязана дать красное.
import path from 'node:path'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const url = process.argv[2]; if (!url) { console.log('нужен адрес /neon/'); process.exit(1); }
const pwPut = process.env.PW || (() => { try { const g = path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs'); return fs.existsSync(g) ? g : 'playwright'; } catch (_) { return 'playwright'; } })();
const pw = await import(pwPut).then(m => m.default || m);
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
let bed = 0; const prov = (imya, ok, chto) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + imya + ': ' + chto); if (!ok) bed++; };
const BLK = { blok: 8, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, ZV = {}; for (let q = 1; q <= 7; q++) for (let u = 1; u <= 5; u++) ZV[q + '.' + u] = 1 + (q + u) % 3; for (let u = 1; u <= 3; u++) ZV['8.' + u] = 2;
async function okno(galochka) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_blok: BLK, neon_zv_urovni: ZV, ...(galochka === null ? {} : { neon_opyty: { galaktika: galochka ? 'vkl' : 'vykl' } }) });
  await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  if (galochka !== false) await p.waitForFunction(() => window.__neon.gk, null, { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(700); return { p, osh, ctx }; }
const vid = p => p.evaluate(() => ({ holst: !!document.querySelector('canvas.gk'), klass: document.body.classList.contains('gk'), vid: window.__neon.gk ? window.__neon.gk.vid() : '', doroga: (() => { const d = document.querySelector('#doroga'); return d ? getComputedStyle(d).display : 'нет'; })(), sost: window.__neon.gk ? window.__neon.gk.sost().tek : '' }));
const est = v => v.holst && v.klass && v.vid === 'sis' && v.doroga === 'none';
{ const { p, osh, ctx } = await okno(false), v = await vid(p);
  prov('П1 без галочки галактики нет', !v.holst && !v.klass && v.doroga !== 'none' && !osh.length, JSON.stringify(v) + (osh.length ? ' ошибки: ' + osh.join(' | ') : ''));
  prov('самопроверка: сверка «галактика есть» без галочки красная', !est(v), 'сверка отличает включённую карту от выключенной'); await ctx.close(); }
{ const { p, osh, ctx } = await okno(true), v = await vid(p);
  prov('П2 с галочкой галактика вместо карты из звёзд, игрок в своей системе', est(v) && v.sost === '8.4', JSON.stringify(v));
  const shag = async () => { await p.click('#menu [data-m="obzor"]'); await p.waitForTimeout(1700); return (await vid(p)).vid; }, put = [await shag(), await shag()]; put.push(await shag()); await p.waitForTimeout(1600); put.push((await vid(p)).vid);
  prov('П3 кнопка глубины: система → сектор → вся сеть → обратно в свою систему', put[0] === 'sek' && put[1] === 'gal' && put[3] === 'sis', put.join(' → '));
  // П11 (блок 4.4): касание своей планеты и пройденной боя не начинает; пройденная меняет кнопку на «Ещё раз», пустое место возвращает «Играть».
  { const kn = () => p.evaluate(() => { const b = document.querySelector('#menu [data-m="dalshe"], #menu [data-m="perez"]'); return { m: b && b.dataset.m, menu: !!document.querySelector('#menu.on') && !document.querySelector('#sop.on'), vyb: window.__neon.gk.vybor() }; }), kas = async k => { const r = await p.evaluate(k => { const c = document.querySelector('canvas.gk').getBoundingClientRect(), q = window.__neon.gk.tochka(k); return { x: c.left + q.x, y: c.top + q.y }; }, k); await p.mouse.click(r.x, r.y); await p.waitForTimeout(900); return kn(); };
    const a = await kas('8.4'), g = await kas('8.1'), g2 = await kas('8.1'); await p.mouse.click(30, 420); await p.waitForTimeout(500); const pu = await kn();
    prov('П11 касание планеты только выбирает, бой начинает главная кнопка', a.menu && a.m === 'dalshe' && g.menu && g.m === 'perez' && g.vyb === '8.1' && g2.menu && pu.menu && pu.m === 'dalshe' && pu.vyb === '', JSON.stringify({ svoya: a, proydennaya: g, povtor: g2, pusto: pu })); }
  await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => !document.querySelector('#menu.on') || document.querySelector('#sop.on'), null, { timeout: 8000 }).catch(() => {});
  const igra = await p.evaluate(() => !document.querySelector('#menu.on') || !!document.querySelector('#sop.on'));
  prov('П4 «Играть» с галактикой запускает партию', igra, igra ? 'меню ушло' : 'меню осталось');
  prov('П5 ошибок страницы нет', !osh.length, osh.join(' | ') || 'чисто');
  // П10 (Роман 12.12: «куча лагов из за этой карты»): пока идёт партия, галактика не рисует ни кадра; в меню рисует.
  await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 1, null, { timeout: 20000 }).catch(() => {}); const k0 = await p.evaluate(() => window.__neon.gk.kadrov()); await p.waitForTimeout(1200); const k1 = await p.evaluate(() => window.__neon.gk.kadrov());
  prov('П10 в партии галактика не рисуется', k1 === k0 && igra, `кадров галактики за 1,2 с партии: ${k1 - k0}`); await ctx.close(); }
{ const { p, ctx } = await okno(true), k0 = await p.evaluate(() => window.__neon.gk.kadrov()); await p.waitForTimeout(1200); const k1 = await p.evaluate(() => window.__neon.gk.kadrov());
  prov('самопроверка П10: в меню тот же счёт кадров растёт', k1 - k0 >= 5, `кадров галактики за 1,2 с меню: ${k1 - k0}`); await ctx.close(); }
// П6 (Роман 12.12, кадр с ошибкой «P.sektora.spisok[q - 1].imya»): дальний игрок у пятого стража, файл галактики грузится медленно — карта из звёзд под ней не должна падать.
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message)); const Z = {}; for (let q = 1; q <= 15; q++) for (let u = 1; u <= 5; u++) Z[q + '.' + u] = 3; for (let q = 1; q <= 4; q++) Z['с' + q] = 3;
  await ctx.route(/galaktika\.js/, async r => { await new Promise(ok => setTimeout(ok, 1500)); await r.continue(); });
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_blok: { blok: 16, uroven: 0, proigr: 0, vBloke: 0, boss: 5 }, neon_zv_urovni: Z, neon_lestnica: { stupen: 80, podryad: 0, shchit: false, rekord: 80 }, neon_opyty: { galaktika: 'vkl' } });
  await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__neon.gk, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1200); const v = await vid(p);
  prov('П6 дальний игрок у пятого стража, галактика грузится 1,5 с — ошибок нет, игрок у стража', !osh.length && v.holst && v.sost === 'с5', JSON.stringify(v) + (osh.length ? ' ошибки: ' + [...new Set(osh)].join(' | ') : '')); await ctx.close(); }
// П7: строка сектора карты из звёзд не падает, даже если сектор в окне не найден (карта скрыта под галактикой, номер 0) (так упало у Романа: «P.sektora.spisok[q - 1].imya»).
{ const { p, osh, ctx } = await okno(false); await p.evaluate(() => { window.__neon.sozv.sekVid = () => 0; const d = document.querySelector('#doroga'); d.dispatchEvent(new Event('scroll')); }); await p.waitForTimeout(500);
  prov('П7 сектор не найден — строка сектора не падает', !osh.length, osh.length ? 'ошибки: ' + [...new Set(osh)].join(' | ') : 'чисто'); await ctx.close(); }
{ const { p, osh, ctx } = await okno(null), v = await vid(p); prov('П8 галактика — карта у всех: в телефоне нет ни одной галочки, карта — галактика', est(v) && !osh.length, JSON.stringify(v) + osh.join(' | '));
  // П9 (Роман 12.12: «не могу понять где я на карте галактики… индикатор… где - ты»): знак «ты здесь» стоит над своим местом на всех трёх глубинах и не уходит за экран.
  const zn = () => p.evaluate(() => { const g = window.__neon.gk, q = g.ty(), S = g.sost(), k = S.tek, b = /^\d/.test(k) ? 'b' + k.split('.')[0] : k, m = g.vid() === 'sis' ? g.tochka(k) : g.tochka(b); return q && m ? { vid: g.vid(), d: Math.round(Math.hypot(q.mx - m.x, q.my - m.y)), nad: Math.round(m.y - q.y), x: Math.round(q.x), y: Math.round(q.y) } : { vid: g.vid(), net: true }; });
  const tri = [await zn()]; for (let i = 0; i < 2; i++) { await p.click('#menu [data-m="obzor"]'); await p.waitForTimeout(1900); tri.push(await zn()); }
  prov('П9 знак «ты здесь» на трёх глубинах: над своим местом, в экране', tri.map(q => q.vid).join() === 'sis,sek,gal' && tri.every(q => !q.net && q.d <= 2 && q.nad >= 12 && q.nad <= 60 && q.x > 16 && q.x < 374 && q.y > 50 && q.y < 760), JSON.stringify(tri)); await ctx.close(); }
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), Z = {}; for (let q = 1; q <= 15; q++) for (let u = 1; u <= 5; u++) Z[q + '.' + u] = 3; for (let q = 1; q <= 5; q++) Z['с' + q] = 3;
  await p.addInitScript(z => { for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_blok: { blok: 16, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: Z, neon_lestnica: { stupen: 80, podryad: 0, shchit: false, rekord: 80 }, neon_opyty: { galaktika: 'vkl' } });
  await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__neon.gk, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1500); const q = await p.evaluate(() => window.__neon.gk && window.__neon.gk.ty());
  prov('самопроверка знака: поход пройден, своего места нет — тот же замер знака не находит', q === null, JSON.stringify(q)); await ctx.close(); }
// П12 (блок 2, Роман 12.12: «куча лагов»): картина рукавов строится один раз за запуск. Раньше итог партии строил её заново — кадр 0,7 с сразу после победы.
for (const slom of [false, true]) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage();
  if (slom) await p.route('**/galaktika.js*', async r => { const o = await r.fetch(), t = await o.text(); await r.fulfill({ response: o, body: t.replace('gal.sek = o.sektora ? 1 : 0;', '') }); }); // самопроверка: без метки картина строится дважды
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_blok: BLK, neon_zv_urovni: ZV });
  await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kartin() > 0, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(700);
  await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 1, null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => window.__neon.konec(1, 3)); await p.waitForSelector('#menu.on.itog', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); const n = await p.evaluate(() => ({ n: window.__neon.gk.kartin(), itog: !!document.querySelector('#menu.on.itog') }));
  prov(slom ? 'самопроверка П12: без метки картина строится заново' : 'П12 после победы картина рукавов не строится заново', n.itog && (slom ? n.n >= 2 : n.n === 1), JSON.stringify(n)); await ctx.close(); }
await b.close();
console.log(`ПАСПОРТ test_galaktika_neon: заказано 12 проверок и 4 самопроверки на 390×844; вышло проверок 16, провалов ${bed}`);
process.exit(bed ? 1 : 0);
