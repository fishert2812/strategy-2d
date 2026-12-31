// test_svob_bez_pricela: второй режим «Без прицела» (bez_pricela/) и переключатель на главном экране. Правила — первая версия «Неона» (proby/neon1).
// Правила: файлы знак в знак; масштаб поля тот же (искра идёт по экрану с прежней скоростью); начатый бой встаёт и доигрывается так же, как шёл бы без паузы.
// Касанием: переключить → бой → жест → пауза → «Домой» → «Продолжить» → победа → серия на сети → поражение → серия с нуля → перезагрузка → обратно; поход цел.
// Самопроверка: сборки со сломанной строкой обязаны дать красное. АРИЗ: design/bez_pricela_3112/ariz_bez_pricela.md. Запуск: node … <адрес>; PW, CHROME — как у соседей.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, rng } from './bez_pricela/sim.js';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', R = [], t0 = Date.now();
const ok = (da, s) => { R.push(!!da); console.log((da ? '  ок: ' : '  ПРОВАЛ: ') + s); }, fajl = f => readFileSync(new URL(f, import.meta.url), 'utf8');

// 1) правила и числа — те же файлы
const odno = (a, b) => a === b;
for (const [n, s] of [['bez_pricela/sim.js', '../../neon1/sim.js'], ['bez_pricela/chisla.json', '../../neon1/neon.json']]) { const a = fajl(n), b = fajl(s); ok(odno(a, b), `${n} совпадает с первой версией, ${b.length} знаков`); ok(!odno(a.replace('2.4', '2.5').replace('0.92', '0.93'), b), `самопроверка: одна другая цифра в ${n} видна`); }
// 2) бой, разрезанный паузой, доигрывается до того же исхода, что целый
{ const D = JSON.parse(fajl('bez_pricela/chisla.json')); let ravno = 0, inache = 0, boev = 0;
  const vesti = (z, rez, sdvig = 0) => { let S = novayaPartiya(D, z, 2), n = 0; const r0 = S.r; S.r = () => { n++; return r0(); }; let polya = 0; { const r = rng(z), c = novayaPartiya(D, z, 2).r(); while (r() !== c) polya++; }
    for (let i = 0; i < 9000 && !S.itog; i++) { if (i === rez) { const kop = JSON.parse(JSON.stringify({ ...S, r: undefined, sob: undefined })), r = rng(z); for (let j = 0; j < polya + n + sdvig; j++) r(); S = { ...kop, sob: [], r }; } if (i % 120 === 60) for (const d of S.doma) if (d.vlad === 1 && d.n > 8) { const c = S.doma.filter(q => q.vlad !== 1).sort((a, b) => a.n - b.n)[0]; if (c) poslat(S, D, d.id, c.id); } shag(S, D, 1 / 60); S.sob.length = 0; }
    return JSON.stringify([S.itog, S.t, S.doma.map(d => [d.vlad, d.n])]); };
  for (let z = 1; z <= 12; z++) { boev++; const c = vesti(z, -1); if (c === vesti(z, 700)) ravno++; if (c !== vesti(z, 700, 1)) inache++; }
  ok(ravno === boev, `начатый бой доигрывается так же: ${ravno} из ${boev}`); ok(inache > boev / 2, `самопроверка: сдвиг случая на одно число меняет ${inache} боёв из ${boev}`); }

const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const LOMKI = { perekl: [/\/menyu\/menyu\.js(\?|$)/, 'M.obnovit(nov);', 'void nov;'], seriya: [/\/pamyat\.js/, 'pobeda ? o.seriya + 1 : 0', 'pobeda ? o.seriya + 1 : o.seriya'], zhest: [/bez_pricela\/boj\.js/, 'if (g.cel) otpravit(g.ist, g.cel);', 'if (g.cel) void 0;'] };
async function otkryt(lomka, W = 430, H = 932, novichok = false) { const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  if (lomka) { const [put, bylo, stalo] = LOMKI[lomka]; await c.route(put, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(bylo)) throw Error('нет строки для поломки: ' + bylo); await r.fulfill({ response: o, body: t.replace(bylo, stalo) }); }); }
  await c.addInitScript(nov => { if (localStorage.getItem('uzhe')) return; const z = { uzhe: 1, sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, ...(nov ? {} : { sv_neon_blok: { blok: 2, uroven: 0, boss: 0 }, sv_neon_zv_urovni: Object.fromEntries([1, 2, 3, 4, 5].map(i => ['1.' + i, 1])) }) }; for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, novichok);
  const p = await c.newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(String(e).slice(0, 160))); await p.goto(U + '?test=1&posylka=net');
  p.zhdat = (f, a, ms = 20000) => p.waitForFunction(f, a, { timeout: ms, polling: 80 }).then(() => true, () => false);
  p.menyu = (ms) => p.zhdat(() => { const q = window.__menyu, m = document.querySelector('.mn'); return !!q && q.sost().vidno && !m.classList.contains('zanyat') && +getComputedStyle(m).opacity > 0.99; }, null, ms);
  p.kas = async (q, ms = 8000) => { const r = await p.locator(q).first().boundingBox({ timeout: ms }).catch(() => null); if (r) await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); return !!r; };
  p.boj = ms => p.zhdat(() => !!window.rz && window.rz.bez && !window.rz.stoit && getComputedStyle(document.querySelector('.mn')).display === 'none', null, ms);
  p.sost = () => p.evaluate(() => { const q = window.__menyu.sost(); return { bez: !!q.bez, n: q.n, seriya: q.seriya, rekord: q.rekord, zhdet: q.prodolzhit, ekran: document.querySelector('.mn .schet b').textContent, kn: document.querySelector('.mn .igrat b').textContent }; });
  p.blok = () => p.evaluate(() => JSON.stringify([localStorage.getItem('neon_blok'), localStorage.getItem('neon_zv_urovni')]));
  p.tyanut = async celyu => { const g = await p.evaluate(() => { const r = window.rz, A = r.S.doma[0], C = r.S.doma.filter(d => !d.vlad).sort((p, q) => Math.hypot(p.x - A.x, p.y - A.y) - Math.hypot(q.x - A.x, q.y - A.y))[0], q = d => { const s = r.V.naEkran(d.x, d.y); return [s.x, s.y]; }; return { a: q(A), c: q(C), id: C.id, n: C.n }; }); await p.mouse.move(...g.a); await p.mouse.down(); await p.mouse.move((g.a[0] + g.c[0]) / 2, (g.a[1] + g.c[1]) / 2, { steps: 2 }); await p.mouse.move(...g.c, { steps: 2 }); await p.mouse.up(); return p.zhdat(([i, n]) => window.rz.S.doma[i].vlad === 1 || window.rz.S.doma[i].n < n, [g.id, g.n], 9000); };
  // исход ставим последним ударом: одно Ядро пустое, к нему подходят искры — правила сами его берут
  p.konec = async kto => { await p.evaluate(k => { const S = window.rz.S, h = S.doma[k === 1 ? 1 : 0]; h.n = 0; h.ochered = []; for (let i = 0; i < 3; i++) S.voiny.push({ id: 9e5 + i, vlad: k, x: h.x, y: h.y + 0.1, v: h.id, sk: 2.4 }); }, kto); return p.zhdat(() => window.rz && window.rz.ekran); };
  return p; }

const put = async () => { const p = await otkryt(), r = await p.menyu(); ok(r, 'меню открыто'); const blok = await p.blok();
  await p.kas('.mn .dvarez [data-r="1"]'); await p.menyu(); let s = await p.sost(); ok(s.bez && s.n === 1 && s.ekran === '0' && s.kn === 'Играть', 'переключил: ' + JSON.stringify(s));
  await p.kas('.mn .igrat'); ok(await p.boj(), 'бой открылся'); const m = await p.evaluate(() => [window.rz.V.m, Math.min(innerWidth / 9, (innerHeight - 30) / 15.5)]); ok(Math.abs(m[0] - m[1]) < 0.01, `клетка на экране ${m[0].toFixed(2)} точек, в первой версии ${m[1].toFixed(2)}`);
  ok(await p.tyanut(), 'потянул от Ядра к серой — искры дошли сами'); { const v = await p.evaluate(async () => { const S = window.rz.S, w = [], byl = new Map(); window.rz.S.doma[0].n = 20; S.doma[0].ochered.push({ v: 1, ost: 6, t: 0 }); while (!S.voiny.some(q => q.v === 1 && q.vlad === 1)) await new Promise(requestAnimationFrame); for (const q of S.voiny) if (q.v === 1 && q.vlad === 1) byl.set(q.id, [q.x, q.y]); const t = S.t; while (S.t < t + 1) await new Promise(requestAnimationFrame); for (const q of S.voiny) if (byl.has(q.id)) { const [x, y] = byl.get(q.id); w.push(Math.hypot(q.x - x, q.y - y) / (S.t - t)); } return w; }); ok(v.length && v.every(q => q > 2.4 * 0.91 && q < 2.4 * 1.09), 'искра от Ядра летит ' + v.map(q => q.toFixed(2)).join(', ') + ' клетки в секунду, в первой версии 2,4 ± 8 %'); }
  await p.kas('.rz-pz'); await p.waitForTimeout(500); const T = await p.evaluate(() => window.rz.S.t); await p.waitForTimeout(400); ok(T === await p.evaluate(() => window.rz.S.t), 'на паузе бой стоит');
  await p.kas('.pzy [data-m=dom]'); await p.menyu(); s = await p.sost(); ok(s.zhdet && s.kn === 'Продолжить', 'ушёл домой: бой ждёт'); await p.kas('.mn .igrat'); await p.boj(); ok(await p.evaluate(t => window.rz.S.t >= t && window.rz.S.t < t + 3, T), 'бой продолжился с той же секунды');
  await p.konec(1); await p.kas('.ity [data-k=esche]'); await p.zhdat(() => window.rz && !window.rz.ekran && window.rz.S.uroven === 1); ok(await p.evaluate(() => window.rz.S.uroven) === 1, 'после победы соперник на ступень злее'); await p.konec(1); await p.kas('.ity [data-k=domoj]'); await p.menyu(); s = await p.sost(); ok(s.n === 3 && s.seriya === 2 && s.ekran === '2', 'две победы горят на сети: ' + JSON.stringify(s));
  await p.reload(); await p.menyu(); s = await p.sost(); ok(s.bez && s.seriya === 2, 'после перезапуска тот же режим и та же серия');
  await p.kas('.mn .igrat'); await p.boj(); await p.konec(2); await p.kas('.ity [data-k=domoj]'); await p.menyu(); s = await p.sost(); ok(s.n === 1 && s.seriya === 0 && s.rekord === 2 && s.ekran === '0', 'поражение гасит серию, лучшая помнится: ' + JSON.stringify(s));
  await p.kas('.mn .dvarez [data-r="0"]'); await p.menyu(); s = await p.sost(); ok(!s.bez && s.n === 5 && s.ekran === '5', 'обратно в поход: ' + JSON.stringify(s)); ok(blok === await p.blok(), 'прогресс похода не изменился');
  await p.kas('.mn .igrat'); ok(await p.zhdat(() => !window.rz && window.__neon.S && window.__neon.S.t > 0.3 && getComputedStyle(document.querySelector('.mn')).display === 'none'), '«Играть» с прицелом открывает поход'); ok(!p.osh.length, 'ошибок страницы нет ' + p.osh.join(' | ')); await p.context().close(); };
const novichok = async () => { const p = await otkryt('', 375, 667, true); await p.zhdat(() => !!window.__menyu); await p.waitForTimeout(500); ok(await p.evaluate(() => { const e = document.querySelector('.mn .dvarez'); return !!e && !e.getClientRects().length; }), 'новичку до первой победы переключателя нет'); await p.context().close(); };
const lom = async (k, f) => { const p = await otkryt(k); await p.menyu(); await p.kas('.mn .dvarez [data-r="1"]'); ok(!(await f(p)), 'самопроверка: поломка «' + k + '» видна'); await p.context().close(); };
await Promise.all([put(), novichok(),
  lom('perekl', async p => { await p.waitForTimeout(2500); return (await p.sost()).ekran === '0'; }),
  lom('seriya', async p => { await p.menyu(); await p.kas('.mn .igrat'); await p.boj(); await p.konec(1); await p.kas('.ity [data-k=esche]'); await p.zhdat(() => !window.rz.ekran); await p.konec(2); return await p.evaluate(() => JSON.parse(localStorage.getItem('neon_bez')).seriya) === 0; }),
  lom('zhest', async p => { await p.menyu(); await p.kas('.mn .igrat'); await p.boj(); return p.tyanut(); })]);
await b.close(); const pl = R.filter(q => !q).length; console.log(`ПАСПОРТ: проверок ${R.length}, провалов ${pl}, ${Math.round((Date.now() - t0) / 1000)} с`); console.log('svob_bez_pricela: ' + (pl || R.length < 25 ? 'ПРОВАЛ' : 'ок')); process.exit(pl || R.length < 25 ? 1 : 0);
