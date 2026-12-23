// test_svob_karty: случайные карты (karty.js, karty.json; АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md).
// 1. Каждая карта запаса честная (поворот на пол-оборота даёт то же поле) и свободная (планеты, камни, порталы не налезают).
// 2. Зерно всегда даёт ту же карту, а число-сверка запаса сходится: детали правили — запас надо пересеять (sito.mjs).
// 3. Подряд десять карт разные. 4. В браузере: бой ждёт первого выстрела, кнопка меняет карту, выстрел запускает бой, поход не тронут.
// Самопроверка: сдвинутая планета, чужая сверка и список из одной карты обязаны дать красное.
// Запуск: node test_svob_karty.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер.
import { readFileSync } from 'node:fs';
import { sozdat } from './karty.js';
import { novayaPartiya } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const RAW = JSON.parse(readFileSync(new URL('neon.json', import.meta.url))), CH = primenit(RAW, vybrat(RAW.opyty, {}, null)); if (CH.rezh) CH.rezh.vkl = false; delete CH.rozhd; delete CH.chervo; // партия строится той же игрой: честность меряем на поле, а не на файле
const KJ = JSON.parse(readFileSync(new URL('karty.json', import.meta.url))), K = sozdat(KJ), Z = KJ.zapas.boj, R = [], nado = (ok, t) => { R.push(!!ok); console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); };
const blizko = (a, b) => Math.abs(a - b) < 0.02, mesto = (k, f = k.f) => k.R ? [k.cx + k.R * Math.cos(f), k.cy + k.R * Math.sin(f)] : [k.cx, k.cy];
const pole = k => { const S = novayaPartiya({ ...CH, ur: { doma: k.doma, chervo: null }, svUr: k.sv }, 7, 0); return { D: S.doma.map(d => ({ x: d.x, y: d.y, tip: d.tip, n: d.n, hq: d.tip === 'hq' })), km: (S.kamni || []).map(q => [...mesto(q), q.r]), S }; };
function bedy(k, { D, km } = pole(k)) { const b = [];
  for (const d of D) if (!D.some(e => blizko(e.x, -d.x) && blizko(e.y, -d.y) && (d.hq || Math.abs(e.n - d.n) < 0.01) && e.tip === d.tip)) b.push(`планета ${d.x},${d.y} без пары`);
  for (const [x, y, r] of km) if (!km.some(q => blizko(q[0], -x) && blizko(q[1], -y) && q[2] === r)) b.push(`камень ${x.toFixed(2)},${y.toFixed(2)} без пары`);
  D.forEach((d, i) => { D.slice(i + 1).forEach(e => { if (Math.hypot(d.x - e.x, d.y - e.y) < 1.1) b.push('планеты слиплись'); }); for (const [x, y, r] of km) if (Math.hypot(d.x - x, d.y - y) < r + 0.5) b.push('камень на планете'); if (Math.abs(d.x) > 3.7 || Math.abs(d.y) > 7) b.push('планета за краем'); });
  return b; }
const plohie = Z.filter(z => bedy(K.karta(z)).length); nado(Z.length >= 150 && !plohie.length, `запас: ${Z.length} карт, нечестных или тесных ${plohie.length}${plohie.length ? ': ' + plohie.slice(0, 3).map(z => z + ' ' + bedy(K.karta(z))[0]).join('; ') : ''}`);
const t0 = performance.now(); let nety = 0; for (let z = 1; z <= 1000; z++) { const k = K.karta(z); if (!k || bedy(k).length) nety++; } nado(!nety, `1000 любых зёрен: сломанных ${nety}, ${((performance.now() - t0) / 1000).toFixed(2)} мс на карту`);
const sverka = kj => sozdat(kj).otpechatok('boj') === kj.otpechatok.boj; nado(sverka(KJ), `сверка запаса ${KJ.otpechatok.boj}: ${sverka(KJ) ? 'сходится' : 'детали изменились — пересей запас (sito.mjs)'}`);
const cep = (kart, n = 10) => { const ist = []; for (let i = 0; i < n; i++) ist.push(kart.sleduyushchaya(ist, 'boj', 1000 + i * 77)); return ist; }, raznye = ist => new Set(ist).size === ist.length && ist.every((z, i) => { if (!i) return true; const a = K.karta(z).lico, b = K.karta(ist[i - 1]).lico; return a.s !== b.s && !(a.b === b.b && a.f === b.f); }), sered = ist => new Set(ist.map(z => K.karta(z).lico.s)).size;
{ const ist = cep(K); nado(raznye(ist) && sered(ist) >= 6, `десять подряд: ${new Set(ist).size} разных карт, ${sered(ist)} разных середин`); }
{ const k = K.karta(Z[0]), f = pole(k); f.D.find(d => !d.hq && Math.hypot(d.x, d.y) > 1).x += 0.3; const odna = structuredClone(KJ); odna.zapas.boj = [Z[0]]; const chuzhaya = structuredClone(KJ); chuzhaya.mezhdu += 0.2;
  const kr = [bedy(k, f).length > 0, !sverka(chuzhaya), !raznye(cep(sozdat(odna)))]; nado(kr.every(Boolean), `самопроверка: сдвинутая планета, чужая сверка, одна карта — ${kr.map(x => x ? 'красное' : 'НЕ покраснело').join(', ')}`); }
if (process.argv[2]) { const pw = await import(process.env.PW).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.goto(process.argv[2] + '?karty=1&posylka=test'); await p.waitForSelector('#peremeshat.on', { timeout: 40000 });
  const vid = () => p.evaluate(() => { const S = window.__neon.S; return { pole: S.doma.map(d => [d.x, d.y, d.tip, d.vlad].join()).join(';'), n: S.doma.map(d => Math.round(d.n)).join(), poslano: S.poslano || 0, kn: document.getElementById('peremeshat').classList.contains('on'), pohod: ['neon_lestnica', 'neon_blok', 'neon_zv_urovni', 'neon_zvezdy'].map(k => localStorage.getItem('sv_' + k)).join('|') }; });
  const a = await vid(); await p.waitForTimeout(2500); const zhdet = await vid(); nado(zhdet.n === a.n && !zhdet.poslano && zhdet.kn, 'до первого выстрела бой стоит: числа планет те же');
  const polya = [a.pole]; for (let i = 0; i < 3; i++) { await p.tap('#peremeshat'); await p.waitForTimeout(400); polya.push((await vid()).pole); } nado(new Set(polya).size === 4, `кнопка на поле: три касания, полей ${new Set(polya).size} из 4`);
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), kuda = await p.evaluate(() => { const S = window.__neon.S, a = S.doma.find(d => d.vlad === 1 && d.tip === 'hq'), c = S.doma.filter(d => !d.vlad).sort((q, w) => Math.hypot(q.x - a.x, q.y - a.y) - Math.hypot(w.x - a.x, w.y - a.y))[0]; return [a, c].map(d => [d.x, d.y]); }), px = ([x, y]) => [195 + x * 43.4, 453 - y * 43.4], [A, C] = kuda.map(px);
  await T('touchStart', ...A); for (let i = 1; i <= 6; i++) { await T('touchMove', A[0] + (C[0] - A[0]) * i / 6, A[1] + (C[1] - A[1]) * i / 6); await p.waitForTimeout(30); } await T('touchEnd'); await p.waitForTimeout(1500);
  const v = await vid(); nado(v.poslano > 0 && !v.kn, 'первый выстрел начал бой, кнопка ушла'); nado(v.pohod === a.pohod && !osh.length, `поход не тронут, ошибок страницы ${osh.length}${osh.length ? ': ' + osh[0] : ''}`);
  // пауза → «Заново» и перезагрузка посреди боя: карта та же, бой снова ждёт, сохранённый бой похода цел (нашёл критик 23.12: «Заново» уводило в поход и стирало его)
  const met = () => p.evaluate(() => ({ z: window.__karty.zerno(), sohr: localStorage.getItem('sv_neon_sohr') })); await p.evaluate(() => localStorage.setItem('sv_neon_sohr', '{"METKA":1}')); const m0 = await met();
  await p.tap('#pz'); await p.waitForSelector('[data-m="novaya"]'); const pz = await p.evaluate(() => document.querySelector('.pzs').textContent); await p.evaluate(() => { const k = document.querySelector('[data-m="novaya"]'); k.dataset.gotov = '1'; k.click(); }); await p.waitForTimeout(900);
  const m1 = await met(), v1 = await vid(); nado(m1.z === m0.z && m1.sohr === m0.sohr && v1.kn, '«Заново» в паузе: та же карта, бой ждёт, сохранение похода цело'); nado(!/Узел/.test(pz), 'в паузе имя карты, а не узел похода');
  await p.reload(); await p.waitForSelector('#peremeshat.on', { timeout: 40000 }); const m2 = await met(); nado(m2.z === m0.z && m2.sohr === m0.sohr, 'перезагрузка: та же карта, сохранение похода цело'); await b.close(); }
const pr = R.filter(x => !x).length; console.log(`ПАСПОРТ: заказано запас, 1000 зёрен, сверка, десять подряд, самопроверка${process.argv[2] ? ', браузер' : ''}; вышло проверок ${R.length}`); console.log(pr ? `svob_karty: ПРОВАЛОВ ${pr}` : 'svob_karty: ок'); process.exit(pr ? 1 : 0);
